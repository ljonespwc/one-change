import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Dialog } from '../Dialog';
import '../imageViewer.css';

type ImageViewerProps = { label: string; close: () => void } & (
  { src: string; frame?: never } | { src?: never; frame: { ratio: number; image: ReactNode } }
);

export function ImageViewer({ src, frame, label, close }: ImageViewerProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const previous = useRef<{ width: number; height: number; offsetX: number; offsetY: number } | null>(null);
  const [space, setSpace] = useState({ width: 0, height: 0 });
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const measure = () => setSpace({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Published photos retain their saved framing, including older paired assets.
  // Upload previews continue to show their full source image.
  const size = frame ? { width: frame.ratio, height: 1 } : natural;
  const fit = size.width && size.height ? Math.min(space.width / size.width, space.height / size.height) : 0;
  const width = size.width * fit * zoom, height = size.height * fit * zoom;
  const canvasWidth = Math.max(space.width, width), canvasHeight = Math.max(space.height, height);
  const offsetX = (canvasWidth - width) / 2, offsetY = (canvasHeight - height) / 2;

  // Keep the same part of the photo centred as the user changes zoom.
  useLayoutEffect(() => {
    const element = viewport.current, old = previous.current;
    if (!element || !width || !height) return;
    const x = old ? (element.scrollLeft + space.width / 2 - old.offsetX) / old.width : .5;
    const y = old ? (element.scrollTop + space.height / 2 - old.offsetY) / old.height : .5;
    element.scrollLeft = x * width + offsetX - space.width / 2;
    element.scrollTop = y * height + offsetY - space.height / 2;
    previous.current = { width, height, offsetX, offsetY };
  }, [width, height, offsetX, offsetY, space.width, space.height]);

  function changeZoom(value: number) { setZoom(Math.max(1, Math.min(4, value))); }
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    // Touch uses the scroll area's native swipe behaviour.
    if (zoom === 1 || event.button !== 0 || event.pointerType === 'touch') return;
    event.preventDefault();
    const element = event.currentTarget;
    element.focus({ preventScroll: true });
    element.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, left: element.scrollLeft, top: element.scrollTop };
  }

  return <Dialog title={label} kind="preview-image" close={close} emblem={<></>}>
    <div ref={viewport} className="preview-image-viewport" data-zoomed={zoom > 1} tabIndex={0}
      role="region" aria-label={`${label} enlarged photo. Use the zoom controls, then drag, swipe or use arrow keys to move around.`}
      onPointerDown={startDrag}
      onPointerMove={event => { const d = drag.current; if (!d) return; event.currentTarget.scrollLeft = d.left - (event.clientX - d.x); event.currentTarget.scrollTop = d.top - (event.clientY - d.y); }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}
      onKeyDown={event => {
        if (event.key === '+' || event.key === '=') { event.preventDefault(); changeZoom(zoom + .25); }
        if (event.key === '-') { event.preventDefault(); changeZoom(zoom - .25); }
        if (event.key === '0') { event.preventDefault(); changeZoom(1); }
      }}>
      <div className="preview-image-canvas" style={{ width: canvasWidth, height: canvasHeight }}>
        {frame ? <div className="preview-large-frame" style={{ width, height }}>{frame.image}</div> : <img className="preview-large-image" src={src} alt={label} draggable={false}
          style={{ width, height, visibility: width ? 'visible' : 'hidden' }}
          onLoad={event => setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} />}
      </div>
    </div>
    <div className="preview-image-controls" role="group" aria-label="Image zoom controls">
      <button type="button" className="icon-button" aria-label="Zoom out" disabled={zoom === 1} onClick={() => changeZoom(zoom - .25)}>−</button>
      <label><span>Zoom</span><input type="range" min="1" max="4" step="0.25" value={zoom} aria-label="Image zoom" aria-valuetext={`${Math.round(zoom * 100)} percent`} onChange={event => changeZoom(Number(event.target.value))} /></label>
      <button type="button" className="icon-button" aria-label="Zoom in" disabled={zoom === 4} onClick={() => changeZoom(zoom + .25)}>+</button>
      <output aria-live="polite">{Math.round(zoom * 100)}%</output>
      <button type="button" className="text-button" onClick={() => changeZoom(1)}>Fit</button>
    </div>
  </Dialog>;
}
