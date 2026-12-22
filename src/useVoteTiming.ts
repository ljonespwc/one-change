import { useLayoutEffect, useRef, type RefObject } from 'react';
import { voteDuration } from './onboardingRules';
import { photosVisible } from './analytics';

// Only the interactive scene is eligible. The incoming pair may have decoded
// several seconds earlier while the voter was reading the previous results.
export function useVoteTiming(scene: RefObject<HTMLDivElement | null>, id: string | undefined, interrupted: boolean) {
  const sample = useRef<{ id: string; start?: number } | null>(null);
  const blocked = useRef(interrupted);
  const recheck = useRef<() => void>(undefined);

  useLayoutEffect(() => {
    const node = scene.current;
    if (!id || !node || node.dataset.comparisonId !== id) return;
    const photos = Array.from(node.querySelectorAll<HTMLImageElement>('.preference-photo .photo-window > img'));
    if (photos.length !== 2 || !window.IntersectionObserver || photos.some(photo => !photo.decode)) return;

    const current: { id: string; start?: number } = { id };
    sample.current = current;
    const visible = new Set<Element>();
    let active = true;
    const discard = () => { sample.current = null; };
    function checkVisibility() {
      if (document.hidden && current.start !== undefined) discard();
      if (!active || blocked.current || document.hidden || visible.size !== 2) return;
      // A modal invalidates the reaction time. The pair can still become visible later.
      if (sample.current === current && current.start === undefined) current.start = performance.now();
      observer.disconnect();
      visible.clear();
      photosVisible(current.id);
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.5) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      checkVisibility();
    }, { threshold: 0.5 });
    Promise.all(photos.map(photo => photo.decode())).then(() => {
      if (active) photos.forEach(photo => observer.observe(photo.parentElement!));
    }).catch(() => { /* A missing photo must never block voting. */ });
    recheck.current = checkVisibility;
    document.addEventListener('visibilitychange', checkVisibility);
    window.addEventListener('pagehide', discard);
    return () => {
      active = false;
      recheck.current = undefined;
      discard();
      observer.disconnect();
      document.removeEventListener('visibilitychange', checkVisibility);
      window.removeEventListener('pagehide', discard);
    };
  }, [scene, id]);

  useLayoutEffect(() => {
    blocked.current = interrupted;
    if (interrupted) sample.current = null;
    else recheck.current?.();
  }, [interrupted, id]);

  return (choiceId: string) => {
    const current = sample.current;
    if (current?.id !== choiceId) return;
    sample.current = null;
    if (!document.hidden && current.start !== undefined) return voteDuration(Math.round(performance.now() - current.start));
  };
}
