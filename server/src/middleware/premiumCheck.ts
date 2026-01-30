/**
 * Premium Check Middleware
 * 
 * Checks if user has premium subscription and protects premium routes
 */

import { Request, Response, NextFunction } from 'express';
import { sendForbidden } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import { RequestWithUser } from '@/types/common';
import { subscriptionService } from '@/services/subscriptionService';
import logger from '@/utils/logger';

/**
 * Check if user has premium subscription
 */
export const requirePremium = async (
  req: RequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      sendForbidden(res, 'Authentication required');
      return;
    }

    const isPremium = await subscriptionService.checkPremiumStatus(req.user.id);

    if (!isPremium) {
      sendForbidden(res, 'Premium subscription required');
      return;
    }

    next();
  } catch (error: any) {
    logger.error('Premium check error:', error);
    sendForbidden(res, 'Failed to verify premium status');
  }
};

/**
 * Check if user can access specific premium feature
 */
export const requirePremiumFeature = (feature: string) => {
  return async (
    req: RequestWithUser,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user?.id) {
        sendForbidden(res, 'Authentication required');
        return;
      }

      const hasAccess = await subscriptionService.isPremiumFeatureAccessible(req.user.id, feature);

      if (!hasAccess) {
        sendForbidden(res, `Premium feature "${feature}" requires premium subscription`);
        return;
      }

      next();
    } catch (error: any) {
      logger.error('Premium feature check error:', error);
      sendForbidden(res, 'Failed to verify feature access');
    }
  };
};



