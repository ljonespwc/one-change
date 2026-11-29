import { json, summary, type CreatorEnv, type StoredComparison } from './creator';
import type { ReportAction, ReportCase, ReportDetail } from '../src/adminTypes';

export function isAdministrator(user: { email: string; emailVerified: boolean } | null | undefined) {
  return !!user?.emailVerified && ['lancecj@gmail.com', 'armonarani@gmail.com'].includes(user.email.trim().toLowerCase());
}

export async function reportQueue(env: CreatorEnv, url: URL) {
  const view = url.searchParams.get('view') || 'open';
  const offset = Number(url.searchParams.get('offset') || '0');
  if (!['open', 'resolved'].includes(view) || !Number.isSafeInteger(offset) || offset < 0) return json({ error: 'Choose a report view.' }, 400);
  const counts = await env.DB.prepare(`SELECT
    COALESCE(SUM(openCount>0),0) AS open, COALESCE(SUM(openCount=0),0) AS resolved,
    COALESCE(SUM(moderation_status='removed'),0) AS removed
    FROM (SELECT c.id,c.moderation_status,SUM(r.resolution='open') AS openCount
      FROM comparisons c JOIN reports r ON r.comparison_id=c.id GROUP BY c.id)`)
    .first<{open:number;resolved:number;removed:number}>();
  const rows = await env.DB.prepare(`SELECT c.id,c.name,c.description,c.status,c.moderation_status AS moderationStatus,c.review_version AS version,
      (SELECT id FROM reports WHERE comparison_id=c.id ORDER BY rowid DESC LIMIT 1) AS reviewThrough,
      u.email AS creatorEmail,COUNT(r.id) AS reportCount,SUM(r.resolution='open') AS openCount,
      MAX(r.created_at) AS lastReportedAt,json_group_array(DISTINCT r.reason) AS reasons,
      (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id)+(SELECT SUM(value) FROM json_each(c.baseline)) AS voteCount
    FROM comparisons c JOIN reports r ON r.comparison_id=c.id LEFT JOIN user u ON u.id=c.owner_id
    GROUP BY c.id HAVING ${view === 'open' ? 'openCount>0' : 'openCount=0'}
    ORDER BY MAX(r.rowid) DESC LIMIT 25 OFFSET ?`).bind(offset)
    .all<Omit<ReportCase,'reasons'> & {reasons:string}>();
  const total = counts?.[view as 'open'|'resolved'] ?? 0;
  return json({ cases: rows.results.map(row=>({...row,reasons:JSON.parse(row.reasons)})), counts: counts ?? {open:0,resolved:0,removed:0}, total, offset, hasMore:offset+rows.results.length<total });
}

export async function reportDetail(env: CreatorEnv, id: string) {
  const item = await env.DB.prepare(`SELECT c.*,u.email AS creatorEmail FROM comparisons c LEFT JOIN user u ON u.id=c.owner_id
    WHERE c.id=? AND EXISTS(SELECT 1 FROM reports WHERE comparison_id=c.id)`).bind(id)
    .first<StoredComparison & {creatorEmail:string|null}>();
  if (!item) return json({ error: 'This report could not be found.' }, 404);
  const [comparison,reports,actions] = await Promise.all([
    summary(env,item),
    env.DB.prepare(`SELECT r.id,r.reason,u.email AS reporterEmail,r.created_at AS createdAt,r.resolution,r.reviewed_at AS reviewedAt
      FROM reports r LEFT JOIN user u ON u.id=r.user_id WHERE r.comparison_id=? ORDER BY r.rowid DESC`).bind(id).all<ReportDetail['reports'][number]>(),
    env.DB.prepare(`SELECT a.id,a.action,a.created_at AS createdAt,u.email AS adminEmail FROM report_actions a JOIN user u ON u.id=a.admin_id
      WHERE a.comparison_id=? ORDER BY a.rowid DESC`).bind(id).all<ReportDetail['actions'][number]>(),
  ]);
  return json({ comparison, creatorEmail:item.creatorEmail, version:item.review_version, reviewThrough:reports.results[0].id, reports:reports.results, actions:actions.results } satisfies ReportDetail);
}

export async function reviewReport(request: Request, env: CreatorEnv, id: string, adminId: string) {
  const raw = await request.text();
  if (raw.length > 1024) return json({ error: 'Check the review action and try again.' }, 400);
  let body: {action?:unknown;version?:unknown;reviewThrough?:unknown};
  try { body = JSON.parse(raw); } catch { return json({error:'Check the review action and try again.'},400); }
  if (!body || !['dismiss','remove','restore'].includes(String(body.action)) || !Number.isSafeInteger(body.version) || Number(body.version)<0 || typeof body.reviewThrough!=='string')
    return json({ error: 'Check the review action and try again.' }, 400);
  const action = body.action as ReportAction;
  const anchor = await env.DB.prepare('SELECT rowid AS position FROM reports WHERE id=? AND comparison_id=?').bind(body.reviewThrough,id).first<{position:number}>();
  if (!anchor) return json({error:'Refresh this report before taking action.'},409);
  const actionId = crypto.randomUUID();
  const results = await env.DB.batch([
    // Only a review of the current version can change anything; concurrent tabs get a conflict.
    env.DB.prepare(`INSERT INTO report_actions(id,comparison_id,admin_id,action)
      SELECT ?,id,?,? FROM comparisons WHERE id=? AND review_version=?`)
      .bind(actionId,adminId,action,id,body.version),
    env.DB.prepare(`UPDATE comparisons SET review_version=review_version+1,
      moderation_status=CASE WHEN ?='remove' THEN 'removed' WHEN ?='restore' THEN 'visible' ELSE moderation_status END
      WHERE id=? AND EXISTS(SELECT 1 FROM report_actions WHERE id=?)`).bind(action,action,id,actionId),
    // Reports submitted after the displayed snapshot stay open for the next review.
    env.DB.prepare(`UPDATE reports SET resolution=?,reviewed_at=CURRENT_TIMESTAMP,reviewed_by=?
      WHERE comparison_id=? AND resolution='open' AND rowid<=? AND EXISTS(SELECT 1 FROM report_actions WHERE id=?)`)
      .bind(action==='remove'?'removed':'dismissed',adminId,id,anchor.position,actionId),
  ]);
  if (!results[0].meta.changes) return json({error:'This report was updated in another tab. Refresh it before taking action.'},409);
  return reportDetail(env,id);
}
