/**
 * Discussion Model Layer
 * 
 * Transformation functions for community schema tables:
 * - discussions
 * - discussion_comments
 * - votes
 * 
 * Converts: Database Row (snake_case) ↔ Application Type (camelCase)
 */

import {
  DiscussionRow,
  Discussion,
  DiscussionCommentRow,
  DiscussionComment,
  VoteRow,
  Vote,
  CreateDiscussionData,
  UpdateDiscussionData,
  CreateCommentData,
  UpdateCommentData,
  CreateVoteData,
} from '@/types/community';

// ============================================================================
// Discussion Mappers
// ============================================================================

export const mapDiscussionRowToDiscussion = (row: DiscussionRow): Discussion => {
  return {
    id: row.id,
    problemId: row.problem_id,
    userId: row.user_id,
    discussionTitle: row.discussion_title,
    discussionContent: row.discussion_content,
    discussionType: row.discussion_type as any,
    upvotesCount: row.upvotes_count,
    downvotesCount: row.downvotes_count,
    repliesCount: row.replies_count,
    viewsCount: row.views_count,
    isPinned: row.is_pinned,
    isBestAnswer: row.is_best_answer,
    status: row.status as any,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCreateDiscussionDataToRow = (data: CreateDiscussionData): Omit<DiscussionRow, 'id' | 'created_at' | 'updated_at' | 'upvotes_count' | 'downvotes_count' | 'replies_count' | 'views_count' | 'status'> => {
  return {
    problem_id: data.problemId,
    user_id: data.userId,
    discussion_title: data.discussionTitle,
    discussion_content: data.discussionContent,
    discussion_type: data.discussionType || 'question',
    is_pinned: data.isPinned || false,
    is_best_answer: data.isBestAnswer || false,
  };
};

export const mapUpdateDiscussionDataToRow = (data: UpdateDiscussionData): Partial<DiscussionRow> => {
  const row: Partial<DiscussionRow> = {};
  
  if (data.discussionTitle !== undefined) row.discussion_title = data.discussionTitle;
  if (data.discussionContent !== undefined) row.discussion_content = data.discussionContent;
  if (data.discussionType !== undefined) row.discussion_type = data.discussionType;
  if (data.isPinned !== undefined) row.is_pinned = data.isPinned;
  if (data.isBestAnswer !== undefined) row.is_best_answer = data.isBestAnswer;
  if (data.status !== undefined) row.status = data.status;
  
  return row;
};

// ============================================================================
// Discussion Comment Mappers
// ============================================================================

export const mapDiscussionCommentRowToDiscussionComment = (row: DiscussionCommentRow): DiscussionComment => {
  return {
    id: row.id,
    discussionId: row.discussion_id,
    userId: row.user_id,
    parentCommentId: row.parent_comment_id,
    commentContent: row.comment_content,
    upvotesCount: row.upvotes_count,
    downvotesCount: row.downvotes_count,
    status: row.status as any,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCreateCommentDataToRow = (data: CreateCommentData): Omit<DiscussionCommentRow, 'id' | 'created_at' | 'updated_at' | 'upvotes_count' | 'downvotes_count' | 'status'> => {
  return {
    discussion_id: data.discussionId,
    user_id: data.userId,
    parent_comment_id: data.parentCommentId || null,
    comment_content: data.commentContent,
  };
};

export const mapUpdateCommentDataToRow = (data: UpdateCommentData): Partial<DiscussionCommentRow> => {
  const row: Partial<DiscussionCommentRow> = {};
  
  if (data.commentContent !== undefined) row.comment_content = data.commentContent;
  if (data.status !== undefined) row.status = data.status;
  
  return row;
};

// ============================================================================
// Vote Mappers
// ============================================================================

export const mapVoteRowToVote = (row: VoteRow): Vote => {
  return {
    id: row.id,
    userId: row.user_id,
    discussionId: row.discussion_id,
    commentId: row.comment_id,
    voteType: row.vote_type as any,
    createdAt: row.created_at,
  };
};

export const mapCreateVoteDataToRow = (data: CreateVoteData): Omit<VoteRow, 'id' | 'created_at'> => {
  return {
    user_id: data.userId,
    discussion_id: data.discussionId || null,
    comment_id: data.commentId || null,
    vote_type: data.voteType,
  };
};



