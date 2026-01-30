/**
 * Notification Repository - Data Access Layer
 * 
 * Handles data access for system.notifications table
 */

import { query } from '@/config/database';
import { Notification, CreateNotificationData, NotificationFilters } from '@/types/notifications';
import {
  mapNotificationRowToNotification,
  mapCreateNotificationDataToRow,
} from '@/models/Notification';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class NotificationRepository {
  /**
   * Get notifications by user ID with filters
   */
  async getByUserId(userId: string, filters?: NotificationFilters): Promise<Notification[]> {
    try {
      let sql = `SELECT * FROM system.notifications WHERE user_id = $1`;
      const params: any[] = [userId];
      let paramIndex = 2;

      if (filters?.isRead !== undefined) {
        sql += ` AND is_read = $${paramIndex}`;
        params.push(filters.isRead);
        paramIndex++;
      }

      if (filters?.notificationType) {
        sql += ` AND notification_type = $${paramIndex}`;
        params.push(filters.notificationType);
        paramIndex++;
      }

      sql += ` ORDER BY created_at DESC`;

      if (filters?.limit) {
        sql += ` LIMIT $${paramIndex}`;
        params.push(filters.limit);
        paramIndex++;
      }

      if (filters?.offset) {
        sql += ` OFFSET $${paramIndex}`;
        params.push(filters.offset);
      }

      const result = await query(sql, params);

      return result.rows.map((row) => mapNotificationRowToNotification(row as any));
    } catch (error: any) {
      logger.error('Get notifications by user ID error:', error);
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
      const result = await query(
        `SELECT COUNT(*) as count FROM system.notifications 
        WHERE user_id = $1 AND is_read = false`,
        [userId]
      );

      return parseInt(result.rows[0].count, 10);
    } catch (error: any) {
      logger.error('Get unread count error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch unread count',
      };
    }
  }

  /**
   * Get notification by ID
   */
  async getById(id: string): Promise<Notification | null> {
    try {
      const result = await query(
        `SELECT * FROM system.notifications WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapNotificationRowToNotification(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get notification by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch notification',
      };
    }
  }

  /**
   * Create notification
   */
  async create(data: CreateNotificationData): Promise<Notification> {
    try {
      const createRow = mapCreateNotificationDataToRow(data);
      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO system.notifications (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapNotificationRowToNotification(result.rows[0] as any);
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
  async markAsRead(id: string): Promise<Notification> {
    try {
      const result = await query(
        `UPDATE system.notifications
        SET is_read = true,
            read_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *`,
        [id]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Notification not found',
        };
      }

      return mapNotificationRowToNotification(result.rows[0] as any);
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
      await query(
        `UPDATE system.notifications
        SET is_read = true,
            read_at = CURRENT_TIMESTAMP
        WHERE user_id = $1 AND is_read = false`,
        [userId]
      );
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
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM system.notifications WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Notification not found',
        };
      }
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
}

export const notificationRepository = new NotificationRepository();



