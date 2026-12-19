// Register page component
// Following Phase 1 React Integration Guide

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import { MESSAGES } from '@/constants/messages';
import { registerAsync } from '@/store/slices/authSlice';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import toast from 'react-hot-toast';
import './Register.css';

interface RegisterFormData {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  displayName?: string;
  phone?: string;
  companyName?: string; // For provider accounts
  acceptTerms: boolean;
}

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error: authError } = useSelector((state: RootState) => state.auth);
  const [error, setError] = useState('');
  
  // Get accountType from URL params (users/student or admin)
  const accountType = searchParams.get('type') || 'users';
  const isSeeker = accountType === 'users' || accountType === 'student' || window.location.pathname.includes('/users/register');
  const isProvider = accountType === 'admin' || window.location.pathname.includes('/admin/register');
  
  // Map to backend accountType: users/student -> student, company (provider) -> business.
  // 'admin' can no longer be self-registered: admins are created by other admins.
  const backendAccountType = isProvider ? 'business' : 'student';
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    setError('');
    
    try {
      const result = await dispatch(registerAsync({
        username: data.username,
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        displayName: data.displayName,
        phone: data.phone,
        companyName: isProvider ? data.companyName : undefined,
        accountType: backendAccountType as 'student' | 'business',
      }));

      if (registerAsync.fulfilled.match(result)) {
        // Account created successfully, but user needs to verify email
        toast.success('Account created successfully! Please check your email to verify your account.');
        // Redirect to email verification page with email parameter
        navigate(`${ROUTES.VERIFY_EMAIL}?email=${encodeURIComponent(data.email)}`);
      } else {
        const errorMessage = result.payload as string || 'Registration failed';
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Registration failed';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return <Loading text="Creating account..." />;
  }

  return (
    <>
      <Helmet>
        <title>{isProvider ? 'Admin' : 'User'} Register - LeetCode</title>
        <meta name="description" content={`Create your ${isProvider ? 'job provider' : 'job seeker'} account`} />
      </Helmet>
      
      <Header />
      
      <div className={`register-container ${isProvider ? 'register-container-provider' : 'register-container-seeker'}`}>
        {/* Animated Background */}
        <div className="register-background">
          {isProvider ? (
            <>
              <div className="register-blob register-blob-provider-1"></div>
              <div className="register-blob register-blob-provider-2"></div>
            </>
          ) : (
            <>
              <div className="register-blob register-blob-seeker-1"></div>
              <div className="register-blob register-blob-seeker-2"></div>
            </>
          )}
        </div>

        <div className="register-card">
          <div className="register-form-wrapper">
            <div className="register-header">
              <div className={`register-icon-wrapper ${isProvider ? 'register-icon-wrapper-provider' : 'register-icon-wrapper-seeker'}`}>
                {isProvider ? (
                  <svg className={`register-icon register-icon-provider`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                ) : (
                  <svg className={`register-icon register-icon-seeker`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
              <h2 className="register-title">
                Create {isProvider ? 'Job Provider' : 'Job Seeker'} Account
              </h2>
              <p className="register-subtitle">
                {isProvider ? 'Start posting jobs and finding talent' : 'Start your job search journey'}
              </p>
            </div>

            <form className="register-form" onSubmit={handleSubmit(onSubmit)}>
              {(error || authError) && (
                <div className="register-error">
                  {error || authError}
                </div>
              )}

              <div className="register-form-group">
                <label htmlFor="username" className="register-label register-label-required">
                  Username
                </label>
                <input
                  {...register('username', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="text"
                  id="username"
                  className={`register-input ${isProvider ? 'register-input-provider' : ''} ${errors.username ? 'register-input-error' : ''}`}
                  placeholder="Enter your username"
                />
                {errors.username && (
                  <p className="register-error-message">{errors.username.message}</p>
                )}
              </div>

              <div className="register-form-row">
                <div className="register-form-group">
                  <label htmlFor="firstName" className="register-label register-label-required">
                    First Name
                  </label>
                  <input
                    {...register('firstName', {
                      required: MESSAGES.VALIDATION.REQUIRED,
                    })}
                    type="text"
                    id="firstName"
                    className={`register-input ${isProvider ? 'register-input-provider' : ''} ${errors.firstName ? 'register-input-error' : ''}`}
                    placeholder="First name"
                  />
                  {errors.firstName && (
                    <p className="register-error-message">{errors.firstName.message}</p>
                  )}
                </div>
                <div className="register-form-group">
                  <label htmlFor="lastName" className="register-label register-label-required">
                    Last Name
                  </label>
                  <input
                    {...register('lastName', {
                      required: MESSAGES.VALIDATION.REQUIRED,
                    })}
                    type="text"
                    id="lastName"
                    className={`register-input ${isProvider ? 'register-input-provider' : ''} ${errors.lastName ? 'register-input-error' : ''}`}
                    placeholder="Last name"
                  />
                  {errors.lastName && (
                    <p className="register-error-message">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div className="register-form-group">
                <label htmlFor="email" className="register-label register-label-required">
                  Email Address
                </label>
                <input
                  {...register('email', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: MESSAGES.VALIDATION.EMAIL_INVALID,
                    },
                  })}
                  type="email"
                  id="email"
                  className={`register-input ${isProvider ? 'register-input-provider' : ''} ${errors.email ? 'register-input-error' : ''}`}
                  placeholder="Enter your email address"
                />
                {errors.email && (
                  <p className="register-error-message">{errors.email.message}</p>
                )}
              </div>

              {/* Company Name - Only for Provider */}
              {isProvider && (
                <div className="register-form-group">
                  <label htmlFor="companyName" className="register-label register-label-required">
                    Company Name
                  </label>
                  <input
                    {...register('companyName', {
                      required: isProvider ? MESSAGES.VALIDATION.REQUIRED : false,
                    })}
                    type="text"
                    id="companyName"
                    className={`register-input register-input-provider ${errors.companyName ? 'register-input-error' : ''}`}
                    placeholder="Enter your company name"
                  />
                  {errors.companyName && (
                    <p className="register-error-message">{errors.companyName.message}</p>
                  )}
                </div>
              )}

              <div className="register-form-group">
                <label htmlFor="password" className="register-label register-label-required">
                  Password
                </label>
                <input
                  {...register('password', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                    minLength: {
                      value: 8,
                      message: MESSAGES.VALIDATION.PASSWORD_MIN_LENGTH,
                    },
                  })}
                  type="password"
                  id="password"
                  className={`register-input ${isProvider ? 'register-input-provider' : ''} ${errors.password ? 'register-input-error' : ''}`}
                  placeholder="Enter your password"
                />
                {password && (
                  <div className="register-password-strength">
                    <div className={`register-password-strength-bar ${
                      password.length < 8 ? 'register-password-strength-weak' :
                      password.length < 12 ? 'register-password-strength-medium' :
                      'register-password-strength-strong'
                    }`}></div>
                  </div>
                )}
                {errors.password && (
                  <p className="register-error-message">{errors.password.message}</p>
                )}
              </div>

              <div className="register-form-group">
                <label htmlFor="confirmPassword" className="register-label register-label-required">
                  Confirm Password
                </label>
                <input
                  {...register('confirmPassword', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                    validate: (value) =>
                      value === password || MESSAGES.VALIDATION.PASSWORD_MISMATCH,
                  })}
                  type="password"
                  id="confirmPassword"
                  className={`register-input ${isProvider ? 'register-input-provider' : ''} ${errors.confirmPassword ? 'register-input-error' : ''}`}
                  placeholder="Confirm your password"
                />
                {errors.confirmPassword && (
                  <p className="register-error-message">{errors.confirmPassword.message}</p>
                )}
              </div>

              <div className="register-checkbox-wrapper">
                <input
                  {...register('acceptTerms', {
                    required: MESSAGES.VALIDATION.TERMS_ACCEPT,
                  })}
                  type="checkbox"
                  id="acceptTerms"
                  className={`register-checkbox ${isProvider ? 'register-checkbox-provider' : ''}`}
                />
                <label htmlFor="acceptTerms" className={`register-checkbox-label ${isProvider ? 'register-checkbox-label-provider' : ''}`}>
                  I accept the{' '}
                  <a href="#" onClick={(e) => e.preventDefault()}>
                    Terms and Conditions
                  </a>
                </label>
              </div>
              {errors.acceptTerms && (
                <p className="register-error-message">{errors.acceptTerms.message}</p>
              )}

              <button
                type="submit"
                className={`register-submit ${isProvider ? 'register-submit-provider' : 'register-submit-seeker'}`}
                disabled={isLoading}
              >
                {isLoading ? 'Creating Account...' : `Create ${isProvider ? 'Provider' : 'Seeker'} Account`}
              </button>

              <div className="register-login">
                Already have an account?{' '}
                <Link
                  to={isProvider ? ROUTES.ADMIN_LOGIN : ROUTES.USERS_LOGIN}
                  className={`register-login-link ${isProvider ? 'register-login-link-provider' : 'register-login-link-seeker'}`}
                >
                  Sign in
                </Link>
              </div>

              <div className="register-back-home">
                <Link to={ROUTES.HOME} className="register-back-home-link">
                  ← Back to Home
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register;

