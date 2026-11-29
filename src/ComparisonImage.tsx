import { cropStyle, type Comparison } from './comparison';

export function ComparisonImage({ item, side, priority = false }: { item: Comparison; side: 'original' | 'edited'; priority?: boolean }) {
  const crop = item.framing?.[side];
  return <img
    src={(side === 'original' ? item.originalImage : item.editedImage) || item.image}
    alt={side === 'original' ? 'Original photo before the change' : `Proposed change: ${item.change}`}
    className={crop ? 'framed-image' : `portrait ${side}`}
    style={crop && item.framing ? cropStyle(crop, item.framing.ratio) : undefined}
    fetchPriority={priority ? 'high' : undefined}
    draggable={false}
  />;
}
export function ComparisonPair({ item }: { item: Comparison }) {
  return <div className="photo-pair saved-pair">{(['original', 'edited'] as const).map(side => <figure key={side}>
    <figcaption><span className={`photo-label ${side === 'edited' ? 'edited-label' : ''}`}>{side === 'original' ? 'Original photo' : 'Proposed change'}</span></figcaption>
    <div className="photo-window" style={{ aspectRatio: item.framing?.ratio || 1 }}><ComparisonImage item={item} side={side} /></div>
  </figure>)}</div>;
}
