import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

const characters = ["undo", "not-quite", "toss-up", "into-it", "the-one"] as const;
const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
const listeners = new Set<() => void>();
function notifyMotion() { listeners.forEach(listener => listener()); }
function subscribeMotion(listener: () => void) {
  if (!listeners.size) {
    preference.addEventListener("change", notifyMotion);
    document.addEventListener("visibilitychange", notifyMotion);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      preference.removeEventListener("change", notifyMotion);
      document.removeEventListener("visibilitychange", notifyMotion);
    }
  };
}
const motionSnapshot = () => !preference.matches && document.visibilityState !== "hidden";
export function useCharacterMotion() { return useSyncExternalStore(subscribeMotion, motionSnapshot); }

// Share the download, but give each playback its own decoder and animation clock.
const reactions = new Map<string, Promise<Blob>>();
function reactionFile(path: string) {
  let file = reactions.get(path);
  if (!file) {
    file = fetch(`${path}/reaction.webp`).then(response => {
      if (!response.ok || !response.headers.get("content-type")?.includes("image/webp")) throw new Error("Reaction unavailable");
      return response.blob();
    }).catch(error => { reactions.delete(path); throw error; });
    reactions.set(path, file);
  }
  return file;
}

type Props = { index: number; variant?: "button" | "photo" | "result"; play?: number; delay?: number };
export function ReactionCharacter({ index, variant = "result", play, delay = 0 }: Props) {
  const path = `/reactions/soft-sculpted/${characters[index]}`;
  const motion = useCharacterMotion();
  const host = useRef<HTMLSpanElement>(null);
  const consumed = useRef<number | undefined>(undefined);
  const stop = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [visible, setVisible] = useState(false);
  const [clip, setClip] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (motion && visible && variant === "button") void reactionFile(path).catch(() => {});
  }, [motion, visible, variant, path]);
  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    setClip(null);
    if (!motion) consumed.current = play;
    const start = setTimeout(() => {
      if (!motion || play === undefined || consumed.current === play) return;
      consumed.current = play;
      void reactionFile(path).then(blob => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setClip(url);
      }).catch(() => {});
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(start);
      clearTimeout(stop.current);
      if (url) URL.revokeObjectURL(url);
    };
  }, [path, play, delay, motion]);
  const animating = motion && !failed;
  const source = animating && clip ? clip : `${path}/${animating && visible ? "idle" : "rest"}.webp`;
  return <span ref={host} className={`reaction-character character-${variant}${animating && visible ? " character-awake" : ""}${animating && clip ? " character-reacting" : ""}`} aria-hidden="true" style={{ "--character-phase": `${index * -.57}s` } as CSSProperties}>
    <span className="character-float"><img key={source} src={source} alt="" width={384} height={384} draggable={false}
      onLoad={() => { if (clip && source === clip) stop.current = setTimeout(() => setClip(null), 1500); }}
      onError={() => { setFailed(true); setClip(null); }} /></span>
  </span>;
}
