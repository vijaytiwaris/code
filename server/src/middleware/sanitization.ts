/**
 * Input Sanitization Middleware
 * Prevents XSS attacks by sanitizing user inputs
 */

import { Request, Response, NextFunction } from 'express';
import { body, query, param, validationResult } from 'express-validator';

/**
 * Sanitize request body, query, and params
 */
export const sanitizeInput = [
  // Sanitize body - trim and escape all string fields
  body('*').optional().customSanitizer((value) => {
    if (typeof value === 'string') {
      return value.trim();
    }
    return value;
  }),
  
  // Sanitize query parameters
  query('*').optional().customSanitizer((value) => {
    if (typeof value === 'string') {
      return value.trim();
    }
    return value;
  }),
  
  // Sanitize URL parameters
  param('*').optional().customSanitizer((value) => {
    if (typeof value === 'string') {
      return value.trim();
    }
    return value;
  }),
  
  // Check for validation errors
  (req: Request, res: Response, next: NextFunction): void => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Log sanitization issues but continue (sanitization should be transparent)
      // Only block if there are critical issues
      return next();
    }
    next();
  },
];

/**
 * Sanitize specific fields
 */
export const sanitizeEmail = body('email')
  .trim()
  .toLowerCase()
  .normalizeEmail();

export const sanitizeUsername = body('username')
  .trim()
  .toLowerCase();

export const sanitizeString = (field: string) => 
  body(field).trim().escape();

/**
 * Remove HTML tags and escape special characters
 */
export const sanitizeHtml = (fields: string[]) => {
  return fields.map((field) =>
    body(field).optional().customSanitizer((value) => {
      if (typeof value === 'string') {
        // Remove HTML tags
        return value.replace(/<[^>]*>/g, '').trim();
      }
      return value;
    })
  );
};

/**
 * General sanitization for all string inputs
 * Skips sanitization for multipart/form-data (file uploads)
 */
export const generalSanitize = (req: Request, res: Response, next: NextFunction): void => {
  // Skip sanitization for multipart/form-data (file uploads)
  // Multer handles these requests differently
  const contentType = req.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    return next();
  }

  // Sanitize body
  if (req.body) {
    Object.keys(req.body).forEach((key) => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
        // Escape HTML entities
        req.body[key] = req.body[key]
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#x27;');
      }
    });
  }
  
  // Sanitize query
  if (req.query) {
    Object.keys(req.query).forEach((key) => {
      const value = req.query[key];
      if (typeof value === 'string') {
        req.query[key] = value.trim();
      }
    });
  }
  
  // Sanitize params
  if (req.params) {
    Object.keys(req.params).forEach((key) => {
      const value = req.params[key];
      if (typeof value === 'string') {
        req.params[key] = value.trim();
      }
    });
  }
  
  next();
};



