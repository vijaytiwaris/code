/**
 * Search Service
 * 
 * API calls for search and discovery features
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import {
  SearchFilters,
  ProblemSearchResult,
  UserSearchResult,
  TrendingProblem,
  SimilarProblem,
} from '@/types/search';
import { ApiResponse } from '@/types/api';
import { Problem } from '@/types/problems';

class SearchService {
  /**
   * Search problems
   * GET /api/search/problems
   */
  async searchProblems(
    query: string,
    filters?: SearchFilters
  ): Promise<ApiResponse<ProblemSearchResult>> {
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.categoryId) params.append('categoryId', filters.categoryId);
    if (filters?.tags && filters.tags.length > 0) params.append('tags', filters.tags.join(','));
    if (filters?.companyId) params.append('companyId', filters.companyId);
    if (filters?.isPremium !== undefined) params.append('isPremium', String(filters.isPremium));
    if (filters?.minAcceptanceRate !== undefined) params.append('minAcceptanceRate', String(filters.minAcceptanceRate));
    if (filters?.maxAcceptanceRate !== undefined) params.append('maxAcceptanceRate', String(filters.maxAcceptanceRate));
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    if (filters?.limit) params.append('limit', String(filters.limit));
    if (filters?.offset) params.append('offset', String(filters.offset));

    return apiService.get(`${API_ENDPOINTS.SEARCH.PROBLEMS}?${params.toString()}`);
  }

  /**
   * Search users
   * GET /api/search/users
   */
  async searchUsers(query: string): Promise<ApiResponse<any[]>> {
    return apiService.get(`${API_ENDPOINTS.SEARCH.USERS}?q=${encodeURIComponent(query)}`);
  }

  /**
   * Get trending problems
   * GET /api/discovery/trending
   */
  async getTrendingProblems(limit?: number): Promise<ApiResponse<TrendingProblem[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.TRENDING}${params}`);
  }

  /**
   * Get most solved problems
   * GET /api/discovery/most-solved
   */
  async getMostSolvedProblems(limit?: number): Promise<ApiResponse<Problem[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.MOST_SOLVED}${params}`);
  }

  /**
   * Get recently added problems
   * GET /api/discovery/recent
   */
  async getRecentlyAddedProblems(limit?: number): Promise<ApiResponse<Problem[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.RECENT}${params}`);
  }

  /**
   * Get editor's picks
   * GET /api/discovery/editors-picks
   */
  async getEditorsPicks(limit?: number): Promise<ApiResponse<Problem[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.EDITORS_PICKS}${params}`);
  }

  /**
   * Get similar problems
   * GET /api/discovery/similar/:problemId
   */
  async getSimilarProblems(problemId: string, limit?: number): Promise<ApiResponse<SimilarProblem[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.SIMILAR(problemId)}${params}`);
  }

  /**
   * Get recommended problems
   * GET /api/discovery/recommended
   */
  async getRecommendedProblems(limit?: number): Promise<ApiResponse<Problem[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.RECOMMENDED}${params}`);
  }

  /**
   * Get top performers
   * GET /api/discovery/top-performers
   */
  async getTopPerformers(limit?: number): Promise<ApiResponse<any[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.TOP_PERFORMERS}${params}`);
  }

  /**
   * Get most active users
   * GET /api/discovery/most-active
   */
  async getMostActiveUsers(limit?: number): Promise<ApiResponse<any[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.MOST_ACTIVE}${params}`);
  }

  /**
   * Get contributors
   * GET /api/discovery/contributors
   */
  async getContributors(limit?: number): Promise<ApiResponse<any[]>> {
    const params = limit ? `?limit=${limit}` : '';
    return apiService.get(`${API_ENDPOINTS.DISCOVERY.CONTRIBUTORS}${params}`);
  }

  /**
   * Get follow suggestions
   * GET /api/discovery/follow-suggestions
   */
  async getFollowSuggestions(): Promise<ApiResponse<any[]>> {
    return apiService.get(API_ENDPOINTS.DISCOVERY.FOLLOW_SUGGESTIONS);
  }
}

export const searchService = new SearchService();



