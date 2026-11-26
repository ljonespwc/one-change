import { json } from './creator';

// Session refreshes change updatedAt/expiresAt, not the original sign-in time.
export function isRecentSignIn(createdAt: Date | string | undefined, now = Date.now()) {
  const age = now - new Date(createdAt ?? '').getTime();
  return age >= 0 && age < 30 * 60 * 1000;
}

export async function resendEmailChange(db: D1Database, user: { id: string; email: string }, newEmail: unknown, send?: (email: string, code: string) => Promise<void>) {
  if (typeof newEmail !== 'string') return json({ error: 'Enter your new email.' }, 400);
  const guard = await db.prepare('SELECT value,expiresAt FROM verification WHERE identifier=?').bind(`one-change-email:${user.id}`).first<{ value: string; expiresAt: string }>();
  if (!guard || Date.parse(guard.expiresAt) <= Date.now() || JSON.parse(guard.value).newEmail !== newEmail || JSON.parse(guard.value).oldEmail !== user.email)
    return json({ error: 'This email change expired. Start over to try again.' }, 409);
  const cooldown = await db.prepare('INSERT INTO rateLimit(id,key,count,lastRequest) VALUES (?,?,1,?) ON CONFLICT(key) DO UPDATE SET lastRequest=excluded.lastRequest,count=1 WHERE rateLimit.lastRequest<?').bind(crypto.randomUUID(),`email-resend:${user.id}`,Date.now(),Date.now()-60000).run();
  const recent = await db.prepare("SELECT id FROM local_mail WHERE email=? AND kind='code' AND created_at > datetime('now','-60 seconds') LIMIT 1").bind(newEmail).first();
  if (!cooldown.meta.changes || recent) return json({ error: 'Give that email a moment. You can send another code after one minute.' }, 429);
  const random = new Uint32Array(1); do { crypto.getRandomValues(random); } while (random[0] >= 4294000000);
  const code = String(random[0] % 1000000).padStart(6, '0');
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)));
  const stored = btoa(String.fromCharCode(...hash)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + ':0';
  const identifier = `change-email-otp-${user.id}:${newEmail}`, guardId = `one-change-email:${user.id}`, now = new Date().toISOString();
  const result = await db.batch([
    db.prepare('DELETE FROM verification WHERE identifier=?').bind(identifier),
    db.prepare('INSERT INTO verification(id,identifier,value,expiresAt,createdAt,updatedAt) SELECT ?,?,?,expiresAt,?,? FROM verification WHERE identifier=? AND expiresAt>? AND value=?').bind(crypto.randomUUID(), identifier, stored, now, now, guardId, now, guard.value),

  ]);
  if (result[1].meta.changes) {
    if (send) await send(newEmail,code);
    else await db.prepare("INSERT INTO local_mail(id,email,kind,body) VALUES(?,?,'code',?)").bind(crypto.randomUUID(),newEmail,code).run();
  }
  return result[1].meta.changes ? json({ success: true }) : json({ error: 'This email change is no longer active. Start over.' }, 409);
}
