export type AudienceRow = { group: string; rating: number; count: number };
export type AudienceGroup = { label: string; counts: number[]; total: number };
export type AudienceView = { status: 'ready' | 'waiting' | 'empty'; groups: AudienceGroup[] };
export type Audience = Record<'gender' | 'age', AudienceView>;

export type TimedVote = { rating: number; responseMs: number };
export type VoteTiming = { count: number; medianMs: number };
export type TimingResults = VoteTiming & {
  choices: (VoteTiming | null)[];
  ranges: number[];
};

// The overall median is computed from every timed vote, never from the three medians.
export function timingResults(rows: TimedVote[]): TimingResults | undefined {
  if (rows.length < 20) return undefined;
  const choices: number[][] = [[], [], []];
  const ranges = [0, 0, 0, 0];
  const all = rows.map(({rating, responseMs}) => {
    choices[rating + 1].push(responseMs);
    ranges[responseMs < 1000 ? 0 : responseMs < 2000 ? 1 : responseMs < 5000 ? 2 : 3]++;
    return responseMs;
  });
  function summary(values: number[]): VoteTiming {
    values.sort((a,b) => a - b);
    const count = values.length;
    const mid = Math.floor(count / 2);
    return { count, medianMs: count % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2 };
  }
  return { ...summary(all), choices: choices.map(values => values.length >= 10 ? summary(values) : null), ranges };
}

export function audienceView(rows: AudienceRow[], minimum = 10): AudienceView {
  const groups = new Map<string, AudienceGroup>();
  for (const row of rows) {
    if (!row.count) continue;
    const group = groups.get(row.group) || { label: row.group, counts: [0, 0, 0], total: 0 };
    group.counts[row.rating + 1] += row.count;
    group.total += row.count;
    groups.set(row.group, group);
  }
  if (!groups.size) return { status: 'empty', groups: [] };
  // Suppress the whole dimension when any populated group is small. Showing
  // the other groups beside the public total would expose it by subtraction.
  if ([...groups.values()].some(group => group.total < minimum)) return { status: 'waiting', groups: [] };
  return { status: 'ready', groups: [...groups.values()].sort((a, b) => b.total - a.total || a.label.localeCompare(b.label)) };
}

export function resultSummary(counts: number[]) {
  const total = counts.reduce((sum, value) => sum + value, 0);
  const positive = counts[2], negative = counts[0], neutral = counts[1];
  const title = !total ? 'Waiting for the first vote.'
    : total < 10 ? 'First impressions are rolling in.'
    : counts.filter(value => value === Math.max(...counts)).length > 1 ? 'It’s a split decision.'
    : neutral > positive && neutral > negative ? 'No preference leads.'
    : positive > total / 2 ? 'More people prefer the proposed change.'
    : negative > total / 2 ? 'More people prefer the original photo.'
    : 'Opinions are mixed.';
  return { total, positive, negative, neutral, title };
}
