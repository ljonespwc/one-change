export const changeIntents = [
  'Yes',
  'Maybe',
  'I’m just here to vote',
] as const;

export type Profile = { gender: string; ageRange: string; changeIntent: string | null };

// Earlier profiles keep their other answers while the new question is unanswered.
export function hasCompleteProfile(profile: Profile | null | undefined): boolean {
  return !!profile?.gender && !!profile.ageRange && changeIntents.some(intent => intent === profile.changeIntent);
}
