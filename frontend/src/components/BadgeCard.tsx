/**
 * Badge Card Component
 * 
 * Displays a badge with name, description, and earned date
 */

import React from 'react';
import { UserBadge, BadgeType } from '@/types/gamification';
import './BadgeCard.css';

interface BadgeCardProps {
  badge: UserBadge;
  size?: 'sm' | 'md' | 'lg';
}

const BadgeCard: React.FC<BadgeCardProps> = ({ badge, size = 'md' }) => {
  const getBadgeTypeColor = (type: BadgeType): string => {
    const colors: Record<BadgeType, string> = {
      problem_solving: '#4caf50',
      contest: '#ff9800',
      streak: '#2196f3',
      social: '#9c27b0',
      special: '#f44336',
      milestone: '#ffd700',
    };
    return colors[type] || '#666';
  };

  const getBadgeIcon = (type: BadgeType): string => {
    const icons: Record<BadgeType, string> = {
      problem_solving: '💡',
      contest: '🏆',
      streak: '🔥',
      social: '👥',
      special: '⭐',
      milestone: '🎯',
    };
    return icons[type] || '🏅';
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className={`badge-card badge-card-${size}`}>
      <div
        className="badge-icon"
        style={{ backgroundColor: getBadgeTypeColor(badge.badgeType) }}
      >
        {badge.badgeIconUrl ? (
          <img src={badge.badgeIconUrl} alt={badge.badgeName} />
        ) : (
          <span className="badge-emoji">{getBadgeIcon(badge.badgeType)}</span>
        )}
      </div>
      <div className="badge-info">
        <h3 className="badge-name">{badge.badgeName}</h3>
        {badge.badgeDescription && (
          <p className="badge-description">{badge.badgeDescription}</p>
        )}
        <div className="badge-meta">
          <span className="badge-type">{badge.badgeType.replace('_', ' ')}</span>
          <span className="badge-date">Earned {formatDate(badge.earnedAt)}</span>
        </div>
      </div>
    </div>
  );
};

export default BadgeCard;



