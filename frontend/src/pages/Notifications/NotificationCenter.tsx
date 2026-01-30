/**
 * Notification Center Page
 * 
 * Full notifications list with filters and actions
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { notificationService } from '@/services/notificationService';
import { Notification, NotificationType } from '@/types/system';
import './NotificationCenter.css';

const NotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<'all' | 'unread' | NotificationType>('all');
  const [selectedType, setSelectedType] = useState<NotificationType | null>(null);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, [filter, selectedType]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      
      if (filter === 'unread') {
        filters.isRead = false;
      } else if (selectedType) {
        filters.notificationType = selectedType;
      }

      const response = await notificationService.getNotifications(filters);
      if (response.success && response.data) {
        setNotifications(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationService.getUnreadCount();
      if (response.success && response.data) {
        setUnreadCount(response.data.count);
      }
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleDelete = async (notificationId: string) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'contest_reminder':
      case 'contest_result':
        return '🏆';
      case 'achievement':
        return '🎉';
      case 'friend_activity':
      case 'friend_request':
        return '👥';
      case 'rating_change':
        return '📈';
      case 'submission_result':
        return '✅';
      default:
        return '🔔';
    }
  };

  const notificationTypes: NotificationType[] = [
    'contest_reminder',
    'achievement',
    'friend_activity',
    'friend_request',
    'team_invitation',
    'submission_result',
    'rating_change',
    'system_announcement',
    'streak_reminder',
    'goal_progress',
    'learning_path_update',
    'contest_result',
  ];

  return (
    <>
      <Helmet>
        <title>Notifications - LeetCode</title>
        <meta name="description" content="View and manage your notifications" />
      </Helmet>

      <div className="notification-center">
        <div className="notification-center-header">
          <h1>Notifications</h1>
          {unreadCount > 0 && (
            <button className="notification-center-mark-all" onClick={handleMarkAllAsRead}>
              Mark all as read
            </button>
          )}
        </div>

        <div className="notification-center-filters">
          <button
            className={`notification-center-filter ${filter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setFilter('all');
              setSelectedType(null);
            }}
          >
            All
          </button>
          <button
            className={`notification-center-filter ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => {
              setFilter('unread');
              setSelectedType(null);
            }}
          >
            Unread ({unreadCount})
          </button>
          {notificationTypes.map((type) => (
            <button
              key={type}
              className={`notification-center-filter ${selectedType === type ? 'active' : ''}`}
              onClick={() => {
                setFilter(type);
                setSelectedType(type);
              }}
            >
              {type.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        <div className="notification-center-list">
          {loading ? (
            <div className="notification-center-loading">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="notification-center-empty">No notifications</div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-center-item ${!notification.isRead ? 'unread' : ''}`}
              >
                <div className="notification-center-item-icon">
                  {getNotificationIcon(notification.notificationType)}
                </div>
                <div className="notification-center-item-content">
                  <div className="notification-center-item-header">
                    <div className="notification-center-item-title">{notification.title}</div>
                    <div className="notification-center-item-time">
                      {formatTime(notification.createdAt)}
                    </div>
                  </div>
                  {notification.content && (
                    <div className="notification-center-item-message">{notification.content}</div>
                  )}
                  <div className="notification-center-item-type">
                    {notification.notificationType.replace(/_/g, ' ')}
                  </div>
                </div>
                <div className="notification-center-item-actions">
                  {!notification.isRead && (
                    <button
                      className="notification-center-action"
                      onClick={() => handleMarkAsRead(notification.id)}
                      title="Mark as read"
                    >
                      ✓
                    </button>
                  )}
                  <button
                    className="notification-center-action delete"
                    onClick={() => handleDelete(notification.id)}
                    title="Delete"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationCenter;



