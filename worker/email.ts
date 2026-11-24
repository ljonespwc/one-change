export interface MailEnv {
  DB: D1Database;
  EMAIL?: SendEmail;
  EMAIL_FROM?: string;
  EMAIL_ENABLED?: string;
  LOCAL_EMAIL?: string;
}
export const localMail = (request: Request, env: MailEnv) => env.LOCAL_EMAIL === 'true' && ['localhost','127.0.0.1','[::1]'].includes(new URL(request.url).hostname);
export const mailReady = (request: Request, env: MailEnv) => localMail(request,env) || (env.EMAIL_ENABLED === 'true' && !!env.EMAIL && !!env.EMAIL_FROM);
export async function deliver(request: Request, env: MailEnv, email: string, kind: string, body: string) {
  if (localMail(request,env)) {
    await env.DB.prepare('INSERT INTO local_mail(id,email,kind,body) VALUES(?,?,?,?)').bind(crypto.randomUUID(),email.toLowerCase(),kind,body).run();
    return;
  }
  if (!mailReady(request,env)) throw new Error('Email delivery is not configured');
  const subject = kind === 'link' ? 'Your One Change sign-in link' : kind === 'code' ? 'Your One Change email code' : 'Your One Change email has changed';
  const text = kind === 'link' ? `Sign in to One Change:\n\n${body}\n\nThis link expires in 10 minutes. If you didn’t ask for it, you can ignore this email.` : kind === 'code' ? `Your One Change code is ${body}.\n\nIt expires in 10 minutes. Keep this code to yourself. If you didn’t ask for it, you can ignore this email.` : body;
  await env.EMAIL!.send({from:{email:env.EMAIL_FROM!,name:'One Change'},to:email,subject,text});
}
// Account-change notices are written atomically by the database trigger. No
// sign-in tokens or codes enter this outbox in hosted environments.
export async function flushNotices(env: MailEnv) {
  if (env.EMAIL_ENABLED !== 'true' || !env.EMAIL || !env.EMAIL_FROM) return;
  const rows = await env.DB.prepare("SELECT id,email,body FROM local_mail WHERE kind='notice' AND delivered_at IS NULL AND (delivery_attempt_at IS NULL OR delivery_attempt_at < datetime('now','-5 minutes')) LIMIT 10").all<{id:string;email:string;body:string}>();
  for (const row of rows.results) {
    const claim=await env.DB.prepare("UPDATE local_mail SET delivery_attempt_at=CURRENT_TIMESTAMP WHERE id=? AND delivered_at IS NULL AND (delivery_attempt_at IS NULL OR delivery_attempt_at < datetime('now','-5 minutes'))").bind(row.id).run();
    if(!claim.meta.changes)continue;
    try {
      await deliver(new Request('https://onechange.me'),env,row.email,'notice',row.body);
      await env.DB.prepare('UPDATE local_mail SET delivered_at=CURRENT_TIMESTAMP WHERE id=?').bind(row.id).run();
    } catch { console.error('Account email notice delivery failed; queued for retry.'); }
  }
}
