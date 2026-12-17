import { useLayoutEffect, useRef, type RefObject } from 'react';
import { voteDuration } from './onboardingRules';

// Only the interactive scene is eligible. The incoming pair may have decoded
// several seconds earlier while the voter was reading the previous results.
export function useVoteTiming(scene: RefObject<HTMLDivElement | null>, id: string | undefined, interrupted: boolean) {
  const sample = useRef<{ id: string; start?: number } | null>(null);

  useLayoutEffect(() => {
    const node = scene.current;
    if (!id || !node || node.dataset.comparisonId !== id) return;
    const photos = Array.from(node.querySelectorAll<HTMLImageElement>('.preference-photo .photo-window > img'));
    if (photos.length !== 2 || !window.IntersectionObserver || photos.some(photo => !photo.decode)) return;

    const current: { id: string; start?: number } = { id };
    sample.current = current;
    const visible = new Set<Element>();
    const discard = () => { sample.current = null; };
    function checkVisibility() {
      if (document.hidden && current.start !== undefined) discard();
      if (!document.hidden && visible.size === 2 && sample.current === current && current.start === undefined) {
        current.start = performance.now();
        observer.disconnect();
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.5) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      checkVisibility();
    }, { threshold: 0.5 });
    Promise.all(photos.map(photo => photo.decode())).then(() => {
      if (sample.current === current) photos.forEach(photo => observer.observe(photo.parentElement!));
    }).catch(() => { /* A missing photo must never block voting. */ });
    document.addEventListener('visibilitychange', checkVisibility);
    window.addEventListener('pagehide', discard);
    return () => {
      discard();
      observer.disconnect();
      document.removeEventListener('visibilitychange', checkVisibility);
      window.removeEventListener('pagehide', discard);
    };
  }, [scene, id]);

  useLayoutEffect(() => {
    if (interrupted) sample.current = null;
  }, [interrupted, id]);

  return (choiceId: string) => {
    const current = sample.current;
    if (current?.id !== choiceId) return;
    sample.current = null;
    if (!document.hidden && current.start !== undefined) return voteDuration(Math.round(performance.now() - current.start));
  };
}
