// Admin Dashboard - Admin's main page after login

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <>
      <Helmet>
        <title>Admin Dashboard - LeetCode</title>
        <meta name="description" content="Your admin dashboard - Post jobs, manage applications, and find talent" />
      </Helmet>
      
      <Header />
      
      <div className="admin-dashboard-container">
        {/* Welcome Section */}
        <div className="admin-dashboard-hero">
          <div className="admin-dashboard-hero-content">
            <h1 className="admin-dashboard-welcome">
              Welcome back, <span className="admin-dashboard-name">{user?.firstName || 'Admin'}</span>! 👋
            </h1>
            <p className="admin-dashboard-subtitle">
              Manage your job postings and find the perfect candidates
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="admin-dashboard-stats">
          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-jobs">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <h3 className="admin-stat-value">0</h3>
              <p className="admin-stat-label">Active Jobs</p>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-applications">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <h3 className="admin-stat-value">0</h3>
              <p className="admin-stat-label">Applications</p>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-views">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <h3 className="admin-stat-value">0</h3>
              <p className="admin-stat-label">Job Views</p>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon-candidates">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 010 8z" />
              </svg>
            </div>
            <div className="admin-stat-content">
              <h3 className="admin-stat-value">0</h3>
              <p className="admin-stat-label">Candidates</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="admin-dashboard-section">
          <h2 className="admin-dashboard-section-title">Quick Actions</h2>
          <div className="admin-dashboard-actions">
            <div className="admin-action-card">
              <div className="admin-action-icon admin-action-icon-post">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h3 className="admin-action-title">Post New Job</h3>
              <p className="admin-action-description">Create a new job listing to attract talent</p>
            </div>

            <Link to={ROUTES.PROFILE} className="admin-action-card">
              <div className="admin-action-icon admin-action-icon-profile">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="admin-action-title">Company Profile</h3>
              <p className="admin-action-description">Update your company information</p>
            </Link>

            <div className="admin-action-card">
              <div className="admin-action-icon admin-action-icon-search">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="admin-action-title">Search Candidates</h3>
              <p className="admin-action-description">Find qualified candidates for your roles</p>
            </div>

            <div className="admin-action-card">
              <div className="admin-action-icon admin-action-icon-analytics">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="admin-action-title">View Analytics</h3>
              <p className="admin-action-description">Track your job posting performance</p>
            </div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="admin-dashboard-section">
          <h2 className="admin-dashboard-section-title">Recent Applications</h2>
          <div className="admin-dashboard-applications">
            <div className="admin-applications-empty">
              <svg className="admin-applications-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="admin-applications-empty-title">No applications yet</h3>
              <p className="admin-applications-empty-text">Applications will appear here once candidates start applying to your jobs</p>
            </div>
          </div>
        </div>

        {/* Active Jobs */}
        <div className="admin-dashboard-section">
          <h2 className="admin-dashboard-section-title">Your Job Postings</h2>
          <div className="admin-dashboard-jobs">
            <div className="admin-jobs-empty">
              <svg className="admin-jobs-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <h3 className="admin-jobs-empty-title">No job postings yet</h3>
              <p className="admin-jobs-empty-text">Start posting jobs to find the perfect candidates for your company</p>
              <button className="admin-jobs-empty-button">
                Post Your First Job
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default AdminDashboard;



