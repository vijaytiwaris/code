// Authentication middleware

import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '@/utils/encryption';
import { sendUnauthorized } from '@/utils/response';
import { userRepository } from '@/repositories';
import { RequestWithUser } from '@/types/common';

/**
 * Verify JWT token and attach user to request
 */
export const authenticate = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendUnauthorized(res, 'Access token is required');
      return;
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    
    // Try new users schema first, fallback to old schema
    try {
      const { usersSchemaRepository } = await import('@/repositories/usersSchemaRepository');
      const credentials = await usersSchemaRepository.findCredentialsById(decoded.userId);
      
      if (credentials) {
        const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(decoded.userId);
        if (accountInfo && accountInfo.account_status === 'active') {
          req.user = {
            id: credentials.id,
            email: credentials.email,
            role: accountInfo.account_type,
          };
          next();
          return;
        }
      }
    } catch (error) {
      // Fallback to old user repository
    }
    
    // Fallback to old user repository
    const user = await userRepository.findById(decoded.userId);
    if (!user || !user.isActive) {
      sendUnauthorized(res, 'Invalid or expired token');
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    sendUnauthorized(res, 'Invalid or expired token');
  }
};

/**
 * Check if user has required role
 */
export const authorize = (...roles: string[]) => {
  return (req: RequestWithUser, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendUnauthorized(res, 'Authentication required');
      return;
    }

    if (!roles.includes(req.user.role)) {
      sendUnauthorized(res, 'Insufficient permissions');
      return;
    }

    next();
  };
};

/**
 * Optional authentication - doesn't fail if no token
 */
export const optionalAuth = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);

      // Check new users schema first (users.users_credentials)
      try {
        const { usersSchemaRepository } = await import('@/repositories/usersSchemaRepository');
        const credentials = await usersSchemaRepository.findCredentialsById(decoded.userId);
        if (credentials) {
          const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(decoded.userId);
          if (accountInfo && accountInfo.account_status === 'active') {
            req.user = {
              id: credentials.id,
              email: credentials.email,
              role: accountInfo.account_type,
            };
            next();
            return;
          }
        }
      } catch {
        // Fallback to legacy user repository below
      }

      try {
        const user = await userRepository.findById(decoded.userId);
        if (user && user.isActive) {
          req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
          };
        }
      } catch {
        // User not found or invalid token, continue without authentication
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

