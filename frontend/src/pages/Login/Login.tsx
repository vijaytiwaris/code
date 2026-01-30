// Login page component
// Following Phase 1 React Integration Guide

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
import toast from 'react-hot-toast';

interface LoginFormData {
  identifier: string; // username or email
  password: string;
  rememberMe: boolean;
}

const Login: React.FC = () => {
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
        // Check if email is verified
        const user = result.payload.user;
        // Support both isEmailVerified (old schema) and emailVerified (new schema)
        const isEmailVerified = user.emailVerified !== undefined 
          ? user.emailVerified 
          : user.isEmailVerified !== undefined 
            ? user.isEmailVerified 
            : true; // Default to true if not provided (for backward compatibility)

        if (!isEmailVerified) {
          // Email not verified - redirect to verification page
          toast.error('Please verify your email address before logging in. Check your inbox for the verification link.');
          navigate(`${ROUTES.VERIFY_EMAIL}?email=${encodeURIComponent(user.email || data.identifier)}`);
          return;
        }

        toast.success('Login successful!');
        navigate(ROUTES.DASHBOARD);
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
        <title>Login - React Proto</title>
        <meta name="description" content="Login to your React Proto account" />
      </Helmet>
      
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Sign in to your account
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Or{' '}
              <Link
                to={ROUTES.REGISTER}
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                create a new account
              </Link>
            </p>
          </div>
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="rounded-md shadow-sm -space-y-px">
              <div>
                <label htmlFor="email" className="sr-only">
                  Email address
                </label>
                <input
                  {...register('identifier', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="text"
                  className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Username or Email"
                />
                {errors.identifier && (
                  <p className="mt-1 text-sm text-red-600">{errors.identifier.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="password" className="sr-only">
                  Password
                </label>
                <input
                  {...register('password', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                  })}
                  type="password"
                  className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Password"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  {...register('rememberMe')}
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <Link to={ROUTES.FORGOT_PASSWORD} className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot your password?
                </Link>
              </div>
            </div>

            {(error || authError) && (
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-sm text-red-800">{error || authError}</p>
              </div>
            )}

            <div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
              >
                Sign in
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;



