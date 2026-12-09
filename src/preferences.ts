// Stored preferences: -1 original, 0 no preference, 1 proposed change.
export const preferenceLabels = ['Original photo', 'No preference', 'Proposed change'] as const;
export const preferenceKeys = ['original', 'neither', 'edited'] as const;
export type Preference = typeof preferenceKeys[number];
export function validPreference(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= -1 && value <= 1;
}
// Whole percentages always add to 100, including equal thirds. Empty results stay zero.
export function preferencePercentages(counts: readonly number[]): number[] {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (!total) return counts.map(() => 0);
  const exact = counts.map(count => count / total * 100);
  const rounded = exact.map(Math.floor);
  const order = exact.map((value, index) => ({ index, fraction: value - rounded[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (let left = 100 - rounded.reduce((sum, value) => sum + value, 0), i = 0; i < left; i++) rounded[order[i].index]++;
  return rounded;
}
