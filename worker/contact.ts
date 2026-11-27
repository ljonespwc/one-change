import type { MailEnv } from './email';

export interface ContactEnv extends MailEnv { CONTACT_EMAIL?: SendEmail; AUTH_SECRET: string }
export const contactRecipient = 'lancecj@gmail.com';
const from = { email: 'hello@onechange.me', name: 'OneChange' };
const maxBytes = 16_384;
const json = (body: unknown, status = 200, retryAfter?: number) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', ...(retryAfter ? { 'Retry-After': String(retryAfter) } : {}) },
});
const escape = (text: string) => text.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

export function contactEmail(name: string, email: string, message: string) {
  return {
    from, to: contactRecipient, replyTo: { email, name }, subject: `OneChange — a note from ${name}`,
    text: `A note from ${name} <${email}>\n\n${message}\n\nSent from the OneChange contact form. Reply to this email to write back.`,
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#fff8f2;color:#17182c;font:16px/1.6 Arial,sans-serif"><div style="max-width:560px;margin:0 auto;padding:32px 24px"><img src="https://onechange.me/brand/logo-email.png?v=refined-20261126" alt="OneChange" width="248" style="display:block;max-width:100%;height:auto"><h1 style="font-size:25px;line-height:1.3;margin-top:30px">A note from ${escape(name)}</h1><p>Reply to: ${escape(email)}</p><div style="padding:24px;background:white;border:1px solid #efd2bc;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere">${escape(message)}</div><p style="font-size:13px;color:#626b81">Sent from the OneChange contact form. Reply to this email to write back.</p></div></body></html>`,
  };
}

async function takeSlot(db: D1Database, key: string, windowMs: number, max: number) {
  const now = Date.now(), cutoff = now - windowMs;
  // Atomic across requests and Workers; reuse the existing rate-limit table.
  return !!await db.prepare(`INSERT INTO rateLimit(id,key,count,lastRequest) VALUES(?,?,1,?)
    ON CONFLICT(key) DO UPDATE SET count=CASE WHEN lastRequest<=? THEN 1 ELSE count+1 END,
    lastRequest=CASE WHEN lastRequest<=? THEN excluded.lastRequest ELSE lastRequest END
    WHERE lastRequest<=? OR count<? RETURNING count`)
    .bind(crypto.randomUUID(), key, now, cutoff, cutoff, cutoff, max).first();
}

export async function contact(request: Request, env: ContactEnv): Promise<Response> {
  if (request.method !== 'POST') return json({error:'Use the contact form to send a note.'},405);
  const origin = env.APP_ORIGIN || new URL(request.url).origin;
  if (request.headers.get('origin') !== origin) return json({error:'Please refresh this page and try again.'},403);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return json({error:'Please send your note using the contact form.'},415);
  if (Number(request.headers.get('content-length')) > maxBytes) return json({error:'Keep your message under 4,000 characters.'},413);
  const reader = request.body?.getReader();
  if (!reader) return json({error:'Write a note before sending.'},400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) { await reader.cancel(); return json({error:'Keep your message under 4,000 characters.'},413); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.length; }
  let body: Record<string, unknown>;
  try { body = JSON.parse(new TextDecoder().decode(bytes)); } catch { return json({error:'Please check your note and try again.'},400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({error:'Please check your note and try again.'},400);
  if (body.website) return json({ok:true});
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!name || name.length > 80 || /[\x00-\x1f\x7f]/.test(name)) return json({error:'Add your name, using up to 80 characters.'},400);
  if (email.length > 254 || !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(email) || /[\x00-\x1f\x7f]/.test(email)) return json({error:'Add a valid email address so I can reply.'},400);
  if (!message || message.length > 4000 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(message)) return json({error:'Write a message of up to 4,000 characters.'},400);
  const loopback = ['127.0.0.1','localhost','[::1]'].includes(new URL(request.url).hostname);
  // Local contacts use an explicitly configured, recipient-restricted remote
  // binding. Local sign-in and account mail retain their existing inbox mode.
  const sender = loopback ? env.CONTACT_EMAIL : env.EMAIL_ENABLED === 'true' ? env.EMAIL : undefined;
  if (!sender) return json({error:'Your note couldn’t be sent just now. Please try again later.'},503);
  const peer = request.headers.get('cf-connecting-ip') || 'local';
  const hash = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${env.AUTH_SECRET}:contact:${peer}`));
  const key = Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
  if (!await takeSlot(env.DB,`contact:ip:${key}`,15*60_000,3)) return json({error:'You’ve sent a few notes recently. Please try again in 15 minutes.'},429,900);
  // Bound public-form traffic independently of sign-in/account email capacity.
  if (!await takeSlot(env.DB,'contact:daily',24*60*60_000,60)) return json({error:'The contact form is taking a breather. Please try again tomorrow.'},429,86400);
  try { await sender.send(contactEmail(name,email,message)); }
  catch { return json({error:'Your note couldn’t be sent. Your message is still here; please try again.'},502); }
  return json({ok:true});
}
