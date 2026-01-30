/**
 * Leaderboard List Page
 * 
 * Displays leaderboards with tabs for different types
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { ratingService } from '@/services/ratingService';
import { problemService } from '@/services/problemService';
import { LeaderboardEntry, Division } from '@/types/ratings';
import { ProblemCategory } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import RatingBadge from '@/components/RatingBadge';
import toast from 'react-hot-toast';
import './LeaderboardList.css';

type LeaderboardType = 'global' | 'weekly' | 'monthly' | 'topic' | 'language' | 'country';

const LeaderboardList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<LeaderboardType>(
    (searchParams.get('type') as LeaderboardType) || 'global'
  );
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  // For topic-wise leaderboard
  const [categories, setCategories] = useState<ProblemCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  // For language-wise leaderboard
  const [selectedLanguage, setSelectedLanguage] = useState<string>('Python');

  // For country leaderboard
  const [selectedCountry, setSelectedCountry] = useState<string>('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await problemService.getAllCategories();
        if (response.success && response.data) {
          setCategories(response.data);
          if (response.data.length > 0 && !selectedCategoryId) {
            setSelectedCategoryId(response.data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };

    if (activeTab === 'topic') {
      fetchCategories();
    }
  }, [activeTab, selectedCategoryId]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setIsLoading(true);
      setError(null);

      try {
        let response;

        switch (activeTab) {
          case 'global':
            response = await ratingService.getGlobalLeaderboard(currentPage, itemsPerPage);
            break;
          case 'weekly':
            response = await ratingService.getWeeklyLeaderboard();
            break;
          case 'monthly':
            const now = new Date();
            response = await ratingService.getMonthlyLeaderboard(now.getMonth() + 1, now.getFullYear());
            break;
          case 'topic':
            if (!selectedCategoryId) {
              setIsLoading(false);
              return;
            }
            response = await ratingService.getTopicWiseLeaderboard(selectedCategoryId);
            break;
          case 'language':
            response = await ratingService.getLanguageWiseLeaderboard(selectedLanguage);
            break;
          case 'country':
            if (!selectedCountry) {
              setIsLoading(false);
              return;
            }
            response = await ratingService.getCountryLeaderboard(selectedCountry);
            break;
          default:
            response = await ratingService.getGlobalLeaderboard(currentPage, itemsPerPage);
        }

        if (response.success && response.data) {
          setLeaderboard(response.data);
        } else {
          setError(response.message || 'Failed to fetch leaderboard');
          toast.error(response.message || 'Failed to fetch leaderboard');
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch leaderboard';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, [activeTab, currentPage, selectedCategoryId, selectedLanguage, selectedCountry]);

  const handleTabChange = (tab: LeaderboardType) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchParams({ type: tab });
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return null;
  };

  const getDivisionColor = (division?: Division): string => {
    if (!division) return '#6b7280';
    switch (division) {
      case 'Bronze':
        return '#cd7f32';
      case 'Silver':
        return '#c0c0c0';
      case 'Gold':
        return '#ffd700';
      case 'Platinum':
        return '#00d4ff';
      case 'Diamond':
        return '#b9f2ff';
      case 'Master':
        return '#ff6b6b';
      default:
        return '#6b7280';
    }
  };

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Leaderboard - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading leaderboard..." />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Leaderboard - LeetCode</title>
        <meta name="description" content="View global and category-wise leaderboards" />
      </Helmet>
      
      <Header />
      
      <div className="leaderboard-list-container">
        <div className="leaderboard-list-content">
          <div className="leaderboard-header">
            <h1 className="leaderboard-title">Leaderboard</h1>
            <p className="leaderboard-subtitle">
              Compete with others and climb the rankings
            </p>
          </div>

          {/* Tabs */}
          <div className="leaderboard-tabs">
            <button
              className={`leaderboard-tab ${activeTab === 'global' ? 'active' : ''}`}
              onClick={() => handleTabChange('global')}
            >
              Global
            </button>
            <button
              className={`leaderboard-tab ${activeTab === 'weekly' ? 'active' : ''}`}
              onClick={() => handleTabChange('weekly')}
            >
              Weekly
            </button>
            <button
              className={`leaderboard-tab ${activeTab === 'monthly' ? 'active' : ''}`}
              onClick={() => handleTabChange('monthly')}
            >
              Monthly
            </button>
            <button
              className={`leaderboard-tab ${activeTab === 'topic' ? 'active' : ''}`}
              onClick={() => handleTabChange('topic')}
            >
              Topic-wise
            </button>
            <button
              className={`leaderboard-tab ${activeTab === 'language' ? 'active' : ''}`}
              onClick={() => handleTabChange('language')}
            >
              Language-wise
            </button>
            <button
              className={`leaderboard-tab ${activeTab === 'country' ? 'active' : ''}`}
              onClick={() => handleTabChange('country')}
            >
              Country
            </button>
          </div>

          {/* Filters */}
          {activeTab === 'topic' && (
            <div className="leaderboard-filters">
              <label>Category:</label>
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="filter-select"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeTab === 'language' && (
            <div className="leaderboard-filters">
              <label>Language:</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="filter-select"
              >
                <option value="Python">Python</option>
                <option value="Java">Java</option>
                <option value="C++">C++</option>
                <option value="JavaScript">JavaScript</option>
                <option value="Go">Go</option>
                <option value="Rust">Rust</option>
                <option value="C#">C#</option>
              </select>
            </div>
          )}

          {activeTab === 'country' && (
            <div className="leaderboard-filters">
              <label>Country:</label>
              <input
                type="text"
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                placeholder="Enter country name"
                className="filter-input"
              />
            </div>
          )}

          {/* Leaderboard Table */}
          {error ? (
            <div className="error-message">{error}</div>
          ) : leaderboard.length === 0 ? (
            <div className="no-leaderboard">
              <p>No data available for this leaderboard.</p>
            </div>
          ) : (
            <>
              <div className="leaderboard-table-container">
                <table className="leaderboard-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>User</th>
                      {activeTab === 'global' || activeTab === 'country' ? (
                        <>
                          <th>Rating</th>
                          <th>Division</th>
                        </>
                      ) : null}
                      <th>Problems Solved</th>
                      {activeTab === 'global' || activeTab === 'weekly' || activeTab === 'monthly' ? (
                        <th>Contests</th>
                      ) : null}
                      {activeTab === 'topic' && <th>Accuracy</th>}
                      {activeTab === 'language' && <th>Acceptance Rate</th>}
                      {activeTab === 'weekly' || activeTab === 'monthly' ? (
                        <th>Rating Change</th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((entry, index) => {
                      const rank = (currentPage - 1) * itemsPerPage + index + 1;
                      const isCurrentUser = user && entry.userId === user.id;
                      const badge = getRankBadge(rank);

                      return (
                        <tr
                          key={`${entry.userId}-${index}`}
                          className={isCurrentUser ? 'current-user' : ''}
                        >
                          <td className="rank-cell">
                            {badge ? (
                              <span className="rank-badge">{badge} {rank}</span>
                            ) : (
                              <span className="rank-number">{rank}</span>
                            )}
                          </td>
                          <td className="user-cell">
                            <span className="user-name">User {entry.userId.substring(0, 8)}</span>
                            {isCurrentUser && <span className="you-badge">You</span>}
                          </td>
                          {(activeTab === 'global' || activeTab === 'country') && (
                            <>
                              <td className="rating-cell">
                                {entry.rating ? (
                                  <strong style={{ color: getDivisionColor(entry.division) }}>
                                    {entry.rating}
                                  </strong>
                                ) : (
                                  '-'
                                )}
                              </td>
                              <td className="division-cell">
                                {entry.division ? (
                                  <span
                                    className="division-badge-small"
                                    style={{ backgroundColor: getDivisionColor(entry.division) }}
                                  >
                                    {entry.division}
                                  </span>
                                ) : (
                                  '-'
                                )}
                              </td>
                            </>
                          )}
                          <td className="problems-cell">
                            {entry.problemsSolved || 0}
                          </td>
                          {(activeTab === 'global' || activeTab === 'weekly' || activeTab === 'monthly') && (
                            <td className="contests-cell">
                              {entry.contestsParticipated || 0}
                            </td>
                          )}
                          {activeTab === 'topic' && (
                            <td className="accuracy-cell">
                              {entry.accuracy ? `${entry.accuracy.toFixed(1)}%` : '-'}
                            </td>
                          )}
                          {activeTab === 'language' && (
                            <td className="acceptance-cell">
                              {entry.acceptanceRate ? `${entry.acceptanceRate.toFixed(1)}%` : '-'}
                            </td>
                          )}
                          {(activeTab === 'weekly' || activeTab === 'monthly') && entry.ratingChange !== undefined && (
                            <td className={`rating-change-cell ${entry.ratingChange >= 0 ? 'positive' : 'negative'}`}>
                              {entry.ratingChange > 0 ? '+' : ''}{entry.ratingChange}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {activeTab === 'global' && leaderboard.length >= itemsPerPage && (
                <div className="leaderboard-pagination">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="pagination-info">Page {currentPage}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    disabled={leaderboard.length < itemsPerPage}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default LeaderboardList;



