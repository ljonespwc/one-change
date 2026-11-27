import type { Comparison, Library, Participation } from '../../src/comparison';

// Fictional visual-review data. This server never opens D1/R2 or saves votes.
export const completed: Comparison = {
  id: 'jules-copper-hair', name: 'Jules', change: 'Copper hair', description: 'Should I try copper hair?',
  context: 'I’ve had dark hair forever. Thinking about trying something a little warmer.',
  image: '/images/jules-copper-hair-pair.webp', counts: [5, 12, 19, 53, 31], total: 120,
  myVote: null, feedLimit: 120, inFeed: false, isOwner: true, status: 'live', createdAt: '2026-11-24 12:00:00',
};
export const voted: Comparison = {
  id: 'maya-fringe', name: 'Maya', change: 'A curly fringe', description: 'Should I try a fringe?',
  image: '/images/maya-pair.png', counts: [3, 9, 16, 42, 20], total: 90,
  myVote: 1, feedLimit: 100, inFeed: true, isOwner: false, status: 'live',
};
export const next: Comparison = { ...voted, id: 'nina-shorter-hair', name: 'Nina', description: 'Should I go shorter?', image: '/images/nina-pair.png', myVote: null };
export function participation(hasLook = false): Participation {
  return { votesGiven: hasLook ? 20 : 10, opinionCounts: hasLook ? [1, 2, 3, 9, 5] : [0, 1, 2, 5, 2], unlocked: true, availableExtensions: hasLook ? 0 : 1,
    activeLook: hasLook ? { id: completed.id, feedLimit: 120, total: 120 } : null };
}
export function library(hasLook = false, blocked = false): Library {
  const now = new Date();
  const reset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
  return { comparisons: hasLook ? [completed] : [], monthlyLimit: 2, monthlyUsed: blocked ? 2 : hasLook ? 1 : 0,
    dailyUsed: hasLook ? 1 : 0, dailyLimit: 3, monthlyResetsAt: reset, nextPostAt: blocked ? reset : null, participation: participation(hasLook) };
}
