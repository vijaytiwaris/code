/**
 * Dashboard Page
 * 
 * Main dashboard with statistics, charts, and recent activity
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { dashboardService } from '@/services/dashboardService';
import { DashboardStats, RecentActivity } from '@/types/dashboard';
import { Division } from '@/types/ratings';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import RatingBadge from '@/components/RatingBadge';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, activityResponse] = await Promise.all([
        dashboardService.getDashboardStats(),
        dashboardService.getRecentActivity(10),
      ]);

      if (statsResponse.success && statsResponse.data) {
        setStats(statsResponse.data);
      }

      if (activityResponse.success && activityResponse.data) {
        setActivity(activityResponse.data);
      }
    } catch (error: any) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'submission':
        return '📝';
      case 'contest':
        return '🏆';
      case 'learning_path':
        return '📚';
      case 'rating_change':
        return '⭐';
      case 'achievement':
        return '🎖️';
      default:
        return '📌';
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="dashboard-container">
          <div className="dashboard-loading">Loading dashboard...</div>
        </div>
        <Footer />
      </>
    );
  }

  const difficultyData = stats?.problemsSolvedByDifficulty || { easy: 0, medium: 0, hard: 0, expert: 0 };
  const totalByDifficulty = difficultyData.easy + difficultyData.medium + difficultyData.hard + difficultyData.expert;

  return (
    <>
      <Helmet>
        <title>Dashboard - LeetCode</title>
        <meta name="description" content="Your coding dashboard with statistics and activity" />
      </Helmet>

      <Header />

      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Welcome back, {user?.firstName || 'User'}! 👋</h1>
          <p>Here's your coding progress overview</p>
        </div>

        {/* Statistics Cards */}
        <div className="dashboard-stats-grid">
          <div className="dashboard-stat-card">
            <div className="stat-icon stat-icon-problems">📊</div>
            <div className="stat-content">
              <h3 className="stat-value">{stats?.totalProblemsSolved || 0}</h3>
              <p className="stat-label">Problems Solved</p>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon stat-icon-rating">⭐</div>
            <div className="stat-content">
              <h3 className="stat-value">
                {stats?.currentRating ? (
                  <RatingBadge 
                    rating={{
                      id: '',
                      userId: user?.id || '',
                      currentRating: stats.currentRating,
                      peakRating: stats.currentRating,
                      ratingCategory: 'overall',
                      division: (stats.division as Division) || 'Bronze',
                      contestsParticipated: stats.totalContestsParticipated || 0,
                      contestsWon: 0,
                      bestRank: null,
                      averageRank: null,
                      ratingChange: 0,
                      lastRatingUpdate: null,
                      createdAt: new Date(),
                      updatedAt: new Date(),
                    }} 
                    size="sm" 
                  />
                ) : (
                  'N/A'
                )}
              </h3>
              <p className="stat-label">Current Rating</p>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon stat-icon-streak">🔥</div>
            <div className="stat-content">
              <h3 className="stat-value">{stats?.currentStreak || 0}</h3>
              <p className="stat-label">Current Streak</p>
              {stats?.longestStreak && stats.longestStreak > 0 && (
                <p className="stat-sublabel">Best: {stats.longestStreak} days</p>
              )}
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon stat-icon-contests">🏆</div>
            <div className="stat-content">
              <h3 className="stat-value">{stats?.totalContestsParticipated || 0}</h3>
              <p className="stat-label">Contests Participated</p>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon stat-icon-submissions">✅</div>
            <div className="stat-content">
              <h3 className="stat-value">{stats?.acceptedSubmissions || 0}</h3>
              <p className="stat-label">Accepted Submissions</p>
              {stats?.totalSubmissions && stats.totalSubmissions > 0 && (
                <p className="stat-sublabel">
                  {Math.round((stats.acceptedSubmissions / stats.totalSubmissions) * 100)}% acceptance rate
                </p>
              )}
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-icon stat-icon-paths">📚</div>
            <div className="stat-content">
              <h3 className="stat-value">{stats?.learningPathsCompleted || 0}</h3>
              <p className="stat-label">Learning Paths Completed</p>
              {stats?.learningPathsEnrolled && stats.learningPathsEnrolled > 0 && (
                <p className="stat-sublabel">{stats.learningPathsEnrolled} enrolled</p>
              )}
            </div>
          </div>
        </div>

        <div className="dashboard-content-grid">
          {/* Problems Solved by Difficulty Chart */}
          <div className="dashboard-chart-card">
            <h2>Problems Solved by Difficulty</h2>
            {totalByDifficulty > 0 ? (
              <div className="difficulty-chart">
                <div className="difficulty-bar">
                  <div
                    className="difficulty-segment difficulty-easy"
                    style={{ width: `${(difficultyData.easy / totalByDifficulty) * 100}%` }}
                    title={`Easy: ${difficultyData.easy}`}
                  />
                  <div
                    className="difficulty-segment difficulty-medium"
                    style={{ width: `${(difficultyData.medium / totalByDifficulty) * 100}%` }}
                    title={`Medium: ${difficultyData.medium}`}
                  />
                  <div
                    className="difficulty-segment difficulty-hard"
                    style={{ width: `${(difficultyData.hard / totalByDifficulty) * 100}%` }}
                    title={`Hard: ${difficultyData.hard}`}
                  />
                  <div
                    className="difficulty-segment difficulty-expert"
                    style={{ width: `${(difficultyData.expert / totalByDifficulty) * 100}%` }}
                    title={`Expert: ${difficultyData.expert}`}
                  />
                </div>
                <div className="difficulty-legend">
                  <div className="legend-item">
                    <span className="legend-color legend-easy"></span>
                    <span>Easy: {difficultyData.easy}</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color legend-medium"></span>
                    <span>Medium: {difficultyData.medium}</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color legend-hard"></span>
                    <span>Hard: {difficultyData.hard}</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color legend-expert"></span>
                    <span>Expert: {difficultyData.expert}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="no-data">No problems solved yet. Start solving!</p>
            )}
          </div>

          {/* Recent Activity */}
          <div className="dashboard-activity-card">
            <h2>Recent Activity</h2>
            {activity.length > 0 ? (
              <div className="activity-list">
                {activity.map((item) => (
                  <div key={item.id} className="activity-item">
                    <div className="activity-icon">{getActivityIcon(item.type)}</div>
                    <div className="activity-content">
                      <h4 className="activity-title">{item.title}</h4>
                      <p className="activity-description">{item.description}</p>
                      <span className="activity-time">{formatTimeAgo(item.timestamp)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data">No recent activity</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-quick-actions">
          <h2>Quick Actions</h2>
          <div className="quick-actions-grid">
            <Link to={ROUTES.PROBLEMS} className="quick-action-card">
              <div className="quick-action-icon">💻</div>
              <h3>Start Solving Problems</h3>
              <p>Practice coding problems</p>
            </Link>
            <Link to={ROUTES.CONTESTS} className="quick-action-card">
              <div className="quick-action-icon">🏆</div>
              <h3>Join Contest</h3>
              <p>Participate in coding contests</p>
            </Link>
            <Link to={ROUTES.LEARNING_PATHS} className="quick-action-card">
              <div className="quick-action-icon">📚</div>
              <h3>View Learning Paths</h3>
              <p>Follow structured learning paths</p>
            </Link>
            <Link to={ROUTES.SUBMISSIONS} className="quick-action-card">
              <div className="quick-action-icon">📝</div>
              <h3>View Submissions</h3>
              <p>Check your submission history</p>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Dashboard;
