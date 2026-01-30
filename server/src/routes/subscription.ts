/**
 * Subscription Routes
 * 
 * API routes for subscription management
 */

import { Router } from 'express';
import { subscriptionController } from '@/controllers/subscriptionController';
import { authenticate } from '@/middleware/auth';
import { requirePremium } from '@/middleware/premiumCheck';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /api/subscription - Get user subscription
router.get('/', subscriptionController.getSubscription);

// POST /api/subscription - Create subscription
router.post('/', subscriptionController.createSubscription);

// PUT /api/subscription - Update subscription
router.put('/', subscriptionController.updateSubscription);

// DELETE /api/subscription - Cancel subscription
router.delete('/', subscriptionController.cancelSubscription);

// POST /api/subscription/upgrade - Upgrade to premium
router.post('/upgrade', subscriptionController.upgradeToPremium);

// POST /api/subscription/downgrade - Downgrade to free
router.post('/downgrade', subscriptionController.downgradeToFree);

// POST /api/subscription/payment-intent - Create payment intent
router.post('/payment-intent', subscriptionController.createPaymentIntent);

// POST /api/subscription/payment-success - Handle payment success
router.post('/payment-success', subscriptionController.handlePaymentSuccess);

// POST /api/subscription/payment-failure - Handle payment failure
router.post('/payment-failure', subscriptionController.handlePaymentFailure);

// POST /api/subscription/webhook/:gateway - Handle payment webhook (no auth required)
router.post('/webhook/:gateway', subscriptionController.handleWebhook);

export default router;



