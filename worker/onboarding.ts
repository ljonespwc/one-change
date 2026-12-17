import { validChoices, voteDuration, profileVoteLimit, type OpinionChoice } from '../src/onboardingRules.ts';

// Portable pending choices, bound to the requested email. Nothing is counted
// until a verified account claims it. No anonymous accounts or vote rows.
type Choices = { choices: OpinionChoice[]; expires: number };
const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const decode = (value: string) => Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const utf8 = new TextEncoder();
const emailHash = async (email: string) => encode(new Uint8Array(await crypto.subtle.digest('SHA-256', utf8.encode(email.trim().toLowerCase()))));
const key = (secret: string) => crypto.subtle.importKey('raw', utf8.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
export async function choiceToken(secret: string, email: string, choices: OpinionChoice[], now = Date.now()) {
  if (!validChoices(choices)) throw new Error('Invalid guest choices');
  const portable = choices.map(({id, rating, responseMs}) => ({id, rating, responseMs: voteDuration(responseMs)}));
  const body = encode(utf8.encode(JSON.stringify({ model:'preference', choices: portable, emailHash: await emailHash(email), expires: now + 30 * 60_000 })));
  const signature = await crypto.subtle.sign('HMAC', await key(secret), utf8.encode('onechange-first-vote:' + body));
  return body + '.' + encode(new Uint8Array(signature));
}
export async function readChoice(secret: string, email: string, token: unknown, now = Date.now()): Promise<Choices | null> {
  try {
    if (typeof token !== 'string' || token.length > 2048) return null;
    const [body, signature, extra] = token.split('.');
    if (!body || !signature || extra || !await crypto.subtle.verify('HMAC', await key(secret), decode(signature), utf8.encode('onechange-first-vote:' + body))) return null;
    const value = JSON.parse(new TextDecoder().decode(decode(body)));
    // Previously issued single-choice links remain usable until they expire.
    const raw = value.choices ?? [{id:value.id,rating:value.rating}];
    const choices = value.model === 'preference' ? raw : Array.isArray(raw) ? raw.map(choice => ({...choice,rating:Number.isInteger(choice?.rating) && Math.abs(choice.rating)<=2 ? Math.sign(choice.rating) : choice?.rating})) : raw;
    if (!validChoices(choices) || !Number.isFinite(value.expires) || value.expires <= now || value.emailHash !== await emailHash(email)) return null;
    return {choices,expires:value.expires};
  } catch { return null; }
}

export async function claimChoices(db: D1Database, userId: string, choices: OpinionChoice[]) {
  // D1 batches are transactional. The per-insert condition also respects the
  // profile limit for a returning account, preserving remaining choices for retry.
  const results = await db.batch<{comparison_id?:string;id?:string;owner_id?:string|null;status?:string;moderation_status?:string;voted?:number}>([
    ...choices.map(({id,rating,responseMs})=>db.prepare(`INSERT INTO votes(user_id,comparison_id,rating,response_ms)
      SELECT ?,c.id,?,? FROM comparisons c WHERE c.id=? AND c.status='live' AND c.moderation_status='visible'
      AND (c.owner_id IS NULL OR c.owner_id<>?)
      AND NOT EXISTS(SELECT 1 FROM votes WHERE user_id=? AND comparison_id=c.id)
      AND ((SELECT COUNT(*) FROM qualifying_votes WHERE user_id=?)<? OR EXISTS(
        SELECT 1 FROM profiles WHERE user_id=? AND gender<>'' AND age_range<>''
        AND change_intent IN ('Yes','Maybe','I’m just here to vote')))
      ON CONFLICT(user_id,comparison_id) DO NOTHING RETURNING comparison_id`)
      .bind(userId,rating,voteDuration(responseMs) ?? null,id,userId,userId,userId,profileVoteLimit,userId)),
    db.prepare(`SELECT c.id,c.owner_id,c.status,c.moderation_status,
      EXISTS(SELECT 1 FROM votes WHERE user_id=? AND comparison_id=c.id) AS voted
      FROM comparisons c WHERE c.id IN (SELECT json_extract(value,'$.id') FROM json_each(?))`)
      .bind(userId,JSON.stringify(choices)),
  ]);
  const saved = new Set(results.slice(0,-1).flatMap(result=>result.results.map(row=>row.comparison_id)));
  const rows = results.at(-1)!.results;
  return choices.map(({id})=>{
    const row = rows.find(row=>row.id===id);
    const outcome = saved.has(id) ? 'saved' : row?.owner_id===userId ? 'own'
      : !row || row.status!=='live' || row.moderation_status!=='visible' ? 'unavailable'
      : row.voted ? 'existing' : 'profile_required';
    return {id,outcome};
  });
}
