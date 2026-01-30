// Request ID middleware

import { Request, Response, NextFunction } from 'express';
import { generateRequestId } from '@/utils/helpers';

export const requestIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const requestId = req.headers['x-request-id'] as string || generateRequestId();
  
  // Type assertion to allow adding requestId property
  (req as any).requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  
  next();
};

