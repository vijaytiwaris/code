/**
 * User Discovery Page
 * 
 * Shows top performers, most active users, contributors, and follow suggestions
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { searchService } from '@/services/searchService';
import { ROUTES } from '@/constants/routes';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import Button from '@/components/common/Button';
import Layout from '@/components/layout/Layout';
import './UserDiscovery.css';

interface User {
  id: string;
  username: string;
  accountType: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  location?: string;
  currentRating?: number;
  division?: string;
  problemsSolved?: number;
  submissionCount?: number;
  discussionCount?: number;
  commentCount?: number;
  activityScore?: number;
  discussionsCreated?: number;
  commentsMade?: number;
  videosCreated?: number;
  contributionScore?: number;
  commonProblems?: number;
}

const UserDiscovery: React.FC = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [topPerformers, setTopPerformers] = useState<User[]>([]);
  const [mostActive, setMostActive] = useState<User[]>([]);
  const [contributors, setContributors] = useState<User[]>([]);
  const [followSuggestions, setFollowSuggestions] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserDiscoveryData();
  }, [isAuthenticated]);

  const loadUserDiscoveryData = async () => {
    setIsLoading(true);
    try {
      const [performersRes, activeRes, contributorsRes, suggestionsRes] = await Promise.all([
        searchService.getTopPerformers(10),
        searchService.getMostActiveUsers(10),
        searchService.getContributors(10),
        isAuthenticated ? searchService.getFollowSuggestions() : Promise.resolve({ success: false, data: [] }),
      ]);

      if (performersRes.success) setTopPerformers(performersRes.data || []);
      if (activeRes.success) setMostActive(activeRes.data || []);
      if (contributorsRes.success) setContributors(contributorsRes.data || []);
      if (suggestionsRes.success && suggestionsRes.data) setFollowSuggestions(suggestionsRes.data);
    } catch (error) {
      console.error('Failed to load user discovery data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollow = async (userId: string) => {
    // TODO: Implement follow functionality
    console.log('Follow user:', userId);
  };

  const UserCard: React.FC<{ user: User; showFollow?: boolean }> = ({ user: userData, showFollow = false }) => {
    const currentUserId = (user as any)?.id;
    return (
      <div className="user-card">
        <div className="user-card-header">
          <Link to={ROUTES.PROFILE.replace(':userId', userData.id)} className="user-link">
            <div className="user-avatar">
              {userData.username.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <h3>{userData.username}</h3>
              {userData.firstName && userData.lastName && (
                <p className="user-name">{userData.firstName} {userData.lastName}</p>
              )}
              {userData.bio && <p className="user-bio">{userData.bio}</p>}
            </div>
          </Link>
          {showFollow && isAuthenticated && userData.id !== currentUserId && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleFollow(userData.id)}
            >
              Follow
            </Button>
          )}
        </div>
        <div className="user-card-stats">
          {userData.currentRating !== undefined && (
            <div className="stat-item">
              <span className="stat-label">Rating</span>
              <span className="stat-value">{userData.currentRating.toFixed(0)}</span>
            </div>
          )}
          {userData.problemsSolved !== undefined && (
            <div className="stat-item">
              <span className="stat-label">Solved</span>
              <span className="stat-value">{userData.problemsSolved}</span>
            </div>
          )}
          {userData.division && (
            <div className="stat-item">
              <span className="stat-label">Division</span>
              <span className="stat-value">{userData.division}</span>
            </div>
          )}
          {userData.commonProblems !== undefined && (
            <div className="stat-item">
              <span className="stat-label">Common Problems</span>
              <span className="stat-value">{userData.commonProblems}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="user-discovery-container">
        <div className="loading-state">Loading user discovery data...</div>
      </div>
    );
  }

  return (
    <Layout>
      <Helmet>
        <title>Discover Users - LeetCode</title>
      </Helmet>
      <div className="user-discovery-container">
        <div className="user-discovery-header">
          <h1>Discover Users</h1>
          <p>Find top performers, active contributors, and users to follow</p>
        </div>

        {/* Follow Suggestions */}
        {isAuthenticated && followSuggestions.length > 0 && (
          <section className="user-discovery-section">
            <h2>👥 Suggested For You</h2>
            <div className="users-grid">
              {followSuggestions.map((user) => (
                <UserCard key={user.id} user={user} showFollow={true} />
              ))}
            </div>
          </section>
        )}

        {/* Top Performers */}
        {topPerformers.length > 0 && (
          <section className="user-discovery-section">
            <h2>🏆 Top Performers</h2>
            <div className="users-grid">
              {topPerformers.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </div>
          </section>
        )}

        {/* Most Active Users */}
        {mostActive.length > 0 && (
          <section className="user-discovery-section">
            <h2>⚡ Most Active Users</h2>
            <div className="users-grid">
              {mostActive.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </div>
          </section>
        )}

        {/* Contributors */}
        {contributors.length > 0 && (
          <section className="user-discovery-section">
            <h2>🌟 Contributors</h2>
            <div className="users-grid">
              {contributors.map((user) => (
                <UserCard key={user.id} user={user} />
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
};

export default UserDiscovery;

