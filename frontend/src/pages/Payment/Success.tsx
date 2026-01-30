/**
 * Payment Success Page
 * 
 * Display success message after successful payment
 */

import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Layout from '@/components/layout/Layout';
import './Success.css';

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get('plan') || 'premium';
  const billingCycle = searchParams.get('billing') || 'monthly';
  const amount = searchParams.get('amount') || '0';

  useEffect(() => {
    // In production, verify payment with backend
    // For now, just display success
  }, []);

  return (
    <Layout>
      <Helmet>
        <title>Payment Successful - LeetCode</title>
        <meta name="description" content="Your payment was successful" />
      </Helmet>

      <div className="payment-success-page">
        <div className="success-content">
          <div className="success-icon">✓</div>
          <h1>Payment Successful!</h1>
          <p className="success-message">
            Thank you for your purchase. Your {plan.charAt(0).toUpperCase() + plan.slice(1)} subscription is now active.
          </p>

          <div className="success-details">
            <div className="detail-item">
              <span className="detail-label">Plan:</span>
              <span className="detail-value">{plan.charAt(0).toUpperCase() + plan.slice(1)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Billing Cycle:</span>
              <span className="detail-value">{billingCycle}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Amount Paid:</span>
              <span className="detail-value">${amount}</span>
            </div>
          </div>

          <div className="success-actions">
            <Link to={ROUTES.DASHBOARD}>
              <Button variant="primary" size="lg">
                Go to Dashboard
              </Button>
            </Link>
            <Link to={ROUTES.PROBLEMS}>
              <Button variant="outline" size="lg">
                Start Solving Problems
              </Button>
            </Link>
          </div>

          <p className="success-note">
            You will receive a confirmation email shortly with your subscription details.
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default PaymentSuccess;

