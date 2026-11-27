// A portable pending choice, bound to the requested email. Nothing is counted
// until a verified account claims it. No anonymous accounts or vote rows.
type Choice = { id: string; rating: number; emailHash: string; expires: number };
const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const decode = (value: string) => Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const utf8 = new TextEncoder();
const emailHash = async (email: string) => encode(new Uint8Array(await crypto.subtle.digest('SHA-256', utf8.encode(email.trim().toLowerCase()))));
const key = (secret: string) => crypto.subtle.importKey('raw', utf8.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
export async function choiceToken(secret: string, email: string, id: string, rating: number, now = Date.now()) {
  const body = encode(utf8.encode(JSON.stringify({ id, rating, emailHash: await emailHash(email), expires: now + 30 * 60_000 })));
  const signature = await crypto.subtle.sign('HMAC', await key(secret), utf8.encode('onechange-first-vote:' + body));
  return body + '.' + encode(new Uint8Array(signature));
}
export async function readChoice(secret: string, email: string, token: unknown, now = Date.now()): Promise<Choice | null> {
  try {
    if (typeof token !== 'string' || token.length > 2048) return null;
    const [body, signature, extra] = token.split('.');
    if (!body || !signature || extra || !await crypto.subtle.verify('HMAC', await key(secret), decode(signature), utf8.encode('onechange-first-vote:' + body))) return null;
    const choice = JSON.parse(new TextDecoder().decode(decode(body))) as Choice;
    if (typeof choice.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(choice.id) || !Number.isInteger(choice.rating) || choice.rating < -2 || choice.rating > 2 || !Number.isFinite(choice.expires) || choice.expires <= now || choice.emailHash !== await emailHash(email)) return null;
    return choice;
  } catch { return null; }
}
