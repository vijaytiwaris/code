/**
 * Content Pipeline Service (Frontend)
 * Interacts with backend Content Pipeline endpoints: health, inventory, review queue, and generation
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';

export interface InventoryCategoryCount {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  easy: number;
  medium: number;
  hard: number;
  total: number;
  deficits: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export interface ContentHealthData {
  status: 'healthy' | 'warning' | 'critical';
  inventorySummary: InventoryCategoryCount[];
  totalPublished: number;
  totalNeedsReview: number;
  dailyGeneratedCount: number;
  dailyCap: number;
  estimatedMonthlyCostUsd: number;
  monthlyBudgetCapUsd: number;
  budgetUtilizationPct: number;
  alerts: string[];
  checkedAt: string;
}

export interface GenerationRunItem {
  id: string;
  categoryId?: string;
  categoryName?: string;
  difficultyLevel: string;
  template: string;
  status: string;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  errorMessage?: string;
  createdAt: string;
  completedAt?: string;
}

class FrontendContentPipelineService {
  async getHealth(): Promise<ApiResponse<ContentHealthData>> {
    return apiService.get(API_ENDPOINTS.CONTENT_PIPELINE.HEALTH);
  }

  async getInventory(): Promise<ApiResponse<InventoryCategoryCount[]>> {
    return apiService.get(API_ENDPOINTS.CONTENT_PIPELINE.INVENTORY);
  }

  async getRuns(limit: number = 20): Promise<ApiResponse<GenerationRunItem[]>> {
    return apiService.get(API_ENDPOINTS.CONTENT_PIPELINE.RUNS, { limit });
  }

  async getReviewQueue(status?: string): Promise<ApiResponse<any[]>> {
    const params = status && status !== 'all' ? { status } : {};
    return apiService.get(API_ENDPOINTS.CONTENT_PIPELINE.REVIEW_QUEUE, params);
  }

  async generateProblem(params: {
    categoryId?: string;
    difficultyLevel: string;
    template?: string;
  }): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.CONTENT_PIPELINE.GENERATE, params);
  }

  async triggerPlan(execute: boolean = false): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.CONTENT_PIPELINE.PLAN, { execute });
  }

  async reviewProblem(
    problemId: string,
    action: 'approve' | 'reject' | 'edit' | 'regenerate',
    notes?: string
  ): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.CONTENT_PIPELINE.REVIEW(problemId), { action, notes });
  }
}

export const contentPipelineService = new FrontendContentPipelineService();
