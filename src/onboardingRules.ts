import { validPreference } from './preferences.ts';
export const guestVoteLimit = 5;
export const profileVoteLimit = 8;
export type OpinionChoice = { id: string; rating: number; responseMs?: number };

// Timing is optional. An invalid or abandoned observation never rejects a vote.
export function voteDuration(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 300_000 ? value : undefined;
}

export function validChoices(value: unknown): value is OpinionChoice[] {
  if (!Array.isArray(value) || !value.length || value.length > guestVoteLimit) return false;
  return value.every(choice => choice && typeof choice.id === 'string'
    && /^[a-zA-Z0-9-]{1,80}$/.test(choice.id)
    && validPreference(choice.rating))
    && new Set(value.map(choice => choice.id)).size === value.length;
}
