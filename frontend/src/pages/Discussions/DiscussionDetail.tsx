/**
 * Discussion Detail Page
 * 
 * Full discussion view with comments
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { discussionService } from '@/services/discussionService';
import { Discussion, DiscussionComment } from '@/types/community';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import CommentSection from '@/components/Discussion/CommentSection';
import toast from 'react-hot-toast';
import './DiscussionDetail.css';

const DiscussionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [comments, setComments] = useState<DiscussionComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upvotesCount, setUpvotesCount] = useState(0);
  const [downvotesCount, setDownvotesCount] = useState(0);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDiscussion();
      fetchComments();
    }
  }, [id]);

  const fetchDiscussion = async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await discussionService.getDiscussionById(id);
      if (response.success && response.data) {
        setDiscussion(response.data);
        setUpvotesCount(response.data.upvotesCount);
        setDownvotesCount(response.data.downvotesCount);
      } else {
        setError(response.message || 'Discussion not found');
        toast.error(response.message || 'Discussion not found');
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to fetch discussion';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchComments = async () => {
    if (!id) return;

    setIsLoadingComments(true);
    try {
      const response = await discussionService.getComments(id);
      if (response.success && response.data) {
        setComments(response.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleUpvote = async () => {
    if (!isAuthenticated || !id) {
      toast.error('Please login to vote');
      return;
    }

    setIsVoting(true);
    try {
      await discussionService.upvoteDiscussion(id);
      setUpvotesCount((prev) => prev + 1);
      toast.success('Upvoted');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upvote');
    } finally {
      setIsVoting(false);
    }
  };

  const handleDownvote = async () => {
    if (!isAuthenticated || !id) {
      toast.error('Please login to vote');
      return;
    }

    setIsVoting(true);
    try {
      await discussionService.downvoteDiscussion(id);
      setDownvotesCount((prev) => prev + 1);
      toast.success('Downvoted');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to downvote');
    } finally {
      setIsVoting(false);
    }
  };

  const getDiscussionTypeLabel = (type: string): string => {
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

  const getDiscussionTypeColor = (type: string): string => {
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
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Loading Discussion - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading discussion..." />
        <Footer />
      </>
    );
  }

  if (error || !discussion) {
    return (
      <>
        <Helmet>
          <title>Discussion Not Found - LeetCode</title>
        </Helmet>
        <Header />
        <div className="discussion-detail-container">
          <div className="error-container">
            <h2>Discussion Not Found</h2>
            <p>{error || 'The discussion you are looking for does not exist.'}</p>
            <Link to={ROUTES.PROBLEMS}>
              <Button variant="primary">Back to Problems</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{discussion.discussionTitle} - LeetCode</title>
        <meta name="description" content={discussion.discussionContent.substring(0, 160)} />
      </Helmet>

      <Header />

      <div className="discussion-detail-container">
        <div className="discussion-detail-content">
          <div className="discussion-detail-header">
            <Link to={`${ROUTES.PROBLEM_DETAIL}/${discussion.problemId}`}>
              <Button variant="outline" size="sm">← Back to Problem</Button>
            </Link>
          </div>

          <div className="discussion-detail-main">
            <div className="discussion-detail-card">
              <div className="discussion-header-section">
                <div className="discussion-title-section">
                  <h1 className="discussion-title">{discussion.discussionTitle}</h1>
                  <div className="discussion-badges">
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

                <div className="discussion-meta">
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
              </div>

              <div className="discussion-content-section">
                <MarkdownRenderer content={discussion.discussionContent} />
              </div>

              <div className="discussion-actions-section">
                <div className="discussion-votes">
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
                </div>
                <div className="discussion-stats">
                  <span>💬 {discussion.repliesCount} replies</span>
                  <span>👁️ {discussion.viewsCount} views</span>
                </div>
              </div>
            </div>

            <div className="discussion-comments-section">
              <CommentSection
                discussionId={discussion.id}
                comments={comments}
                onCommentChange={fetchComments}
              />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default DiscussionDetail;



