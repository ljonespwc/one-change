import { participation } from './participation';
import { publicationAllowance } from './allowance';
import type {BillingEnv} from './billing';
import type { Framing } from '../src/comparison';

export interface CreatorEnv extends BillingEnv { DB: D1Database; IMAGES: R2Bucket }
export interface StoredComparison {
  id: string; name: string; change: string; description: string; context: string; image: string;
  baseline: string; position: number; owner_id: string | null; status: 'live' | 'retired';
  is_seed: number; feed_limit:number; moderation_status:'visible'|'removed'; review_version:number;
  created_at: string; framing: string | null; original_key: string | null; edited_key: string | null;
  test_purchase_id:string|null;
}
export const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

// These counts use the existing (comparison_id, rating) index. Keep the
// viewer lookup separate so zero (No preference) stays distinct from null.
const voteFields = `
  (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id AND rating=-1) AS originalVotes,
  (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id AND rating=0) AS neutralVotes,
  (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id AND rating=1) AS proposedVotes,
  (SELECT rating FROM votes WHERE comparison_id=c.id AND user_id=?) AS myVote`;
type VoteFields = { originalVotes: number; neutralVotes: number; proposedVotes: number; myVote: number | null };

function withCounts(item: StoredComparison & VoteFields) {
  const counts = JSON.parse(item.baseline) as number[];
  counts[0] += item.originalVotes;
  counts[1] += item.neutralVotes;
  counts[2] += item.proposedVotes;
  return { ...item, counts, total: counts.reduce((a,b) => a+b, 0) };
}

export async function liveComparisons(db: D1Database, userId?: string) {
  const rows = await db.prepare(`SELECT c.*, ${voteFields} FROM comparisons c
    WHERE c.status='live' AND c.moderation_status='visible' ORDER BY c.position`)
    .bind(userId ?? null).all<StoredComparison & VoteFields>();
  return rows.results.map(withCounts);
}

export async function summary(env: CreatorEnv, item: StoredComparison, userId?: string) {
  const votes = await env.DB.prepare(`SELECT ${voteFields} FROM comparisons c WHERE c.id=?`)
    .bind(userId ?? null, item.id).first<VoteFields>();
  if (!votes) throw new Error('Comparison unavailable');
  return comparisonSummary(withCounts({ ...item, ...votes }), userId);
}

// Always project explicitly. The underlying rows include private fields.
export function comparisonSummary(item: ReturnType<typeof withCounts>, userId?: string) {
  return {
    id: item.id, name: item.name, change: item.change, description: item.description, context: item.context || '', image: item.image,
    feedLimit:item.feed_limit, inFeed:item.status==='live' && item.moderation_status!=='removed' && item.total<item.feed_limit,
    counts: item.counts, total: item.total, myVote: item.myVote,
    isOwner: !!userId && item.owner_id === userId, status: item.status, moderationStatus:item.moderation_status, createdAt: item.created_at,
    ...(userId && item.owner_id===userId?{postingSource:'free'}:{}),
    ...(item.framing ? { framing: JSON.parse(item.framing), originalImage: `/api/comparisons/${item.id}/image/original`, editedImage: `/api/comparisons/${item.id}/image/edited` } : {}),
  };
}
export async function library(env: CreatorEnv, userId: string) {
  const [rows,progress] = await Promise.all([
    env.DB.prepare(`SELECT c.*, ${voteFields} FROM comparisons c WHERE c.owner_id=? ORDER BY c.created_at DESC,c.rowid DESC`)
      .bind(userId, userId).all<StoredComparison & VoteFields>(),
    participation(env.DB,userId),
  ]);
  return { participation:progress, comparisons: rows.results.map(row => comparisonSummary(withCounts(row), userId)),
    ...publicationAllowance(rows.results.map(item=>item.created_at)),
  };
}

