/**
 * Community related types
 * Matching backend types from server/src/types/community.ts
 */

export type DiscussionType = 'solution' | 'hint' | 'question' | 'clarification';
export type DiscussionStatus = 'active' | 'deleted' | 'hidden';
export type VoteType = 'upvote' | 'downvote';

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

export interface CreateDiscussionData {
  problemId: string;
  discussionTitle: string;
  discussionContent: string;
  discussionType?: DiscussionType;
}

export interface CreateCommentData {
  discussionId: string;
  parentCommentId?: string | null;
  commentContent: string;
}

export interface DiscussionFilters {
  discussionType?: DiscussionType;
  sortBy?: 'newest' | 'oldest' | 'upvotes' | 'replies';
}



