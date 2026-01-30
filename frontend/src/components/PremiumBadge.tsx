/**
 * Premium Badge Component
 * 
 * Displays premium badge/indicator on premium content
 */

import React from 'react';
import './PremiumBadge.css';

interface PremiumBadgeProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
  className?: string;
}

const PremiumBadge: React.FC<PremiumBadgeProps> = ({
  size = 'medium',
  showText = true,
  className = '',
}) => {
  return (
    <span className={`premium-badge premium-badge-${size} ${className}`}>
      <span className="premium-badge-icon">⭐</span>
      {showText && <span className="premium-badge-text">Premium</span>}
    </span>
  );
};

export default PremiumBadge;