class UploadError extends Error { constructor(message: string, public status = 400) { super(message); } }
const limit = 8 * 1024 * 1024;
export async function boundedForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new UploadError('Choose both photos first.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.byteLength;
    if (size > limit * 2 + 65536) { await reader.cancel(); throw new UploadError('Keep each photo under 8 MB.', 413); }
    chunks.push(part.value);
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.length; }
  try { return await new Response(body, { headers: { 'Content-Type': request.headers.get('content-type') || '' } }).formData(); }
  catch { throw new UploadError('Choose both photos and try again.'); }
}
export async function imageFile(value: FormDataEntryValue | null) {
  if (!value || typeof value === 'string' || !value.size) throw new UploadError('Choose both photos first.');
  if (value.size > limit) throw new UploadError('Keep each photo under 8 MB.', 413);
  const bytes = new Uint8Array(await value.arrayBuffer());
  const head = Array.from(bytes.slice(0, 12));
  const png = head.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10';
  const jpeg = head[0] === 255 && head[1] === 216 && head[2] === 255;
  const webp = String.fromCharCode(...head.slice(0, 4)) === 'RIFF' && String.fromCharCode(...head.slice(8, 12)) === 'WEBP';
  const type = png ? 'image/png' : jpeg ? 'image/jpeg' : webp ? 'image/webp' : '';
  if (!type || value.type !== type) throw new UploadError('Use a JPG, PNG, or WebP photo.');
  return { bytes, type };
}
function validFraming(value: unknown): value is Framing {
  if (!value || typeof value !== 'object') return false;
  const f = value as Framing;
  return [1, .75].includes(f.ratio) && [f.original, f.edited].every(c => c &&
    [c.x, c.y, c.zoom, c.width, c.height].every(Number.isFinite) &&
    c.x >= 0 && c.x <= 1 && c.y >= 0 && c.y <= 1 && c.zoom >= 1 && c.zoom <= 3 &&
    c.width >= 1 && c.height >= 1 && c.width <= 10000 && c.height <= 10000 && c.width * c.height <= 25000000);
}
export async function publish(request: Request, env: CreatorEnv, userId: string) {
  let keys: string[] = [];
  let id = '';
  try {
    const progress=await participation(env.DB,userId);
    if (!progress.unlocked) throw new UploadError(`Vote on ${Math.max(0,10-progress.votesGiven)} more ${10-progress.votesGiven===1?'change':'changes'} to unlock your first upload.`,403);
    const form = await boundedForm(request);
    let data: { id: string; name: string; description: string; context?: string; framing: Framing; replaceId: string | null;  };
    try { data = JSON.parse(String(form.get('metadata'))); } catch { throw new UploadError('Check your photos and question, then try again.'); }
    if (!data || typeof data.id !== 'string' || !/^[a-z0-9-]{36}$/.test(data.id)) throw new UploadError('Refresh this page and try again.');
    id = data.id;
    const duplicate = await env.DB.prepare('SELECT * FROM comparisons WHERE id=?').bind(id).first<StoredComparison>();
    if (duplicate) {
      if (duplicate.owner_id !== userId) throw new UploadError('Start a new change and try again.', 409);
      return json(await summary(env, duplicate, userId));
    }
    if (typeof data.name !== 'string' || !data.name.trim() || data.name.trim().length > 40 ||
        typeof data.description !== 'string' || !data.description.trim() || data.description.trim().length > 160 ||
        !validFraming(data.framing) || !(data.replaceId === null || typeof data.replaceId === 'string'))
      throw new UploadError('Add your name and question, and check your photos.');
    if (data.context !== undefined && (typeof data.context !== 'string' || data.context.trim().length > 250))
      throw new UploadError('Keep your optional context to 250 characters or fewer.');
    const context = data.context?.trim() ?? '';
    // Retain legacy change labels; new posts use the final question for grouping and image descriptions.
    const question = data.description.trim();
    const current=await env.DB.prepare("SELECT id FROM comparisons WHERE owner_id=? AND status='live'").bind(userId).first<{id:string}>();
    if((current?.id ?? null)!==data.replaceId)throw new UploadError('Your current change was updated. Review it before replacing it.',409);
    const usage=await env.DB.prepare("SELECT COUNT(*) AS day FROM comparisons WHERE owner_id=? AND created_at>=datetime('now','-24 hours')").bind(userId).first<{day:number}>();
    if(usage && usage.day>=3)throw new UploadError('You’ve posted three changes in the past 24 hours. Try again once the first of those is more than 24 hours old.',429);
    const photos = await Promise.all([imageFile(form.get('original')), imageFile(form.get('edited'))]);
    const attempt = crypto.randomUUID();
    keys = [`${userId}/${id}/${attempt}/original`, `${userId}/${id}/${attempt}/edited`];
    // Settle both writes before cleanup; a late successful write must not become an orphan.
    const writes = await Promise.allSettled(photos.map((photo, i) => env.IMAGES.put(keys[i], photo.bytes, { httpMetadata: { contentType: photo.type } })));
    if (writes.some(write => write.status === 'rejected')) throw new Error('Image storage failed');
    // Closing the current change and inserting its replacement are atomic.
    // A stale target, daily limit or failed insert leaves the old change live.
    await env.DB.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,status,created_at,framing,original_key,edited_key,context,test_purchase_id,replaces_id) SELECT ?,?,?,?,'','[0,0,0]',COALESCE(MAX(position),0)+1,?,'live',CURRENT_TIMESTAMP,?,?,?,?,?,? FROM comparisons")
      .bind(id, data.name.trim(), question, question, userId, JSON.stringify(data.framing), keys[0], keys[1], context,null,data.replaceId).run();
    keys = [];
    const saved = await env.DB.prepare('SELECT * FROM comparisons WHERE id=?').bind(id).first<StoredComparison>();
    return json(await summary(env, saved!, userId), 201);
  } catch (error) {
    if (keys.length) await env.IMAGES.delete(keys);
    // A lost response or concurrent retry can still have published this exact request.
    if (id) {
      const saved = await env.DB.prepare('SELECT * FROM comparisons WHERE id=? AND owner_id=?').bind(id, userId).first<StoredComparison>();
      if (saved) return json(await summary(env, saved, userId));
    }
    if (error instanceof UploadError) return json({ error: error.message }, error.status);
    const message = error instanceof Error ? error.message : '';
    if (message.includes('creation_locked')) return json({error:'Vote on ten changes to unlock your first upload.'},403);
    if (message.includes('daily_limit')) return json({ error: 'You’ve posted three changes in the past 24 hours. Try again once the first of those is more than 24 hours old.' }, 429);
    if (message.includes('live_limit')) return json({error:'You already have a live change. Close it before posting another.'},409);
    if (['replacement_required','replacement_changed','posting_credits_retired'].some(value=>message.includes(value)))return json({error:'Your current change was updated. Review it before replacing it.'},409);
    if (message.includes('UNIQUE')) return json({ error: 'Your current change was updated. Check it again before replacing it.' }, 409);
    console.error(message);
    return json({ error: 'Your photos didn’t save. Nothing was replaced. Try again.' }, 500);
  }
}
export async function closeVoting(env:CreatorEnv,id:string,userId:string) {
  const item=await env.DB.prepare('SELECT * FROM comparisons WHERE id=? AND owner_id=?').bind(id,userId).first<StoredComparison>();
  if(!item)return json({error:'This change isn’t in your results.'},404);
  // Retire only this saved ID. Retrying never closes a newer replacement.
  await env.DB.prepare("UPDATE comparisons SET status='retired' WHERE id=? AND owner_id=? AND status='live'").bind(id,userId).run();
  const [comparison,progress]=await Promise.all([summary(env,{...item,status:'retired'},userId),participation(env.DB,userId)]);
  return json({comparison,participation:progress});
}

export async function serveImage(env: CreatorEnv, id: string, side: string, userId?: string, administrator = false) {
  const item = await env.DB.prepare('SELECT * FROM comparisons WHERE id=?').bind(id).first<StoredComparison>();
  if (!item || ((item.status !== 'live' || item.moderation_status === 'removed') && item.owner_id !== userId && !administrator)) return json({ error: 'Not found' }, 404);
  const key = side === 'original' ? item.original_key : item.edited_key;
  if (!key) return json({ error: 'Not found' }, 404);
  const object = await env.IMAGES.get(key);
  if (!object) return json({ error: 'Not found' }, 404);
  return new Response(object.body, { headers: { 'Content-Type': object.httpMetadata?.contentType || 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
}
