/**
 * Problem Card Component
 * 
 * Reusable card component for displaying problem information
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Problem, ProblemStatus } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import './ProblemCard.css';

interface ProblemCardProps {
  problem: Problem;
  status?: ProblemStatus;
  problemNumber?: number;
}

const ProblemCard: React.FC<ProblemCardProps> = ({ problem, status, problemNumber }) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'difficulty-easy';
      case 'Medium':
        return 'difficulty-medium';
      case 'Hard':
        return 'difficulty-hard';
      case 'Expert':
        return 'difficulty-expert';
      default:
        return 'difficulty-easy';
    }
  };

  const getStatusBadge = (status?: ProblemStatus) => {
    if (!status || status === 'not_started') return null;
    
    const statusConfig = {
      solved: { text: 'Solved', className: 'status-solved' },
      attempted: { text: 'Attempted', className: 'status-attempted' },
    };

    const config = statusConfig[status];
    if (!config) return null;

    return (
      <span className={`problem-status-badge ${config.className}`}>
        {config.text}
      </span>
    );
  };

  return (
    <Link 
      to={`${ROUTES.PROBLEM_DETAIL}/${problem.id}`}
      className="problem-card"
    >
      <div className="problem-card-content">
        <div className="problem-card-header">
          {problemNumber && (
            <span className="problem-number">#{problemNumber}</span>
          )}
          <h3 className="problem-title">{problem.problemTitle}</h3>
          {problem.isPremium && (
            <span className="premium-badge">Premium</span>
          )}
        </div>
        
        <div className="problem-card-meta">
          <span className={`difficulty-badge ${getDifficultyColor(problem.difficultyLevel)}`}>
            {problem.difficultyLevel}
          </span>
          <span className="acceptance-rate">
            {problem.acceptanceRate.toFixed(1)}% Acceptance
          </span>
          {status && getStatusBadge(status)}
        </div>
      </div>
    </Link>
  );
};

export default ProblemCard;



