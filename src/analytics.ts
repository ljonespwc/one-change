import type { PostHog } from 'posthog-js/dist/module.no-external';
import { createViewTracker, safePath, sanitizeEvent, type AnalyticsEvent, type AnalyticsProperties } from './analyticsPolicy';

type Config = { enabled: boolean; token?: string; environment?: string };
let client: PostHog | undefined;
let started = false, finished = false;
let pending: Array<(sdk: PostHog) => void> = [];
let account: string | null | undefined;
const viewChanged = createViewTracker();
const testRun = new URLSearchParams(location.search).get('analytics_test')?.match(/^[a-zA-Z0-9_-]{1,64}$/)?.[0];
function withClient(action: (sdk: PostHog) => void) {
  try {
    if (client) action(client);
    else if (!finished && pending.length < 100) pending.push(action);
  } catch { /* Analytics must never interrupt the product. */ }
}
export async function initAnalytics() {
  if (started) return;
  started = true;
  try {
    const config: Config = await fetch('/api/analytics/config', { signal: AbortSignal.timeout(4000) }).then(r => r.ok ? r.json() : { enabled: false });
    if (!config.enabled || !config.token) return;
    const { default: sdk } = await import('posthog-js/dist/module.no-external');
    sdk.init(config.token, {
      api_host: 'https://us.i.posthog.com', ui_host: 'https://us.posthog.com',
      autocapture: false, capture_pageview: false, capture_pageleave: false,
      capture_dead_clicks: false, capture_performance: false, capture_exceptions: false,
      enable_heatmaps: false, disable_session_recording: true, disable_surveys: true,
      advanced_disable_flags: true, advanced_disable_feature_flags: true,
      person_profiles: 'identified_only', persistence: 'localStorage',
      respect_dnt: true,
      debug: false,
      before_send: event => {
        if (!event) return null;
        event.properties = { ...event.properties,
          environment: config.environment || 'test', is_test: !!testRun || config.environment !== 'production',
          ...(testRun ? { test_run: testRun } : {}),
        };
        return sanitizeEvent(event);
      },
    });
    client = sdk;
    for (const action of pending) { try { action(sdk); } catch { /* Fail open. */ } }
  } catch { /* Blocked analytics or a failed config request never blocks the app. */ }
  finally { finished = true; pending = []; }
}
export function analyticsUser(userId: string | null) {
  if (account === userId) return;
  const previous = account;
  account = userId;
  withClient(sdk => {
    if (userId) sdk.identify(`oc_user_${userId}`);
    else if (previous || sdk.get_distinct_id()?.startsWith('oc_user_')) sdk.reset();
  });
}
export function track(event: AnalyticsEvent, properties: AnalyticsProperties = {}) {
  const path = safePath(location.href);
  const context = { ...properties, $current_url: location.origin + path, $pathname: path.split('?')[0] };
  withClient(sdk => { sdk.capture(event, context); });
}
export function pageview(screen: string, properties: AnalyticsProperties = {}) {
  if (viewChanged(screen, location.href)) track('$pageview', { ...properties, screen });
}
export function signInSent(method: string) {
  try { localStorage.setItem('one-change-analytics-sign-in', String(Date.now())); } catch { /* Optional storage. */ }
  track('sign_in_email_sent', { method });
}
export function signedInAnalytics(userId: string) {
  analyticsUser(userId);
  try {
    const startedAt = Number(localStorage.getItem('one-change-analytics-sign-in'));
    if (startedAt > 0 && Date.now() - startedAt < 30 * 60_000) {
      track('sign_in_completed', { $insert_id: `signin:${userId}:${startedAt}` });
      localStorage.removeItem('one-change-analytics-sign-in');
    }
  } catch { /* Optional storage. */ }
}
