import { useEffect, useState } from 'react';
import { ArrowsOut } from '@phosphor-icons/react';
import { ComparisonImage } from './ComparisonImage';
import type { Comparison } from './comparison';
import { ImageViewer } from './create/ImageViewer';

// Match the site's compact phone/tablet navigation breakpoint.
const compactScreen = '(max-width: 1000px)';

export function MobilePhotoEnlarge({ item, side, disabled }: { item: Comparison; side: 'original' | 'edited'; disabled: boolean }) {
  const [ratio, setRatio] = useState<number | null>(null);
  const label = side === 'original' ? 'Original photo' : 'Proposed change';
  useEffect(() => {
    const media = window.matchMedia(compactScreen);
    const closeOnDesktop = () => { if (!media.matches) setRatio(null); };
    media.addEventListener('change', closeOnDesktop);
    return () => media.removeEventListener('change', closeOnDesktop);
  }, []);
  return <>
    <button type="button" className="mobile-photo-enlarge" aria-label={`Enlarge ${label.toLowerCase()}`} aria-haspopup="dialog" disabled={disabled}
      onClick={event => {
        if (!window.matchMedia(compactScreen).matches) return;
        const photo = event.currentTarget.parentElement!;
        setRatio(item.framing?.ratio || photo.clientWidth / photo.clientHeight);
      }}><span aria-hidden="true"><ArrowsOut size={19} weight="bold" /></span></button>
    {ratio !== null && !disabled && <ImageViewer key={`${item.id}-${side}`} label={label} close={() => setRatio(null)}
      frame={{ ratio, image: <ComparisonImage item={item} side={side} /> }} />}
  </>;
}
