/**
 * Notification Controller - Request/Response Handler
 * 
 * Handles HTTP requests for notification-related endpoints
 */

import { Request, Response } from 'express';
import { notificationService } from '@/services/notificationService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class NotificationController {
  /**
   * GET /api/notifications - Get user notifications
   */
  getNotifications = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const filters = {
        isRead: req.query.isRead === 'true' ? true : req.query.isRead === 'false' ? false : undefined,
        notificationType: req.query.notificationType as any,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string, 10) : undefined,
      };

      const notifications = await notificationService.getNotifications(userId, filters);
      sendSuccess(res, notifications, 'Notifications fetched successfully');
    } catch (error: any) {
      logger.error('Get notifications error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/notifications/unread-count - Get unread count
   */
  getUnreadCount = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const count = await notificationService.getUnreadCount(userId);
      sendSuccess(res, { count }, 'Unread count fetched successfully');
    } catch (error: any) {
      logger.error('Get unread count error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/notifications/:id/read - Mark notification as read
   */
  markAsRead = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      if (!id) {
        sendError(res, 'Notification ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      await notificationService.markAsRead(id, userId);
      sendSuccess(res, null, 'Notification marked as read');
    } catch (error: any) {
      logger.error('Mark as read error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/notifications/read-all - Mark all notifications as read
   */
  markAllAsRead = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      await notificationService.markAllAsRead(userId);
      sendSuccess(res, null, 'All notifications marked as read');
    } catch (error: any) {
      logger.error('Mark all as read error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/notifications/:id - Delete notification
   */
  deleteNotification = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      if (!id) {
        sendError(res, 'Notification ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      await notificationService.deleteNotification(id, userId);
      sendSuccess(res, null, 'Notification deleted successfully');
    } catch (error: any) {
      logger.error('Delete notification error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const notificationController = new NotificationController();



