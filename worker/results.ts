import { postingAvailability } from './milestones';
import { audienceView, timingResults, type AudienceRow, type TimedVote } from '../src/resultMath';
import { json, summary, type CreatorEnv, type StoredComparison } from './creator';

export async function creatorResults(env: CreatorEnv, id: string, userId: string, postingEnabled = false) {
  const item = await env.DB.prepare('SELECT * FROM comparisons WHERE id=? AND owner_id=?').bind(id, userId).first<StoredComparison>();
  if (!item) return json({ error: 'This change isn’t in your results.' }, 404);
  const [comparison, timed, ...rows] = await Promise.all([
    summary(env, item, userId),
    env.DB.prepare('SELECT rating, response_ms AS responseMs FROM votes WHERE comparison_id=? AND response_ms IS NOT NULL')
      .bind(id).all<TimedVote>(),
    ...['gender', 'age_range'].map(column => env.DB.prepare(`SELECT COALESCE(NULLIF(p.${column},''),'Not shared') AS "group",v.rating,COUNT(*) AS count FROM votes v LEFT JOIN profiles p ON p.user_id=v.user_id WHERE v.comparison_id=? GROUP BY 1,v.rating`).bind(id).all<AudienceRow>()),
  ]);
  const baseline = JSON.parse(item.baseline) as number[];
  const views = rows.map(row => audienceView([...row.results, ...baseline.map((count, index) => ({ group: 'Not shared', rating: index - 1, count }))]));
  return json({ comparison, timing: timingResults(timed.results), posting: await postingAvailability(env.DB,userId,postingEnabled), audience: { gender: views[0], age: views[1] } });
}
