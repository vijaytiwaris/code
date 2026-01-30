/**
 * Custom Error Classes
 * Provides structured error handling with proper types and status codes
 */

import { HttpStatus } from '@/types/common';

/**
 * Base Application Error Class
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errors?: string[];
  public readonly details?: Record<string, any>;

  constructor(
    message: string,
    statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR,
    isOperational: boolean = true,
    errors?: string[],
    details?: Record<string, any>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.errors = errors;
    this.details = details;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);

    // Set the prototype explicitly (required for instanceof checks)
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

/**
 * Validation Error (400)
 * Used when request data fails validation
 */
export class ValidationError extends AppError {
  constructor(message: string = 'Validation failed', errors?: string[], details?: Record<string, any>) {
    super(message, HttpStatus.BAD_REQUEST, true, errors, details);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Unauthorized Error (401)
 * Used when authentication is required but missing/invalid
 */
export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized access', details?: Record<string, any>) {
    super(message, HttpStatus.UNAUTHORIZED, true, undefined, details);
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}

/**
 * Forbidden Error (403)
 * Used when user is authenticated but lacks permission
 */
export class ForbiddenError extends AppError {
  constructor(message: string = 'Access forbidden', details?: Record<string, any>) {
    super(message, HttpStatus.FORBIDDEN, true, undefined, details);
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}

/**
 * Not Found Error (404)
 * Used when requested resource doesn't exist
 */
export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found', details?: Record<string, any>) {
    super(message, HttpStatus.NOT_FOUND, true, undefined, details);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Conflict Error (409)
 * Used when request conflicts with current state (e.g., duplicate email)
 */
export class ConflictError extends AppError {
  constructor(message: string = 'Resource conflict', details?: Record<string, any>) {
    super(message, HttpStatus.CONFLICT, true, undefined, details);
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

/**
 * Too Many Requests Error (429)
 * Used when rate limit is exceeded
 */
export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests', details?: Record<string, any>) {
    super(message, HttpStatus.TOO_MANY_REQUESTS, true, undefined, details);
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

/**
 * Internal Server Error (500)
 * Used for unexpected server errors
 */
export class InternalServerError extends AppError {
  constructor(message: string = 'Internal server error', details?: Record<string, any>) {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR, false, undefined, details);
    Object.setPrototypeOf(this, InternalServerError.prototype);
  }
}

/**
 * Database Error (500)
 * Used when database operations fail
 */
export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed', details?: Record<string, any>) {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR, false, undefined, details);
    Object.setPrototypeOf(this, DatabaseError.prototype);
  }
}

/**
 * External Service Error (502/503)
 * Used when external API/service fails
 */
export class ExternalServiceError extends AppError {
  constructor(
    message: string = 'External service error',
    statusCode: number = HttpStatus.BAD_GATEWAY,
    details?: Record<string, any>
  ) {
    super(message, statusCode, true, undefined, details);
    Object.setPrototypeOf(this, ExternalServiceError.prototype);
  }
}

/**
 * Bad Request Error (400)
 * Used for malformed requests
 */
export class BadRequestError extends AppError {
  constructor(message: string = 'Bad request', details?: Record<string, any>) {
    super(message, HttpStatus.BAD_REQUEST, true, undefined, details);
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }
}

/**
 * Unprocessable Entity Error (422)
 * Used when request is syntactically correct but semantically invalid
 */
export class UnprocessableEntityError extends AppError {
  constructor(message: string = 'Unprocessable entity', errors?: string[], details?: Record<string, any>) {
    super(message, HttpStatus.UNPROCESSABLE_ENTITY, true, errors, details);
    Object.setPrototypeOf(this, UnprocessableEntityError.prototype);
  }
}


