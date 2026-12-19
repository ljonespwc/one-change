import { readResponse, type Comparison, type Library } from './comparison.ts';

// The server excludes saved votes. Only local Repeat voting needs to
// exclude previously displayed pairs. Pending guest votes always count.
export function feedQuery(guest: {id: string}[], recent: string[], previewSeen?: string[]) {
  const excluded = new Set([...(previewSeen ?? []), ...guest.map(choice => choice.id)]);
  const query = new URLSearchParams({ seen: [...excluded].join(','), recent: recent.join(',') });
  if (previewSeen) query.set('preview', '1');
  return query;
}

export function canResume(pair: Comparison, guest: {id: string}[]) {
  return !pair.isOwner && pair.myVote === null && pair.status !== 'retired'
    && pair.moderationStatus !== 'removed' && pair.inFeed !== false
    && !guest.some(choice => choice.id === pair.id);
}

// One in-memory list per account. Share overlapping reads, refresh on each
// visit and discard this instance on sign-out, publication or closure.
export function comparisonLibrary() {
  let current: Library | null = null;
  let pending: Promise<Library> | null = null;
  return {
    get current() { return current; },
    load() {
      pending ??= fetch('/api/my-comparisons').then(response => {
        if (response.status === 401 || response.status === 403) current = null;
        return readResponse<Library>(response);
      }).then(value => current = value).finally(() => { pending = null; });
      return pending;
    },
  };
}
