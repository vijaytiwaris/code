/**
 * Contest Leaderboard Page
 * 
 * Displays contest leaderboard with real-time updates
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { contestService } from '@/services/contestService';
import { Contest, ContestParticipant } from '@/types/contests';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';
import './ContestLeaderboard.css';

const ContestLeaderboard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [contest, setContest] = useState<Contest | null>(null);
  const [leaderboard, setLeaderboard] = useState<ContestParticipant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        setError('Contest ID is required');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const [contestResponse, leaderboardResponse] = await Promise.all([
          contestService.getContestById(id),
          contestService.getContestLeaderboard(id),
        ]);

        if (contestResponse.success && contestResponse.data) {
          setContest(contestResponse.data);
        } else {
          setError(contestResponse.message || 'Failed to fetch contest');
        }

        if (leaderboardResponse.success && leaderboardResponse.data) {
          setLeaderboard(leaderboardResponse.data);
        } else {
          setError(leaderboardResponse.message || 'Failed to fetch leaderboard');
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch data';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Auto-refresh for live contests
  useEffect(() => {
    if (!autoRefresh || !contest || contest.contestStatus !== 'live') {
      return;
    }

    const interval = setInterval(async () => {
      if (!id) return;
      try {
        const response = await contestService.getContestLeaderboard(id);
        if (response.success && response.data) {
          setLeaderboard(response.data);
        }
      } catch (err) {
        console.error('Failed to refresh leaderboard:', err);
      }
    }, 5000); // Refresh every 5 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, contest, id]);

  const getUserRank = () => {
    if (!user) return null;
    return leaderboard.findIndex((p) => p.userId === user.id) + 1;
  };

  const formatPenalty = (penalty: number) => {
    const hours = Math.floor(penalty / 60);
    const minutes = penalty % 60;
    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}`;
    }
    return `${minutes}`;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return null;
  };

  const paginatedLeaderboard = leaderboard.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(leaderboard.length / itemsPerPage);
  const userRank = getUserRank();

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Loading Leaderboard - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading leaderboard..." />
        <Footer />
      </>
    );
  }

  if (error || !contest) {
    return (
      <>
        <Helmet>
          <title>Leaderboard Not Found - LeetCode</title>
        </Helmet>
        <Header />
        <div className="contest-leaderboard-container">
          <div className="error-container">
            <h2>Leaderboard Not Found</h2>
            <p>{error || 'The contest leaderboard you are looking for does not exist.'}</p>
            <Link to={ROUTES.CONTESTS}>
              <Button variant="primary">Back to Contests</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{contest.contestName} - Leaderboard - LeetCode</title>
        <meta name="description" content="View contest leaderboard and rankings" />
      </Helmet>
      
      <Header />
      
      <div className="contest-leaderboard-container">
        <div className="contest-leaderboard-content">
          <div className="leaderboard-header">
            <div className="header-top">
              <h1>{contest.contestName} - Leaderboard</h1>
              <Link to={`${ROUTES.CONTEST_DETAIL}/${id}`}>
                <Button variant="outline" size="sm">Back to Contest</Button>
              </Link>
            </div>
            {contest.contestStatus === 'live' && (
              <div className="auto-refresh-control">
                <label>
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                  />
                  Auto-refresh (5s)
                </label>
              </div>
            )}
            {userRank && (
              <div className="user-rank-display">
                Your Rank: <strong>#{userRank}</strong>
              </div>
            )}
          </div>

          {/* Leaderboard Table */}
          <div className="leaderboard-table-container">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>User</th>
                  <th>Score</th>
                  <th>Problems Solved</th>
                  <th>Penalty</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLeaderboard.map((participant, index) => {
                  const rank = (currentPage - 1) * itemsPerPage + index + 1;
                  const isCurrentUser = user && participant.userId === user.id;
                  const badge = getRankBadge(rank);

                  return (
                    <tr
                      key={participant.id}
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
                        <span className="user-name">User {participant.userId.substring(0, 8)}</span>
                        {isCurrentUser && <span className="you-badge">You</span>}
                      </td>
                      <td className="score-cell">
                        <strong>{participant.totalScore}</strong>
                      </td>
                      <td className="problems-cell">
                        {participant.problemsSolved}
                      </td>
                      <td className="penalty-cell">
                        {formatPenalty(participant.totalPenalty)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="leaderboard-pagination">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="pagination-info">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}

          {leaderboard.length === 0 && (
            <div className="no-leaderboard">
              <p>No participants yet.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default ContestLeaderboard;



