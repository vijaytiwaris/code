// Role-based Protected Route Component
// Ensures user has the correct account type to access the route

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  requiredAccountType: 'student' | 'admin' | 'business';
}

const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({ 
  children, 
  requiredAccountType 
}) => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  // If not authenticated, redirect to login
  if (!isAuthenticated || !user) {
    return <Navigate to={requiredAccountType === 'student' ? ROUTES.USERS_LOGIN : ROUTES.ADMIN_LOGIN} replace />;
  }

  // Get account type from user
  const accountType = user.accountType || (user as any).accountInfo?.accountType;

  // If account type doesn't match, redirect to appropriate dashboard
  if (accountType !== requiredAccountType) {
    if (accountType === 'student') {
      return <Navigate to={ROUTES.USERS_DASHBOARD} replace />;
    } else if (accountType === 'admin') {
      return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
    } else if (accountType === 'business') {
      return <Navigate to={ROUTES.COMPANY_DASHBOARD} replace />;
    } else {
      // Unknown account type, redirect to home
      return <Navigate to={ROUTES.HOME} replace />;
    }
  }

  // User has correct account type, allow access
  return <>{children}</>;
};

export default RoleProtectedRoute;


