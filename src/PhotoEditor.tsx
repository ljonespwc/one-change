import { useRef, type PointerEvent } from 'react';
import { ArrowCounterClockwise, ArrowsOutCardinal } from '@phosphor-icons/react';
import { cropStyle, type Crop } from './comparison';

export type Photo = { file: File; url: string; crop: Crop };
const clamp = (value: number) => Math.max(0, Math.min(1, value));
export function PhotoEditor({ photo, ratio, label, onChange }: { photo: Photo; ratio: number; label: string; onChange: (crop: Crop) => void }) {
  const drag = useRef<{ x: number; y: number; crop: Crop; overflowX: number; overflowY: number } | null>(null);
  function start(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    const r = photo.crop.width / photo.crop.height;
    drag.current = { x: event.clientX, y: event.clientY, crop: photo.crop,
      overflowX: box.width * (Math.max(1, r / ratio) * photo.crop.zoom - 1),
      overflowY: box.height * (Math.max(1, ratio / r) * photo.crop.zoom - 1) };
  }
  return <div className="photo-editor">
    <div className="photo-window crop-canvas" style={{ aspectRatio: ratio }} tabIndex={0}
      role="group" aria-label={`${label} framing. Drag to move, or use arrow keys. Use the zoom slider below to get closer.`}
      onPointerDown={start} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      onLostPointerCapture={() => { drag.current = null; }}
      onPointerMove={event => { const d = drag.current; if (!d) return; onChange({ ...d.crop,
        x: d.overflowX > 0 ? clamp(d.crop.x - (event.clientX - d.x) / d.overflowX) : .5,
        y: d.overflowY > 0 ? clamp(d.crop.y - (event.clientY - d.y) / d.overflowY) : .5 }); }}
      onKeyDown={event => { const deltas: Record<string, [number, number]> = { ArrowLeft: [.04, 0], ArrowRight: [-.04, 0], ArrowUp: [0, .04], ArrowDown: [0, -.04] }; const d = deltas[event.key]; if (d) { event.preventDefault(); onChange({ ...photo.crop, x: clamp(photo.crop.x + d[0]), y: clamp(photo.crop.y + d[1]) }); } }}>
      <img className="framed-image" src={photo.url} style={cropStyle(photo.crop, ratio)} alt={`${label} framing preview`} draggable={false} />
      <span className="drag-hint" aria-hidden="true"><ArrowsOutCardinal size={16} /> Drag to line up</span>
    </div>
    <div className="crop-controls"><label><span>Zoom</span><input aria-label={`${label} zoom`} type="range" min="1" max="3" step="0.01" value={photo.crop.zoom} onChange={e => onChange({ ...photo.crop, zoom: Number(e.target.value) })} /><output className="zoom-value" aria-label={`${label} zoom percentage`}>{Math.round(photo.crop.zoom * 100)}%</output></label>
      <button type="button" className="text-button" onClick={() => onChange({ ...photo.crop, x: .5, y: .5, zoom: 1 })}><ArrowCounterClockwise size={15} /> Reset</button>
    </div>
  </div>;
}
