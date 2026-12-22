import { campaignKeys, safeCampaignValue } from './acquisition.ts';
import { safePath, type AnalyticsProperties } from './analyticsPolicy.ts';

export type MeasurementContext = {
  properties: AnalyticsProperties; sourcePath: string; disabled?: boolean;
  distinctId?: string; sessionId?: string; testRun?: string;
  ads?: { enabled: true; fbc?: string; fbp?: string; userAgent?: string; ip?: string };
};
export const anonymousId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const metaCookie = /^fb\.[0-9]{1,2}\.[0-9]{13}\.[a-zA-Z0-9_-]{1,500}$/;
export const campaignPropertyKeys = ['first', 'visit'].flatMap(prefix => [...campaignKeys, 'share_purpose'].map(key => `${prefix}_${key}`));
/** Client metadata is untrusted, optional and never used for authentication. */
export function cleanMeasurementContext(raw: unknown): MeasurementContext {
  const clean: MeasurementContext = { properties: {}, sourcePath: '/' };
  if (!raw || typeof raw !== 'object') return clean;
  const value = raw as Record<string, unknown>;
  if (value.disabled === true) return { ...clean, disabled: true };
  if (typeof value.sourcePath === 'string') clean.sourcePath = safePath(value.sourcePath);
  for (const name of ['distinctId', 'sessionId'] as const) if (typeof value[name] === 'string' && anonymousId.test(value[name])) clean[name] = value[name];
  if (typeof value.testRun === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value.testRun)) clean.testRun = value.testRun;
  const properties = value.properties as Record<string, unknown> | undefined;
  if (properties && typeof properties === 'object') {
    for (const name of campaignPropertyKeys) if (safeCampaignValue(properties[name])) clean.properties[name] = properties[name];
    for (const name of ['has_context', 'is_replacement'] as const) if (typeof properties[name] === 'boolean') clean.properties[name] = properties[name];
    if (['upload', 'ai'].includes(String(properties.upload_method))) clean.properties.upload_method = String(properties.upload_method);
  }
  const ads = value.ads as Record<string, unknown> | undefined;
  if (ads && ads.enabled === true) {
    clean.ads = { enabled: true };
    for (const name of ['fbc', 'fbp'] as const) if (typeof ads[name] === 'string' && metaCookie.test(ads[name])) clean.ads[name] = ads[name];
  }
  return clean;
}
export const registrationEventId = (userId: string) => `registration:${userId}`;
export const publicationEventId = (userId: string, comparisonId: string) => `publish:${userId}:${comparisonId}`;

/** The Pixel sees the real browser URL. Never initialize it on an auth/private URL. */
export function pixelLocationIssue(raw: string): 'unsafe_location' | 'unexpected_parameter' | 'invalid_parameter' | undefined {
  try {
    const url = new URL(raw);
    if (url.hash || !(/^\/$/.test(url.pathname) || /^\/c\/[a-zA-Z0-9-]{1,80}$/.test(url.pathname) || ['/welcome', '/create'].includes(url.pathname))) return 'unsafe_location';
    for (const [key, value] of url.searchParams) {
      const campaignKey = campaignKeys.includes(key as typeof campaignKeys[number]);
      if (campaignKey && safeCampaignValue(value)) continue;
      if (key === 'fbclid' && /^[a-zA-Z0-9_-]{1,500}$/.test(value)) continue;
      if (key === 'view' && value === 'results' || key === 'via' && value === 'share' || key === 'share_purpose' && ['site', 'opinion', 'results'].includes(value)) continue;
      return campaignKey || ['fbclid', 'view', 'via', 'share_purpose'].includes(key) ? 'invalid_parameter' : 'unexpected_parameter';
    }
  } catch { return 'unsafe_location'; }
}
export function pixelSafeLocation(raw: string): boolean {
  return pixelLocationIssue(raw) === undefined;
}

// Facebook may append marketing fields after the destination was configured.
// Never add them to the Pixel allowlist. Only remove disposable tags from a
// recognized paid landing, and only when the entire remaining URL is safe.
export function cleanPaidLanding(raw: string) {
  const url = new URL(raw);
  const query = url.searchParams;
  if (url.hash || url.username || url.password || !/^\/(?:welcome|c\/[a-zA-Z0-9-]{1,80})?$/.test(url.pathname)) return;
  if (query.get('utm_source') !== 'fb' || query.get('utm_medium') !== 'paid_social') return;
  if (!['campaign_id', 'adset_id', 'ad_id'].every(key => /^\d{1,25}$/.test(query.get(key) || ''))) return;

  const extras = new Set<string>();
  for (const key of query.keys()) {
    if (campaignKeys.some(known => known === key)) continue;
    if (/^utm_[a-z0-9_]{1,48}$/.test(key) || ['mibextid', 'fb_source', 'fb_ref', 'campaign_tracking_group_id'].includes(key)) {
      extras.add(key);
    }
  }
  if (!extras.size) return;
  for (const key of extras) query.delete(key);
  if (!pixelSafeLocation(url.href)) return;
  const status = extras.has('utm_id')
    ? (extras.size === 1 ? 'removed_utm_id' : 'removed_utm_id_and_other_tags')
    : 'removed_other_marketing_tags';
  return { href: url.href, status } as const;
}
