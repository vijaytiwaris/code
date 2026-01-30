// Validation middleware

import { Request, Response, NextFunction } from 'express';
import { validateRequest } from '@/utils/validation';
import { sendValidationError } from '@/utils/response';

/**
 * Validate request body
 */
export const validateBody = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = validateRequest(schema, req.body);
      next();
    } catch (error: any) {
      // Log validation error for debugging
      const logger = require('@/utils/logger').default;
      logger.warn('Validation failed:', {
        errors: error.errors,
        body: req.body,
        url: req.url,
        method: req.method,
      });
      sendValidationError(res, error.errors);
    }
  };
};

/**
 * Validate request query parameters
 */
export const validateQuery = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.query = validateRequest(schema, req.query);
      next();
    } catch (error: any) {
      sendValidationError(res, error.errors);
    }
  };
};

/**
 * Validate request parameters
 */
export const validateParams = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.params = validateRequest(schema, req.params);
      next();
    } catch (error: any) {
      sendValidationError(res, error.errors);
    }
  };
};

