/**
 * Notification Service
 * 
 * API calls for notification-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Notification, NotificationFilters } from '@/types/system';
import { ApiResponse } from '@/types/api';

class NotificationService {
  /**
   * Get notifications
   * GET /api/notifications
   */
  async getNotifications(filters?: NotificationFilters): Promise<ApiResponse<Notification[]>> {
    const params: Record<string, any> = {};
    
    if (filters?.isRead !== undefined) params.isRead = filters.isRead.toString();
    if (filters?.notificationType) params.notificationType = filters.notificationType;
    if (filters?.limit) params.limit = filters.limit.toString();
    if (filters?.offset) params.offset = filters.offset.toString();

    return apiService.get(API_ENDPOINTS.NOTIFICATIONS.LIST, params);
  }

  /**
   * Get unread count
   * GET /api/notifications/unread-count
   */
  async getUnreadCount(): Promise<ApiResponse<{ count: number }>> {
    return apiService.get(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT);
  }

  /**
   * Mark notification as read
   * PUT /api/notifications/:id/read
   */
  async markAsRead(notificationId: string): Promise<ApiResponse<void>> {
    return apiService.put(`${API_ENDPOINTS.NOTIFICATIONS.MARK_READ}/${notificationId}/read`);
  }

  /**
   * Mark all notifications as read
   * PUT /api/notifications/read-all
   */
  async markAllAsRead(): Promise<ApiResponse<void>> {
    return apiService.put(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
  }

  /**
   * Delete notification
   * DELETE /api/notifications/:id
   */
  async deleteNotification(notificationId: string): Promise<ApiResponse<void>> {
    return apiService.delete(`${API_ENDPOINTS.NOTIFICATIONS.DELETE}/${notificationId}`);
  }
}

export const notificationService = new NotificationService();



