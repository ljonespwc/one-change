import { guestVoteLimit, validChoices, type OpinionChoice } from './onboardingRules.ts';
export type GuestChoice = OpinionChoice & { expires: number };
export const guestKey = 'one-change-guest-preferences-v3';
const previousGuestKey = 'one-change-guest-choices-v2';
export const legacyGuestKey = 'one-change-guest-choice-v1';
export const turnKey = 'one-change-first-turn-v1';
const continuationKey = 'one-change-continuation-v1';
export function guestChoices(): GuestChoice[] {
  let value;
  try {
    const current = localStorage.getItem(guestKey);
    value=JSON.parse(current || localStorage.getItem(previousGuestKey) || localStorage.getItem(legacyGuestKey) || '[]');
    if (!current) value=(Array.isArray(value) ? value : [value]).map(choice => ({...choice, rating: Number.isInteger(choice.rating) && Math.abs(choice.rating)<=2 ? Math.sign(choice.rating) : choice.rating}));
  }
  catch { value=[]; }
  try {
    // A magic link can open on another device. Its signed choices travel with it;
    // only the server may trust the signature or count them as saved opinions.
    const token = new URLSearchParams(location.hash.slice(1)).get('continue');
    if(token) {
      const encoded=token.split('.')[0].replaceAll('-','+').replaceAll('_','/');
      const payload=JSON.parse(atob(encoded));
      if(payload.expires > Date.now()) value=(payload.choices || [payload]).map((choice: OpinionChoice)=>({...choice,rating:payload.model==='preference' ? choice.rating : Number.isInteger(choice.rating) && Math.abs(choice.rating)<=2 ? Math.sign(choice.rating) : choice.rating,expires:payload.expires}));
    }
  } catch { /* A malformed link must not erase valid choices in browser storage. */ }
  if (!Array.isArray(value)) value = [value]; // Preserve the previous single-choice browser format.
  return validChoices(value) ? value.filter((choice): choice is GuestChoice => 'expires' in choice && typeof choice.expires==='number' && Number.isFinite(choice.expires) && choice.expires > Date.now()) : [];
}
export function saveGuest(choices: GuestChoice[]) {
  try {
    if(choices.length) localStorage.setItem(guestKey,JSON.stringify(choices)); else localStorage.removeItem(guestKey);
    localStorage.removeItem(legacyGuestKey);
    localStorage.removeItem(previousGuestKey);
  } catch { /* The current tab still retains its choices when storage is unavailable. */ }
}
export function withGuestChoice(choices: GuestChoice[], choice: GuestChoice): GuestChoice[] {
  const current=choices.filter(value=>value.expires>Date.now());
  if(current.some(value=>value.id===choice.id)) return current;
  return current.length<guestVoteLimit ? [...current,choice] : current;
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

// Keep the shared change and results view when returning from the homepage.
// Tracking parameters are not part of that destination.
export function comparisonReturnPath(value: string): string | null {
  const match = value.match(/^(\/c\/[a-zA-Z0-9-]{1,80})(?:\?([^#]*))?$/);
  if (!match || match[0] !== value) return null;
  const results = new URLSearchParams(match[2]).get('view') === 'results';
  return match[1] + (results ? '?view=results' : '');
}
