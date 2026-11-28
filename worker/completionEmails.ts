import type { MailEnv } from './email';
import { renderCompletionEmail } from './completionEmailTemplate.ts';

export interface CompletionEnv extends MailEnv { COMPLETION_EMAIL_ENABLED?: string }
type Queued = { comparison_id:string; user_id:string; question:string; opinion_target:number; sequence:number; attempts:number; recipient_email:string; claim_token:string };
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const retryCodes=new Set(['E_RATE_LIMIT_EXCEEDED','E_DAILY_LIMIT_EXCEEDED','E_EMAIL_SENDING_NOT_READY']);
const rejectedCodes=new Set(['E_VALIDATION_ERROR','E_FIELD_MISSING','E_TOO_MANY_RECIPIENTS','E_TOO_MANY_ATTACHMENTS','E_SENDER_NOT_VERIFIED','E_SENDER_DOMAIN_NOT_AVAILABLE','E_SENDER_DOMAIN_NOT_CONFIGURED','E_RECIPIENT_NOT_ALLOWED','E_RECIPIENT_PLAN_RESTRICTED','E_RECIPIENT_SUPPRESSED','E_ACCOUNT_SUSPENDED','E_CONTENT_TOO_LARGE','E_DELIVERY_FAILED','E_HEADER_NOT_ALLOWED','E_HEADER_USE_API_FIELD','E_HEADER_VALUE_INVALID','E_HEADER_VALUE_TOO_LONG','E_HEADER_NAME_INVALID','E_HEADERS_TOO_LARGE','E_HEADERS_TOO_MANY']);
function originFor(env:CompletionEnv) {
  const origin=new URL(env.APP_ORIGIN || 'http://localhost:3436');
  if(!['http:','https:'].includes(origin.protocol))throw new Error('Invalid app origin');
  return origin.origin;
}
function isLocal(env:CompletionEnv) {
  return env.LOCAL_EMAIL==='true' && ['localhost','127.0.0.1','[::1]'].includes(new URL(originFor(env)).hostname);
}

