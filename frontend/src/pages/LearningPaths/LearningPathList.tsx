/**
 * Learning Path List Page
 * 
 * Displays learning paths with filters and search
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { learningPathService } from '@/services/learningPathService';
import { LearningPath, DifficultyLevel, UserPathProgress } from '@/types/learning';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PathProgress from '@/components/PathProgress';
import toast from 'react-hot-toast';
import './LearningPathList.css';

const LearningPathList: React.FC = () => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [userProgress, setUserProgress] = useState<Record<string, UserPathProgress>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | ''>('');

  useEffect(() => {
    fetchPaths();
  }, []);

  useEffect(() => {
    if (isAuthenticated && user && paths.length > 0) {
      fetchUserProgress();
    }
  }, [isAuthenticated, user, paths]);

  const fetchPaths = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await learningPathService.getAllPaths();

      if (response.success && response.data) {
        setPaths(response.data);
      } else {
        setError(response.message || 'Failed to fetch learning paths');
        toast.error(response.message || 'Failed to fetch learning paths');
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to fetch learning paths';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserProgress = async () => {
    if (!user) return;

    try {
      const progressMap: Record<string, UserPathProgress> = {};
      
      for (const path of paths) {
        try {
          const response = await learningPathService.getPathProgress(path.id);
          if (response.success && response.data) {
            progressMap[path.id] = response.data;
          }
        } catch (err) {
          // User not enrolled, skip
        }
      }
      
      setUserProgress(progressMap);
    } catch (err) {
      // Ignore errors
    }
  };

  const getDifficultyColor = (difficulty: DifficultyLevel | null): string => {
    if (!difficulty) return 'difficulty-unknown';
    switch (difficulty) {
      case 'beginner':
        return 'difficulty-beginner';
      case 'intermediate':
        return 'difficulty-intermediate';
      case 'advanced':
        return 'difficulty-advanced';
      case 'expert':
        return 'difficulty-expert';
      default:
        return 'difficulty-unknown';
    }
  };

  const getDifficultyLabel = (difficulty: DifficultyLevel | null): string => {
    if (!difficulty) return 'Unknown';
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  };

  const formatTime = (hours: number | null): string => {
    if (!hours) return 'N/A';
    if (hours < 1) return '< 1 hour';
    if (hours === 1) return '1 hour';
    return `${hours} hours`;
  };

  const filteredPaths = paths.filter((path) => {
    const matchesSearch = !searchQuery.trim() ||
      path.pathName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      path.pathDescription?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDifficulty = !difficultyFilter || path.difficultyLevel === difficultyFilter;
    
    return matchesSearch && matchesDifficulty;
  });

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Learning Paths - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading learning paths..." />
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Helmet>
          <title>Learning Paths - LeetCode</title>
        </Helmet>
        <Header />
        <div className="learning-path-list-container">
          <div className="error-container">
            <h2>Error Loading Learning Paths</h2>
            <p>{error}</p>
            <Button variant="primary" onClick={fetchPaths}>
              Try Again
            </Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Learning Paths - LeetCode</title>
        <meta name="description" content="Explore structured learning paths to master coding skills" />
      </Helmet>

      <Header />

      <div className="learning-path-list-container">
        <div className="learning-path-list-content">
          <div className="learning-path-list-header">
            <h1>Learning Paths</h1>
            <p className="subtitle">Structured paths to master coding skills</p>
          </div>

          <div className="learning-path-filters">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search learning paths..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-group">
              <label>Difficulty:</label>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | '')}
                className="filter-select"
              >
                <option value="">All</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </div>
          </div>

          {filteredPaths.length === 0 ? (
            <div className="no-paths">
              <p>No learning paths found.</p>
            </div>
          ) : (
            <div className="learning-path-grid">
              {filteredPaths.map((path) => {
                const progress = userProgress[path.id];
                const isEnrolled = !!progress;

                return (
                  <Link
                    key={path.id}
                    to={`${ROUTES.LEARNING_PATH_DETAIL}/${path.id}`}
                    className="learning-path-card"
                  >
                    <div className="path-card-header">
                      <h3 className="path-name">{path.pathName}</h3>
                      {path.isPremium && (
                        <span className="premium-badge">Premium</span>
                      )}
                    </div>

                    {path.pathDescription && (
                      <p className="path-description">
                        {path.pathDescription.length > 150
                          ? path.pathDescription.substring(0, 150) + '...'
                          : path.pathDescription}
                      </p>
                    )}

                    <div className="path-card-meta">
                      {path.difficultyLevel && (
                        <span className={`difficulty-badge ${getDifficultyColor(path.difficultyLevel)}`}>
                          {getDifficultyLabel(path.difficultyLevel)}
                        </span>
                      )}
                      {path.estimatedCompletionTime && (
                        <span className="time-badge">
                          ⏱️ {formatTime(path.estimatedCompletionTime)}
                        </span>
                      )}
                    </div>

                    {isEnrolled && progress && (
                      <div className="path-progress-section">
                        <PathProgress progress={progress} showDetails={false} size="sm" />
                      </div>
                    )}

                    {!isEnrolled && (
                      <div className="path-enrollment-status">
                        <span className="not-enrolled">Not enrolled</span>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default LearningPathList;



