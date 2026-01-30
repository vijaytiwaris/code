/**
 * Notification Service - Business Logic Layer
 * 
 * Handles notification business logic
 */

import { notificationRepository } from '@/repositories/notificationRepository';
import { Notification, CreateNotificationData, NotificationFilters } from '@/types/notifications';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class NotificationService {
  /**
   * Get notifications for user
   */
  async getNotifications(userId: string, filters?: NotificationFilters): Promise<Notification[]> {
    try {
      return await notificationRepository.getByUserId(userId, filters);
    } catch (error: any) {
      logger.error('Get notifications error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch notifications',
      };
    }
  }

  /**
   * Get unread count for user
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      return await notificationRepository.getUnreadCount(userId);
    } catch (error: any) {
      logger.error('Get unread count error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch unread count',
      };
    }
  }

  /**
   * Create notification
   */
  async createNotification(data: CreateNotificationData): Promise<Notification> {
    try {
      return await notificationRepository.create(data);
    } catch (error: any) {
      logger.error('Create notification error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create notification',
      };
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, userId: string): Promise<void> {
    try {
      // Verify ownership
      const notification = await notificationRepository.getById(notificationId);
      if (!notification) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Notification not found',
        };
      }

      if (notification.userId !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Unauthorized',
        };
      }

      await notificationRepository.markAsRead(notificationId);
    } catch (error: any) {
      logger.error('Mark as read error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to mark notification as read',
      };
    }
  }

  /**
   * Mark all notifications as read for user
   */
  async markAllAsRead(userId: string): Promise<void> {
    try {
      await notificationRepository.markAllAsRead(userId);
    } catch (error: any) {
      logger.error('Mark all as read error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to mark all notifications as read',
      };
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string, userId: string): Promise<void> {
    try {
      // Verify ownership
      const notification = await notificationRepository.getById(notificationId);
      if (!notification) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Notification not found',
        };
      }

      if (notification.userId !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Unauthorized',
        };
      }

      await notificationRepository.delete(notificationId);
    } catch (error: any) {
      logger.error('Delete notification error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete notification',
      };
    }
  }

  /**
   * Send contest reminder notification
   */
  async sendContestReminder(contestId: string, userId: string, contestName: string, startTime: Date): Promise<void> {
    try {
      const timeUntilStart = startTime.getTime() - new Date().getTime();
      const hoursUntilStart = Math.floor(timeUntilStart / (1000 * 60 * 60));

      let message = '';
      if (hoursUntilStart <= 1) {
        message = `Contest "${contestName}" starts in less than an hour!`;
      } else if (hoursUntilStart <= 24) {
        message = `Contest "${contestName}" starts in ${hoursUntilStart} hours.`;
      } else {
        const daysUntilStart = Math.floor(hoursUntilStart / 24);
        message = `Contest "${contestName}" starts in ${daysUntilStart} day${daysUntilStart > 1 ? 's' : ''}.`;
      }

      await this.createNotification({
        userId,
        notificationType: 'contest_reminder',
        title: 'Contest Reminder',
        content: message,
        data: {
          contestId,
          contestName,
          startTime: startTime.toISOString(),
        },
      });
    } catch (error: any) {
      logger.error('Send contest reminder error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to send contest reminder',
      };
    }
  }

  /**
   * Send achievement notification
   */
  async sendAchievementNotification(userId: string, achievement: string, achievementType: string): Promise<void> {
    try {
      await this.createNotification({
        userId,
        notificationType: 'achievement',
        title: 'Achievement Unlocked!',
        content: `Congratulations! You've earned: ${achievement}`,
        data: {
          achievement,
          achievementType,
        },
      });
    } catch (error: any) {
      logger.error('Send achievement notification error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to send achievement notification',
      };
    }
  }

  /**
   * Send friend activity notification
   */
  async sendFriendActivityNotification(
    userId: string,
    friendId: string,
    activity: string,
    activityDetails?: any
  ): Promise<void> {
    try {
      await this.createNotification({
        userId,
        notificationType: 'friend_activity',
        title: 'Friend Activity',
        content: activity,
        data: {
          friendId,
          activityDetails,
        },
      });
    } catch (error: any) {
      logger.error('Send friend activity notification error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to send friend activity notification',
      };
    }
  }
}

export const notificationService = new NotificationService();



