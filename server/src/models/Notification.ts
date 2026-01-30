/**
 * Notification Model - Data Transformation Layer
 * 
 * Maps database rows to application objects and vice-versa
 */

import {
  Notification,
  NotificationRow,
  CreateNotificationData,
} from '@/types/notifications';

// ============================================================================
// Notification Mappers
// ============================================================================

export function mapNotificationRowToNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    userId: row.user_id,
    notificationType: row.notification_type as any,
    title: row.notification_title,
    content: row.notification_content,
    data: row.notification_data,
    isRead: row.is_read,
    readAt: row.read_at,
    isSent: row.is_sent,
    sentAt: row.sent_at,
    createdAt: row.created_at,
  };
}

export function mapCreateNotificationDataToRow(data: CreateNotificationData): Partial<NotificationRow> {
  return {
    user_id: data.userId,
    notification_type: data.notificationType,
    notification_title: data.title,
    notification_content: data.content || null,
    notification_data: data.data || null,
    is_read: false,
    read_at: null,
    is_sent: false,
    sent_at: null,
  };
}

