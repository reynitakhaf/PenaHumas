import { CONTENT_TYPES, ContentStatusKey, DAYS_OF_WEEK, PLATFORMS } from '../config/tokens';

export type Platform = (typeof PLATFORMS)[number];
export type ContentType = (typeof CONTENT_TYPES)[number];
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];
export type ContentStatus = ContentStatusKey;
export type UserRole = 'staf' | 'atasan';

export type NavPage =
  | 'dashboard'
  | 'campaigns'
  | 'calendar'
  | 'approvals'
  | 'performance'
  | 'evaluation'
  | 'archive'
  | 'settings';

export interface CampaignGoals {
  objective: string;
  audienceAge: string;
  audienceInterests: string;
  targetPlatforms: Platform[];
  kpiReach: number;
  kpiEngagementRate: number; // percentage e.g. 4.5
  kpiClicks: number;
}

// 7 days x 24 hours (0..100 intensity score) per platform
export type ActiveHourGrid = number[][]; // [dayIdx 0..6][hour 0..23]

export interface GoldenHourRecommendation {
  platform: Platform;
  bestDays: DayOfWeek[];
  bestHours: number[]; // e.g. [9, 12, 19, 20]
  peakLabel: string;
}

export interface RevisionRound {
  round: number;
  date: string; // ISO string
  reviewer: string;
  note: string;
  type: 'jadwal' | 'konten';
}

export interface ContentVersion {
  version: number;
  updatedAt: string;
  summary: string;
  title: string;
  caption: string;
  scheduledDate: string;
  scheduledTime: string;
}

export interface ContentMetrics {
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  engagementRate: number; // auto-calculated %
  recordedAt: string;
}

export interface ContentItem {
  id: string;
  campaignId: string;
  title: string;
  caption: string;
  platform: Platform;
  type: ContentType;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  pic: string; // Penanggung jawab
  status: ContentStatus;
  revisionHistory: RevisionRound[];
  versions: ContentVersion[];
  metrics?: ContentMetrics;
  publishedAt?: string;
}

export interface CampaignEvaluation {
  whatWorked: string;
  whatLacked: string;
  lessonsLearned: string;
  nextRecommendations: string;
  evaluatedAt: string;
  evaluator: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  currentStep: number; // 1..11
  goals: CampaignGoals;
  activeHours: Partial<Record<Platform, ActiveHourGrid>>;
  evaluation?: CampaignEvaluation;
  status: 'Aktif' | 'Dievaluasi' | 'Selesai';
  completedAt?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  severity: 'pink' | 'yellow' | 'blue' | 'green';
  targetPage: NavPage;
  campaignId?: string;
  contentId?: string;
  createdAt: string;
}
