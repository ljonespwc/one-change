export type HumanCheckEnv = {
  DB: D1Database;
  AUTH_SECRET: string;
  HUMAN_CHECK_ENABLED?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
};
export type HumanAction = 'signin' | 'vote';
const fail = (error: string, status: number, retryAfter?: number) => Response.json({error}, {
  status, headers: {'Cache-Control':'no-store', ...(retryAfter ? {'Retry-After':String(retryAfter)} : {})},
});
export function humanCheckConfig(env: HumanCheckEnv) {
  return {enabled:env.HUMAN_CHECK_ENABLED === 'true', siteKey:env.TURNSTILE_SITE_KEY || null};
}
export const voteLimits = {account:30, network:300, windowMs:60_000};
export const votingVerificationMs = 60 * 60_000;
async function digest(value: string) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))), b=>b.toString(16).padStart(2,'0')).join('');
}
async function votingVerificationKey(request:Request, env:HumanCheckEnv, userId:string, sessionId:string) {
  return 'human:session:'+await digest(JSON.stringify([env.AUTH_SECRET,new URL(request.url).origin,userId,sessionId]));
}
export async function votingVerifiedUntil(request:Request, env:HumanCheckEnv, userId?:string, sessionId?:string) {
  if(env.HUMAN_CHECK_ENABLED!=='true' || !userId || !sessionId)return 0;
  const id=await votingVerificationKey(request,env,userId,sessionId);
  const row=await env.DB.prepare('SELECT expiresAt FROM verification WHERE id=? AND value=?').bind(id,'vote').first<{expiresAt:string}>();
  const expires=Date.parse(row?.expiresAt ?? '');
  return expires>Date.now()?expires:0;
}
// Atomic fixed windows shared by both vote-saving routes and Worker instances.
export async function takeHumanSlot(db: D1Database, key: string, limit: number, now=Date.now(), cost=1) {
  const cutoff=now-voteLimits.windowMs;
  const row=await db.prepare(`INSERT INTO rateLimit(id,key,count,lastRequest) VALUES(?,?,?,?)
    ON CONFLICT(key) DO UPDATE SET count=CASE WHEN lastRequest<=? THEN ? ELSE count+? END,
    lastRequest=CASE WHEN lastRequest<=? THEN excluded.lastRequest ELSE lastRequest END
    WHERE lastRequest<=? OR count<? RETURNING count`).bind(crypto.randomUUID(),key,cost,now,cutoff,cost,cost,cutoff,cutoff,limit-cost+1).first();
  if(row)return 0;
  const window=await db.prepare('SELECT lastRequest FROM rateLimit WHERE key=?').bind(key).first<{lastRequest:number}>();
  return Math.max(1,Math.ceil(((window?.lastRequest ?? now)+voteLimits.windowMs-now)/1000));
}
export async function protectHumanAction(request: Request, env: HumanCheckEnv, action: HumanAction, userId?: string, cost=1, sessionId?:string): Promise<Response | null> {
  if(env.HUMAN_CHECK_ENABLED !== 'true')return null;
  if(!env.TURNSTILE_SECRET_KEY || !env.TURNSTILE_SITE_KEY)return fail('Verification is temporarily unavailable. Please try again shortly.',503);
  const token=request.headers.get('X-Turnstile-Token');
  if(token && token.length>2048)return fail('Please complete the verification and try again.',403);
  const verified=action==='vote' && await votingVerifiedUntil(request,env,userId,sessionId);
  if(!token && !verified)return fail('Please complete verification and try again. Your choice is still here.',403);
  const ip=request.headers.get('CF-Connecting-IP');
  // Generous network cap accommodates shared networks. Store no raw addresses.
  if(ip) {
    const network=await digest(`${env.AUTH_SECRET}:human:${ip}`);
    const wait=await takeHumanSlot(env.DB,`human:${action}:network:${network}`,action==='vote'?voteLimits.network:30,Date.now(),cost);
    if(wait)return fail(`A few too many requests arrived at once. Please try again in ${wait} seconds.`,429,wait);
  }
  if(action==='vote' && userId) {
    const wait=await takeHumanSlot(env.DB,`human:vote:account:${userId}`,voteLimits.account,Date.now(),cost);
    if(wait)return fail(`You’ve been voting quickly. Your choice is still here. Please try again in ${wait} seconds.`,429,wait);
  }
  // A remembered verification skips only Siteverify, never the per-opinion limits.
  if(verified)return null;
  let result: {success?:boolean;hostname?:string;action?:string;challenge_ts?:string};
  try {
    const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:token,...(ip?{remoteip:ip}:{}),idempotency_key:crypto.randomUUID()}),
      signal:AbortSignal.timeout(8000),
    });
    if(!response.ok)return fail('Verification couldn’t connect. Your choice is still here. Please try again.',503);
    result=await response.json();
  } catch { return fail('Verification couldn’t connect. Your choice is still here. Please try again.',503); }
  const age=Date.now()-Date.parse(result.challenge_ts || '');
  if(!result.success || result.hostname!==new URL(request.url).hostname || result.action!==action || !Number.isFinite(age) || age < -60_000 || age > 300_000)
    return fail('Verification expired or didn’t finish. Please try again.',403);
  // Siteverify replay detection is eventually consistent. Claim locally first.
  const now=new Date().toISOString(), id='human:'+await digest(token!);
  const claim=await env.DB.prepare('INSERT OR IGNORE INTO verification(id,identifier,value,expiresAt,createdAt,updatedAt) VALUES(?,?,?,?,?,?)')
    .bind(id,id,'used',new Date(Date.now()+600_000).toISOString(),now,now).run();
  if(!claim.meta.changes)return fail('That verification was already used. Please try again.',403);
  if(action==='vote' && userId && sessionId) {
    const grant=await votingVerificationKey(request,env,userId,sessionId);
    // Fixed window: subsequent votes and concurrent verifications cannot extend it.
    await env.DB.prepare(`INSERT INTO verification(id,identifier,value,expiresAt,createdAt,updatedAt) VALUES(?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET expiresAt=excluded.expiresAt,createdAt=excluded.createdAt,updatedAt=excluded.updatedAt
      WHERE verification.expiresAt<=?`)
      .bind(grant,grant,'vote',new Date(Date.now()+votingVerificationMs).toISOString(),now,now,now).run();
  }
  return null;
}
export async function pruneHumanChecks(env: HumanCheckEnv) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM verification WHERE id LIKE 'human:%' AND expiresAt<?").bind(new Date().toISOString()),
    env.DB.prepare("DELETE FROM rateLimit WHERE key LIKE 'human:%' AND lastRequest<?").bind(Date.now()-86_400_000),
  ]);
}
