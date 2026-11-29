import type { Comparison } from './comparison';

export type ActivityMetric = 'accounts' | 'votes' | 'uploads' | 'purchases';
export type ActivityCounts = Record<ActivityMetric, number>;
export type AdminAnalytics = {
  days: 7 | 30 | 90; timezone: string; from: string; through: string; updatedAt: string;
  current: ActivityCounts; previous: ActivityCounts; total: ActivityCounts; voters: number;
  daily: (ActivityCounts & { date: string })[];
};

export type ReportAction = 'dismiss' | 'remove' | 'restore';
export type ReportCase = {
  id: string; name: string; description: string; creatorEmail: string | null;
  status: 'live' | 'retired'; moderationStatus: 'visible' | 'removed';
  reportCount: number; openCount: number; lastReportedAt: string; voteCount: number;
  reasons: string[];
  version: number; reviewThrough: string;
};
export type ReportQueue = {
  cases: ReportCase[]; counts: { open: number; resolved: number; removed: number };
  total: number; offset: number; hasMore: boolean;
};
export type ReportDetail = {
  comparison: Comparison; creatorEmail: string | null; version: number; reviewThrough: string;
  reports: { id: string; reason: string; reporterEmail: string | null; createdAt: string; resolution: 'open' | 'dismissed' | 'removed'; reviewedAt: string | null }[];
  actions: { id: string; action: ReportAction; createdAt: string; adminEmail: string }[];
};
