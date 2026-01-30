// Response utilities

import { Response } from 'express';
import { ApiResponse, HttpStatus } from '@/types/common';

/**
 * Send success response
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = HttpStatus.OK
): void => {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
  };
  
  res.status(statusCode).json(response);
};

/**
 * Send error response
 */
export const sendError = (
  res: Response,
  message: string = 'Internal Server Error',
  statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR,
  errors?: string[]
): void => {
  const response: ApiResponse<null> = {
    success: false,
    data: null,
    message,
    errors,
  };
  
  res.status(statusCode).json(response);
};

/**
 * Send validation error response
 */
export const sendValidationError = (
  res: Response,
  errors: string[],
  message: string = 'Validation failed'
): void => {
  sendError(res, message, HttpStatus.UNPROCESSABLE_ENTITY, errors);
};

/**
 * Send not found response
 */
export const sendNotFound = (
  res: Response,
  message: string = 'Resource not found'
): void => {
  sendError(res, message, HttpStatus.NOT_FOUND);
};

/**
 * Send unauthorized response
 */
export const sendUnauthorized = (
  res: Response,
  message: string = 'Unauthorized access'
): void => {
  sendError(res, message, HttpStatus.UNAUTHORIZED);
};

/**
 * Send forbidden response
 */
export const sendForbidden = (
  res: Response,
  message: string = 'Access forbidden'
): void => {
  sendError(res, message, HttpStatus.FORBIDDEN);
};

/**
 * Send conflict response
 */
export const sendConflict = (
  res: Response,
  message: string = 'Resource already exists'
): void => {
  sendError(res, message, HttpStatus.CONFLICT);
};

/**
 * Send created response
 */
export const sendCreated = <T>(
  res: Response,
  data: T,
  message: string = 'Resource created successfully'
): void => {
  sendSuccess(res, data, message, HttpStatus.CREATED);
};

/**
 * Send no content response
 */
export const sendNoContent = (res: Response): void => {
  res.status(HttpStatus.NO_CONTENT).send();
};

