// Admin Login page component

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import { MESSAGES } from '@/constants/messages';
import { loginAsync } from '@/store/slices/authSlice';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import toast from 'react-hot-toast';
import './AdminLogin.css';

interface LoginFormData {
  identifier: string; // username or email
  password: string;
  rememberMe: boolean;
}

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error: authError } = useSelector((state: RootState) => state.auth);
  const [error, setError] = useState('');
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    setError('');
    
    try {
      const result = await dispatch(loginAsync({
        identifier: data.identifier,
        password: data.password,
      }));

      if (loginAsync.fulfilled.match(result)) {
        const user = result.payload.user;
        const isEmailVerified = user.emailVerified !== undefined 
          ? user.emailVerified 
          : user.isEmailVerified !== undefined 
            ? user.isEmailVerified 
            : true;

        if (!isEmailVerified) {
          toast.error('Please verify your email address before logging in.');
          navigate(`${ROUTES.VERIFY_EMAIL}?email=${encodeURIComponent(user.email || data.identifier)}`);
          return;
        }

        // Check if user is an admin
        const accountType = user.accountType || (user as any).accountInfo?.accountType;
        if (accountType !== 'admin' && accountType !== 'business') {
          toast.error('This login page is only for companies and admins. Please use the user login page.');
          setError('Invalid account type. This account is not a company or admin account.');
          return;
        }

        toast.success('Login successful!');
        // Companies go to the company portal, admins to the admin dashboard
        navigate(accountType === 'business' ? ROUTES.COMPANY_DASHBOARD : ROUTES.ADMIN_DASHBOARD);
      } else {
        const errorMessage = result.payload as string || 'Login failed';
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Login failed';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return <Loading text="Logging in..." />;
  }

  return (
    <>
      <Helmet>
        <title>Admin Login - LeetCode</title>
        <meta name="description" content="Login to your admin account" />
      </Helmet>
      
      <Header />
      
      <div className="admin-login-container">
        {/* Animated Background */}
        <div className="admin-login-background">
          <div className="admin-login-blob admin-login-blob-1"></div>
          <div className="admin-login-blob admin-login-blob-2"></div>
        </div>

        <div className="admin-login-card">
          <div className="admin-login-form-wrapper">
            <div className="admin-login-header">
              <div className="admin-login-icon-wrapper">
                <svg className="admin-login-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h2 className="admin-login-title">
                Admin Login
              </h2>
              <p className="admin-login-subtitle">
                Sign in to post jobs and find talent
              </p>
            </div>

            <form className="admin-login-form" onSubmit={handleSubmit(onSubmit)}>
              {(error || authError) && (
                <div className="admin-login-error">
                  {error || authError}
                </div>
              )}

              <div className="admin-login-form-group">
                <label htmlFor="identifier" className="admin-login-label">
                  Username or Email
                </label>
                <input
                  {...register('identifier', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="text"
                  id="identifier"
                  className="admin-login-input"
                  placeholder="Enter your username or email"
                />
                {errors.identifier && (
                  <p className="text-sm text-red-600 mt-1">{errors.identifier.message}</p>
                )}
              </div>

              <div className="admin-login-form-group">
                <label htmlFor="password" className="admin-login-label">
                  Password
                </label>
                <input
                  {...register('password', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="password"
                  id="password"
                  className="admin-login-input"
                  placeholder="Enter your password"
                />
                {errors.password && (
                  <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div className="admin-login-options">
                <div className="admin-login-checkbox-wrapper">
                  <input
                    {...register('rememberMe')}
                    type="checkbox"
                    id="rememberMe"
                    className="admin-login-checkbox"
                  />
                  <label htmlFor="rememberMe" className="admin-login-checkbox-label">
                    Remember me
                  </label>
                </div>
                <Link to={ROUTES.FORGOT_PASSWORD} className="admin-login-forgot">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="admin-login-submit"
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign in as Admin'}
              </button>

              <div className="admin-login-signup">
                Don't have an account?{' '}
                <Link to={ROUTES.ADMIN_REGISTER} className="admin-login-signup-link">
                  Create admin account
                </Link>
              </div>

              <div className="text-center mt-4">
                <Link to={ROUTES.HOME} className="text-sm text-gray-600 hover:text-gray-900">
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

export default AdminLogin;



