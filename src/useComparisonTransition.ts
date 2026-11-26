import { useCallback, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import type { Comparison } from './comparison';

// Load and decode both sources before changing the current comparison. Legacy
// diptychs share one source, so they only need one request.
export async function prepareComparisonPhotos(item: Comparison, signal: AbortSignal) {
  const sources = new Set([item.originalImage || item.image, item.editedImage || item.image]);
  await Promise.all([...sources].map(src => new Promise<void>((resolve, reject) => {
    const photo = new Image();
    const cleanup = () => {
      photo.onload = null;
      photo.onerror = null;
      signal.removeEventListener('abort', abort);
    };
    const abort = () => { cleanup(); photo.src = ''; reject(signal.reason); };
    if (signal.aborted) { reject(signal.reason); return; }
    signal.addEventListener('abort', abort, { once: true });
    photo.onload = () => {
      void photo.decode().then(() => { cleanup(); resolve(); }, () => {
        cleanup(); reject(new Error('The next photos couldn’t load. Please try again.'));
      });
    };
    photo.onerror = () => { cleanup(); reject(new Error('The next photos couldn’t load. Please try again.')); };
    photo.src = src;
  })));
}

export function useComparisonTransition() {
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);
  const cancel = useCallback(() => {
    animations.current.forEach(animation => animation.cancel());
    animations.current = [];
  }, []);

  useEffect(() => {
    // A resize, background tab or changed motion preference settles the current
    // phase immediately. Height always returns to natural, responsive layout.
    const settle = () => animations.current.forEach(animation => animation.finish());
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    preference.addEventListener('change', settle);
    window.addEventListener('resize', settle);
    document.addEventListener('visibilitychange', settle);
    return () => {
      cancel();
      preference.removeEventListener('change', settle);
      window.removeEventListener('resize', settle);
      document.removeEventListener('visibilitychange', settle);
    };
  }, [cancel]);

  const transitionTo = useCallback(async (commit: () => void, signal: AbortSignal) => {
    const stageNode = stage.current;
    const sceneNode = scene.current;
    const motionAllowed = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden;
    const focusQuestion = () => scene.current?.querySelector('h1')?.focus({ preventScroll: true });
    if (signal.aborted) return;
    if (!stageNode || !sceneNode || !motionAllowed() || !sceneNode.animate) {
      flushSync(commit);
      focusQuestion();
      return;
    }
    signal.addEventListener('abort', cancel, { once: true });
    try {
      // Return to the photos before moving them, including from tall results.
      window.scrollTo({ top: 0, behavior: 'instant' });
      const fromHeight = stageNode.getBoundingClientRect().height;
      const outgoing = sceneNode.animate([
        { opacity: 1, transform: 'translate3d(0, 0, 0) rotateY(0deg)' },
        { opacity: 0, transform: 'translate3d(-32px, -3px, -55px) rotateY(2deg)' },
      ], { duration: 190, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
      animations.current = [outgoing];
      await outgoing.finished.catch(() => {});
      if (signal.aborted) return;
      // One React commit changes the question, both photos, actions and vote ID.
      flushSync(commit);
      cancel();
      focusQuestion();
      if (!motionAllowed()) return;
      const toHeight = stageNode.getBoundingClientRect().height;
      const incoming = sceneNode.animate([
        { opacity: 0, transform: 'translate3d(40px, 5px, -65px) rotateY(-3deg)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) rotateY(0deg)' },
      ], { duration: 520, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      const height = stageNode.animate([
        { height: `${fromHeight}px` }, { height: `${toHeight}px` },
      ], { duration: 520, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      animations.current = [incoming, height];
      await Promise.all(animations.current.map(animation => animation.finished.catch(() => {})));
    } finally {
      cancel();
      signal.removeEventListener('abort', cancel);
    }
  }, [cancel]);
  return { stage, scene, transitionTo, cancel };
}
