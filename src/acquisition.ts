/** Campaign metadata only: no arbitrary queries, click IDs, auth tokens or referrers. */
export const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'campaign_id', 'adset_id', 'ad_id', 'placement', 'site_source_name'] as const;
export type Acquisition = Record<string, string>;
type StoredVisit = { at: number; values: Acquisition };
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
const key = 'onechange-acquisition-v1';
const visitLifetime = 30 * 60_000, firstLifetime = 90 * 24 * 60 * 60_000;
export function safeCampaignValue(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,119}$/.test(value);
}
export function acquisitionFromUrl(raw: string): Acquisition {
  const values: Acquisition = {};
  try {
    const url = new URL(raw);
    for (const name of campaignKeys) {
      const value = url.searchParams.get(name);
      if (safeCampaignValue(value)) values[name] = value;
    }
    // Generated sharing links deliberately carry no paid campaign parameters.
    if (url.searchParams.get('via') === 'share') {
      for (const name of campaignKeys) delete values[name];
      values.utm_source = 'share'; values.utm_medium = 'organic';
      const purpose = url.searchParams.get('share_purpose');
      if (purpose && ['opinion', 'results', 'site'].includes(purpose)) values.share_purpose = purpose;
    }
  } catch { /* Invalid entry URL carries no attribution. */ }
  return values;
}
function read(storage: StorageLike | undefined, now: number, lifetime: number): StoredVisit | null {
  try {
    const found = JSON.parse(storage?.getItem(key) || 'null');
    if (!found || !Number.isFinite(found.at) || found.at > now || now - found.at >= lifetime || !found.values || typeof found.values !== 'object') return null;
    const values: Acquisition = {};
    for (const name of [...campaignKeys, 'share_purpose']) {
      if (safeCampaignValue(found.values[name])) values[name] = found.values[name];
    }
    return { at: found.at, values };
  } catch { return null; }
}
function write(storage: StorageLike | undefined, visit: StoredVisit) {
  try { storage?.setItem(key, JSON.stringify(visit)); } catch { /* Storage is optional. */ }
}
export function captureAcquisition(raw: string, persistent?: StorageLike, session?: StorageLike, now = Date.now()) {
  const incoming = acquisitionFromUrl(raw), previous = read(session, now, visitLifetime);
  const hasIncoming = Object.keys(incoming).length > 0;
  const sameEntry = previous && JSON.stringify(previous.values) === JSON.stringify(incoming);
  const visit = previous && (!hasIncoming || sameEntry) ? previous : { at: now, values: incoming };
  const first = read(persistent, now, firstLifetime) || { at: now, values: incoming };
  write(persistent, first); write(session, { ...visit, at: now });
  const properties: Acquisition = {};
  for (const [prefix, entry] of [['first', first], ['visit', visit]] as const) {
    properties[`${prefix}_utm_source`] = entry.values.utm_source || 'direct';
    for (const [name, value] of Object.entries(entry.values)) properties[`${prefix}_${name}`] = value;
  }
  return { properties, sharedEntry: incoming.utm_source === 'share' && !sameEntry, sharePurpose: incoming.share_purpose || undefined };
}
export function sharingUrl(origin: string, id?: string, purpose = 'site') {
  const url = new URL(id ? `/c/${encodeURIComponent(id)}` : '/', origin);
  if (purpose === 'results') url.searchParams.set('view', 'results');
  url.searchParams.set('via', 'share'); url.searchParams.set('share_purpose', purpose);
  return url.href;
}
