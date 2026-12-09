import { validPreference } from './preferences.ts';
export const guestVoteLimit = 5;
export const profileVoteLimit = 8;
export type OpinionChoice = { id: string; rating: number };

export function validChoices(value: unknown): value is OpinionChoice[] {
  if (!Array.isArray(value) || !value.length || value.length > guestVoteLimit) return false;
  return value.every(choice => choice && typeof choice.id === 'string'
    && /^[a-zA-Z0-9-]{1,80}$/.test(choice.id)
    && validPreference(choice.rating))
    && new Set(value.map(choice => choice.id)).size === value.length;
}
