// Protected Route component
// Following Phase 1 React Integration Guide

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import Loading from '@/components/common/Loading';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);

  // Also check for accessToken in localStorage as fallback
  const accessToken = localStorage.getItem('accessToken');
  const isAuth = isAuthenticated || !!accessToken;

  if (isLoading) {
    return <Loading text="Checking authentication..." />;
  }

  if (!isAuth) {
    // Redirect to home page where user can choose login type
    return <Navigate to={ROUTES.HOME} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