export async function flushCompletionEmails(env:CompletionEnv) {
  if(env.COMPLETION_EMAIL_ENABLED!=='true')return;
  const local=isLocal(env);
  // Hosted delivery always needs the explicit canonical origin and mail binding.
  if(!local && (!env.APP_ORIGIN || env.EMAIL_ENABLED!=='true' || !env.EMAIL || !env.EMAIL_FROM))return;
  const db=env.DB, origin=originFor(env);
  // A dead worker may have sent its message before it lost the receipt. Never
  // automatically resend that ambiguous outcome: expose it for admin review.
  await db.prepare("UPDATE completion_emails SET status='uncertain',last_error='send_interrupted' WHERE status='sending' AND claimed_at < datetime('now','-15 minutes')").run();
  // Catch-up for a threshold reached outside the ordinary insert path. The
  // migration records historical completions so this cannot backfill old mail.
  await db.prepare(`INSERT OR IGNORE INTO completion_emails(comparison_id,user_id,question,opinion_target)
    SELECT c.id,c.owner_id,c.description,c.feed_limit FROM comparisons c
    WHERE c.owner_id IS NOT NULL AND c.status='live' AND c.moderation_status='visible'
    AND NOT EXISTS(SELECT 1 FROM completion_emails e WHERE e.comparison_id=c.id)
    AND c.feed_limit <= (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id)+COALESCE((SELECT SUM(value) FROM json_each(c.baseline)),0)`).run();
  await db.prepare(`UPDATE completion_emails SET status='skipped',last_error=CASE
    WHEN EXISTS(SELECT 1 FROM completion_email_preferences p WHERE p.user_id=completion_emails.user_id AND p.enabled=0) THEN 'opted_out'
    ELSE 'change_unavailable' END WHERE status='pending' AND (
    EXISTS(SELECT 1 FROM completion_email_preferences p WHERE p.user_id=completion_emails.user_id AND p.enabled=0)
    OR NOT EXISTS(SELECT 1 FROM comparisons c WHERE c.id=comparison_id AND c.owner_id=completion_emails.user_id AND c.moderation_status='visible'))`).run();
  const due=await db.prepare(`SELECT comparison_id,user_id FROM completion_emails e WHERE status='pending' AND next_attempt_at<=CURRENT_TIMESTAMP
    AND EXISTS(SELECT 1 FROM user u WHERE u.id=e.user_id AND u.emailVerified=1)
    AND NOT EXISTS(SELECT 1 FROM completion_emails earlier WHERE earlier.user_id=e.user_id AND (earlier.status='sending' OR (earlier.status='pending' AND earlier.rowid<e.rowid)))
    ORDER BY rowid LIMIT 10`).all<{comparison_id:string;user_id:string}>();
  for(const candidate of due.results) {
    await db.prepare('INSERT OR IGNORE INTO completion_email_preferences(user_id) VALUES(?)').bind(candidate.user_id).run();
    const token=crypto.randomUUID();
    // One claimed email at a time per account keeps first/second/later selection
    // deterministic even when scheduled invocations overlap.
    const row=await db.prepare(`UPDATE completion_emails SET status='sending',claim_token=?,claimed_at=CURRENT_TIMESTAMP,
      attempts=attempts+1,recipient_email=(SELECT email FROM user WHERE id=completion_emails.user_id AND emailVerified=1),
      sequence=1+COALESCE((SELECT MAX(prior.sequence) FROM completion_emails prior WHERE prior.user_id=completion_emails.user_id AND prior.status IN ('sent','uncertain')),0)
      WHERE comparison_id=? AND status='pending' AND next_attempt_at<=CURRENT_TIMESTAMP
      AND EXISTS(SELECT 1 FROM user u WHERE u.id=completion_emails.user_id AND u.emailVerified=1)
      AND EXISTS(SELECT 1 FROM completion_email_preferences p WHERE p.user_id=completion_emails.user_id AND p.enabled=1)
      AND NOT EXISTS(SELECT 1 FROM completion_emails earlier WHERE earlier.user_id=completion_emails.user_id
        AND (earlier.status='sending' OR (earlier.status='pending' AND earlier.rowid<completion_emails.rowid)))
      RETURNING *`).bind(token,candidate.comparison_id).first<Queued>();
    if(!row)continue;
    const preference=await db.prepare('SELECT enabled,unsubscribe_token FROM completion_email_preferences WHERE user_id=?').bind(row.user_id).first<{enabled:number;unsubscribe_token:string}>();
    const current=await db.prepare("SELECT u.email,u.emailVerified,c.status,c.moderation_status FROM user u JOIN comparisons c ON c.owner_id=u.id WHERE c.id=? AND u.id=?").bind(row.comparison_id,row.user_id).first<{email:string;emailVerified:number;status:string;moderation_status:string}>();
    if(!preference?.enabled || !current?.emailVerified || current.email!==row.recipient_email || current.moderation_status!=='visible') {
      await db.prepare("UPDATE completion_emails SET status='skipped',last_error='recipient_or_change_updated' WHERE comparison_id=? AND claim_token=? AND status='sending'").bind(row.comparison_id,token).run();
      continue;
    }
    const message=renderCompletionEmail({variant:Math.min(row.sequence,3) as 1|2|3,question:row.question,target:row.opinion_target,comparisonId:row.comparison_id,origin,unsubscribeToken:preference.unsubscribe_token});
    let messageId:string;
    if(local) {
      // The local inbox and receipt commit atomically; no network mail is sent.
      await db.batch([
        db.prepare("INSERT OR IGNORE INTO local_mail(id,email,kind,body) VALUES(?,?,'completion',?)").bind('completion:'+row.comparison_id,row.recipient_email,JSON.stringify(message)),
        db.prepare("UPDATE completion_emails SET status='sent',sent_at=CURRENT_TIMESTAMP,provider_message_id=?,last_error=NULL WHERE comparison_id=? AND claim_token=? AND status='sending'").bind('local:'+row.comparison_id,row.comparison_id,token),
      ]);
      continue;
    }
    try {
      const result=await env.EMAIL!.send({from:{email:env.EMAIL_FROM!,name:'Lance at OneChange'},to:row.recipient_email,replyTo:{email:'lancecj@gmail.com',name:'Lance'},...message});
      messageId=result.messageId;
      if(!messageId)throw new Error('Missing provider receipt');
    } catch(error) {
      const code=typeof (error as {code?:unknown})?.code==='string'?(error as {code:string}).code:'unknown_send_outcome';
      const retry=retryCodes.has(code) && row.attempts<5;
      const status=retry?'pending':retryCodes.has(code)||rejectedCodes.has(code)?'failed':'uncertain';
      const delay=code==='E_DAILY_LIMIT_EXCEEDED'?1440:Math.min(60,5*2**(row.attempts-1));
      await db.prepare(`UPDATE completion_emails SET status=?,last_error=?,next_attempt_at=datetime('now',?),claim_token=NULL
        WHERE comparison_id=? AND claim_token=? AND status='sending'`).bind(status,code==='unknown_send_outcome'?code:code.slice(0,80),`+${delay} minutes`,row.comparison_id,token).run();
      continue;
    }
    // Keep receipt persistence outside the send catch. A DB failure must never
    // turn an accepted message into a retryable send.
    await db.prepare("UPDATE completion_emails SET status='sent',sent_at=CURRENT_TIMESTAMP,provider_message_id=?,last_error=NULL WHERE comparison_id=? AND claim_token=? AND status='sending'").bind(messageId,row.comparison_id,token).run();
  }
}

