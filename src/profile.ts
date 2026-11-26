export const personalStyles = [
  'Mostly understated',
  'A mix of understated and bold',
  'Mostly bold',
  'Prefer not to say',
] as const;

export type Profile = { gender: string; ageRange: string; personalStyle: string | null };

// Earlier profiles keep their other answers while the new question is unanswered.
export function hasCompleteProfile(profile: Profile | null | undefined): boolean {
  return !!profile?.gender && !!profile.ageRange && personalStyles.some(style => style === profile.personalStyle);
}
