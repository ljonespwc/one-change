import { relayTiming } from './relayArt.ts';

export type FeedbackSound = "vote" | "next" | "ready";

// All cues use the existing opt-in audio context. One gain fades the whole phrase
// if the user switches comparisons, backgrounds the tab or replays a choice.
export function playFeedbackSound(context: AudioContext, kind: FeedbackSound, rating = 0) {
  const group = context.createGain();
  group.connect(context.destination);
  const relay = kind === 'vote' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = context.currentTime + (relay ? .007 : .005);
  const floor = relay ? .00001 : .0001;
  let voices = 0;
  function note(frequency: number, offset: number, duration: number, volume: number,
                from = frequency * 1.015, slide = .035, type: OscillatorType = 'sine') {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const at = start + offset;
    voices++;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, at);
    oscillator.frequency.exponentialRampToValueAtTime(frequency, at + slide);
    gain.gain.setValueAtTime(floor, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + (relay ? .006 : .012));
    gain.gain.exponentialRampToValueAtTime(floor, at + duration);
    oscillator.connect(gain).connect(group);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      if (--voices === 0) group.disconnect();
    };
    oscillator.start(at);
    oscillator.stop(at + duration + .005);
  }

  const index = Math.max(0, Math.min(2, rating + 1));
  if (kind === "next") {
    note(360, 0, .075, .016);
  } else if (!relay) {
    const frequency = kind === "ready" ? 523.25 : [587.33, 523.25, 659.25][index];
    note(frequency, 0, .13, .026);
    note(frequency * 1.5, .055, .14, .018);
  } else {
    const { rate, handoff, launch, lower, upper, crown } = relayTiming;
    const root = [493.88, 523.25, 587.33][index];
    function strike(ms: number, from: number, to: number, length: number, volume: number, type: OscillatorType = 'sine') {
      note(root * to, ms / 1000 / rate, length, volume, root * from, length * .6, type);
    }
    strike(0, .69, .37, .09, .021);
    strike(70, .55, 1.5, .235, .026, 'triangle');
    strike(315, 1.29, 1.25, .17, .016);
    strike(handoff + launch, .8, .36, .12, .035);
    strike(handoff + lower, 1.26, 1.25, .15, .017);
    strike(handoff + upper, 1.53, 1.5, .12, .017);
    strike(handoff + crown, 2.04, 2, .34, .025);
    strike(handoff + crown, 2.5, 2.5, .22, .01);
  }

  return () => {
    if (voices && context.state !== 'closed') group.gain.setTargetAtTime(0, context.currentTime, .004);
  };
}
