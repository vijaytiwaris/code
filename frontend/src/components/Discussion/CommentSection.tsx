/**
 * Comment Section Component
 * 
 * Displays threaded comments with reply, edit, delete functionality
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { DiscussionComment } from '@/types/community';
import { discussionService } from '@/services/discussionService';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './CommentSection.css';

interface CommentSectionProps {
  discussionId: string;
  comments: DiscussionComment[];
  onCommentChange?: () => void;
}

interface CommentFormProps {
  discussionId: string;
  parentCommentId?: string | null;
  onSubmit: (content: string) => Promise<void>;
  onCancel?: () => void;
  placeholder?: string;
}

const CommentForm: React.FC<CommentFormProps> = ({
  discussionId,
  parentCommentId,
  onSubmit,
  onCancel,
  placeholder = 'Write a comment...',
}) => {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(content.trim());
      setContent('');
      if (onCancel) onCancel();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to post comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        className="comment-textarea"
        rows={4}
        required
      />
      <div className="comment-form-actions">
        {onCancel && (
          <button type="button" className="cancel-comment-button" onClick={onCancel}>
            Cancel
          </button>
        )}
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={isSubmitting || !content.trim()}
          loading={isSubmitting}
        >
          {parentCommentId ? 'Reply' : 'Post Comment'}
        </Button>
      </div>
    </form>
  );
};

const CommentSection: React.FC<CommentSectionProps> = ({
  discussionId,
  comments: initialComments,
  onCommentChange,
}) => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [comments, setComments] = useState<DiscussionComment[]>(initialComments);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    setComments(initialComments);
  }, [initialComments]);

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

  const handleAddComment = async (content: string) => {
    try {
      const response = await discussionService.addComment(discussionId, {
        discussionId,
        commentContent: content,
        parentCommentId: replyingTo || null,
      });

      if (response.success && response.data) {
        setComments((prev) => [...prev, response.data!]);
        setReplyingTo(null);
        if (onCommentChange) onCommentChange();
        toast.success('Comment posted');
      }
    } catch (err: any) {
      throw err;
    }
  };

  const handleEditComment = async (commentId: string) => {
    if (!editContent.trim()) return;

    try {
      const response = await discussionService.updateComment(commentId, {
        commentContent: editContent.trim(),
      });

      if (response.success && response.data) {
        setComments((prev) =>
          prev.map((c) => (c.id === commentId ? response.data! : c))
        );
        setEditingComment(null);
        setEditContent('');
        if (onCommentChange) onCommentChange();
        toast.success('Comment updated');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      await discussionService.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      if (onCommentChange) onCommentChange();
      toast.success('Comment deleted');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete comment');
    }
  };

  const buildCommentTree = (comments: DiscussionComment[]): Array<DiscussionComment & { replies?: DiscussionComment[] }> => {
    const commentMap = new Map<string, DiscussionComment & { replies?: DiscussionComment[] }>();
    const rootComments: Array<DiscussionComment & { replies?: DiscussionComment[] }> = [];

    // First pass: create map of all comments
    comments.forEach((comment) => {
      commentMap.set(comment.id, { ...comment, replies: [] });
    });

    // Second pass: build tree
    comments.forEach((comment) => {
      const commentWithReplies = commentMap.get(comment.id)!;
      if (comment.parentCommentId) {
        const parent = commentMap.get(comment.parentCommentId);
        if (parent) {
          if (!parent.replies) parent.replies = [];
          parent.replies.push(commentWithReplies);
        }
      } else {
        rootComments.push(commentWithReplies);
      }
    });

    return rootComments;
  };

  const renderComment = (comment: DiscussionComment & { replies?: DiscussionComment[] }, depth: number = 0) => {
    const isOwner = user && comment.userId === user.id;
    const isEditing = editingComment === comment.id;

    return (
      <div key={comment.id} className={`comment-item ${depth > 0 ? 'comment-reply' : ''}`} style={{ marginLeft: `${depth * 24}px` }}>
        <div className="comment-header">
          <div className="comment-author">
            <span className="author-name">User {comment.userId.substring(0, 8)}</span>
            <span className="comment-time">{formatDate(comment.createdAt)}</span>
            {comment.updatedAt.getTime() !== comment.createdAt.getTime() && (
              <span className="comment-edited">(edited)</span>
            )}
          </div>
          {isOwner && !isEditing && (
            <div className="comment-actions">
              <button
                className="comment-action-button"
                onClick={() => {
                  setEditingComment(comment.id);
                  setEditContent(comment.commentContent);
                }}
              >
                Edit
              </button>
              <button
                className="comment-action-button delete"
                onClick={() => handleDeleteComment(comment.id)}
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="comment-edit-form">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="comment-edit-textarea"
              rows={4}
            />
            <div className="comment-edit-actions">
              <button
                type="button"
                className="cancel-edit-button"
                onClick={() => {
                  setEditingComment(null);
                  setEditContent('');
                }}
              >
                Cancel
              </button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleEditComment(comment.id)}
              >
                Save
              </Button>
            </div>
          </div>
        ) : (
          <div className="comment-content">
            <MarkdownRenderer content={comment.commentContent} />
          </div>
        )}

        <div className="comment-footer">
          <div className="comment-votes">
            <span className="upvote-count">▲ {comment.upvotesCount}</span>
            {comment.downvotesCount > 0 && (
              <span className="downvote-count">▼ {comment.downvotesCount}</span>
            )}
          </div>
          {isAuthenticated && !isEditing && (
            <button
              className="reply-button"
              onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
            >
              {replyingTo === comment.id ? 'Cancel Reply' : 'Reply'}
            </button>
          )}
        </div>

        {replyingTo === comment.id && (
          <div className="comment-reply-form">
            <CommentForm
              discussionId={discussionId}
              parentCommentId={comment.id}
              onSubmit={handleAddComment}
              onCancel={() => setReplyingTo(null)}
              placeholder="Write a reply..."
            />
          </div>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="comment-replies">
            {comment.replies.map((reply) => renderComment(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const commentTree = buildCommentTree(comments);

  return (
    <div className="comment-section">
      <div className="comment-section-header">
        <h3>Comments ({comments.length})</h3>
      </div>

      {isAuthenticated && !replyingTo && (
        <div className="new-comment-form">
          <CommentForm
            discussionId={discussionId}
            onSubmit={handleAddComment}
            placeholder="Write a comment..."
          />
        </div>
      )}

      {!isAuthenticated && (
        <div className="login-prompt">
          <p>Please login to post comments</p>
        </div>
      )}

      <div className="comments-list">
        {commentTree.length === 0 ? (
          <div className="no-comments">
            <p>No comments yet. Be the first to comment!</p>
          </div>
        ) : (
          commentTree.map((comment) => renderComment(comment))
        )}
      </div>
    </div>
  );
};

export default CommentSection;



