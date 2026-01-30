/**
 * Admin Authentication Middleware
 * 
 * Checks if user is authenticated and has admin privileges
 */

import { Request, Response, NextFunction } from 'express';
import { sendUnauthorized, sendForbidden } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import { RequestWithUser } from '@/types/common';
import { adminUserRepository } from '@/repositories/adminUserRepository';
import { AdminRole } from '@/types/admin';
import logger from '@/utils/logger';

/**
 * Check if user is admin
 */
export const requireAdmin = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      sendUnauthorized(res, 'Authentication required');
      return;
    }

    // Check if user has entry in admin.admin_users table (for granular admin roles)
    let adminUser = await adminUserRepository.getByUserId(req.user.id);

    // If no admin user entry, check if user's account_type is 'admin'
    if (!adminUser) {
      try {
        const { usersSchemaRepository } = await import('@/repositories/usersSchemaRepository');
        const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(req.user.id);
        
        if (accountInfo && accountInfo.account_type === 'admin' && accountInfo.account_status === 'active') {
          // User has admin account type but no admin.admin_users entry
          // Create a basic admin user entry with default role
          try {
            const { adminService } = await import('@/services/adminService');
            adminUser = await adminService.createAdmin({
              userId: req.user.id,
              adminRole: 'admin', // Default role
              permissions: null, // No specific permissions
            }, null);
            logger.info(`Auto-created admin user entry for user: ${req.user.id}`);
          } catch (createError: any) {
            // If creation fails (e.g., already exists), try to fetch again
            if (createError.statusCode !== HttpStatus.CONFLICT) {
              throw createError;
            }
            adminUser = await adminUserRepository.getByUserId(req.user.id);
          }
        }
      } catch (error: any) {
        logger.warn('Failed to check account type for admin access:', error);
      }
    }

    if (!adminUser || !adminUser.isActive) {
      logger.warn(`Admin access denied for user ${req.user.id}. AdminUser exists: ${!!adminUser}, isActive: ${adminUser?.isActive}`);
      sendForbidden(res, 'Admin access required');
      return;
    }

    // Attach admin user to request
    (req as any).adminUser = adminUser;
    next();
  } catch (error: any) {
    logger.error('Admin auth error:', error);
    sendUnauthorized(res, 'Failed to verify admin access');
  }
};

/**
 * Check if user has specific admin role
 */
export const requireAdminRole = (...roles: AdminRole[]) => {
  return async (
    req: RequestWithUser,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user?.id) {
        sendUnauthorized(res, 'Authentication required');
        return;
      }

      // Check if user has entry in admin.admin_users table (for granular admin roles)
      let adminUser = await adminUserRepository.getByUserId(req.user.id);

      // If no admin user entry, check if user's account_type is 'admin'
      if (!adminUser) {
        try {
          const { usersSchemaRepository } = await import('@/repositories/usersSchemaRepository');
          const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(req.user.id);
          
          logger.info(`Checking account info for user ${req.user.id}:`, {
            accountType: accountInfo?.account_type,
            accountStatus: accountInfo?.account_status,
            hasAccountInfo: !!accountInfo
          });
          
          if (accountInfo && accountInfo.account_type === 'admin' && accountInfo.account_status === 'active') {
            // User has admin account type but no admin.admin_users entry
            // Create a basic admin user entry with default role
            try {
              const { adminService } = await import('@/services/adminService');
              logger.info(`Attempting to auto-create admin user entry for user: ${req.user.id}`);
              adminUser = await adminService.createAdmin({
                userId: req.user.id,
                adminRole: 'admin', // Default role
                permissions: null, // No specific permissions
              }, null);
              logger.info(`Successfully auto-created admin user entry for user: ${req.user.id}, adminUser.id: ${adminUser.id}`);
            } catch (createError: any) {
              logger.warn(`Failed to auto-create admin user for ${req.user.id}:`, {
                error: createError.message,
                statusCode: createError.statusCode,
                code: createError.code
              });
              // If creation fails (e.g., already exists), try to fetch again
              if (createError.statusCode === HttpStatus.CONFLICT) {
                logger.info(`Admin user already exists, fetching for user: ${req.user.id}`);
                adminUser = await adminUserRepository.getByUserId(req.user.id);
                if (adminUser) {
                  logger.info(`Fetched existing admin user for user: ${req.user.id}, isActive: ${adminUser.isActive}`);
                }
              } else {
                throw createError;
              }
            }
          } else {
            logger.warn(`User ${req.user.id} does not have admin account type or account is not active:`, {
              accountType: accountInfo?.account_type,
              accountStatus: accountInfo?.account_status
            });
          }
        } catch (error: any) {
          logger.error('Failed to check account type for admin access:', error);
        }
      }

      if (!adminUser || !adminUser.isActive) {
        sendForbidden(res, 'Admin access required');
        return;
      }

      if (!roles.includes(adminUser.adminRole)) {
        sendForbidden(res, 'Insufficient admin privileges');
        return;
      }

      // Attach admin user to request
      (req as any).adminUser = adminUser;
      next();
    } catch (error: any) {
      logger.error('Admin role check error:', error);
      sendUnauthorized(res, 'Failed to verify admin role');
    }
  };
};

/**
 * Check if user has specific permission
 */
export const requirePermission = (permission: string) => {
  return async (
    req: RequestWithUser,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user?.id) {
        sendUnauthorized(res, 'Authentication required');
        return;
      }

      const adminUser = await adminUserRepository.getByUserId(req.user.id);

      if (!adminUser || !adminUser.isActive) {
        sendForbidden(res, 'Admin access required');
        return;
      }

      // Super admin has all permissions
      if (adminUser.adminRole === 'super_admin') {
        (req as any).adminUser = adminUser;
        next();
        return;
      }

      // Check permissions array
      const permissions = adminUser.permissions as string[] | null;
      if (!permissions || !permissions.includes(permission)) {
        sendForbidden(res, 'Insufficient permissions');
        return;
      }

      // Attach admin user to request
      (req as any).adminUser = adminUser;
      next();
    } catch (error: any) {
      logger.error('Permission check error:', error);
      sendUnauthorized(res, 'Failed to verify permissions');
    }
  };
};



