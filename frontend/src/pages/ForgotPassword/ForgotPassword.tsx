// Forgot Password page component

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import { MESSAGES } from '@/constants/messages';
import { forgotPasswordAsync } from '@/store/slices/authSlice';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';

interface ForgotPasswordFormData {
  email: string;
}

const ForgotPassword: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading } = useSelector((state: RootState) => state.auth);
  const [emailSent, setEmailSent] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>();

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      const result = await dispatch(forgotPasswordAsync(data.email));

      if (forgotPasswordAsync.fulfilled.match(result)) {
        setEmailSent(true);
        toast.success('Password reset email sent! Please check your inbox.');
      } else {
        const errorMessage = result.payload as string || 'Failed to send reset email';
        toast.error(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to send reset email';
      toast.error(errorMessage);
    }
  };


  if (emailSent) {
    return (
      <>
        <Helmet>
          <title>Email Sent - React Proto</title>
          <meta name="description" content="Password reset email sent" />
        </Helmet>
        
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                Check your email
              </h2>
              <p className="mt-2 text-center text-sm text-gray-600">
                We've sent a password reset link to your email address. Please check your inbox and follow the instructions.
              </p>
              
              <div className="mt-6 space-y-3">
                <p className="text-sm text-gray-500">
                  Have a reset token? You can enter it manually:
                </p>
                <Link
                  to={ROUTES.RESET_PASSWORD}
                  className="block"
                >
                  <Button
                    variant="outline"
                    size="lg"
                    fullWidth
                  >
                    Enter Reset Token
                  </Button>
                </Link>
              </div>

              <div className="mt-4">
                <Link
                  to={ROUTES.HOME}
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  Back to home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Forgot Password - React Proto</title>
        <meta name="description" content="Reset your password" />
      </Helmet>
      
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Forgot your password?
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Enter your email address and we'll send you a link to reset your password.
            </p>
          </div>
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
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
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Email address"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
              >
                Send Reset Link
              </Button>
            </div>

            <div className="text-center">
              <Link
                to={ROUTES.HOME}
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Back to home
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;

