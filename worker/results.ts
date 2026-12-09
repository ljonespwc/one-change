import { postingAvailability } from './milestones';
import { audienceView, type AudienceRow } from '../src/resultMath';
import { json, summary, type CreatorEnv, type StoredComparison } from './creator';

export async function creatorResults(env: CreatorEnv, id: string, userId: string, postingEnabled = false) {
  const item = await env.DB.prepare('SELECT * FROM comparisons WHERE id=? AND owner_id=?').bind(id, userId).first<StoredComparison>();
  if (!item) return json({ error: 'This change isn’t in your results.' }, 404);
  const [comparison, ...rows] = await Promise.all([
    summary(env, item, userId),
    ...['gender', 'age_range', 'personal_style'].map(column => env.DB.prepare(`SELECT COALESCE(NULLIF(p.${column},''),'Not shared') AS "group",v.rating,COUNT(*) AS count FROM votes v LEFT JOIN profiles p ON p.user_id=v.user_id WHERE v.comparison_id=? GROUP BY 1,v.rating`).bind(id).all<AudienceRow>()),
  ]);
  const baseline = JSON.parse(item.baseline) as number[];
  const views = rows.map(row => audienceView([...row.results, ...baseline.map((count, index) => ({ group: 'Not shared', rating: index - 1, count }))]));
  return json({ comparison, posting: await postingAvailability(env.DB,userId,postingEnabled), audience: { gender: views[0], age: views[1], style: views[2] } });
}
