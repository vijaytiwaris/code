/**
 * Discussion Card Component
 * 
 * Displays discussion summary with title, content, author, votes, and metadata
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Discussion, DiscussionType } from '@/types/community';
import { ROUTES } from '@/constants/routes';
import { discussionService } from '@/services/discussionService';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './DiscussionCard.css';

interface DiscussionCardProps {
  discussion: Discussion;
  onVoteChange?: () => void;
}

const DiscussionCard: React.FC<DiscussionCardProps> = ({ discussion, onVoteChange }) => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [upvotesCount, setUpvotesCount] = useState(discussion.upvotesCount);
  const [downvotesCount, setDownvotesCount] = useState(discussion.downvotesCount);
  const [isVoting, setIsVoting] = useState(false);

  const getDiscussionTypeLabel = (type: DiscussionType): string => {
    switch (type) {
      case 'solution':
        return 'Solution';
      case 'hint':
        return 'Hint';
      case 'question':
        return 'Question';
      case 'clarification':
        return 'Clarification';
      default:
        return type;
    }
  };

  const getDiscussionTypeColor = (type: DiscussionType): string => {
    switch (type) {
      case 'solution':
        return 'type-solution';
      case 'hint':
        return 'type-hint';
      case 'question':
        return 'type-question';
      case 'clarification':
        return 'type-clarification';
      default:
        return '';
    }
  };

  const formatDate = (date: Date) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  const handleUpvote = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please login to vote');
      return;
    }

    setIsVoting(true);
    try {
      await discussionService.upvoteDiscussion(discussion.id);
      setUpvotesCount((prev) => prev + 1);
      if (onVoteChange) onVoteChange();
      toast.success('Upvoted');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upvote');
    } finally {
      setIsVoting(false);
    }
  };

  const handleDownvote = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please login to vote');
      return;
    }

    setIsVoting(true);
    try {
      await discussionService.downvoteDiscussion(discussion.id);
      setDownvotesCount((prev) => prev + 1);
      if (onVoteChange) onVoteChange();
      toast.success('Downvoted');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to downvote');
    } finally {
      setIsVoting(false);
    }
  };

  const previewContent = discussion.discussionContent.length > 200
    ? discussion.discussionContent.substring(0, 200) + '...'
    : discussion.discussionContent;

  return (
    <Link
      to={`${ROUTES.DISCUSSION_DETAIL}/${discussion.id}`}
      className="discussion-card"
    >
      <div className="discussion-card-header">
        <div className="discussion-card-title-section">
          <h3 className="discussion-card-title">{discussion.discussionTitle}</h3>
          <div className="discussion-card-badges">
            <span className={`discussion-type-badge ${getDiscussionTypeColor(discussion.discussionType)}`}>
              {getDiscussionTypeLabel(discussion.discussionType)}
            </span>
            {discussion.isPinned && (
              <span className="pinned-badge">📌 Pinned</span>
            )}
            {discussion.isBestAnswer && (
              <span className="best-answer-badge">✅ Best Answer</span>
            )}
          </div>
        </div>
      </div>

      <div className="discussion-card-content">
        <MarkdownRenderer content={previewContent} />
      </div>

      <div className="discussion-card-footer">
        <div className="discussion-card-meta">
          <span className="author-info">User {discussion.userId.substring(0, 8)}</span>
          <span className="separator">•</span>
          <span className="timestamp">{formatDate(discussion.createdAt)}</span>
          {discussion.updatedAt.getTime() !== discussion.createdAt.getTime() && (
            <>
              <span className="separator">•</span>
              <span className="timestamp">Edited {formatDate(discussion.updatedAt)}</span>
            </>
          )}
        </div>

        <div className="discussion-card-actions">
          <button
            className="vote-button upvote"
            onClick={handleUpvote}
            disabled={isVoting || !isAuthenticated}
            title="Upvote"
          >
            <span>▲</span>
            <span>{upvotesCount}</span>
          </button>
          <button
            className="vote-button downvote"
            onClick={handleDownvote}
            disabled={isVoting || !isAuthenticated}
            title="Downvote"
          >
            <span>▼</span>
            <span>{downvotesCount}</span>
          </button>
          <div className="replies-count">
            <span>💬</span>
            <span>{discussion.repliesCount}</span>
          </div>
          <div className="views-count">
            <span>👁️</span>
            <span>{discussion.viewsCount}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default DiscussionCard;



