export type AnalyticsEnv = { POSTHOG_PROJECT_TOKEN?: string; ANALYTICS_ENVIRONMENT?: string; LOCAL_EMAIL?: string };
/** The project token is public and write-only; no personal/read API key goes here. */
export function analyticsConfig(request: Request, env: AnalyticsEnv) {
  const host = new URL(request.url).hostname;
  const environment = env.ANALYTICS_ENVIRONMENT;
  const allowed = environment === 'production' ? host === 'onechange.me'
    : environment === 'staging' ? host === 'one-change-staging.lancecj-github.workers.dev'
    : environment === 'test' && env.LOCAL_EMAIL === 'true' && ['localhost', '127.0.0.1'].includes(host);
  return allowed && /^phc_[a-zA-Z0-9]+$/.test(env.POSTHOG_PROJECT_TOKEN || '')
    ? { enabled: true, token: env.POSTHOG_PROJECT_TOKEN, environment }
    : { enabled: false };
}
