/**
 * Pricing Page
 * 
 * Display subscription plans and pricing
 */

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import PremiumBadge from '@/components/PremiumBadge';
import Layout from '@/components/layout/Layout';
import './Pricing.css';

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  period: 'monthly' | 'quarterly' | 'yearly';
  features: string[];
  isPopular?: boolean;
  isPremium: boolean;
}

const Pricing: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const navigate = useNavigate();

  const plans: PricingPlan[] = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      period: billingCycle,
      isPremium: false,
      features: [
        'Access to free problems',
        'Basic code editor',
        'Community discussions',
        'Basic analytics',
        'Contest participation',
      ],
    },
    {
      id: 'premium',
      name: 'Premium',
      price: billingCycle === 'monthly' ? 9.99 : billingCycle === 'quarterly' ? 24.99 : 99.99,
      period: billingCycle,
      isPremium: true,
      isPopular: true,
      features: [
        'All free features',
        'Premium problems access',
        'Video solutions',
        'Advanced mock interviews',
        'Detailed AI code review',
        'Advanced analytics',
        'Priority support',
      ],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: billingCycle === 'monthly' ? 29.99 : billingCycle === 'quarterly' ? 79.99 : 299.99,
      period: billingCycle,
      isPremium: true,
      features: [
        'All premium features',
        'Custom learning paths',
        'API access',
        'Team management',
        'Advanced reporting',
        'Dedicated support',
        'Custom integrations',
      ],
    },
  ];

  const handleSelectPlan = (planId: string) => {
    if (planId === 'free') {
      navigate(ROUTES.HOME);
      return;
    }
    navigate(`${ROUTES.PAYMENT}?plan=${planId}&billing=${billingCycle}`);
  };

  return (
    <Layout>
      <Helmet>
        <title>Pricing - LeetCode</title>
        <meta name="description" content="Choose the perfect plan for your coding journey" />
      </Helmet>

      <div className="pricing-page">
        <div className="pricing-header">
          <h1>Choose Your Plan</h1>
          <p>Select the perfect plan to accelerate your coding journey</p>
        </div>

        <div className="pricing-billing-toggle">
          <button
            className={`billing-toggle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
            onClick={() => setBillingCycle('monthly')}
          >
            Monthly
          </button>
          <button
            className={`billing-toggle-btn ${billingCycle === 'quarterly' ? 'active' : ''}`}
            onClick={() => setBillingCycle('quarterly')}
          >
            Quarterly
          </button>
          <button
            className={`billing-toggle-btn ${billingCycle === 'yearly' ? 'active' : ''}`}
            onClick={() => setBillingCycle('yearly')}
          >
            Yearly <span className="billing-save">Save 20%</span>
          </button>
        </div>

        <div className="pricing-plans">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`pricing-plan ${plan.isPopular ? 'popular' : ''} ${plan.isPremium ? 'premium' : ''}`}
            >
              {plan.isPopular && (
                <div className="plan-badge">Most Popular</div>
              )}
              <div className="plan-header">
                <h2 className="plan-name">{plan.name}</h2>
                {plan.isPremium && <PremiumBadge size="small" />}
              </div>
              <div className="plan-price">
                <span className="price-amount">${plan.price}</span>
                <span className="price-period">
                  /{plan.period === 'monthly' ? 'month' : plan.period === 'quarterly' ? 'quarter' : 'year'}
                </span>
              </div>
              <ul className="plan-features">
                {plan.features.map((feature, index) => (
                  <li key={index} className="plan-feature">
                    <span className="feature-icon">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.isPopular ? 'primary' : 'outline'}
                size="lg"
                onClick={() => handleSelectPlan(plan.id)}
                className="plan-select-btn"
              >
                {plan.id === 'free' ? 'Current Plan' : 'Select Plan'}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Pricing;

