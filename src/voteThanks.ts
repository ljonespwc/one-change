// Local copy list: one emoji and one short message per acknowledgement.
export const voteThanks = [
  { emoji: '💜', text: 'You’re a gem' },
  { emoji: '🙌', text: 'Thanks for weighing in' },
  { emoji: '🫶', text: 'Appreciate you' },
  { emoji: '✨', text: 'Fresh eyes. Big help' },
  { emoji: '💛', text: 'Thanks for having my back' },
  { emoji: '🎉', text: 'High five for helping!' },
  { emoji: '💐', text: 'These are for you' },
  { emoji: '🥰', text: 'That means a lot' },
  { emoji: '🤝', text: 'Thanks for lending a hand' },
  { emoji: '🌟', text: 'You’re a star' },
  { emoji: '💜', text: 'Big thanks, kind human' },
  { emoji: '🌻', text: 'Thanks for taking a moment' },
  { emoji: '🥳', text: 'Here’s to helpful humans' },
  { emoji: '✨', text: 'Small tap. Big thanks' },
  { emoji: '💛', text: 'Your opinion means a lot' },
  { emoji: '🙌', text: 'Glad you weighed in' },
  { emoji: '🫶', text: 'Thanks for being in my corner' },
  { emoji: '💌', text: 'A thank-you, just for you' },
  { emoji: '✋', text: 'Consider yourself high-fived' },
  { emoji: '💖', text: 'Sending some love your way' },
  { emoji: '🥚', text: 'You’re a good egg' },
  { emoji: '🔍', text: 'Thanks for the fresh perspective' },
  { emoji: '😎', text: 'Helpful looks good on you' },
  { emoji: '💫', text: 'Thanks a million' },
  { emoji: '💜', text: 'One tap. One grateful human' },
] as const;

export type VoteThanks = (typeof voteThanks)[number];

export function createVoteThanksPicker(random = Math.random) {
  let remaining: VoteThanks[] = [];
  let previous: VoteThanks | undefined;
  return () => {
    if (!remaining.length) {
      remaining = [...voteThanks];
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
      // Even at the boundary between shuffled sets, avoid an immediate repeat.
      const last = remaining.length - 1;
      if (remaining[last] === previous) [remaining[0], remaining[last]] = [remaining[last], remaining[0]];
    }
    previous = remaining.pop()!;
    return previous;
  };
}

// Keep the shuffled set across changes in this tab; a page reload starts fresh.
export const nextVoteThanks = createVoteThanksPicker();
