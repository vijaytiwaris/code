/**
 * Discussion Service
 * 
 * API calls for discussion-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Discussion, DiscussionComment, CreateDiscussionData, CreateCommentData, DiscussionFilters } from '@/types/community';
import { ApiResponse } from '@/types/api';

class DiscussionService {
  /**
   * Get discussions by problem ID
   * GET /api/discussions/problem/:problemId
   */
  async getDiscussionsByProblemId(problemId: string, filters?: DiscussionFilters): Promise<ApiResponse<Discussion[]>> {
    const params: Record<string, any> = {};
    
    if (filters?.discussionType) params.discussionType = filters.discussionType;
    if (filters?.sortBy) params.sortBy = filters.sortBy;

    return apiService.get(`${API_ENDPOINTS.DISCUSSIONS.BY_PROBLEM}/${problemId}`, params);
  }

  /**
   * Get discussion by ID
   * GET /api/discussions/:id
   */
  async getDiscussionById(id: string): Promise<ApiResponse<Discussion>> {
    return apiService.get(`${API_ENDPOINTS.DISCUSSIONS.BY_ID}/${id}`);
  }

  /**
   * Create discussion
   * POST /api/discussions
   */
  async createDiscussion(data: CreateDiscussionData): Promise<ApiResponse<Discussion>> {
    return apiService.post(API_ENDPOINTS.DISCUSSIONS.LIST, data);
  }

  /**
   * Update discussion
   * PUT /api/discussions/:id
   */
  async updateDiscussion(id: string, data: Partial<CreateDiscussionData>): Promise<ApiResponse<Discussion>> {
    return apiService.put(`${API_ENDPOINTS.DISCUSSIONS.BY_ID}/${id}`, data);
  }

  /**
   * Delete discussion
   * DELETE /api/discussions/:id
   */
  async deleteDiscussion(id: string): Promise<ApiResponse<void>> {
    return apiService.delete(`${API_ENDPOINTS.DISCUSSIONS.BY_ID}/${id}`);
  }

  /**
   * Get discussion comments
   * GET /api/discussions/:id/comments
   */
  async getComments(discussionId: string): Promise<ApiResponse<DiscussionComment[]>> {
    return apiService.get(`${API_ENDPOINTS.DISCUSSIONS.COMMENTS}/${discussionId}/comments`);
  }

  /**
   * Add comment to discussion
   * POST /api/discussions/:id/comments
   */
  async addComment(discussionId: string, data: CreateCommentData): Promise<ApiResponse<DiscussionComment>> {
    return apiService.post(`${API_ENDPOINTS.DISCUSSIONS.COMMENTS}/${discussionId}/comments`, data);
  }

  /**
   * Update comment
   * PUT /api/comments/:id
   */
  async updateComment(commentId: string, data: { commentContent: string }): Promise<ApiResponse<DiscussionComment>> {
    return apiService.put(`${API_ENDPOINTS.COMMENTS.BY_ID}/${commentId}`, data);
  }

  /**
   * Delete comment
   * DELETE /api/comments/:id
   */
  async deleteComment(commentId: string): Promise<ApiResponse<void>> {
    return apiService.delete(`${API_ENDPOINTS.COMMENTS.BY_ID}/${commentId}`);
  }

  /**
   * Upvote discussion
   * POST /api/discussions/:id/upvote
   */
  async upvoteDiscussion(discussionId: string): Promise<ApiResponse<void>> {
    return apiService.post(`${API_ENDPOINTS.DISCUSSIONS.UPVOTE}/${discussionId}/upvote`, {});
  }

  /**
   * Downvote discussion
   * POST /api/discussions/:id/downvote
   */
  async downvoteDiscussion(discussionId: string): Promise<ApiResponse<void>> {
    return apiService.post(`${API_ENDPOINTS.DISCUSSIONS.DOWNVOTE}/${discussionId}/downvote`, {});
  }
}

export const discussionService = new DiscussionService();



