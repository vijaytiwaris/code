/**
 * CSRF Protection Middleware
 * Prevents Cross-Site Request Forgery attacks
 * 
 * Note: For JWT-based APIs, CSRF protection is typically not needed
 * since tokens are stored in headers, not cookies. This middleware
 * is provided for cookie-based authentication or web forms.
 */

import csurf from 'csurf';
import { Request, Response, NextFunction } from 'express';
import { sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

/**
 * Note: csurf requires express-session for cookie-based authentication.
 * For JWT APIs, CSRF protection is optional. If you need CSRF for web forms,
 * install: npm install express-session
 */

// Check if express-session is available
let sessionAvailable = false;
try {
  require('express-session');
  sessionAvailable = true;
} catch (error) {
  logger.warn('express-session not installed. CSRF protection requires sessions.');
  logger.warn('For JWT APIs, CSRF protection is optional.');
}

// CSRF protection configuration (if sessions available)
export const csrfOptions = {
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
  },
  ignoreMethods: ['GET', 'HEAD', 'OPTIONS'],
};

// Create CSRF protection middleware (only if sessions available)
let csrfProtection: any = null;
if (sessionAvailable) {
  try {
    csrfProtection = csurf(csrfOptions);
  } catch (error) {
    logger.warn('CSRF protection initialization failed:', error);
  }
}

/**
 * CSRF error handler
 */
export const csrfErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (err.code === 'EBADCSRFTOKEN') {
    sendError(res, 'Invalid CSRF token', HttpStatus.FORBIDDEN);
    return;
  }
  next(err);
};

/**
 * Get CSRF token endpoint handler
 * For cookie-based authentication only
 */
export const getCsrfToken = (req: Request, res: Response): void => {
  if (!sessionAvailable || !csrfProtection) {
    return sendError(
      res,
      'CSRF protection requires express-session. For JWT APIs, CSRF is not needed.',
      HttpStatus.NOT_IMPLEMENTED
    );
  }
  
  try {
    const token = (req as any).csrfToken ? (req as any).csrfToken() : null;
    res.json({
      success: true,
      data: { csrfToken: token },
      message: 'CSRF token retrieved successfully',
    });
  } catch (error) {
    sendError(res, 'Failed to generate CSRF token', HttpStatus.INTERNAL_SERVER_ERROR);
  }
};

/**
 * Optional CSRF - only check if token is provided
 * For JWT APIs, this can be skipped
 */
export const optionalCsrf = (req: Request, res: Response, next: NextFunction): void => {
  if (!sessionAvailable || !csrfProtection) {
    // Skip CSRF for JWT APIs
    return next();
  }
  
  const token = req.headers['x-csrf-token'] || (req.body as any)?._csrf || (req.query as any)?._csrf;
  
  if (token && (req as any).session) {
    csrfProtection(req, res, next);
  } else {
    // No token provided, skip CSRF check
    next();
  }
};

/**
 * CSRF middleware wrapper
 * Returns middleware if available, otherwise returns pass-through
 */
export const csrfProtectionMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  if (!sessionAvailable || !csrfProtection) {
    // CSRF not available, log warning and continue
    logger.debug('CSRF protection skipped (JWT API or sessions not configured)');
    return next();
  }
  
  csrfProtection(req, res, next);
};

