import type { Participation } from '../src/comparison';

export async function participation(db: D1Database, userId: string): Promise<Participation> {
  const [account, active] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS votesGiven,
      COALESCE(SUM(v.rating=-1),0) AS original,
      COALESCE(SUM(v.rating=0),0) AS neutral, COALESCE(SUM(v.rating=1),0) AS proposed,
      COALESCE((SELECT spent_votes FROM participation WHERE user_id=?),0) AS spentVotes,
      EXISTS(SELECT 1 FROM participation WHERE user_id=? AND unlocked_at IS NOT NULL) AS unlocked
      FROM qualifying_votes q JOIN votes v ON v.user_id=q.user_id AND v.comparison_id=q.comparison_id
      WHERE q.user_id=?`)
      .bind(userId,userId,userId).first<{votesGiven:number;spentVotes:number;unlocked:number;original:number;neutral:number;proposed:number}>(),
    db.prepare(`SELECT c.id,c.feed_limit AS feedLimit,
      (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id)+(SELECT SUM(value) FROM json_each(c.baseline)) AS total
      FROM comparisons c WHERE owner_id=? AND status='live' AND moderation_status='visible'`).bind(userId).first<{id:string;feedLimit:number;total:number}>(),
  ]);
  const votesGiven=account?.votesGiven ?? 0;
  return { votesGiven, opinionCounts:[account?.original ?? 0,account?.neutral ?? 0,account?.proposed ?? 0], unlocked:!!account?.unlocked, progressToNextTarget:Math.max(0,votesGiven-(account?.spentVotes ?? 0))%5, activeLook:active };
}
