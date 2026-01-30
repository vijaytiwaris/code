// Global error handler middleware

import { Request, Response, NextFunction } from 'express';
import { sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { AppError } from '@/utils/errors';

export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
  let message = 'Internal Server Error';
  let errors: string[] | undefined;
  let isOperational = true;

  // Handle custom AppError instances
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
    isOperational = error.isOperational;

    // Log operational errors at info level, non-operational at error level
    if (isOperational) {
      logger.warn('Operational error occurred:', {
        error: error.message,
        statusCode: error.statusCode,
        errors: error.errors,
        details: error.details,
        url: req.url,
        method: req.method,
        ip: req.ip,
      });
    } else {
      logger.error('Non-operational error occurred:', {
        error: error.message,
        statusCode: error.statusCode,
        stack: error.stack,
        details: error.details,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
      });
    }
  } else {
    // Handle third-party library errors (JWT, Mongoose, etc.)
    
    // Mongoose validation error
    if (error.name === 'ValidationError') {
      statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
      message = 'Validation failed';
      errors = Object.values(error.errors).map((err: any) => err.message);
    }
    // Mongoose duplicate key error
    else if (error.code === 11000) {
      statusCode = HttpStatus.CONFLICT;
      message = 'Resource already exists';
      const field = Object.keys(error.keyValue)[0];
      errors = [`${field} already exists`];
    }
    // JWT errors
    else if (error.name === 'JsonWebTokenError') {
      statusCode = HttpStatus.UNAUTHORIZED;
      message = 'Invalid token';
    } else if (error.name === 'TokenExpiredError') {
      statusCode = HttpStatus.UNAUTHORIZED;
      message = 'Token expired';
    }
    // Cast error (invalid ObjectId/UUID)
    else if (error.name === 'CastError') {
      statusCode = HttpStatus.BAD_REQUEST;
      message = 'Invalid ID format';
    }
    // Multer errors (file upload)
    else if (error.code === 'LIMIT_FILE_SIZE') {
      statusCode = HttpStatus.BAD_REQUEST;
      message = 'File size too large. Maximum size is 10MB';
    } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      statusCode = HttpStatus.BAD_REQUEST;
      message = 'Unexpected file field';
    } else if (error.code === 'LIMIT_FILE_COUNT') {
      statusCode = HttpStatus.BAD_REQUEST;
      message = 'Too many files uploaded';
    } else if (error.message && error.message.includes('Invalid file type')) {
      statusCode = HttpStatus.BAD_REQUEST;
      message = error.message;
    }
    // PostgreSQL errors
    else if (error.code) {
      // PostgreSQL error codes
      switch (error.code) {
        case '23505': // unique_violation
          statusCode = HttpStatus.CONFLICT;
          message = 'Resource already exists';
          break;
        case '23503': // foreign_key_violation
          statusCode = HttpStatus.BAD_REQUEST;
          message = 'Invalid reference';
          break;
        case '23502': // not_null_violation
          statusCode = HttpStatus.BAD_REQUEST;
          message = 'Required field is missing';
          break;
        default:
          statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
          message = 'Database error';
      }
    }
    // Generic error with statusCode property
    else if (error.statusCode) {
      statusCode = error.statusCode;
      message = error.message || message;
      errors = error.errors;
    }

    // Log all non-AppError errors at error level
    logger.error('Error occurred:', {
      error: error.message || message,
      stack: error.stack,
      name: error.name,
      code: error.code,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });
  }

  // Send error response
  sendError(res, message, statusCode, errors);
};

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  sendError(res, `Route ${req.originalUrl} not found`, HttpStatus.NOT_FOUND);
};

