import type { Preference } from './preferences';
import { drawLeap, drawLights, relayTiming, type Scene } from './relayArt.ts';

const { rate, handoff, launch, end } = relayTiming;
const contact = handoff + launch;
const margin = 60;

function box(x: number, y: number, w: number, h: number) {
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
}

// All coordinates belong to this comparison, never to the preloaded next pair.
function measure(region: HTMLElement, choice: Preference) {
  const button = region.querySelector<HTMLElement>(`[data-choice="${choice}"]`);
  const character = button?.querySelector<HTMLElement>('.preference-face');
  const original = region.querySelector('[data-photo="original"]');
  const proposed = region.querySelector('[data-photo="edited"]');
  if (!button || !character || !original || !proposed) return;
  const bounds = region.getBoundingClientRect();
  function read(node: Element) {
    const r = node.getBoundingClientRect();
    return box(r.x - bounds.x + margin, r.y - bounds.y + margin, r.width, r.height);
  }
  const left = read(original), right = read(proposed), face = read(character), pill = read(button);
  if (!face.w || !left.w || !right.w) return;
  const width = bounds.width + 2 * margin, height = bounds.height + 2 * margin;
  const neutral = choice === 'neither';
  const diameter = .88 * Math.min(133, face.w * 2.65, left.w * (neutral ? .5 : .4));
  const photo = choice === 'original' ? left : right;
  const target = neutral ? (left.cx + right.cx) / 2 : .73 * photo.cx + .27 * face.cx;
  const cx = Math.max(left.x + .86 * diameter, Math.min(right.x + right.w - .86 * diameter, target));
  const apex = box(cx - diameter / 2, pill.y - 1.33 * diameter, diameter, diameter);
  return { button, character, left, right, pill, face, apex, width, height, choice };
}

type Pose = [ms: number, x: number, y: number, scaleX: number, scaleY: number, angle: number, easing?: string];
function move(node: HTMLElement, keys: Pose[]) {
  const duration = keys[keys.length - 1][0];
  const frames = keys.map(([time, x, y, sx, sy, angle, easing = 'ease-out']) => ({
    offset: time / duration,
    transform: `translate(${x}px,${y}px) rotate(${angle}deg) scale(${sx},${sy})`, easing,
  }));
  return node.animate(frames, { duration: duration / rate });
}

// Decorative only. A missing canvas or interrupted animation cannot prevent voting.
export function animatePreference(region: HTMLElement, choice: Preference, motion = true) {
  if (!motion || typeof Path2D === 'undefined' || !region.animate) return;
  const layout = measure(region, choice);
  if (!layout) return;
  const { button, character, width, height, face, apex } = layout;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scale = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2_000_000 / (width * height)));
  canvas.className = 'reaction-art';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  Object.assign(canvas.style, { left: -margin+'px', top: -margin+'px', width: width+'px', height: height+'px' });
  ctx.scale(scale, scale);
  const scene: Scene = { ...layout, ctx };
  const leap = drawLeap(scene), lights = drawLights(scene);
  const dx = apex.cx - face.cx, dy = apex.cy - face.cy, z = apex.w / face.w;
  const dir = choice === 'original' ? -1 : 1;
  const rest = (ms: number): Pose => [ms, 0, 0, 1, 1, 0];
  const press = move(button, [
    rest(0), [70, 0, 3, .98, .94, 0], [160, 0, -2, 1, 1.02, 0], rest(265), rest(585),
    [contact, 0, 3, 1.025, .92, 0], [725, 0, -1, .99, 1.035, 0], rest(855),
  ]);
  const jump = move(character, [
    rest(0), [70, 0, 4, 1.16, .73, 6*dir, 'cubic-bezier(.16,.68,.29,1)'],
    [320, dx, dy, z, z, -13*dir, 'ease-in-out'],
    [435, dx, dy+1, z*.97, z*1.02, 10*dir, 'cubic-bezier(.52,.01,.83,.43)'],
    [611, dx*.14, dy*.2, .9, 1.32, -3*dir, 'linear'],
    [contact, 0, 4, 1.25, .69, 0], [733, 0, -9, 1.02, 1.12, -6*dir, 'ease-in'],
    [803, 0, 2, 1.06, .93, dir], rest(865),
  ]);
  region.appendChild(canvas);
  let frame: number;
  function cancel() {
    cancelAnimationFrame(frame);
    canvas.remove();
    press.cancel();
    jump.cancel();
    window.removeEventListener('resize', cancel);
  }
  const start = performance.now();
  function paint(now: number) {
    const ms = Math.max(0, (now - start) * rate);
    if (ms >= handoff + end || document.hidden || !region.isConnected) return cancel();
    scene.ctx.clearRect(0, 0, width, height);
    if (ms < handoff) leap(ms);
    else lights(ms - handoff);
    frame = requestAnimationFrame(paint);
  }
  window.addEventListener('resize', cancel, { once: true });
  frame = requestAnimationFrame(paint);
  return cancel;
}
