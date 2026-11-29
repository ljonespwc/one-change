import type { AdminAnalytics, ActivityMetric, ActivityCounts } from '../src/adminTypes';

// Vancouver has used UTC-07:00 year-round since March 2026, before launch.
// Match generationBudget.ts without depending on the host's tzdb version.
// https://news.gov.bc.ca/releases/2026AG0013-000209
const timezone = 'Etc/GMT+7';
const dayMs = 86_400_000;
const offsetMs = 7 * 3_600_000;
const empty = (): ActivityCounts => ({ accounts: 0, votes: 0, uploads: 0, purchases: 0 });
const dateLabel = (date: Date) => new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
const midnight = (date: string) => Date.parse(`${date}T07:00:00Z`) / 1000;

export async function adminAnalytics(env: { DB: D1Database }, url: URL, now = new Date()) {
  const range = url.searchParams.get('days') || '30';
  if (!['7', '30', '90'].includes(range)) return Response.json({ error: 'Choose 7, 30 or 90 days.' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  const days = Number(range) as 7 | 30 | 90;
  const today = dateLabel(now), anchor = Date.parse(`${today}T12:00:00Z`);
  const label = (offset: number) => new Date(anchor + offset * dayMs).toISOString().slice(0, 10);
  const end = now.getTime() / 1000;
  const from = label(1 - days), previousFrom = label(1 - days * 2);
  const daily = Array.from({ length: days }, (_, index) => ({ date: label(1 - days + index), ...empty() }));
  const periods = [
    { key: 'current', start: midnight(from), end },
    { key: 'previous', start: midnight(previousFrom), end: midnight(from) },
    { key: 'total', start: 0, end },
    ...daily.map(day => ({ key: day.date, start: midnight(day.date), end: Math.min(end, midnight(new Date(Date.parse(`${day.date}T12:00:00Z`) + dayMs).toISOString().slice(0, 10))) })),
  ];
  // These are application records, not client analytics events. In particular,
  // vote edits keep created_at, baseline votes are never included, and paid
  // sandbox sessions cannot become purchases merely by switching billing mode.
  const rows = await env.DB.prepare(`WITH activity(metric, at, actor) AS (
    SELECT 'accounts', CASE WHEN typeof(createdAt) IN ('integer','real')
      THEN createdAt / 1000.0 ELSE unixepoch(createdAt) END, id FROM user WHERE emailVerified=1
    UNION ALL SELECT 'votes', unixepoch(created_at), user_id FROM votes
    UNION ALL SELECT 'uploads', unixepoch(created_at), owner_id FROM comparisons WHERE owner_id IS NOT NULL AND is_seed=0
    UNION ALL SELECT 'purchases', unixepoch(paid_at), user_id FROM test_purchases WHERE status='paid' AND session_id GLOB 'cs_live_*'
  ) SELECT json_extract(p.value,'$.key') AS period, a.metric, COUNT(*) AS count, COUNT(DISTINCT a.actor) AS actors
    FROM activity a JOIN json_each(?) p ON a.at>=json_extract(p.value,'$.start') AND a.at<json_extract(p.value,'$.end')
    GROUP BY period,a.metric`).bind(JSON.stringify(periods)).all<{ period: string; metric: ActivityMetric; count: number; actors: number }>();
  const summary = { current: empty(), previous: empty(), total: empty() };
  let voters = 0;
  for (const row of rows.results) {
    if (row.period === 'current' || row.period === 'previous' || row.period === 'total') summary[row.period][row.metric] = row.count;
    else {
      const day = daily.find(item => item.date === row.period);
      if (day) day[row.metric] = row.count;
    }
    if (row.period === 'current' && row.metric === 'votes') voters = row.actors;
  }
  return Response.json({ days, timezone, from, through: today, updatedAt: now.toISOString(), ...summary, voters, daily } satisfies AdminAnalytics,
    { headers: { 'Cache-Control': 'no-store' } });
}
