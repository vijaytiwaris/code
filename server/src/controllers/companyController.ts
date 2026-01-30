/**
 * Company Controller - Request/Response Handler
 * 
 * Handles HTTP requests for company-related endpoints
 */

import { Request, Response } from 'express';
import { companyService } from '@/services/companyService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class CompanyController {
  /**
   * GET /api/companies - Get all companies
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const companies = await companyService.getAllCompanies();
      sendSuccess(res, companies, 'Companies fetched successfully');
    } catch (error: any) {
      logger.error('Get all companies error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/companies/:id - Get company details
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const company = await companyService.getCompanyById(id);
      sendSuccess(res, company, 'Company fetched successfully');
    } catch (error: any) {
      logger.error('Get company by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/companies/:id/problems - Get company problems
   */
  getProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const problems = await companyService.getCompanyProblems(id);
      sendSuccess(res, problems, 'Company problems fetched successfully');
    } catch (error: any) {
      logger.error('Get company problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/companies/:id/stats - Get user company stats
   */
  getStats = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      const stats = await companyService.getCompanyStats(userId, id);
      sendSuccess(res, stats, 'Company stats fetched successfully');
    } catch (error: any) {
      logger.error('Get company stats error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/companies/:id/progress - Get company progress
   */
  getProgress = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      const progress = await companyService.getCompanyProgress(userId, id);
      sendSuccess(res, progress, 'Company progress fetched successfully');
    } catch (error: any) {
      logger.error('Get company progress error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const companyController = new CompanyController();

