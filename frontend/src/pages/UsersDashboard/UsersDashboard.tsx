// Users Dashboard - LeetCode Style Student Dashboard

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import { dashboardService } from '@/services/dashboardService';
import { DashboardStats, RecentActivity } from '@/types/dashboard';
import './UsersDashboard.css';

const UsersDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  const [data, setData] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<RecentActivity[]>([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([dashboardService.getDashboardStats(), dashboardService.getRecentActivity(5)])
      .then(([statsRes, activityRes]) => {
        if (cancelled) return;
        if (statsRes.success && statsRes.data) setData(statsRes.data);
        if (activityRes.success && activityRes.data) setRecent(activityRes.data);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // A dash means "not loaded", so a failed request never looks like real zeros
  const show = (value: number | null | undefined) => (data ? value ?? 0 : '-');
  const byDifficulty = data?.problemsSolvedByDifficulty;

  return (
    <>
      <Helmet>
        <title>Dashboard - LeetCode</title>
        <meta name="description" content="Your coding dashboard - Track progress, practice problems, and compete!" />
      </Helmet>

      <Header />

      <div className="users-dashboard-container">
        {/* Welcome Section */}
        <div className="users-dashboard-hero">
          <div className="users-dashboard-hero-content">
            <div className="hero-left">
              <p className="greeting-text">{greeting} 👋</p>
              <h1 className="users-dashboard-welcome">
                <span className="users-dashboard-name">{user?.firstName || 'Coder'}</span>
              </h1>
              <p className="users-dashboard-subtitle">
                Keep solving problems and improve your skills every day!
              </p>
            </div>
            <div className="hero-right">
              <div className="streak-badge">
                <span className="streak-icon">🔥</span>
                <span className="streak-value">{show(data?.currentStreak)}</span>
                <span className="streak-label">Day Streak</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress & Stats */}
        <div className="users-dashboard-stats">
          {/* Problems Progress Card */}
          <div className="users-stat-card stat-card-problems">
            <div className="stat-card-header">
              <h3>Problems Solved</h3>
              <span className="stat-highlight">{show(data?.totalProblemsSolved)}</span>
            </div>
            <div className="difficulty-breakdown">
              <div className="difficulty-item">
                <span className="difficulty-dot easy"></span>
                <span className="difficulty-label">Easy</span>
                <span className="difficulty-count">{show(byDifficulty?.easy)}</span>
              </div>
              <div className="difficulty-item">
                <span className="difficulty-dot medium"></span>
                <span className="difficulty-label">Medium</span>
                <span className="difficulty-count">{show(byDifficulty?.medium)}</span>
              </div>
              <div className="difficulty-item">
                <span className="difficulty-dot hard"></span>
                <span className="difficulty-label">Hard</span>
                <span className="difficulty-count">{show(byDifficulty?.hard)}</span>
              </div>
            </div>
          </div>

          {/* Rating Card */}
          <div className="users-stat-card stat-card-rating">
            <div className="users-stat-icon users-stat-icon-rating">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="users-stat-content">
              <h3 className="users-stat-value">{data?.currentRating ?? '-'}</h3>
              <p className="users-stat-label">Contest Rating</p>
            </div>
          </div>

          {/* Contests Card */}
          <div className="users-stat-card stat-card-contests">
            <div className="users-stat-icon users-stat-icon-contests">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div className="users-stat-content">
              <h3 className="users-stat-value">{show(data?.totalContestsParticipated)}</h3>
              <p className="users-stat-label">Contests Attended</p>
            </div>
          </div>

          {/* Submissions Card */}
          <div className="users-stat-card stat-card-submissions">
            <div className="users-stat-icon users-stat-icon-submissions">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="users-stat-content">
              <h3 className="users-stat-value">{show(data?.totalSubmissions)}</h3>
              <p className="users-stat-label">Total Submissions</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="users-dashboard-section">
          <h2 className="users-dashboard-section-title">Quick Actions</h2>
          <div className="users-dashboard-actions">
            <Link to={ROUTES.PROBLEMS} className="users-action-card action-card-problems">
              <div className="users-action-icon users-action-icon-problems">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
              <h3 className="users-action-title">Practice Problems</h3>
              <p className="users-action-description">Solve coding challenges and improve your DSA skills</p>
            </Link>

            <Link to={ROUTES.CONTESTS} className="users-action-card action-card-contests">
              <div className="users-action-icon users-action-icon-contests">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="users-action-title">Join Contests</h3>
              <p className="users-action-description">Compete with others and boost your rating</p>
            </Link>

            <Link to={ROUTES.SUBMISSIONS} className="users-action-card action-card-submissions">
              <div className="users-action-icon users-action-icon-history">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="users-action-title">Submissions</h3>
              <p className="users-action-description">View your submission history and solutions</p>
            </Link>

            <Link to={ROUTES.PROFILE} className="users-action-card action-card-profile">
              <div className="users-action-icon users-action-icon-profile">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="users-action-title">My Profile</h3>
              <p className="users-action-description">View and update your profile information</p>
            </Link>
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="users-dashboard-section">
          <div className="section-header">
            <h2 className="users-dashboard-section-title">Recent Submissions</h2>
            <Link to={ROUTES.SUBMISSIONS} className="view-all-link">View All →</Link>
          </div>
          <div className="users-dashboard-activity">
            {loadError ? (
              <p className="users-activity-empty-text">Could not load your progress. Please refresh.</p>
            ) : recent.length > 0 ? (
              <div className="submissions-list">
                {recent.map((item) => (
                  <div key={item.id} className="submission-item">
                    <div className="submission-info">
                      <span className="submission-problem">{item.description}</span>
                    </div>
                    <div className="submission-meta">
                      <span className={`submission-status ${item.title === 'Problem Solved' ? 'accepted' : ''}`}>
                        {item.title}
                      </span>
                      <span className="submission-time">{new Date(item.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="users-activity-empty">
                <svg className="users-activity-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="users-activity-empty-title">No submissions yet</h3>
                <p className="users-activity-empty-text">Start solving problems to see your activity here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default UsersDashboard;
