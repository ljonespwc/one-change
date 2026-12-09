import type { Comparison } from '../comparison';

// Isolated review data. These are illustrative totals, never real saved opinions.
// Preference keys deliberately have no mapping to the production -2…2 ratings.
export const choices = ['original', 'neither', 'edited'] as const;
export type Preference = typeof choices[number];
export const choiceLabels = { original: 'Original photo', neither: 'No preference', edited: 'Proposed change' };
const startingCounts = { original: 24, neither: 12, edited: 63 };
export function previewResults(choice: Preference) {
  const total = Object.values(startingCounts).reduce((sum, count) => sum + count, 0) + 1;
  return choices.map(key => {
    const count = startingCounts[key] + (choice === key ? 1 : 0);
    return { key, label: choiceLabels[key], percent: Math.round(count / total * 100) };
  });
}
const crop = { x: .5, y: .5, zoom: 1, width: 768, height: 1024 };
export const example: Comparison = {
  id: 'preference-maya', name: 'Maya', change: 'Copper curls', description: 'Should I try copper curls?',
  image: '', originalImage: '/images/marketing/20261128/maya-original.webp', editedImage: '/images/marketing/20261128/maya-proposed.webp',
  framing: { ratio: .75, original: crop, edited: crop }, counts: [0,0,0,0,0], total: 0, myVote: null,
};
