import { campaignKeys, safeCampaignValue } from './acquisition.ts';
/** Explicit product analytics only. Never send form content, titles or auth URLs. */
export const analyticsEvents = [
  'photos_visible', 'visit_engaged', 'pixel_diagnostic',
  '$pageview', '$identify', 'homepage_started', 'guest_opinion_selected',
  'sign_in_viewed', 'sign_in_email_sent', 'sign_in_completed', 'registration_completed', 'profile_viewed', 'profile_completed',
  'opinion_saved', 'opinion_updated', 'change_skipped', 'upload_step_viewed',
  'upload_step_completed', 'upload_suggestion_selected', 'change_published',
  'results_group_selected', 'share_completed', 'shared_link_opened',
  'milestone_viewed', 'milestone_action',
] as const;
export type AnalyticsEvent = typeof analyticsEvents[number];
export type AnalyticsProperties = Record<string, string | number | boolean>;
export const pixelStatuses = [
  'test_traffic', 'disabled', 'region_ineligible', 'browser_disabled', 'missing_id',
  'unsafe_location', 'unexpected_parameter', 'invalid_parameter', 'unsafe_referrer',
  'removed_utm_id', 'removed_utm_id_and_other_tags', 'removed_other_marketing_tags',
  'script_requested', 'script_ready',
  'script_error', 'script_timeout', 'handler_missing', 'init_error',
] as const;
export type PixelStatus = typeof pixelStatuses[number];
export const visitSeconds = [3, 5, 10] as const;

const allowed = new Set([
  'token', 'distinct_id', '$anon_distinct_id', '$device_id', '$session_id', '$window_id',
  '$insert_id', '$lib', '$lib_version', '$browser', '$browser_version', '$os',
  '$os_version', '$device_type', '$screen_height', '$screen_width',
  '$viewport_height', '$viewport_width', '$is_identified', '$process_person_profile',
  '$current_url', '$pathname', '$host', '$referring_domain',
  'environment', 'is_test', 'test_run', 'screen', 'signed_in', 'comparison_id', 'visible_seconds', 'pixel_status',
  'source', 'method', 'step', 'has_context', 'used_suggestion', 'is_replacement',
  'purpose', 'dimension', 'milestone', 'action', 'guest_vote_count', 'votes_given', 'own_change', 'upload_method',
  ...['first', 'visit'].flatMap(prefix => [...campaignKeys, 'share_purpose'].map(key => `${prefix}_${key}`)),
]);
export function safePath(raw: string): string {
  try {
    const url = new URL(raw, 'https://onechange.me');
    if (/^\/(?:c|your-comparisons)\/[a-zA-Z0-9-]{1,80}$/.test(url.pathname)) {
      return url.pathname + (url.pathname.startsWith('/c/') && url.searchParams.get('view') === 'results' ? '?view=results' : '');
    }
    return ['/', '/welcome', '/create', '/your-comparisons', '/account', '/contact'].includes(url.pathname) ? url.pathname : '/other';
  } catch { return '/other'; }
}
export function sanitizeProperties(properties: Record<string, unknown>): AnalyticsProperties {
  const clean: AnalyticsProperties = {};
  for (const [key, value] of Object.entries(properties)) {
    if (!allowed.has(key) || !['string', 'number', 'boolean'].includes(typeof value)) continue;
    if (key === 'pixel_status' && !pixelStatuses.some(status => status === value)) continue;
    if (key === 'visible_seconds' && !visitSeconds.some(seconds => seconds === value)) continue;
    if (typeof value === 'string' && value.length > 200) continue;
    if (/^(first|visit)_/.test(key) && !safeCampaignValue(value)) continue;
    if (key === 'token' && !/^phc_[a-zA-Z0-9]+$/.test(String(value))) continue;
    if (key === '$current_url') {
      try { const url = new URL(String(value)); clean[key] = url.origin + safePath(url.href); } catch { /* Omit malformed URL. */ }
    } else if (key === '$pathname') clean[key] = safePath(String(value)).split('?')[0];
    else clean[key] = value as string | number | boolean;
  }
  clean.$geoip_disable = true;
  return clean;
}

export function sanitizeEvent<T extends { event: string; properties: Record<string, unknown>; $set?: unknown; $set_once?: unknown }>(event: T): T | null {
  if (!analyticsEvents.includes(event.event as AnalyticsEvent)) return null;
  event.properties = sanitizeProperties(event.properties);
  if (event.event === 'pixel_diagnostic') {
    // A suppression reason is sufficient, even when the SDK adds navigation metadata.
    delete event.properties.$current_url;
    delete event.properties.$pathname;
    delete event.properties.$referring_domain;
  }
  // Automatic person properties can also appear at the event root.
  delete event.$set;
  delete event.$set_once;
  return event;
}

/** React effects may repeat; a genuine visit after another screen still counts. */
export function createViewTracker() {
  let last = '';
  return (screen: string, path: string) => {
    const key = `${screen}:${safePath(path)}`;
    if (key === last) return false;
    last = key;
    return true;
  };
}
