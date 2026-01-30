// Verify Email page component

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store';
import { ROUTES } from '@/constants/routes';
import { authService } from '@/services';
import { verifyEmailAsync as verifyEmailThunk } from '@/store/slices/authSlice';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';
import './VerifyEmail.css';

const VerifyEmail: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState<string>('');
  const [manualToken, setManualToken] = useState<string>('');
  const [isVerifyingManually, setIsVerifyingManually] = useState(false);
  
  useEffect(() => {
    const token = searchParams.get('token');
    const emailParam = searchParams.get('email');
    
    if (emailParam) {
      setEmail(emailParam);
    }

    if (token) {
      verifyEmailToken(token);
    } else if (emailParam) {
      // User came from registration - show message to check email
      setIsLoading(false);
      setError(null); // No error, just waiting for verification
    } else {
      // No token or email - show manual verification option
      setIsLoading(false);
      setError(null);
    }
  }, [searchParams]);

  const verifyEmailToken = async (token: string) => {
    try {
      const result = await dispatch(verifyEmailThunk(token));

      if (verifyEmailThunk.fulfilled.match(result)) {
        setIsVerified(true);
        toast.success('Email verified successfully! You can now login.');
      } else {
        setError(result.payload as string || 'Email verification failed');
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Email verification failed';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualVerify = async () => {
    if (!manualToken.trim()) {
      toast.error('Please enter the verification token');
      return;
    }

    setIsVerifyingManually(true);
    setError(null);

    try {
      const result = await dispatch(verifyEmailThunk(manualToken.trim()));

      if (verifyEmailThunk.fulfilled.match(result)) {
        setIsVerified(true);
        toast.success('Email verified successfully! You can now login.');
      } else {
        const errorMessage = result.payload as string || 'Invalid verification token';
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Email verification failed';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsVerifyingManually(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      toast.error('Email address is required');
      return;
    }

    try {
      const response = await authService.resendVerification(email);
      if (response.success) {
        toast.success('Verification email sent! Please check your inbox.');
      } else {
        toast.error(response.message || 'Failed to resend verification email');
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to resend verification email';
      toast.error(errorMessage);
    }
  };

  // Show verification pending message if email provided but no token (from registration)
  if (!isLoading && !isVerified && !error && email) {
    return (
      <>
        <Helmet>
          <title>Verify Email - LeetCode</title>
          <meta name="description" content="Verify your email address" />
        </Helmet>
        
        <Header />
        
        <div className="verify-email-container">
          <div className="verify-email-background">
            <div className="verify-email-blob verify-email-blob-1"></div>
            <div className="verify-email-blob verify-email-blob-2"></div>
          </div>

          <div className="verify-email-card">
            <div className="verify-email-wrapper">
              <div className="verify-email-icon-wrapper">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              
              <h2 className="verify-email-title">
                Check Your Email
              </h2>
              <p className="verify-email-subtitle">
                We've sent a verification link to <span className="verify-email-email">{email}</span>. 
                Please check your inbox and click on the verification link to activate your account.
              </p>

              <div className="verify-email-status verify-email-status-pending">
                <p className="verify-email-status-text">
                  Didn't receive the email? Check your spam folder or click below to resend.
                </p>
              </div>

              <button
                onClick={handleResendVerification}
                className="verify-email-button verify-email-button-primary"
              >
                Resend Verification Email
              </button>

              {/* Manual Token Verification Section */}
              <div className="verify-email-resend">
                <p className="verify-email-resend-text">
                  Have a verification token? Enter it below:
                </p>
                <div className="verify-email-form-group">
                  <input
                    type="text"
                    value={manualToken}
                    onChange={(e) => setManualToken(e.target.value)}
                    placeholder="Enter verification token"
                    className="verify-email-input"
                  />
                </div>
                <button
                  onClick={handleManualVerify}
                  className="verify-email-button verify-email-button-primary"
                  disabled={isVerifyingManually}
                >
                  {isVerifyingManually && <span className="verify-email-spinner"></span>}
                  {isVerifyingManually ? 'Verifying...' : 'Verify Token'}
                </button>
              </div>

              <div className="verify-email-links">
                <Link to={ROUTES.HOME} className="verify-email-link">
                  ← Back to home
                </Link>
              </div>
            </div>
          </div>
        </div>
        
        <Footer />
      </>
    );
  }

  if (isLoading) {
    return <Loading text="Verifying your email..." />;
  }

  if (isVerified) {
    return (
      <>
        <Helmet>
          <title>Email Verified - LeetCode</title>
          <meta name="description" content="Email verified successfully" />
        </Helmet>
        
        <Header />
        
        <div className="verify-email-container">
          <div className="verify-email-background">
            <div className="verify-email-blob verify-email-blob-1"></div>
            <div className="verify-email-blob verify-email-blob-2"></div>
          </div>

          <div className="verify-email-card">
            <div className="verify-email-wrapper">
              <div className="verify-email-icon-wrapper verify-email-icon-success">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              
              <h2 className="verify-email-title">
                Email Verified!
              </h2>
              <p className="verify-email-subtitle">
                Your email has been verified successfully. You can now login to your account.
              </p>

              <div className="verify-email-status verify-email-status-success">
                <p className="verify-email-status-text">
                  ✓ Verification successful! You're all set to get started.
                </p>
              </div>

              <button
                onClick={() => navigate(ROUTES.HOME)}
                className="verify-email-button verify-email-button-primary"
              >
                Go to Home
              </button>

              <div className="verify-email-links">
                <Link to={ROUTES.HOME} className="verify-email-link">
                  ← Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
        
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Verify Email - Naukari</title>
        <meta name="description" content="Verify your email address" />
      </Helmet>
      
      <Header />
      
      <div className="verify-email-container">
        <div className="verify-email-background">
          <div className="verify-email-blob verify-email-blob-1"></div>
          <div className="verify-email-blob verify-email-blob-2"></div>
        </div>

        <div className="verify-email-card">
          <div className="verify-email-wrapper">
            <div className="verify-email-icon-wrapper verify-email-icon-error">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            
            <h2 className="verify-email-title">
              Verification Failed
            </h2>
            <p className="verify-email-subtitle">
              {error || 'Unable to verify your email address. The verification link may have expired or is invalid.'}
            </p>

            <div className="verify-email-status verify-email-status-error">
              <p className="verify-email-status-text">
                {error || 'The verification link may have expired. Please request a new one.'}
              </p>
            </div>
            
            {email && (
              <button
                onClick={handleResendVerification}
                className="verify-email-button verify-email-button-primary"
              >
                Resend Verification Email
              </button>
            )}

            {/* Manual Token Verification Section */}
            <div className="verify-email-resend">
              <p className="verify-email-resend-text">
                Have a verification token? Enter it below:
              </p>
              <div className="verify-email-form-group">
                <input
                  type="text"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Enter verification token"
                  className={`verify-email-input ${error ? 'verify-email-input-error' : ''}`}
                />
                {error && (
                  <p className="verify-email-error">{error}</p>
                )}
              </div>
              <button
                onClick={handleManualVerify}
                className="verify-email-button verify-email-button-primary"
                disabled={isVerifyingManually}
              >
                {isVerifyingManually && <span className="verify-email-spinner"></span>}
                {isVerifyingManually ? 'Verifying...' : 'Verify Token'}
              </button>
            </div>
            
            <div className="verify-email-links">
              <Link to={ROUTES.LOGIN} className="verify-email-link">
                ← Back to login
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default VerifyEmail;

