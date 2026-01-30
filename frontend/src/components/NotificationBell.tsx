/**
 * Notification Bell Component
 * 
 * Displays notification bell icon with unread count badge and dropdown
 */

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '@/services/notificationService';
import { Notification } from '@/types/system';
import { ROUTES } from '@/constants/routes';
import './NotificationBell.css';

const NotificationBell: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();

    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      fetchUnreadCount();
      if (isOpen) {
        fetchNotifications();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationService.getNotifications({ limit: 10 });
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

  const handleMarkAsRead = async (notificationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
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

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id, {} as React.MouseEvent);
    }

    // Navigate based on notification type
    if (notification.data?.contestId) {
      navigate(`${ROUTES.CONTESTS}/${notification.data.contestId}`);
    } else if (notification.data?.problemId) {
      navigate(`${ROUTES.PROBLEMS}/${notification.data.problemId}`);
    } else if (notification.data?.discussionId) {
      navigate(`${ROUTES.DISCUSSION_DETAIL.replace(':id', notification.data.discussionId)}`);
    }

    setIsOpen(false);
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

  return (
    <div className="notification-bell-container" ref={dropdownRef}>
      <button
        className="notification-bell-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <span className="notification-bell-icon">🔔</span>
        {unreadCount > 0 && (
          <span className="notification-bell-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-bell-dropdown">
          <div className="notification-bell-header">
            <h3>Notifications</h3>
            <button
              className="notification-bell-view-all"
              onClick={() => {
                navigate(ROUTES.NOTIFICATIONS);
                setIsOpen(false);
              }}
            >
              View All
            </button>
          </div>

          <div className="notification-bell-list">
            {loading ? (
              <div className="notification-bell-loading">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="notification-bell-empty">No notifications</div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-bell-item ${!notification.isRead ? 'unread' : ''}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-bell-item-icon">
                    {getNotificationIcon(notification.notificationType)}
                  </div>
                  <div className="notification-bell-item-content">
                    <div className="notification-bell-item-title">{notification.title}</div>
                    {notification.content && (
                      <div className="notification-bell-item-message">{notification.content}</div>
                    )}
                    <div className="notification-bell-item-time">
                      {formatTime(notification.createdAt)}
                    </div>
                  </div>
                  {!notification.isRead && (
                    <button
                      className="notification-bell-mark-read"
                      onClick={(e) => handleMarkAsRead(notification.id, e)}
                      aria-label="Mark as read"
                    >
                      ●
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;



