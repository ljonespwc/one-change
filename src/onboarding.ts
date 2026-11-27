export type GuestChoice = { id: string; rating: number; expires: number };
export const guestKey = 'one-change-guest-choice-v1';
export const turnKey = 'one-change-first-turn-v1';
const continuationKey = 'one-change-continuation-v1';
export function guestChoice(): GuestChoice | null {
  try {
    // A failed/expired magic link may land in a fresh tab. Keep its first pick
    // available for a replacement link; the server verifies it before saving.
    const token = new URLSearchParams(location.hash.slice(1)).get('continue');
    let value = JSON.parse(localStorage.getItem(guestKey) || 'null');
    if(token) {
      const encoded=token.split('.')[0].replaceAll('-','+').replaceAll('_','/');
      value=JSON.parse(atob(encoded));
    }
    return value && /^[a-zA-Z0-9-]{1,80}$/.test(value.id) && Number.isInteger(value.rating) && value.rating >= -2 && value.rating <= 2 && value.expires > Date.now() ? value : null;
  } catch { return null; }
}
export function saveGuest(choice: GuestChoice | null) {
  try { if(choice) localStorage.setItem(guestKey,JSON.stringify(choice)); else localStorage.removeItem(guestKey); } catch { /* Voting still works without browser storage. */ }
}
export function completedTurn() { try { return localStorage.getItem(turnKey)==='yes'; } catch { return false; } }
export function rememberTurn() { try { localStorage.setItem(turnKey,'yes'); } catch { /* Optional browser preference. */ } }
export function continuation() {
  const token = new URLSearchParams(location.hash.slice(1)).get('continue');
  try { return token || localStorage.getItem(continuationKey); } catch { return token; }
}
export function saveContinuation(token: string | null) {
  try { if(token) localStorage.setItem(continuationKey,token); else localStorage.removeItem(continuationKey); } catch { /* The email link still carries the continuation. */ }
}
export function clearContinuation() {
  saveContinuation(null);
  if(new URLSearchParams(location.hash.slice(1)).has('continue')) history.replaceState(null,'',location.pathname+location.search);
}
