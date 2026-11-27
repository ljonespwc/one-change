import type { Participation } from '../src/comparison';

export async function participation(db: D1Database, userId: string): Promise<Participation> {
  const [account, active] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS votesGiven,
      COALESCE(SUM(v.rating=-2),0) AS undo, COALESCE(SUM(v.rating=-1),0) AS notQuite,
      COALESCE(SUM(v.rating=0),0) AS tossUp, COALESCE(SUM(v.rating=1),0) AS intoIt,
      COALESCE(SUM(v.rating=2),0) AS theOne,
      COALESCE((SELECT spent_votes FROM participation WHERE user_id=?),0) AS spentVotes,
      EXISTS(SELECT 1 FROM participation WHERE user_id=? AND unlocked_at IS NOT NULL) AS unlocked
      FROM qualifying_votes q JOIN votes v ON v.user_id=q.user_id AND v.comparison_id=q.comparison_id
      WHERE q.user_id=?`)
      .bind(userId,userId,userId).first<{votesGiven:number;spentVotes:number;unlocked:number;undo:number;notQuite:number;tossUp:number;intoIt:number;theOne:number}>(),
    db.prepare(`SELECT c.id,c.feed_limit AS feedLimit,
      (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id)+(SELECT SUM(value) FROM json_each(c.baseline)) AS total
      FROM comparisons c WHERE owner_id=? AND status='live' AND moderation_status='visible'`).bind(userId).first<{id:string;feedLimit:number;total:number}>(),
  ]);
  const votesGiven=account?.votesGiven ?? 0;
  return { votesGiven, opinionCounts:[account?.undo ?? 0,account?.notQuite ?? 0,account?.tossUp ?? 0,account?.intoIt ?? 0,account?.theOne ?? 0], unlocked:!!account?.unlocked, availableExtensions:Math.floor(Math.max(0,votesGiven-(account?.spentVotes ?? 0))/10), activeLook:active };
}

export async function extendFeed(db: D1Database, userId: string, id: string, expectedLimit:number) {
  // The single guarded update and database trigger spend credit atomically, even across devices.
  const result=await db.prepare(`UPDATE comparisons SET feed_limit=feed_limit+10
    WHERE id=? AND owner_id=? AND status='live' AND moderation_status='visible' AND feed_limit<200 AND feed_limit=?
    AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=?)-COALESCE((SELECT spent_votes FROM participation WHERE user_id=?),0)>=10`)
    .bind(id,userId,expectedLimit,userId,userId).run();
  return { changed:result.meta.changes>0, participation:await participation(db,userId) };
}
