import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Comparison } from './comparison';

function decodePhotos(photos: HTMLImageElement[], signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) { reject(signal.reason); return; }
    const cleanup = () => signal.removeEventListener('abort', abort);
    const abort = () => { cleanup(); reject(signal.reason); };
    signal.addEventListener('abort', abort, { once: true });
    Promise.all(photos.map(photo => photo.decode())).then(() => {
      cleanup();
      if (signal.aborted) reject(signal.reason);
      else resolve();
    }, () => {
      cleanup();
      reject(new Error('The next photos couldn’t load. Please try again.'));
    });
  });
}

export function useComparisonTransition() {
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const pendingScene = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<Comparison | null>(null);
  const preparedPhotos = useRef<HTMLImageElement[]>([]);
  const animations = useRef<Animation[]>([]);
  const cancelAnimations = useCallback(() => {
    animations.current.forEach(animation => animation.cancel());
    animations.current = [];
  }, []);
  const cancel = useCallback(() => {
    cancelAnimations();
    preparedPhotos.current = [];
    setPending(null);
  }, [cancelAnimations]);

  const prepare = useCallback(async (item: Comparison, signal: AbortSignal) => {
    if (signal.aborted) throw signal.reason;
    if (scene.current) {
      // Mount the actual incoming scene, hidden and outside normal layout. Its
      // keyed DOM nodes survive promotion, so no second image request is needed.
      flushSync(() => setPending(item));
      const incoming = pendingScene.current ?? scene.current;
      if (incoming?.dataset.comparisonId !== item.id) throw new Error('The next change couldn’t load. Please try again.');
      preparedPhotos.current = [...incoming.querySelectorAll<HTMLImageElement>('.photo-window > img')];
      if (preparedPhotos.current.length !== 2) throw new Error('The next photos couldn’t load. Please try again.');
    } else {
      // First entry from a page without a comparison has no outgoing animation.
      // Retain these decoded images until the newly mounted pair has taken over.
      const sources = new Set([item.originalImage || item.image, item.editedImage || item.image]);
      preparedPhotos.current = [...sources].map(src => {
        const photo = new Image();
        photo.src = src;
        return photo;
      });
    }
    await decodePhotos(preparedPhotos.current, signal);
  }, []);

  useEffect(() => {
    // A resize, background tab or changed motion preference settles motion;
    // it never bypasses readiness of the incoming photos.
    const settle = () => animations.current.forEach(animation => animation.finish());
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    preference.addEventListener('change', settle);
    window.addEventListener('resize', settle);
    document.addEventListener('visibilitychange', settle);
    return () => {
      cancelAnimations();
      preparedPhotos.current = [];
      preference.removeEventListener('change', settle);
      window.removeEventListener('resize', settle);
      document.removeEventListener('visibilitychange', settle);
    };
  }, [cancelAnimations]);

  const transitionTo = useCallback(async (commit: () => void, signal: AbortSignal) => {
    const stageNode = stage.current;
    const sceneNode = scene.current;
    const motionAllowed = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden;
    const focusQuestion = () => scene.current?.querySelector('h1')?.focus({ preventScroll: true });
    if (signal.aborted) return;
    if (!stageNode || !sceneNode || !motionAllowed() || !sceneNode.animate) {
      await decodePhotos(preparedPhotos.current, signal);
      if (signal.aborted) return;
      flushSync(commit);
      focusQuestion();
      return;
    }
    signal.addEventListener('abort', cancelAnimations, { once: true });
    try {
      window.scrollTo({ top: 0, behavior: 'instant' });
      const fromHeight = stageNode.getBoundingClientRect().height;
      const outgoing = sceneNode.animate([
        { opacity: 1, transform: 'translate3d(0, 0, 0) rotateY(0deg)' },
        { opacity: 0, transform: 'translate3d(-32px, -3px, -55px) rotateY(2deg)' },
      ], { duration: 190, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
      animations.current = [outgoing];
      await outgoing.finished.catch(() => {});
      if (signal.aborted) return;
      // Refresh decode readiness immediately before promotion. Failures still
      // leave the old scene and route intact, and finally restores its opacity.
      await decodePhotos(preparedPhotos.current, signal);
      if (signal.aborted) return;
      flushSync(commit);
      cancelAnimations();
      focusQuestion();
      const incomingScene = scene.current;
      if (!motionAllowed() || !incomingScene) return;
      const toHeight = stageNode.getBoundingClientRect().height;
      const incoming = incomingScene.animate([
        { opacity: 0, transform: 'translate3d(40px, 5px, -65px) rotateY(-3deg)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) rotateY(0deg)' },
      ], { duration: 520, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      const height = stageNode.animate([
        { height: `${fromHeight}px` }, { height: `${toHeight}px` },
      ], { duration: 520, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      animations.current = [incoming, height];
      await Promise.all(animations.current.map(animation => animation.finished.catch(() => {})));
    } finally {
      cancelAnimations();
      signal.removeEventListener('abort', cancelAnimations);
    }
  }, [cancelAnimations]);
  return { stage, scene, pendingScene, pending, prepare, transitionTo, cancel };
}
