import { summary, type CreatorEnv, type StoredComparison } from './creator';
import { publicationAllowance } from './allowance';
import { participation } from './participation';
import type { MilestoneNotice, PostingAvailability } from '../src/milestones';

export async function postingAvailability(db: D1Database, userId: string, postingEnabled: boolean): Promise<PostingAvailability> {
  const dates = await db.prepare('SELECT created_at FROM comparisons WHERE owner_id=?').bind(userId).all<{created_at:string}>();
  return { postingEnabled, nextPostAt: publicationAllowance(dates.results.map(row => row.created_at)).nextPostAt };
}

export async function claimMilestone(env: CreatorEnv, userId: string, postingEnabled: boolean): Promise<MilestoneNotice | null> {
  const posting = await postingAvailability(env.DB, userId, postingEnabled);
  // Defer the first-upload invitation until this account can actually publish.
  if (posting.postingEnabled && !posting.nextPostAt) {
    const unlocked = await env.DB.prepare(`UPDATE participation SET unlock_shown_at=CURRENT_TIMESTAMP
      WHERE user_id=? AND unlocked_at IS NOT NULL AND unlock_shown_at IS NULL
      AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=?)>=10
      AND NOT EXISTS(SELECT 1 FROM comparisons WHERE owner_id=?) RETURNING user_id`)
      .bind(userId,userId,userId).first();
    if (unlocked) return {milestone:{kind:'unlock'}, participation:await participation(env.DB,userId)};
  }
  const completed = await env.DB.prepare(`UPDATE comparisons SET completion_shown_at=CURRENT_TIMESTAMP
    WHERE owner_id=? AND status='live' AND moderation_status='visible' AND completion_shown_at IS NULL
    AND feed_limit <= (SELECT COUNT(*) FROM votes WHERE comparison_id=comparisons.id)
      + COALESCE((SELECT SUM(value) FROM json_each(comparisons.baseline)),0)
    RETURNING id`).bind(userId).first<{id:string}>();
  if (!completed) return null;
  const item = await env.DB.prepare("SELECT * FROM comparisons WHERE id=? AND owner_id=? AND status='live' AND moderation_status='visible'").bind(completed.id,userId).first<StoredComparison>();
  if (!item) return null;
  const [comparison, progress] = await Promise.all([summary(env,item,userId), participation(env.DB,userId)]);
  return {milestone:{kind:'complete',item:comparison,...posting},participation:progress};
}
