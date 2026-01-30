/**
 * Rating Badge Component
 * 
 * Displays user rating with color coding and division badge
 */

import React from 'react';
import { UserRating, Division } from '@/types/ratings';
import './RatingBadge.css';

interface RatingBadgeProps {
  rating: UserRating;
  showChange?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const RatingBadge: React.FC<RatingBadgeProps> = ({ rating, showChange = true, size = 'md' }) => {
  const getDivisionColor = (division: Division): string => {
    switch (division) {
      case 'Bronze':
        return '#cd7f32';
      case 'Silver':
        return '#c0c0c0';
      case 'Gold':
        return '#ffd700';
      case 'Platinum':
        return '#00d4ff';
      case 'Diamond':
        return '#b9f2ff';
      case 'Master':
        return '#ff6b6b';
      default:
        return '#6b7280';
    }
  };

  const getRatingColor = (rating: number): string => {
    if (rating >= 2400) return '#ff6b6b'; // Master
    if (rating >= 1900) return '#b9f2ff'; // Diamond
    if (rating >= 1600) return '#00d4ff'; // Platinum
    if (rating >= 1400) return '#ffd700'; // Gold
    if (rating >= 1200) return '#c0c0c0'; // Silver
    return '#cd7f32'; // Bronze
  };

  const formatRatingChange = (change: number): string => {
    if (change > 0) return `+${change}`;
    if (change < 0) return `${change}`;
    return '0';
  };

  const divisionColor = getDivisionColor(rating.division);
  const ratingColor = getRatingColor(rating.currentRating);

  return (
    <div className={`rating-badge rating-badge-${size}`}>
      <div className="rating-badge-content">
        <div className="rating-display">
          <span className="rating-value" style={{ color: ratingColor }}>
            {rating.currentRating}
          </span>
          {showChange && rating.ratingChange !== 0 && (
            <span
              className={`rating-change ${rating.ratingChange > 0 ? 'positive' : 'negative'}`}
            >
              {formatRatingChange(rating.ratingChange)}
            </span>
          )}
        </div>
        <div
          className="division-badge"
          style={{
            backgroundColor: divisionColor,
            color: rating.division === 'Gold' || rating.division === 'Silver' ? '#000' : '#fff',
          }}
        >
          {rating.division}
        </div>
      </div>
      {rating.peakRating > rating.currentRating && (
        <div className="peak-rating">
          Peak: {rating.peakRating}
        </div>
      )}
    </div>
  );
};

export default RatingBadge;



