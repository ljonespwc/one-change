export type BudgetEnv = { BILLING_MODE?: string; AI_TEST_BUDGET_USD?: string; AI_DAILY_BUDGET_USD?: string };
// Tests retain their lifetime ceiling; live use resets at midnight in Vancouver.
export function budgetWindow(env: BudgetEnv, now = new Date()) {
  if (env.BILLING_MODE !== 'live') return { since: '1970-01-01 00:00:00', limit: Math.floor(Math.min(10, Math.max(0, Number(env.AI_TEST_BUDGET_USD) || 0)) * 1e6) };
  // Vancouver adopted permanent UTC-07:00 in March 2026. Use the business
  // offset explicitly: development and hosted runtimes can ship different tzdbs.
  // https://news.gov.bc.ca/releases/2026AG0013-000209
  const offset = 7 * 3600000, day = 24 * 3600000;
  const start = new Date(Math.floor((now.getTime() - offset) / day) * day + offset);
  return { since: start.toISOString().slice(0,19).replace('T',' '), limit: Math.floor(Math.min(25, Math.max(0, Number(env.AI_DAILY_BUDGET_USD) || 0)) * 1e6) };
}
export const budgetUsage = "SELECT COALESCE(SUM(cost_micros),0) FROM generation_jobs WHERE COALESCE(started_at,created_at)>=? OR status IN ('queued','running')";
