/**
 * Types for community schema
 * Following code.sql schema exactly
 */

// ============================================================================
// Discussion Type and Status Types
// ============================================================================

export type DiscussionType = 'solution' | 'hint' | 'question' | 'clarification';
export type DiscussionStatus = 'active' | 'deleted' | 'hidden';
export type VoteType = 'upvote' | 'downvote';

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface DiscussionRow {
  id: string;
  problem_id: string;
  user_id: string;
  discussion_title: string;
  discussion_content: string;
  discussion_type: string;
  upvotes_count: number;
  downvotes_count: number;
  replies_count: number;
  views_count: number;
  is_pinned: boolean;
  is_best_answer: boolean;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface DiscussionCommentRow {
  id: string;
  discussion_id: string;
  user_id: string;
  parent_comment_id: string | null;
  comment_content: string;
  upvotes_count: number;
  downvotes_count: number;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface VoteRow {
  id: string;
  user_id: string;
  discussion_id: string | null;
  comment_id: string | null;
  vote_type: string;
  created_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export interface Discussion {
  id: string;
  problemId: string;
  userId: string;
  discussionTitle: string;
  discussionContent: string;
  discussionType: DiscussionType;
  upvotesCount: number;
  downvotesCount: number;
  repliesCount: number;
  viewsCount: number;
  isPinned: boolean;
  isBestAnswer: boolean;
  status: DiscussionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiscussionComment {
  id: string;
  discussionId: string;
  userId: string;
  parentCommentId: string | null;
  commentContent: string;
  upvotesCount: number;
  downvotesCount: number;
  status: DiscussionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vote {
  id: string;
  userId: string;
  discussionId: string | null;
  commentId: string | null;
  voteType: VoteType;
  createdAt: Date;
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface CreateDiscussionData {
  problemId: string;
  userId: string;
  discussionTitle: string;
  discussionContent: string;
  discussionType?: DiscussionType;
  isPinned?: boolean;
  isBestAnswer?: boolean;
}

export interface UpdateDiscussionData {
  discussionTitle?: string;
  discussionContent?: string;
  discussionType?: DiscussionType;
  isPinned?: boolean;
  isBestAnswer?: boolean;
  status?: DiscussionStatus;
}

export interface CreateCommentData {
  discussionId: string;
  userId: string;
  parentCommentId?: string | null;
  commentContent: string;
}

export interface UpdateCommentData {
  commentContent?: string;
  status?: DiscussionStatus;
}

export interface CreateVoteData {
  userId: string;
  discussionId?: string | null;
  commentId?: string | null;
  voteType: VoteType;
}

export interface DiscussionFilters {
  discussionType?: DiscussionType;
  status?: DiscussionStatus;
  isPinned?: boolean;
  isBestAnswer?: boolean;
  sortBy?: 'newest' | 'oldest' | 'upvotes' | 'replies';
  page?: number;
  limit?: number;
}



