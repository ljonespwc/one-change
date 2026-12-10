import type { Preference } from './preferences';

// Arcade Selection: one simultaneous, cancellable batch. Replays replace the
// current effects; results and controls never wait for animation to finish.
export function animatePreference(region: HTMLElement, choice: Preference, motion = true) {
  const animations: Animation[] = [];
  const button = region.querySelector<HTMLElement>(`[data-choice="${choice}"]`);
  const photo = region.querySelector<HTMLElement>(`[data-photo="${choice}"]`);
  const target = photo ?? button?.parentElement;
  const neutral = choice === 'neither';
  const direction = choice === 'original' ? -1 : 1;
  const animate = (element: Element | null | undefined, frames: Keyframe[], duration: number) => {
    if (element) animations.push(element.animate(frames, { duration, easing: 'cubic-bezier(.2,.8,.25,1)' }));
  };
  const cancel = () => animations.forEach(animation => animation.cancel());

  // Acknowledge the choice without moving the layout or delaying the results.
  animate(region.querySelector('.preference-thanks'), motion ? [
    { opacity: 0, transform: 'translateY(10px) scale(.96)' },
    { opacity: 1, transform: 'translateY(0) scale(1)', offset: .08 },
    { opacity: 1, transform: 'translateY(0) scale(1)', offset: .78 },
    { opacity: 0, transform: 'translateY(-6px) scale(.99)' },
  ] : [{ opacity: 1 }, { opacity: 1, offset: .999 }, { opacity: 0 }], 2600);
  if (!motion) return cancel;

  animate(button, [
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(3px) scale(.96)', offset: .13 },
    { transform: 'translateY(-2px) scale(1.035)', offset: .45 },
    { transform: 'translateY(0) scale(1)' },
  ], 360);
  animate(target?.querySelector('.preference-brackets'), [
    { opacity: 0, transform: 'scale(1.12)' },
    { opacity: 1, transform: 'scale(1.055)', offset: .12 },
    { opacity: 1, transform: 'scale(.985)', offset: .34 },
    { opacity: .85, transform: 'scale(1)', offset: .65 },
    { opacity: 0, transform: 'scale(1)' },
  ], 520);
  animate(photo?.querySelector('.preference-sheen'), [
    { opacity: 0 }, { opacity: .24, offset: .12 }, { opacity: 0, offset: .5 }, { opacity: 0 },
  ], 420);
  animate(photo, [
    { transform: 'scale(1)' }, { transform: 'scale(1.014)', offset: .25 }, { transform: 'scale(1)' },
  ], 360);
  target?.querySelectorAll('.preference-accent').forEach((accent, index) => {
    const x = (index % 2 ? 1 : -1) * 16, y = (index < 2 ? -1 : 1) * 16;
    animate(accent, [
      { opacity: 0, transform: 'translate(0,0) scale(.2)' },
      { opacity: 1, transform: `translate(${x * .25}px,${y * .25}px) scale(1.1)`, offset: .22 },
      { opacity: 0, transform: `translate(${x}px,${y}px) scale(.3)` },
    ], 440);
  });
  animate(button?.querySelector('.preference-face'), [
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(2px) scale(.86, .94)', offset: .12 },
    { transform: `translateY(-8px) scale(1.28) rotate(${neutral ? -10 : direction * -7}deg)`, offset: .38 },
    { transform: 'translateY(1px) scale(.97)', offset: .74 },
    { transform: 'translateY(0) scale(1)' },
  ], 480);

  return cancel;
}
