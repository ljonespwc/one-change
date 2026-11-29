export type BudgetEnv = { BILLING_MODE?: string; AI_TEST_BUDGET_USD?: string; AI_DAILY_BUDGET_USD?: string };
// Tests retain their lifetime ceiling; live use resets at midnight in Vancouver.
export function budgetWindow(env: BudgetEnv, now = new Date()) {
  if (env.BILLING_MODE !== 'live') return { since: '1970-01-01 00:00:00', limit: Math.floor(Math.min(10, Math.max(0, Number(env.AI_TEST_BUDGET_USD) || 0)) * 1e6) };
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Vancouver', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map(p => [p.type, p.value]));
  const atEight = new Date(`${parts.year}-${parts.month}-${parts.day}T08:00:00Z`);
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Vancouver', hour: '2-digit', hourCycle: 'h23' }).format(atEight));
  const start = new Date(atEight.getTime() - hour * 3600000);
  return { since: start.toISOString().slice(0,19).replace('T',' '), limit: Math.floor(Math.min(25, Math.max(0, Number(env.AI_DAILY_BUDGET_USD) || 0)) * 1e6) };
}
export const budgetUsage = "SELECT COALESCE(SUM(cost_micros),0) FROM generation_jobs WHERE created_at>=? OR status IN ('queued','running')";
