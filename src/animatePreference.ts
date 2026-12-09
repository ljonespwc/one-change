import type { Preference } from './preferences';

// One animation batch per choice. Cancelled on replay, reset, unmount or a
// reduced-motion change; no timers, queued effects or remounted photo controls.
export function animatePreference(region: HTMLElement, choice: Preference) {
  const animations: Animation[] = [];
  const neutral = choice === 'neither';
  const timing = { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' };

  for (const side of neutral ? ['original', 'edited'] : [choice]) {
    const photo = region.querySelector<HTMLElement>(`[data-photo="${side}"]`);
    const halo = photo?.querySelector<HTMLElement>('.preference-halo');
    if (!photo || !halo) continue;
    animations.push(photo.animate([
      { transform: 'translateY(0) scale(1)' },
      { transform: neutral ? 'translateY(-1px) scale(1.008)' : 'translateY(-3px) scale(1.018)', offset: .34 },
      { transform: 'translateY(0) scale(1)' },
    ], timing));
    animations.push(halo.animate([
      { opacity: neutral ? .35 : .65, transform: 'scale(1)' },
      { opacity: neutral ? .18 : .3, transform: 'scale(1.018)', offset: .35 },
      { opacity: 0, transform: neutral ? 'scale(1.035)' : 'scale(1.055)' },
    ], { duration: 280, easing: 'ease-out' }));
  }

  // Start the face's physical response in the same frame as the photo. The
  // existing sculpted facial clip can then continue without gating the UI.
  const face = region.querySelector<HTMLElement>(`[data-preference-face="${choice}"]`);
  if (face) animations.push(face.animate([
    { transform: 'scale(1) rotate(0deg)' },
    { transform: neutral ? 'scale(1.08) rotate(-5deg)' : 'scale(1.12) rotate(-3deg)', offset: .34 },
    { transform: 'scale(1) rotate(0deg)' },
  ], timing));

  return () => animations.forEach(animation => animation.cancel());
}
