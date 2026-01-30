/**
 * Types for notifications system
 * Following code.sql schema exactly
 */

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface NotificationRow {
  id: string;
  user_id: string;
  notification_type: string;
  notification_title: string;
  notification_content: string | null;
  notification_data: any | null; // JSONB
  is_read: boolean;
  read_at: Date | null;
  is_sent: boolean;
  sent_at: Date | null;
  created_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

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

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface CreateNotificationData {
  userId: string;
  notificationType: NotificationType;
  title: string;
  content?: string | null;
  data?: any | null; // JSONB for additional data
}

export interface NotificationFilters {
  isRead?: boolean;
  notificationType?: NotificationType;
  limit?: number;
  offset?: number;
}

