export type FeedbackSound = "vote" | "next" | "ready";

// Quiet, short synthesized cues: no audio downloads or recurring playback.
export function playFeedbackSound(
  context: AudioContext,
  kind: FeedbackSound,
  rating = 0,
) {
  const start = context.currentTime + 0.005;
  function note(
    frequency: number,
    offset: number,
    duration: number,
    volume: number,
  ) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const at = start + offset;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency * 1.015, at);
    oscillator.frequency.exponentialRampToValueAtTime(frequency, at + 0.035);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(at);
    oscillator.stop(at + duration + 0.01);
  }
  if (kind === "next") {
    note(360, 0, 0.075, 0.016);
    return;
  }
  const tones = [392, 440, 523.25, 587.33, 659.25];
  const frequency =
    kind === "ready" ? 523.25 : tones[Math.max(0, Math.min(4, rating + 2))];
  note(frequency, 0, 0.13, 0.026);
  note(frequency * 1.5, 0.055, 0.14, 0.018);
}
