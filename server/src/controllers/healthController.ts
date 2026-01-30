// Health check controller

import { Request, Response } from 'express';
import { healthService } from '@/services/healthService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class HealthController {
  /**
   * Basic health check
   */
  health = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await healthService.getHealth();
      sendSuccess(res, result, 'Service is healthy');
    } catch (error: any) {
      logger.error('Health check error:', error);
      sendError(res, error.message, HttpStatus.SERVICE_UNAVAILABLE);
    }
  };

  /**
   * Readiness check
   */
  ready = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await healthService.getReadiness();
      sendSuccess(res, result, 'Service is ready');
    } catch (error: any) {
      logger.error('Readiness check error:', error);
      sendError(res, error.message, HttpStatus.SERVICE_UNAVAILABLE);
    }
  };

  /**
   * Liveness check
   */
  live = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await healthService.getLiveness();
      sendSuccess(res, result, 'Service is alive');
    } catch (error: any) {
      logger.error('Liveness check error:', error);
      sendError(res, error.message, HttpStatus.SERVICE_UNAVAILABLE);
    }
  };
}

export const healthController = new HealthController();

