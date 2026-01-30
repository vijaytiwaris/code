/**
 * Rating History Page
 * 
 * Displays rating history graph with contest performance markers
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { ratingService } from '@/services/ratingService';
import { UserRating, RatingHistory as RatingHistoryType, Division } from '@/types/ratings';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import RatingBadge from '@/components/RatingBadge';
import toast from 'react-hot-toast';
import './RatingHistory.css';

const RatingHistory: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const [rating, setRating] = useState<UserRating | null>(null);
  const [history, setHistory] = useState<RatingHistoryType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) {
        setError('User ID is required');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const [ratingResponse, historyResponse] = await Promise.all([
          ratingService.getUserRating(userId),
          ratingService.getRatingHistory(userId),
        ]);

        if (ratingResponse.success && ratingResponse.data) {
          setRating(ratingResponse.data);
        } else {
          setError(ratingResponse.message || 'Failed to fetch rating');
        }

        if (historyResponse.success && historyResponse.data) {
          // Sort by date (oldest first)
          const sortedHistory = [...historyResponse.data].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
          setHistory(sortedHistory);
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch rating history';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const renderGraph = () => {
    if (history.length === 0) {
      return (
        <div className="no-history">
          <p>No rating history available.</p>
        </div>
      );
    }

    // Prepare data for graph
    const dataPoints = history.map((entry) => ({
      date: new Date(entry.createdAt),
      rating: entry.newRating,
      change: entry.ratingChange,
      division: entry.divisionAfter,
      contestId: entry.contestId,
    }));

    // Add initial point if available
    if (rating) {
      dataPoints.unshift({
        date: rating.createdAt,
        rating: 1500, // Default starting rating
        change: 0,
        division: 'Bronze',
        contestId: null,
      });
    }

    // Calculate graph dimensions
    const graphWidth = 800;
    const graphHeight = 400;
    const padding = 60;
    const innerWidth = graphWidth - padding * 2;
    const innerHeight = graphHeight - padding * 2;

    // Find min/max ratings
    const ratings = dataPoints.map((p) => p.rating);
    const minRating = Math.min(...ratings, 0);
    const maxRating = Math.max(...ratings, 2000);
    const ratingRange = maxRating - minRating || 1;

    // Calculate x and y positions
    const points = dataPoints.map((point, index) => {
      const x = padding + (index / (dataPoints.length - 1 || 1)) * innerWidth;
      const y = padding + innerHeight - ((point.rating - minRating) / ratingRange) * innerHeight;
      return { ...point, x, y };
    });

    // Generate path for line
    const pathData = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ');

    const getDivisionColor = (division: Division | null): string => {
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

    return (
      <div className="rating-graph-container">
        <svg width={graphWidth} height={graphHeight} className="rating-graph">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding + innerHeight - ratio * innerHeight;
            const rating = minRating + ratio * ratingRange;
            return (
              <g key={ratio}>
                <line
                  x1={padding}
                  y1={y}
                  x2={graphWidth - padding}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                />
                <text
                  x={padding - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="#6b7280"
                >
                  {Math.round(rating)}
                </text>
              </g>
            );
          })}

          {/* Rating line */}
          <path
            d={pathData}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {points.map((point, index) => (
            <g key={index}>
              <circle
                cx={point.x}
                cy={point.y}
                r={point.contestId ? 6 : 4}
                fill={point.contestId ? '#3b82f6' : '#6b7280'}
                stroke="white"
                strokeWidth="2"
                className="data-point"
                data-tooltip={`${point.date.toLocaleDateString()}: ${point.rating} (${point.change > 0 ? '+' : ''}${point.change})`}
              />
              {point.contestId && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={8}
                  fill="none"
                  stroke={getDivisionColor(point.division)}
                  strokeWidth="2"
                  opacity="0.5"
                />
              )}
            </g>
          ))}

          {/* Peak rating marker */}
          {rating && rating.peakRating > rating.currentRating && (
            <g>
              <line
                x1={padding}
                y1={padding + innerHeight - ((rating.peakRating - minRating) / ratingRange) * innerHeight}
                x2={graphWidth - padding}
                y2={padding + innerHeight - ((rating.peakRating - minRating) / ratingRange) * innerHeight}
                stroke="#ffd700"
                strokeWidth="2"
                strokeDasharray="8,4"
                opacity="0.6"
              />
              <text
                x={graphWidth - padding + 10}
                y={padding + innerHeight - ((rating.peakRating - minRating) / ratingRange) * innerHeight + 4}
                fontSize="12"
                fill="#ffd700"
                fontWeight="600"
              >
                Peak: {rating.peakRating}
              </text>
            </g>
          )}
        </svg>

        {/* Legend */}
        <div className="graph-legend">
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#3b82f6' }}></div>
            <span>Contest Rating Change</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#6b7280' }}></div>
            <span>Other Rating Change</span>
          </div>
          {rating && rating.peakRating > rating.currentRating && (
            <div className="legend-item">
              <div className="legend-color" style={{ backgroundColor: '#ffd700' }}></div>
              <span>Peak Rating</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Rating History - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading rating history..." />
        <Footer />
      </>
    );
  }

  if (error || !rating) {
    return (
      <>
        <Helmet>
          <title>Rating History - LeetCode</title>
        </Helmet>
        <Header />
        <div className="rating-history-container">
          <div className="error-container">
            <h2>Rating History Not Found</h2>
            <p>{error || 'The rating history you are looking for does not exist.'}</p>
            <Link to={ROUTES.HOME}>
              <Button variant="primary">Back to Home</Button>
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
        <title>Rating History - LeetCode</title>
        <meta name="description" content="View rating history and performance over time" />
      </Helmet>
      
      <Header />
      
      <div className="rating-history-container">
        <div className="rating-history-content">
          <div className="rating-history-header">
            <h1>Rating History</h1>
            <Link to={ROUTES.HOME}>
              <Button variant="outline" size="sm">Back</Button>
            </Link>
          </div>

          {/* Current Rating Display */}
          <div className="current-rating-section">
            <h2>Current Rating</h2>
            <RatingBadge rating={rating} size="lg" />
            <div className="rating-stats">
              <div className="stat-item">
                <span className="stat-label">Peak Rating:</span>
                <span className="stat-value">{rating.peakRating}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Contests Participated:</span>
                <span className="stat-value">{rating.contestsParticipated}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Contests Won:</span>
                <span className="stat-value">{rating.contestsWon}</span>
              </div>
              {rating.bestRank && (
                <div className="stat-item">
                  <span className="stat-label">Best Rank:</span>
                  <span className="stat-value">#{rating.bestRank}</span>
                </div>
              )}
            </div>
          </div>

          {/* Rating Graph */}
          <div className="rating-graph-section">
            <h2>Rating Over Time</h2>
            {renderGraph()}
          </div>

          {/* Rating History Table */}
          {history.length > 0 && (
            <div className="rating-history-table-section">
              <h2>Recent Changes</h2>
              <div className="history-table-container">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Old Rating</th>
                      <th>New Rating</th>
                      <th>Change</th>
                      <th>Division</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(-10).reverse().map((entry) => (
                      <tr key={entry.id}>
                        <td>{new Date(entry.createdAt).toLocaleDateString()}</td>
                        <td>{entry.oldRating}</td>
                        <td>
                          <strong>{entry.newRating}</strong>
                        </td>
                        <td className={entry.ratingChange > 0 ? 'positive' : entry.ratingChange < 0 ? 'negative' : ''}>
                          {entry.ratingChange > 0 ? '+' : ''}{entry.ratingChange}
                        </td>
                        <td>
                          {entry.divisionAfter && (
                            <span className="division-badge-small">{entry.divisionAfter}</span>
                          )}
                        </td>
                        <td>{entry.changeReason || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default RatingHistory;

