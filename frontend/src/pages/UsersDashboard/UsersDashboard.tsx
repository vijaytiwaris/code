// Users Dashboard - LeetCode Style Student Dashboard

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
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

  // Mock data for demo - these would come from API
  const stats = {
    problemsSolved: 42,
    totalProblems: 150,
    easySolved: 25,
    mediumSolved: 14,
    hardSolved: 3,
    contestsParticipated: 5,
    currentRating: 1456,
    streak: 7,
    submissions: 128,
  };

  const recentSubmissions = [
    { id: 1, problem: 'Two Sum', status: 'accepted', time: '2 hours ago', lang: 'Python' },
    { id: 2, problem: 'Add Two Numbers', status: 'wrong_answer', time: '5 hours ago', lang: 'Java' },
    { id: 3, problem: 'Longest Substring', status: 'accepted', time: '1 day ago', lang: 'Python' },
  ];

  const progressPercentage = Math.round((stats.problemsSolved / stats.totalProblems) * 100);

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
                <span className="streak-value">{stats.streak}</span>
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
              <span className="stat-highlight">{stats.problemsSolved}/{stats.totalProblems}</span>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
            </div>
            <div className="difficulty-breakdown">
              <div className="difficulty-item">
                <span className="difficulty-dot easy"></span>
                <span className="difficulty-label">Easy</span>
                <span className="difficulty-count">{stats.easySolved}</span>
              </div>
              <div className="difficulty-item">
                <span className="difficulty-dot medium"></span>
                <span className="difficulty-label">Medium</span>
                <span className="difficulty-count">{stats.mediumSolved}</span>
              </div>
              <div className="difficulty-item">
                <span className="difficulty-dot hard"></span>
                <span className="difficulty-label">Hard</span>
                <span className="difficulty-count">{stats.hardSolved}</span>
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
              <h3 className="users-stat-value">{stats.currentRating}</h3>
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
              <h3 className="users-stat-value">{stats.contestsParticipated}</h3>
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
              <h3 className="users-stat-value">{stats.submissions}</h3>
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
            {recentSubmissions.length > 0 ? (
              <div className="submissions-list">
                {recentSubmissions.map((sub) => (
                  <div key={sub.id} className="submission-item">
                    <div className="submission-info">
                      <span className="submission-problem">{sub.problem}</span>
                      <span className="submission-lang">{sub.lang}</span>
                    </div>
                    <div className="submission-meta">
                      <span className={`submission-status ${sub.status}`}>
                        {sub.status === 'accepted' ? '✓ Accepted' : '✗ Wrong Answer'}
                      </span>
                      <span className="submission-time">{sub.time}</span>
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

        {/* Recommended Problems */}
        <div className="users-dashboard-section">
          <h2 className="users-dashboard-section-title">Recommended for You</h2>
          <div className="recommended-problems">
            <div className="recommended-card">
              <span className="difficulty-tag easy">Easy</span>
              <h4>Two Sum</h4>
              <p>Find two numbers that add up to target</p>
              <Link to={ROUTES.PROBLEMS} className="solve-btn">Solve →</Link>
            </div>
            <div className="recommended-card">
              <span className="difficulty-tag medium">Medium</span>
              <h4>Add Two Numbers</h4>
              <p>Add two linked list numbers</p>
              <Link to={ROUTES.PROBLEMS} className="solve-btn">Solve →</Link>
            </div>
            <div className="recommended-card">
              <span className="difficulty-tag hard">Hard</span>
              <h4>Merge K Sorted Lists</h4>
              <p>Merge K sorted linked lists</p>
              <Link to={ROUTES.PROBLEMS} className="solve-btn">Solve →</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UsersDashboard;
