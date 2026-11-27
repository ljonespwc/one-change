import type { Comparison, Participation } from './comparison';
export type PostingAvailability = { postingEnabled: boolean; nextPostAt: string | null };
export type Milestone = { kind: 'unlock' } | ({ kind: 'complete'; item: Comparison } & PostingAvailability);
export type MilestoneNotice = { milestone: Milestone; participation: Participation };
