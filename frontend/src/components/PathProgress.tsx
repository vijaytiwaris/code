/**
 * Path Progress Component
 * 
 * Displays learning path progress with visual indicators
 */

import React from 'react';
import { UserPathProgress } from '@/types/learning';
import './PathProgress.css';

interface PathProgressProps {
  progress: UserPathProgress;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const PathProgress: React.FC<PathProgressProps> = ({ progress, showDetails = true, size = 'md' }) => {
  const percentage = Math.round(progress.completionPercentage);
  const isCompleted = percentage >= 100;

  const getProgressColor = (percentage: number): string => {
    if (percentage >= 100) return '#22c55e'; // Green
    if (percentage >= 75) return '#3b82f6'; // Blue
    if (percentage >= 50) return '#f59e0b'; // Orange
    if (percentage >= 25) return '#ef4444'; // Red
    return '#6b7280'; // Gray
  };

  return (
    <div className={`path-progress path-progress-${size}`}>
      <div className="path-progress-header">
        <div className="path-progress-info">
          <span className="progress-label">Progress</span>
          {showDetails && (
            <span className="progress-stats">
              {progress.problemsCompleted} / {progress.totalProblems} problems
            </span>
          )}
        </div>
        <span className="progress-percentage">{percentage}%</span>
      </div>

      <div className="path-progress-bar-container">
        <div
          className="path-progress-bar"
          style={{
            width: `${percentage}%`,
            backgroundColor: getProgressColor(percentage),
          }}
        >
          {isCompleted && <span className="progress-complete-icon">✓</span>}
        </div>
      </div>

      {showDetails && (
        <div className="path-progress-footer">
          {isCompleted ? (
            <span className="progress-complete-text">
              🎉 Path completed on {new Date(progress.completedAt!).toLocaleDateString()}
            </span>
          ) : (
            <span className="progress-status-text">
              Started {new Date(progress.startedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default PathProgress;



