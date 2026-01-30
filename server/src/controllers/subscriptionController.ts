/**
 * Subscription Controller - Request/Response Handler
 * 
 * Handles HTTP requests for subscription-related endpoints
 */

import { Request, Response } from 'express';
import { subscriptionService } from '@/services/subscriptionService';
import { paymentService } from '@/services/paymentService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';
import { BillingCycle } from '@/types/profile';

class SubscriptionController {
  /**
   * GET /api/subscription - Get user subscription
   */
  getSubscription = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const subscription = await subscriptionService.getSubscription(userId);
      if (!subscription) {
        sendSuccess(res, null, 'No subscription found');
        return;
      }

      sendSuccess(res, subscription, 'Subscription fetched successfully');
    } catch (error: any) {
      logger.error('Get subscription error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/subscription - Create subscription
   */
  createSubscription = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { subscriptionType, duration, billingCycle } = req.body;

      if (!subscriptionType || !duration) {
        sendError(res, 'Subscription type and duration are required', HttpStatus.BAD_REQUEST);
        return;
      }

      const subscription = await subscriptionService.createSubscription(
        userId,
        subscriptionType,
        duration,
        billingCycle || 'monthly'
      );

      sendSuccess(res, subscription, 'Subscription created successfully');
    } catch (error: any) {
      logger.error('Create subscription error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/subscription - Update subscription
   */
  updateSubscription = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { subscriptionStatus, autoRenewal, expiryDate } = req.body;

      const subscription = await subscriptionService.updateSubscription(userId, {
        subscriptionStatus,
        autoRenewal,
        expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      });

      sendSuccess(res, subscription, 'Subscription updated successfully');
    } catch (error: any) {
      logger.error('Update subscription error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/subscription - Cancel subscription
   */
  cancelSubscription = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { reason } = req.body;

      await subscriptionService.cancelSubscription(userId, reason);
      sendSuccess(res, null, 'Subscription cancelled successfully');
    } catch (error: any) {
      logger.error('Cancel subscription error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/subscription/upgrade - Upgrade to premium
   */
  upgradeToPremium = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { billingCycle, paymentGateway, transactionId, amountPaid, currency } = req.body;

      if (!billingCycle || !paymentGateway || !transactionId || !amountPaid) {
        sendError(res, 'Billing cycle, payment gateway, transaction ID, and amount are required', HttpStatus.BAD_REQUEST);
        return;
      }

      const subscription = await subscriptionService.upgradeToPremium(
        userId,
        billingCycle,
        paymentGateway,
        transactionId,
        amountPaid,
        currency || 'USD'
      );

      sendSuccess(res, subscription, 'Subscription upgraded successfully');
    } catch (error: any) {
      logger.error('Upgrade to premium error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/subscription/downgrade - Downgrade to free
   */
  downgradeToFree = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const subscription = await subscriptionService.downgradeToFree(userId);
      sendSuccess(res, subscription, 'Subscription downgraded successfully');
    } catch (error: any) {
      logger.error('Downgrade to free error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/subscription/payment-intent - Create payment intent
   */
  createPaymentIntent = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { amount, currency, subscriptionType, billingCycle, paymentGateway } = req.body;

      if (!amount || !currency || !subscriptionType || !billingCycle || !paymentGateway) {
        sendError(res, 'Amount, currency, subscription type, billing cycle, and payment gateway are required', HttpStatus.BAD_REQUEST);
        return;
      }

      const paymentIntent = await paymentService.createPaymentIntent({
        amount,
        currency,
        userId,
        subscriptionType,
        billingCycle,
        paymentGateway,
      });

      sendSuccess(res, paymentIntent, 'Payment intent created successfully');
    } catch (error: any) {
      logger.error('Create payment intent error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/subscription/payment-success - Handle payment success
   */
  handlePaymentSuccess = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { paymentGateway, paymentId, transactionId, subscriptionType, billingCycle, amountPaid, currency } = req.body;

      if (!paymentGateway || !paymentId || !transactionId) {
        sendError(res, 'Payment gateway, payment ID, and transaction ID are required', HttpStatus.BAD_REQUEST);
        return;
      }

      const result = await paymentService.handlePaymentSuccess(
        paymentGateway,
        paymentId,
        transactionId,
        { userId, subscriptionType, billingCycle, amountPaid, currency }
      );

      if (result.success && subscriptionType && billingCycle && amountPaid) {
        // Create/update subscription
        await subscriptionService.upgradeToPremium(
          userId,
          billingCycle,
          paymentGateway,
          transactionId,
          amountPaid,
          currency || 'USD'
        );
      }

      sendSuccess(res, result, 'Payment processed successfully');
    } catch (error: any) {
      logger.error('Handle payment success error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/subscription/payment-failure - Handle payment failure
   */
  handlePaymentFailure = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { paymentGateway, paymentId, reason } = req.body;

      await paymentService.handlePaymentFailure(paymentGateway, paymentId, reason);
      sendSuccess(res, null, 'Payment failure handled');
    } catch (error: any) {
      logger.error('Handle payment failure error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/subscription/webhook/:gateway - Handle payment webhook
   */
  handleWebhook = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gateway } = req.params;
      const signature = req.headers['x-signature'] || req.headers['stripe-signature'] || req.headers['x-razorpay-signature'];
      const payload = req.body;

      const webhookData = await paymentService.handleWebhook(
        gateway as any,
        payload,
        signature as string
      );

      if (!webhookData) {
        sendError(res, 'Invalid webhook', HttpStatus.BAD_REQUEST);
        return;
      }

      // Process webhook based on event type
      if (webhookData.status === 'succeeded') {
        // Update subscription based on webhook data
        if (webhookData.metadata?.userId) {
          // Handle successful payment
          logger.info('Payment succeeded via webhook', webhookData);
        }
      } else if (webhookData.status === 'failed') {
        // Handle failed payment
        logger.warn('Payment failed via webhook', webhookData);
      }

      // Return 200 to acknowledge webhook
      res.status(200).json({ received: true });
    } catch (error: any) {
      logger.error('Handle webhook error:', error);
      res.status(400).json({ error: 'Webhook processing failed' });
    }
  };
}

export const subscriptionController = new SubscriptionController();



