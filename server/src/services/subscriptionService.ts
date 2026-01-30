/**
 * Subscription Service - Business Logic Layer
 * 
 * Handles subscription business logic including expiry, auto-renewal, and premium checks
 */

import { userSubscriptionRepository } from '@/repositories/userSubscriptionRepository';
import {
  UserSubscription,
  CreateSubscriptionData,
  UpdateSubscriptionData,
  SubscriptionType,
  SubscriptionStatus,
  BillingCycle,
} from '@/types/profile';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { query } from '@/config/database';

class SubscriptionService {
  // Premium feature mapping
  private readonly PREMIUM_FEATURES: Record<string, SubscriptionType[]> = {
    premium_problems: ['premium', 'enterprise'],
    video_solutions: ['premium', 'enterprise'],
    advanced_analytics: ['premium', 'enterprise'],
    priority_support: ['enterprise'],
    custom_learning_paths: ['enterprise'],
    api_access: ['enterprise'],
  };

  /**
   * Get user subscription
   */
  async getSubscription(userId: string): Promise<UserSubscription | null> {
    try {
      return await userSubscriptionRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Get subscription error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch subscription',
      };
    }
  }

  /**
   * Create subscription
   */
  async createSubscription(
    userId: string,
    subscriptionType: SubscriptionType,
    duration: number, // in months
    billingCycle: BillingCycle = 'monthly'
  ): Promise<UserSubscription> {
    try {
      const now = new Date();
      const expiryDate = new Date(now);
      expiryDate.setMonth(expiryDate.getMonth() + duration);

      const nextBillingDate = billingCycle === 'lifetime' ? null : this.calculateNextBillingDate(now, billingCycle);

      const subscriptionData: CreateSubscriptionData = {
        subscriptionType,
        subscriptionStatus: 'active',
        startDate: now,
        expiryDate,
        autoRenewal: billingCycle !== 'lifetime',
        billingCycle,
        nextBillingDate,
        currency: 'USD',
      };

      return await userSubscriptionRepository.createOrUpdate(userId, subscriptionData);
    } catch (error: any) {
      logger.error('Create subscription error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create subscription',
      };
    }
  }

  /**
   * Update subscription
   */
  async updateSubscription(userId: string, data: UpdateSubscriptionData): Promise<UserSubscription> {
    try {
      return await userSubscriptionRepository.createOrUpdate(userId, data as any);
    } catch (error: any) {
      logger.error('Update subscription error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update subscription',
      };
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(userId: string, reason?: string): Promise<void> {
    try {
      const subscription = await userSubscriptionRepository.getByUserId(userId);
      if (!subscription) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Subscription not found',
        };
      }

      await userSubscriptionRepository.createOrUpdate(userId, {
        subscriptionStatus: 'cancelled',
        cancelledAt: new Date(),
        cancellationReason: reason || null,
        autoRenewal: false,
      } as any);
    } catch (error: any) {
      logger.error('Cancel subscription error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to cancel subscription',
      };
    }
  }

  /**
   * Check premium status
   */
  async checkPremiumStatus(userId: string): Promise<boolean> {
    try {
      return await userSubscriptionRepository.checkPremiumStatus(userId);
    } catch (error: any) {
      logger.error('Check premium status error:', error);
      return false;
    }
  }

  /**
   * Check if user can access premium feature
   */
  async isPremiumFeatureAccessible(userId: string, feature: string): Promise<boolean> {
    try {
      const subscription = await userSubscriptionRepository.getByUserId(userId);
      if (!subscription) {
        return false;
      }

      // Check if subscription is active and not expired
      if (subscription.subscriptionStatus !== 'active') {
        return false;
      }

      if (subscription.expiryDate) {
        const now = new Date();
        const expiry = new Date(subscription.expiryDate);
        if (expiry < now) {
          // Auto-expire if expired
          await this.handleExpiry(userId);
          return false;
        }
      }

      // Check feature access based on subscription type
      const requiredTypes = this.PREMIUM_FEATURES[feature];
      if (!requiredTypes) {
        // Feature doesn't require premium
        return true;
      }

      return requiredTypes.includes(subscription.subscriptionType);
    } catch (error: any) {
      logger.error('Check premium feature access error:', error);
      return false;
    }
  }

  /**
   * Handle subscription expiry
   */
  async handleExpiry(userId: string): Promise<void> {
    try {
      const subscription = await userSubscriptionRepository.getByUserId(userId);
      if (!subscription) {
        return;
      }

      const now = new Date();
      const expiryDate = subscription.expiryDate ? new Date(subscription.expiryDate) : null;

      if (expiryDate && expiryDate < now && subscription.subscriptionStatus === 'active') {
        // Check if auto-renewal is enabled
        if (subscription.autoRenewal && subscription.nextBillingDate) {
          const nextBilling = new Date(subscription.nextBillingDate);
          if (nextBilling <= now) {
            // Attempt auto-renewal
            await this.attemptAutoRenewal(userId);
          } else {
            // Still within grace period
            return;
          }
        } else {
          // Expire subscription
          await userSubscriptionRepository.createOrUpdate(userId, {
            subscriptionStatus: 'expired',
          } as any);
        }
      }
    } catch (error: any) {
      logger.error('Handle expiry error:', error);
    }
  }

  /**
   * Attempt auto-renewal
   */
  private async attemptAutoRenewal(userId: string): Promise<void> {
    try {
      const subscription = await userSubscriptionRepository.getByUserId(userId);
      if (!subscription || !subscription.billingCycle || subscription.billingCycle === 'lifetime') {
        return;
      }

      // In a real implementation, this would:
      // 1. Charge the payment method
      // 2. On success, extend the subscription
      // 3. On failure, mark as expired

      logger.info(`Attempting auto-renewal for user ${userId}`);
      
      // For now, we'll just extend the subscription
      // In production, integrate with payment gateway first
      const now = new Date();
      const newExpiryDate = this.calculateNextBillingDate(now, subscription.billingCycle);
      const nextBillingDate = this.calculateNextBillingDate(newExpiryDate, subscription.billingCycle);

      await userSubscriptionRepository.createOrUpdate(userId, {
        expiryDate: newExpiryDate,
        nextBillingDate,
        subscriptionStatus: 'active',
      } as any);

      logger.info(`Auto-renewal successful for user ${userId}`);
    } catch (error: any) {
      logger.error('Auto-renewal error:', error);
      // Mark as expired on failure
      await userSubscriptionRepository.createOrUpdate(userId, {
        subscriptionStatus: 'expired',
        autoRenewal: false,
      } as any);
    }
  }

  /**
   * Upgrade to premium
   */
  async upgradeToPremium(
    userId: string,
    billingCycle: BillingCycle,
    paymentGateway: string,
    transactionId: string,
    amountPaid: number,
    currency: string = 'USD'
  ): Promise<UserSubscription> {
    try {
      const duration = this.getDurationFromBillingCycle(billingCycle);
      const subscription = await this.createSubscription(userId, 'premium', duration, billingCycle);

      // Update payment details
      await userSubscriptionRepository.createOrUpdate(userId, {
        paymentGateway,
        transactionId,
        amountPaid,
        currency,
        paymentMethod: 'credit_card', // Default, can be updated
      } as any);

      return await userSubscriptionRepository.getByUserId(userId) as UserSubscription;
    } catch (error: any) {
      logger.error('Upgrade to premium error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to upgrade subscription',
      };
    }
  }

  /**
   * Downgrade to free
   */
  async downgradeToFree(userId: string): Promise<UserSubscription> {
    try {
      return await userSubscriptionRepository.createOrUpdate(userId, {
        subscriptionType: 'free',
        subscriptionStatus: 'active',
        autoRenewal: false,
        cancelledAt: new Date(),
        cancellationReason: 'Downgraded to free plan',
      } as any);
    } catch (error: any) {
      logger.error('Downgrade to free error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to downgrade subscription',
      };
    }
  }

  /**
   * Calculate next billing date
   */
  private calculateNextBillingDate(startDate: Date, billingCycle: BillingCycle): Date {
    const date = new Date(startDate);
    switch (billingCycle) {
      case 'monthly':
        date.setMonth(date.getMonth() + 1);
        break;
      case 'quarterly':
        date.setMonth(date.getMonth() + 3);
        break;
      case 'yearly':
        date.setFullYear(date.getFullYear() + 1);
        break;
      case 'lifetime':
        // 100 years from now (effectively lifetime)
        date.setFullYear(date.getFullYear() + 100);
        break;
    }
    return date;
  }

  /**
   * Get duration in months from billing cycle
   */
  private getDurationFromBillingCycle(billingCycle: BillingCycle): number {
    switch (billingCycle) {
      case 'monthly':
        return 1;
      case 'quarterly':
        return 3;
      case 'yearly':
        return 12;
      case 'lifetime':
        return 1200; // 100 years
      default:
        return 1;
    }
  }

  /**
   * Process expired subscriptions (cron job)
   */
  async processExpiredSubscriptions(): Promise<void> {
    try {
      const result = await query(
        `UPDATE users.user_subscriptions
        SET subscription_status = 'expired',
            updated_at = CURRENT_TIMESTAMP
        WHERE subscription_status = 'active'
        AND expiry_date IS NOT NULL
        AND expiry_date < CURRENT_TIMESTAMP
        AND auto_renewal = false`,
        []
      );

      logger.info(`Processed ${result.rowCount} expired subscriptions`);
    } catch (error: any) {
      logger.error('Process expired subscriptions error:', error);
    }
  }
}

export const subscriptionService = new SubscriptionService();



