/**
 * Upgrade Prompt Component
 * 
 * Shows upgrade prompt for free users trying to access premium content
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import './UpgradePrompt.css';

interface UpgradePromptProps {
  title?: string;
  message?: string;
  feature?: string;
  className?: string;
}

const UpgradePrompt: React.FC<UpgradePromptProps> = ({
  title = 'Premium Feature',
  message = 'This feature requires a premium subscription. Upgrade now to unlock all premium features!',
  feature,
  className = '',
}) => {
  return (
    <div className={`upgrade-prompt ${className}`}>
      <div className="upgrade-prompt-content">
        <div className="upgrade-prompt-icon">⭐</div>
        <h3 className="upgrade-prompt-title">{title}</h3>
        <p className="upgrade-prompt-message">{message}</p>
        {feature && (
          <p className="upgrade-prompt-feature">Feature: {feature}</p>
        )}
        <div className="upgrade-prompt-actions">
          <Link to={ROUTES.PRICING}>
            <Button variant="primary" size="lg">
              Upgrade to Premium
            </Button>
          </Link>
          <Link to={ROUTES.HOME}>
            <Button variant="outline" size="lg">
              Go Back
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UpgradePrompt;

