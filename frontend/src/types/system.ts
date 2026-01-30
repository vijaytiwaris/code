/**
 * Types for system features (frontend)
 * Matching backend types
 */

export type NotificationType =
  | 'contest_reminder'
  | 'achievement'
  | 'friend_activity'
  | 'friend_request'
  | 'team_invitation'
  | 'submission_result'
  | 'rating_change'
  | 'system_announcement'
  | 'streak_reminder'
  | 'goal_progress'
  | 'learning_path_update'
  | 'contest_result';

export interface Notification {
  id: string;
  userId: string;
  notificationType: NotificationType;
  title: string;
  content: string | null;
  data: any | null; // JSONB
  isRead: boolean;
  readAt: Date | null;
  isSent: boolean;
  sentAt: Date | null;
  createdAt: Date;
}

export interface NotificationFilters {
  isRead?: boolean;
  notificationType?: NotificationType;
  limit?: number;
  offset?: number;
}

export interface VideoSolution {
  id: string;
  problemId: string;
  videoUrl: string;
  videoTitle: string | null;
  videoDescription: string | null;
  videoDuration: number | null; // seconds
  videoQuality: string | null;
  videoLanguage: string;
  isPremium: boolean;
  viewsCount: number;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
  // Enhanced fields
  transcript?: string | null;
  chapters?: VideoChapter[] | null;
  availableQualities?: string[] | null;
  thumbnailUrl?: string | null;
  provider?: 'youtube' | 'vimeo' | 'custom' | null;
  providerVideoId?: string | null;
}

export interface VideoChapter {
  title: string;
  timestamp: number; // seconds
  description?: string;
}

export interface VideoProgress {
  userId: string;
  videoId: string;
  currentTime: number; // seconds
  watchedDuration: number; // seconds
  isCompleted: boolean;
  lastWatchedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SavedSearch {
  id: string;
  userId: string;
  searchName: string | null;
  searchQuery: string;
  searchFilters: any | null; // JSONB
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSavedSearchData {
  searchName?: string | null;
  searchQuery: string;
  searchFilters?: any | null;
}

