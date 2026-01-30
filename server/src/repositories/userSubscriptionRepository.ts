/**
 * User Subscription Repository - Data Access Layer
 * 
 * Handles data access for users.user_subscriptions table
 */

import { query } from '@/config/database';
import { UserSubscription, CreateSubscriptionData, UpdateSubscriptionData } from '@/types/profile';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserSubscriptionRepository {
  /**
   * Get subscription by user ID (get active subscription)
   */
  async getByUserId(userId: string): Promise<UserSubscription | null> {
    try {
      const result = await query(
        `SELECT * FROM users.user_subscriptions 
        WHERE user_id = $1 
        ORDER BY created_at DESC 
        LIMIT 1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToUserSubscription(result.rows[0]);
    } catch (error: any) {
      logger.error('Get subscription by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch subscription',
      };
    }
  }

  /**
   * Create or update subscription
   */
  async createOrUpdate(userId: string, data: CreateSubscriptionData): Promise<UserSubscription> {
    try {
      // Check if subscription exists
      const existing = await this.getByUserId(userId);

      if (existing) {
        // Update existing subscription
        const updateRow = this.mapUpdateDataToRow(data);
        const setClause: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        Object.entries(updateRow).forEach(([key, value]) => {
          if (value !== undefined) {
            setClause.push(`${key} = $${paramIndex}`);
            values.push(value);
            paramIndex++;
          }
        });

        if (setClause.length === 0) {
          return existing;
        }

        setClause.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(userId);

        const result = await query(
          `UPDATE users.user_subscriptions
          SET ${setClause.join(', ')}
          WHERE user_id = $${paramIndex}
          RETURNING *`,
          values
        );

        return this.mapRowToUserSubscription(result.rows[0]);
      } else {
        // Create new subscription
        const result = await query(
          `INSERT INTO users.user_subscriptions (
            user_id, subscription_type, subscription_status,
            start_date, end_date, expiry_date, auto_renewal,
            payment_method, payment_gateway, transaction_id,
            amount_paid, currency, billing_cycle, next_billing_date
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
          RETURNING *`,
          [
            userId,
            data.subscriptionType,
            data.subscriptionStatus || 'active',
            data.startDate || new Date(),
            data.endDate || null,
            data.expiryDate || null,
            data.autoRenewal || false,
            data.paymentMethod || null,
            data.paymentGateway || null,
            data.transactionId || null,
            data.amountPaid || null,
            data.currency || 'USD',
            data.billingCycle || null,
            data.nextBillingDate || null,
          ]
        );

        return this.mapRowToUserSubscription(result.rows[0]);
      }
    } catch (error: any) {
      logger.error('Create or update subscription error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to save subscription',
      };
    }
  }

  /**
   * Check if user has premium status
   */
  async checkPremiumStatus(userId: string): Promise<boolean> {
    try {
      const subscription = await this.getByUserId(userId);
      
      if (!subscription) {
        return false;
      }

      // Check if subscription is premium and active
      if (subscription.subscriptionType !== 'premium' && subscription.subscriptionType !== 'enterprise') {
        return false;
      }

      // Check if subscription is active and not expired
      if (subscription.subscriptionStatus !== 'active') {
        return false;
      }

      // Check expiry date
      if (subscription.expiryDate) {
        const now = new Date();
        const expiry = new Date(subscription.expiryDate);
        if (expiry < now) {
          return false;
        }
      }

      return true;
    } catch (error: any) {
      logger.error('Check premium status error:', error);
      return false;
    }
  }

  // ============================================================================
  // Mappers
  // ============================================================================

  private mapRowToUserSubscription(row: any): UserSubscription {
    return {
      id: row.id,
      userId: row.user_id,
      subscriptionType: row.subscription_type as any,
      subscriptionStatus: row.subscription_status as any,
      startDate: row.start_date,
      endDate: row.end_date,
      expiryDate: row.expiry_date,
      autoRenewal: row.auto_renewal,
      paymentMethod: row.payment_method,
      paymentGateway: row.payment_gateway,
      transactionId: row.transaction_id,
      amountPaid: row.amount_paid ? parseFloat(row.amount_paid.toString()) : null,
      currency: row.currency,
      billingCycle: row.billing_cycle as any,
      nextBillingDate: row.next_billing_date,
      cancelledAt: row.cancelled_at,
      cancellationReason: row.cancellation_reason,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapUpdateDataToRow(data: UpdateSubscriptionData): Partial<any> {
    const row: any = {};

    if (data.subscriptionType !== undefined) row.subscription_type = data.subscriptionType;
    if (data.subscriptionStatus !== undefined) row.subscription_status = data.subscriptionStatus;
    if (data.endDate !== undefined) row.end_date = data.endDate;
    if (data.expiryDate !== undefined) row.expiry_date = data.expiryDate;
    if (data.autoRenewal !== undefined) row.auto_renewal = data.autoRenewal;
    if (data.cancelledAt !== undefined) row.cancelled_at = data.cancelledAt;
    if (data.cancellationReason !== undefined) row.cancellation_reason = data.cancellationReason;

    return row;
  }
}

export const userSubscriptionRepository = new UserSubscriptionRepository();



