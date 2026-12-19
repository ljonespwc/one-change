import { useEffect, useRef } from 'react';

// Keep pointer highlights local to the glass and the light layer. Moving the
// pointer shouldn't re-render the comparison or invalidate the whole page.
export function SilkBackdrop() {
  const light = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = light.current;
    if (!layer) return;
    const media = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let point: PointerEvent;
    let current: HTMLElement | null = null;
    function clear() {
      current?.style.removeProperty('--glint-x');
      current?.style.removeProperty('--glint-y');
      current = null;
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      clear();
      layer?.style.removeProperty('transform');
    }
    function paint() {
      frame = 0;
      const { clientX: x, clientY: y, target } = point;
      const control = target instanceof Element
        ? target.closest<HTMLElement>('button:not(:disabled, [aria-disabled=true]), .main-nav a')
        : null;
      const box = control?.getBoundingClientRect();
      if (current !== control) clear();
      if (layer) layer.style.transform = `translate(${(x / innerWidth * 2 - 1) * 18}px, ${(y / innerHeight * 2 - 1) * 12}px)`;
      if (!control || !box?.width || !box.height) return;
      current = control;
      control.style.setProperty('--glint-x', (x - box.left) * 100 / box.width + '%');
      control.style.setProperty('--glint-y', (y - box.top) * 100 / box.height + '%');
    }
    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType === 'touch') return;
      point = event;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', reset);
    media.addEventListener('change', reset);
    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', reset);
      media.removeEventListener('change', reset);
      reset();
    };
  }, []);
  return <div className="silk-backdrop" aria-hidden="true"><div ref={light} /></div>;
}
