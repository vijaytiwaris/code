/**
 * Company Service - Frontend
 * 
 * Handles API calls for company-wise question sets
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Company } from '@/types/problems';
import { CompanyStats, CompanyProgress } from '@/types/companies';
import { Problem } from '@/types/problems';
import { ApiResponse } from '@/types/common';

class CompanyService {
  /**
   * Get all companies
   */
  async getAllCompanies(): Promise<ApiResponse<Company[]>> {
    return apiService.get(API_ENDPOINTS.COMPANIES.LIST);
  }

  /**
   * Get company by ID
   */
  async getCompanyById(id: string): Promise<ApiResponse<Company>> {
    return apiService.get(API_ENDPOINTS.COMPANIES.BY_ID(id));
  }

  /**
   * Get company problems
   */
  async getCompanyProblems(id: string): Promise<ApiResponse<Problem[]>> {
    return apiService.get(API_ENDPOINTS.COMPANIES.PROBLEMS(id));
  }

  /**
   * Get company statistics
   */
  async getCompanyStats(id: string): Promise<ApiResponse<CompanyStats>> {
    return apiService.get(API_ENDPOINTS.COMPANIES.STATS(id));
  }

  /**
   * Get company progress
   */
  async getCompanyProgress(id: string): Promise<ApiResponse<CompanyProgress>> {
    return apiService.get(API_ENDPOINTS.COMPANIES.PROGRESS(id));
  }
}

export const companyService = new CompanyService();



