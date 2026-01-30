// Reset Password page component

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store';
import { ROUTES } from '@/constants/routes';
import { MESSAGES } from '@/constants/messages';
import { resetPasswordAsync } from '@/store/slices/authSlice';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import toast from 'react-hot-toast';

interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
}

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState<string>('');
  const [showTokenInput, setShowTokenInput] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>();

  const password = watch('password');

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
      setShowTokenInput(false);
    } else {
      // No token in URL - show manual input option
      setShowTokenInput(true);
    }
  }, [searchParams]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    // Use token from URL if available, otherwise use manually entered token
    const resetToken = token || manualToken.trim();
    
    if (!resetToken) {
      toast.error('Please enter a valid reset token');
      return;
    }

    // If manual token was entered, hide the input section after validation
    if (manualToken.trim() && !token) {
      setToken(manualToken.trim());
    }

    setIsLoading(true);
    
    try {
      const result = await dispatch(resetPasswordAsync({ token: resetToken, password: data.password }));

      if (resetPasswordAsync.fulfilled.match(result)) {
        toast.success('Password reset successfully! You can now login with your new password.');
        navigate(ROUTES.HOME);
      } else {
        const errorMessage = result.payload as string || 'Failed to reset password';
        toast.error(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to reset password';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <Loading text="Resetting password..." />;
  }

  return (
    <>
      <Helmet>
        <title>Reset Password - React Proto</title>
        <meta name="description" content="Reset your password" />
      </Helmet>
      
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Reset your password
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              {showTokenInput 
                ? 'Enter your reset token and new password below'
                : 'Enter your new password below'
              }
            </p>
          </div>

          {/* Manual Token Input Section */}
          {showTokenInput && (
            <div className="bg-white py-6 px-4 rounded-lg border border-gray-200">
              <label htmlFor="resetToken" className="block text-sm font-medium text-gray-700 mb-2">
                Reset Token <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="resetToken"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="Enter reset token from email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              />
              <p className="mt-2 text-xs text-gray-500">
                Enter the reset token you received via email. You can also click the link directly from your email.
              </p>
            </div>
          )}

          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  New Password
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
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="New password"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirm Password
                </label>
                <input
                  {...register('confirmPassword', {
                    required: MESSAGES.VALIDATION.REQUIRED,
                    validate: (value) =>
                      value === password || MESSAGES.VALIDATION.PASSWORD_MISMATCH,
                  })}
                  type="password"
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Confirm password"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                disabled={showTokenInput && !manualToken.trim()}
              >
                Reset Password
              </Button>
              {showTokenInput && !manualToken.trim() && (
                <p className="mt-2 text-sm text-red-600 text-center">
                  Please enter the reset token to continue
                </p>
              )}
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

export default ResetPassword;

