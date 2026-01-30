/**
 * Payment Page
 * 
 * Handle payment flow for subscription upgrade
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Layout from '@/components/layout/Layout';
import toast from 'react-hot-toast';
import './Payment.css';

interface PaymentFormData {
  plan: string;
  billingCycle: string;
  paymentGateway: 'stripe' | 'razorpay';
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
}

const Payment: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState<boolean>(false);
  const [formData, setFormData] = useState<PaymentFormData>({
    plan: searchParams.get('plan') || 'premium',
    billingCycle: searchParams.get('billing') || 'monthly',
    paymentGateway: 'stripe',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
  });

  const planPrices: Record<string, Record<string, number>> = {
    premium: {
      monthly: 9.99,
      quarterly: 24.99,
      yearly: 99.99,
    },
    enterprise: {
      monthly: 29.99,
      quarterly: 79.99,
      yearly: 299.99,
    },
  };

  const amount = planPrices[formData.plan]?.[formData.billingCycle] || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // In production, integrate with payment gateway
      // For now, simulate payment success
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Navigate to success page
      navigate(`${ROUTES.PAYMENT_SUCCESS}?plan=${formData.plan}&billing=${formData.billingCycle}&amount=${amount}`);
    } catch (error: any) {
      toast.error('Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Helmet>
        <title>Payment - LeetCode</title>
        <meta name="description" content="Complete your subscription payment" />
      </Helmet>

      <div className="payment-page">
        <div className="payment-container">
          <div className="payment-summary">
            <h2>Order Summary</h2>
            <div className="summary-item">
              <span>Plan:</span>
              <span className="summary-value">{formData.plan.charAt(0).toUpperCase() + formData.plan.slice(1)}</span>
            </div>
            <div className="summary-item">
              <span>Billing Cycle:</span>
              <span className="summary-value">{formData.billingCycle}</span>
            </div>
            <div className="summary-item total">
              <span>Total:</span>
              <span className="summary-value">${amount}</span>
            </div>
          </div>

          <form className="payment-form" onSubmit={handleSubmit}>
            <h2>Payment Details</h2>

            <div className="form-group">
              <label>Payment Gateway</label>
              <select
                value={formData.paymentGateway}
                onChange={(e) => setFormData({ ...formData, paymentGateway: e.target.value as any })}
                className="form-input"
              >
                <option value="stripe">Stripe</option>
                <option value="razorpay">Razorpay</option>
              </select>
            </div>

            <div className="form-group">
              <label>Cardholder Name</label>
              <input
                type="text"
                value={formData.cardholderName}
                onChange={(e) => setFormData({ ...formData, cardholderName: e.target.value })}
                className="form-input"
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label>Card Number</label>
              <input
                type="text"
                value={formData.cardNumber}
                onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                className="form-input"
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Expiry Date</label>
                <input
                  type="text"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="form-input"
                  placeholder="MM/YY"
                  maxLength={5}
                  required
                />
              </div>
              <div className="form-group">
                <label>CVV</label>
                <input
                  type="text"
                  value={formData.cvv}
                  onChange={(e) => setFormData({ ...formData, cvv: e.target.value })}
                  className="form-input"
                  placeholder="123"
                  maxLength={4}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="payment-submit-btn"
              disabled={loading}
            >
              {loading ? 'Processing...' : `Pay $${amount}`}
            </Button>

            <p className="payment-security">
              🔒 Your payment is secure and encrypted
            </p>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Payment;

