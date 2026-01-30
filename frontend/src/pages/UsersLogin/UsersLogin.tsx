// Users Login page component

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
import './UsersLogin.css';

interface LoginFormData {
  identifier: string; // username or email
  password: string;
  rememberMe: boolean;
}

const UsersLogin: React.FC = () => {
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

        // Check if user is a student
        const accountType = user.accountType || (user as any).accountInfo?.accountType;
        if (accountType !== 'student') {
          toast.error('This login page is only for students. Please use the admin login page.');
          setError('Invalid account type. This account is not a student account.');
          return;
        }

        toast.success('Login successful!');
        // Redirect to users dashboard
        navigate(ROUTES.USERS_DASHBOARD);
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
        <title>User Login - LeetCode</title>
        <meta name="description" content="Login to your user account" />
      </Helmet>
      
      <Header />
      
      <div className="users-login-container">
        {/* Animated Background */}
        <div className="users-login-background">
          <div className="users-login-blob users-login-blob-1"></div>
          <div className="users-login-blob users-login-blob-2"></div>
        </div>

        <div className="users-login-card">
          <div className="users-login-form-wrapper">
            <div className="users-login-header">
              <div className="users-login-icon-wrapper">
                <svg className="users-login-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="users-login-title">
                User Login
              </h2>
              <p className="users-login-subtitle">
                Sign in to find your dream job
              </p>
            </div>

            <form className="users-login-form" onSubmit={handleSubmit(onSubmit)}>
              {(error || authError) && (
                <div className="users-login-error">
                  {error || authError}
                </div>
              )}

              <div className="users-login-form-group">
                <label htmlFor="identifier" className="users-login-label">
                  Username or Email
                </label>
                <input
                  {...register('identifier', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="text"
                  id="identifier"
                  className="users-login-input"
                  placeholder="Enter your username or email"
                />
                {errors.identifier && (
                  <p className="text-sm text-red-600 mt-1">{errors.identifier.message}</p>
                )}
              </div>

              <div className="users-login-form-group">
                <label htmlFor="password" className="users-login-label">
                  Password
                </label>
                <input
                  {...register('password', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="password"
                  id="password"
                  className="users-login-input"
                  placeholder="Enter your password"
                />
                {errors.password && (
                  <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div className="users-login-options">
                <div className="users-login-checkbox-wrapper">
                  <input
                    {...register('rememberMe')}
                    type="checkbox"
                    id="rememberMe"
                    className="users-login-checkbox"
                  />
                  <label htmlFor="rememberMe" className="users-login-checkbox-label">
                    Remember me
                  </label>
                </div>
                <Link to={ROUTES.FORGOT_PASSWORD} className="users-login-forgot">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="users-login-submit"
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign in as User'}
              </button>

              <div className="users-login-signup">
                Don't have an account?{' '}
                <Link to={ROUTES.USERS_REGISTER} className="users-login-signup-link">
                  Create user account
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

export default UsersLogin;

