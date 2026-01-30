/**
 * Interview Resource Service - Business Logic Layer
 * 
 * Handles interview resources business logic
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { interviewResourceRepository } from '@/repositories/interviewResourceRepository';
import { InterviewGuide, InterviewTip, PracticeMaterial } from '@/types/interviewResources';

class InterviewResourceService {
  /**
   * Get company-specific interview guides
   */
  async getCompanyGuides(companyId: string): Promise<InterviewGuide[]> {
    try {
      return await interviewResourceRepository.getGuidesByCompany(companyId);
    } catch (error: any) {
      logger.error('Get company guides error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch company guides',
      };
    }
  }

  /**
   * Get technical interview tips
   */
  async getTechnicalTips(): Promise<InterviewTip[]> {
    try {
      const tips = await interviewResourceRepository.getTipsByCategory('technical');
      return tips;
    } catch (error: any) {
      logger.error('Get technical tips error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch technical tips',
      };
    }
  }

  /**
   * Get system design basics
   */
  async getSystemDesignBasics(): Promise<PracticeMaterial[]> {
    try {
      const materials = await interviewResourceRepository.getPracticeMaterials('system-design');
      // Filter for beginner/intermediate materials
      return materials.filter(m => 
        m.difficulty === 'beginner' || m.difficulty === 'intermediate'
      );
    } catch (error: any) {
      logger.error('Get system design basics error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch system design basics',
      };
    }
  }

  /**
   * Get behavioral interview tips
   */
  async getBehavioralTips(): Promise<InterviewTip[]> {
    try {
      const tips = await interviewResourceRepository.getTipsByCategory('behavioral');
      return tips;
    } catch (error: any) {
      logger.error('Get behavioral tips error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch behavioral tips',
      };
    }
  }

  /**
   * Get code review best practices
   */
  async getCodeReviewBestPractices(): Promise<PracticeMaterial[]> {
    try {
      const allMaterials = await interviewResourceRepository.getPracticeMaterials();
      // Filter for coding-related materials
      return allMaterials.filter(m => 
        m.category === 'coding' || 
        m.tags.includes('code-review') || 
        m.tags.includes('best-practices')
      );
    } catch (error: any) {
      logger.error('Get code review best practices error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch code review best practices',
      };
    }
  }

  /**
   * Get all practice materials
   */
  async getAllPracticeMaterials(): Promise<PracticeMaterial[]> {
    try {
      return await interviewResourceRepository.getPracticeMaterials();
    } catch (error: any) {
      logger.error('Get all practice materials error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch practice materials',
      };
    }
  }
}

export const interviewResourceService = new InterviewResourceService();



