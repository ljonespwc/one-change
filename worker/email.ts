export interface MailEnv {
  DB: D1Database;
  EMAIL?: SendEmail;
  EMAIL_FROM?: string;
  EMAIL_ENABLED?: string;
  LOCAL_EMAIL?: string;
  APP_ORIGIN?: string;
}
export const localMail = (request: Request, env: MailEnv) => env.LOCAL_EMAIL === 'true' && ['localhost','127.0.0.1','[::1]'].includes(new URL(request.url).hostname);
export const mailReady = (request: Request, env: MailEnv) => localMail(request,env) || (env.EMAIL_ENABLED === 'true' && !!env.EMAIL && !!env.EMAIL_FROM);
const escapeEmail = (value: string) => value.replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]!));

export function renderEmail(kind: string, body: string, origin: string) {
  const base = new URL('/', origin);
  if (!['http:', 'https:'].includes(base.protocol)) throw new Error('Invalid email origin');
  const subject = kind === 'link' ? 'Your OneChange sign-in link' : kind === 'code' ? 'Your OneChange email code' : 'Your OneChange email has changed';
  // Old queued notices use current branding without rewriting stored history.
  if (kind === 'notice') body = body.replace(/^Your One Change sign-in email is now /, 'Your OneChange sign-in email is now ');
  const textBody = kind === 'link' ? `Sign in to OneChange:\n\n${body}\n\nThis link expires in 10 minutes. If you didn’t ask for it, you can ignore this email.` : kind === 'code' ? `Your OneChange code is ${body}.\n\nIt expires in 10 minutes. Keep this code to yourself. If you didn’t ask for it, you can ignore this email.` : body;
  const text = `${textBody}\n\nOneChange — For a change, ask a human.`;
  const heading = kind === 'link' ? 'You’re one click away.' : kind === 'code' ? 'Your email code' : 'Your email has changed';
  let content: string;
  if (kind === 'link') {
    const link = new URL(body);
    if (!['http:', 'https:'].includes(link.protocol)) throw new Error('Invalid sign-in link');
    content = `<p style="margin:0 0 24px">Sign in to give an opinion, share a change, or see your results.</p><table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#3655ff" style="border-radius:12px"><a href="${escapeEmail(body)}" style="display:inline-block;padding:15px 22px;color:#ffffff;text-decoration:none;font-weight:bold">Sign in to OneChange</a></td></tr></table><p style="margin:24px 0 0;color:#667085;font-size:14px">This link expires in 10 minutes. If you didn’t ask for it, you can ignore this email.</p><p style="margin:20px 0 0;font-size:12px;color:#667085">If the button doesn’t work, copy this link into your browser:</p><p style="margin:8px 0 0;font-size:12px;word-break:break-all"><a href="${escapeEmail(body)}" style="color:#3655ff">${escapeEmail(body)}</a></p>`;
  } else if (kind === 'code') {
    content = `<p style="margin:0 0 20px">Enter this code in the window where you started:</p><p style="margin:0;padding:18px 12px;background:#f0edff;border-radius:12px;color:#091747;font:bold 32px/1.3 monospace;letter-spacing:5px;text-align:center">${escapeEmail(body)}</p><p style="margin:24px 0 0;color:#667085;font-size:14px">It expires in 10 minutes. Keep this code to yourself. If you didn’t ask for it, you can ignore this email.</p>`;
  } else {
    content = `<p style="margin:0;white-space:pre-line">${escapeEmail(body)}</p>`;
  }
  const logo = escapeEmail(new URL('/brand/logo-email.png?v=refined-20261126', base).href);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeEmail(subject)}</title></head><body style="margin:0;background:#f5f5fb;color:#243253;font:16px/1.6 Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f5f5fb"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="520" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="width:100%;max-width:520px;border:1px solid #e7e8f0;border-radius:20px"><tr><td style="padding:28px 24px 20px"><a href="${escapeEmail(base.href)}" style="text-decoration:none"><img src="${logo}" width="304" height="73" alt="OneChange — For a change, ask a human." style="display:block;width:304px;max-width:100%;height:auto;border:0"></a></td></tr><tr><td style="padding:8px 24px 32px"><h1 style="font-size:26px;line-height:1.25;letter-spacing:-.5px;color:#091747;margin:0 0 20px">${heading}</h1>${content}</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}

export async function deliver(request: Request, env: MailEnv, email: string, kind: string, body: string) {
  if (localMail(request,env)) {
    await env.DB.prepare('INSERT INTO local_mail(id,email,kind,body) VALUES(?,?,?,?)').bind(crypto.randomUUID(),email.toLowerCase(),kind,body).run();
    return;
  }
  if (!mailReady(request,env)) throw new Error('Email delivery is not configured');
  const message = renderEmail(kind, body, env.APP_ORIGIN || new URL(request.url).origin);
  await env.EMAIL!.send({from:{email:env.EMAIL_FROM!,name:'OneChange'},to:email,...message});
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
