/**
 * Interview Resource Service - Frontend
 * 
 * Handles API calls for interview resources
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { InterviewGuide, InterviewTip, PracticeMaterial } from '@/types/interviewResources';
import { ApiResponse } from '@/types/common';

class InterviewResourceService {
  /**
   * Get company guides
   */
  async getCompanyGuides(companyId: string): Promise<ApiResponse<InterviewGuide[]>> {
    return apiService.get(API_ENDPOINTS.INTERVIEW_RESOURCES.COMPANY_GUIDES(companyId));
  }

  /**
   * Get technical tips
   */
  async getTechnicalTips(): Promise<ApiResponse<InterviewTip[]>> {
    return apiService.get(API_ENDPOINTS.INTERVIEW_RESOURCES.TECHNICAL_TIPS);
  }

  /**
   * Get system design basics
   */
  async getSystemDesignBasics(): Promise<ApiResponse<PracticeMaterial[]>> {
    return apiService.get(API_ENDPOINTS.INTERVIEW_RESOURCES.SYSTEM_DESIGN);
  }

  /**
   * Get behavioral tips
   */
  async getBehavioralTips(): Promise<ApiResponse<InterviewTip[]>> {
    return apiService.get(API_ENDPOINTS.INTERVIEW_RESOURCES.BEHAVIORAL);
  }

  /**
   * Get practice materials
   */
  async getPracticeMaterials(): Promise<ApiResponse<PracticeMaterial[]>> {
    return apiService.get(API_ENDPOINTS.INTERVIEW_RESOURCES.PRACTICE_MATERIALS);
  }
}

export const interviewResourceService = new InterviewResourceService();