export async function completionPreference(request:Request,env:CompletionEnv,user:{id:string;emailVerified:boolean}|null|undefined) {
  if(!user?.emailVerified)return json({error:'Sign in to manage your email preferences.'},401);
  if(request.method==='GET') {
    const row=await env.DB.prepare('SELECT enabled FROM completion_email_preferences WHERE user_id=?').bind(user.id).first<{enabled:number}>();
    return json({enabled:row?.enabled!==0});
  }
  if(request.method!=='PUT')return json({error:'Method not allowed.'},405);
  const raw=await request.text();
  if(raw.length>256)return json({error:'Choose an email preference.'},400);
  let enabled:unknown;
  try {enabled=JSON.parse(raw)?.enabled;} catch {return json({error:'Choose an email preference.'},400);}
  if(typeof enabled!=='boolean')return json({error:'Choose an email preference.'},400);
  await env.DB.prepare(`INSERT INTO completion_email_preferences(user_id,enabled) VALUES(?,?)
    ON CONFLICT(user_id) DO UPDATE SET enabled=excluded.enabled,updated_at=CURRENT_TIMESTAMP`).bind(user.id,enabled?1:0).run();
  if(!enabled)await env.DB.prepare("UPDATE completion_emails SET status='skipped',last_error='opted_out' WHERE user_id=? AND status='pending'").bind(user.id).run();
  return json({enabled});
}

export async function unsubscribeCompletion(request:Request,env:CompletionEnv,token:string) {
  const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'};
  if(!['GET','POST'].includes(request.method))return new Response('Method not allowed',{status:405,headers});
  const row=/^[a-f0-9]{64}$/.test(token)?await env.DB.prepare('SELECT user_id,enabled FROM completion_email_preferences WHERE unsubscribe_token=?').bind(token).first<{user_id:string;enabled:number}>():null;
  if(!row)return new Response('This email-preference link is not available. Manage email preferences in your OneChange account.',{status:404,headers});
  if(request.method==='POST') {
    if(request.headers.get('origin')!==new URL(request.url).origin)return new Response('Please open the email link and try again.',{status:403,headers});
    await env.DB.batch([
      env.DB.prepare('UPDATE completion_email_preferences SET enabled=0,updated_at=CURRENT_TIMESTAMP WHERE user_id=?').bind(row.user_id),
      env.DB.prepare("UPDATE completion_emails SET status='skipped',last_error='opted_out' WHERE user_id=? AND status='pending'").bind(row.user_id),
    ]);
    row.enabled=0;
  }
  const heading=row.enabled?'Turn off completion emails?':'Completion emails are off.';
  const content=row.enabled?'<p>You’ll still find every change’s results in your account. Sign-in and account emails will continue.</p><form method="post"><button type="submit">Turn off completion emails</button></form>':'<p>You won’t receive further founder completion emails. You can turn them back on in your account.</p>';
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Email preferences — OneChange</title><style>body{margin:0;padding:40px 20px;background:#f7f6fa;color:#29283b;font:16px/1.6 Arial,sans-serif}main{max-width:500px;margin:auto;background:white;border:1px solid #e9e5ed;border-radius:18px;padding:28px}img{max-width:100%;height:auto}h1{font-size:26px;line-height:1.3}button{background:#6d3fd2;color:white;border:0;border-radius:10px;padding:14px 20px;font:700 16px Arial;cursor:pointer}a{color:#6d3fd2}</style><main><img src="/brand/logo-email.png?v=refined-20261126" width="200" alt="OneChange"><h1>${heading}</h1>${content}<p><a href="/account#email-notifications">Your account</a></p></main></html>`,{headers});
}

export async function completionEmailHistory(env:CompletionEnv,url:URL) {
  const offset=Number(url.searchParams.get('offset')||0),email=(url.searchParams.get('email')||'').trim();
  if(!Number.isSafeInteger(offset)||offset<0||email.length>254)return json({error:'Choose a valid email history view.'},400);
  const where=`(?='' OR lower(u.email)=lower(?) OR lower(e.recipient_email)=lower(?))`;
  const [rows,counts]=await Promise.all([
    env.DB.prepare(`SELECT e.comparison_id AS comparisonId,e.question,e.opinion_target AS target,e.status,e.sequence,e.template_version AS templateVersion,
      e.recipient_email AS recipientEmail,u.email AS accountEmail,e.attempts,e.last_error AS reason,e.created_at AS createdAt,e.sent_at AS sentAt,e.provider_message_id AS messageId,
      (SELECT COUNT(*) FROM completion_emails sent WHERE sent.user_id=e.user_id AND sent.status='sent') AS accountSent
      FROM completion_emails e JOIN user u ON u.id=e.user_id WHERE ${where} ORDER BY e.rowid DESC LIMIT 25 OFFSET ?`).bind(email,email,email,offset).all(),
    env.DB.prepare(`SELECT COUNT(*) AS total,COALESCE(SUM(e.status='sent'),0) AS sent,COALESCE(SUM(e.status IN ('pending','sending')),0) AS pending,
      COALESCE(SUM(e.status IN ('failed','uncertain')),0) AS attention,COALESCE(SUM(e.status='skipped'),0) AS skipped
      FROM completion_emails e JOIN user u ON u.id=e.user_id WHERE ${where}`).bind(email,email,email).first<{total:number;sent:number;pending:number;attention:number;skipped:number}>(),
  ]);
  return json({rows:rows.results,counts,offset,hasMore:offset+rows.results.length<(counts?.total||0),enabled:env.COMPLETION_EMAIL_ENABLED==='true'});
}
