import { visitSeconds } from './analyticsPolicy.ts';

// Follow one foreground visit across in-app navigation. A hidden or cached
// document earns no time, even if a timer was throttled in the background.
export function measureVisibleVisit(report: (seconds: number) => void) {
  let elapsed = 0, next = 0;
  let since: number | undefined, timer: number | undefined;
  function update() {
    const now = performance.now();
    if (since !== undefined) elapsed += Math.max(0, now - since);
    since = now;
    while (next < visitSeconds.length && elapsed >= visitSeconds[next] * 1000) {
      report(visitSeconds[next++]);
    }
    if (next === visitSeconds.length) stop();
  }
  function tick() {
    if (document.hidden || since === undefined) return;
    update();
    if (since !== undefined) timer = window.setTimeout(tick, visitSeconds[next] * 1000 - elapsed);
  }
  function pause() {
    if (since === undefined) return;
    window.clearTimeout(timer);
    update();
    since = undefined;
  }
  function resume() {
    if (document.hidden || since !== undefined || next === visitSeconds.length) return;
    since = performance.now();
    tick();
  }
  function visibility() { if (document.hidden) pause(); else resume(); }
  function stop() {
    window.clearTimeout(timer);
    since = undefined;
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', pause);
    window.removeEventListener('pageshow', resume);
  }
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', resume);
  resume();
  return stop;
}
