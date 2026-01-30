// 404 Not Found page component

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';

const NotFound: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | React Proto</title>
        <meta name="description" content="The page you're looking for doesn't exist." />
      </Helmet>
      
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full text-center">
          <div className="mb-8">
            <h1 className="text-9xl font-bold text-gray-300">404</h1>
            <h2 className="text-3xl font-bold text-gray-900 mt-4">Page Not Found</h2>
            <p className="mt-4 text-lg text-gray-600">
              Sorry, we couldn't find the page you're looking for.
            </p>
          </div>
          
          <div className="space-y-4">
            <Link to={ROUTES.HOME}>
              <Button variant="primary" size="lg" fullWidth>
                Go Home
              </Button>
            </Link>
            <Link to={ROUTES.DASHBOARD}>
              <Button variant="outline" size="lg" fullWidth>
                Go to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;

