/**
 * Interview Resource Controller - Request/Response Handler
 * 
 * Handles HTTP requests for interview resource endpoints
 */

import { Request, Response } from 'express';
import { interviewResourceService } from '@/services/interviewResourceService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class InterviewResourceController {
  /**
   * GET /api/interview-resources/companies/:companyId/guides - Get company guides
   */
  getCompanyGuides = async (req: Request, res: Response): Promise<void> => {
    try {
      const { companyId } = req.params;
      const guides = await interviewResourceService.getCompanyGuides(companyId);
      sendSuccess(res, guides, 'Company guides fetched successfully');
    } catch (error: any) {
      logger.error('Get company guides error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/interview-resources/technical-tips - Get technical tips
   */
  getTechnicalTips = async (req: Request, res: Response): Promise<void> => {
    try {
      const tips = await interviewResourceService.getTechnicalTips();
      sendSuccess(res, tips, 'Technical tips fetched successfully');
    } catch (error: any) {
      logger.error('Get technical tips error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/interview-resources/system-design - Get system design basics
   */
  getSystemDesignBasics = async (req: Request, res: Response): Promise<void> => {
    try {
      const materials = await interviewResourceService.getSystemDesignBasics();
      sendSuccess(res, materials, 'System design basics fetched successfully');
    } catch (error: any) {
      logger.error('Get system design basics error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/interview-resources/behavioral - Get behavioral tips
   */
  getBehavioralTips = async (req: Request, res: Response): Promise<void> => {
    try {
      const tips = await interviewResourceService.getBehavioralTips();
      sendSuccess(res, tips, 'Behavioral tips fetched successfully');
    } catch (error: any) {
      logger.error('Get behavioral tips error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/interview-resources/practice-materials - Get practice materials
   */
  getPracticeMaterials = async (req: Request, res: Response): Promise<void> => {
    try {
      const materials = await interviewResourceService.getAllPracticeMaterials();
      sendSuccess(res, materials, 'Practice materials fetched successfully');
    } catch (error: any) {
      logger.error('Get practice materials error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const interviewResourceController = new InterviewResourceController();



