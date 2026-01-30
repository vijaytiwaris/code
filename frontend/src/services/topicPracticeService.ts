/**
 * Topic Practice Service - Frontend
 * 
 * Handles API calls for topic-wise practice
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Topic, TopicStats, TopicProgress } from '@/types/topicPractice';
import { Problem, ProblemFilters } from '@/types/problems';
import { ApiResponse } from '@/types/common';

class TopicPracticeService {
  /**
   * Get all topics
   */
  async getTopics(): Promise<ApiResponse<Topic[]>> {
    return apiService.get(API_ENDPOINTS.TOPICS.LIST);
  }

  /**
   * Get problems for a topic
   */
  async getTopicProblems(categoryId: string, filters?: ProblemFilters): Promise<ApiResponse<Problem[]>> {
    const params = new URLSearchParams();
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.tags) params.append('tags', filters.tags.join(','));
    if (filters?.search) params.append('search', filters.search);
    if (filters?.isPremium !== undefined) params.append('isPremium', filters.isPremium.toString());
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString();
    const url = `${API_ENDPOINTS.TOPICS.PROBLEMS(categoryId)}${queryString ? `?${queryString}` : ''}`;
    return apiService.get(url);
  }

  /**
   * Get topic statistics
   */
  async getTopicStats(categoryId: string): Promise<ApiResponse<TopicStats>> {
    return apiService.get(API_ENDPOINTS.TOPICS.STATS(categoryId));
  }

  /**
   * Get topic progress
   */
  async getTopicProgress(categoryId: string): Promise<ApiResponse<TopicProgress>> {
    return apiService.get(API_ENDPOINTS.TOPICS.PROGRESS(categoryId));
  }
}

export const topicPracticeService = new TopicPracticeService();

