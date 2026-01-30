/**
 * Learning Path Detail Page
 * 
 * Displays detailed learning path information with progress and next problem
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { learningPathService } from '@/services/learningPathService';
import { problemService } from '@/services/problemService';
import { LearningPath, LearningPathProblem, UserPathProgress, DifficultyLevel } from '@/types/learning';
import { Problem } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PathProgress from '@/components/PathProgress';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import toast from 'react-hot-toast';
import './LearningPathDetail.css';

const LearningPathDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [path, setPath] = useState<LearningPath | null>(null);
  const [pathProblems, setPathProblems] = useState<LearningPathProblem[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [progress, setProgress] = useState<UserPathProgress | null>(null);
  const [nextProblem, setNextProblem] = useState<Problem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchPathData();
    }
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && user && path) {
      fetchProgress();
      fetchNextProblem();
    }
  }, [isAuthenticated, user, path]);

  const fetchPathData = async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const [pathResponse, problemsResponse] = await Promise.all([
        learningPathService.getPathById(id),
        learningPathService.getPathProblems(id),
      ]);

      if (pathResponse.success && pathResponse.data) {
        setPath(pathResponse.data);
      } else {
        setError(pathResponse.message || 'Failed to fetch learning path');
        toast.error(pathResponse.message || 'Failed to fetch learning path');
      }

      if (problemsResponse.success && problemsResponse.data) {
        setPathProblems(problemsResponse.data);
        // Fetch problem details
        const problemDetails = await Promise.all(
          problemsResponse.data.map((pp) => problemService.getProblemById(pp.problemId))
        );
        const validProblems = problemDetails
          .filter((p) => p.success && p.data)
          .map((p) => p.data!);
        setProblems(validProblems);
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to fetch learning path';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProgress = async () => {
    if (!id || !user) return;

    try {
      const response = await learningPathService.getPathProgress(id);
      if (response.success && response.data) {
        setProgress(response.data);
      }
    } catch (err) {
      // User not enrolled, progress will be null
      setProgress(null);
    }
  };

  const fetchNextProblem = async () => {
    if (!id || !user) return;

    try {
      const response = await learningPathService.getNextProblem(id);
      if (response.success && response.data) {
        setNextProblem(response.data);
      }
    } catch (err) {
      // No next problem or not enrolled
      setNextProblem(null);
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to enroll in learning paths');
      navigate(ROUTES.USERS_LOGIN);
      return;
    }

    if (!id) return;

    setIsEnrolling(true);
    try {
      const response = await learningPathService.enrollInPath(id);
      if (response.success && response.data) {
        setProgress(response.data);
        toast.success('Enrolled in learning path successfully!');
        fetchNextProblem();
      } else {
        throw new Error(response.message || 'Failed to enroll');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to enroll in path');
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleContinue = () => {
    if (nextProblem) {
      navigate(`${ROUTES.PROBLEM_DETAIL}/${nextProblem.id}`);
    } else {
      toast('No next problem available. Path may be completed!');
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

  const getProblemStatus = (problemId: string): 'solved' | 'attempted' | 'not_started' => {
    // This would need to be fetched from user problem status
    // For now, return not_started
    return 'not_started';
  };

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Loading Learning Path - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading learning path..." />
        <Footer />
      </>
    );
  }

  if (error || !path) {
    return (
      <>
        <Helmet>
          <title>Learning Path Not Found - LeetCode</title>
        </Helmet>
        <Header />
        <div className="learning-path-detail-container">
          <div className="error-container">
            <h2>Learning Path Not Found</h2>
            <p>{error || 'The learning path you are looking for does not exist.'}</p>
            <Link to={ROUTES.LEARNING_PATHS}>
              <Button variant="primary">Back to Learning Paths</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const isEnrolled = !!progress;

  return (
    <>
      <Helmet>
        <title>{path.pathName} - LeetCode</title>
        <meta name="description" content={path.pathDescription || 'Learning path'} />
      </Helmet>

      <Header />

      <div className="learning-path-detail-container">
        <div className="learning-path-detail-content">
          <div className="path-detail-header">
            <Link to={ROUTES.LEARNING_PATHS}>
              <Button variant="outline" size="sm">← Back to Learning Paths</Button>
            </Link>
          </div>

          <div className="path-detail-main">
            <div className="path-overview-section">
              <div className="path-title-section">
                <h1 className="path-title">{path.pathName}</h1>
                <div className="path-badges">
                  {path.difficultyLevel && (
                    <span className={`difficulty-badge ${getDifficultyColor(path.difficultyLevel)}`}>
                      {getDifficultyLabel(path.difficultyLevel)}
                    </span>
                  )}
                  {path.isPremium && (
                    <span className="premium-badge">Premium</span>
                  )}
                  {path.estimatedCompletionTime && (
                    <span className="time-badge">
                      ⏱️ {formatTime(path.estimatedCompletionTime)}
                    </span>
                  )}
                </div>
              </div>

              {path.pathDescription && (
                <div className="path-description">
                  <MarkdownRenderer content={path.pathDescription} />
                </div>
              )}

              {isEnrolled && progress && (
                <div className="path-progress-section">
                  <PathProgress progress={progress} showDetails={true} size="lg" />
                </div>
              )}

              <div className="path-actions">
                {!isEnrolled ? (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleEnroll}
                    disabled={isEnrolling || !isAuthenticated}
                    loading={isEnrolling}
                  >
                    {!isAuthenticated ? 'Login to Enroll' : 'Enroll in Path'}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleContinue}
                    disabled={!nextProblem}
                  >
                    {nextProblem ? 'Continue to Next Problem' : 'Path Completed! 🎉'}
                  </Button>
                )}
              </div>
            </div>

            {nextProblem && isEnrolled && (
              <div className="next-problem-section">
                <h3>Next Problem</h3>
                <Link
                  to={`${ROUTES.PROBLEM_DETAIL}/${nextProblem.id}`}
                  className="next-problem-card"
                >
                  <div className="next-problem-header">
                    <h4>{nextProblem.problemTitle}</h4>
                    <span className={`difficulty-badge-small ${nextProblem.difficultyLevel.toLowerCase()}`}>
                      {nextProblem.difficultyLevel}
                    </span>
                  </div>
                  <p className="next-problem-description">
                    Continue your learning journey with this problem
                  </p>
                </Link>
              </div>
            )}

            {path.prerequisites && (
              <div className="path-section">
                <h2>Prerequisites</h2>
                <div className="path-section-content">
                  <MarkdownRenderer content={path.prerequisites} />
                </div>
              </div>
            )}

            {path.learningObjectives && (
              <div className="path-section">
                <h2>Learning Objectives</h2>
                <div className="path-section-content">
                  <MarkdownRenderer content={path.learningObjectives} />
                </div>
              </div>
            )}

            {pathProblems.length > 0 && (
              <div className="path-section">
                <h2>Problems ({pathProblems.length})</h2>
                <div className="problems-list">
                  {pathProblems.map((pathProblem, index) => {
                    const problem = problems.find((p) => p.id === pathProblem.problemId);
                    const status = problem ? getProblemStatus(problem.id) : 'not_started';

                    return (
                      <Link
                        key={pathProblem.id}
                        to={`${ROUTES.PROBLEM_DETAIL}/${pathProblem.problemId}`}
                        className="path-problem-item"
                      >
                        <div className="problem-order">
                          {pathProblem.problemOrder}
                        </div>
                        <div className="problem-info">
                          {problem ? (
                            <>
                              <h4 className="problem-title">{problem.problemTitle}</h4>
                              <div className="problem-meta">
                                <span className={`difficulty-badge-small ${problem.difficultyLevel.toLowerCase()}`}>
                                  {problem.difficultyLevel}
                                </span>
                                {status !== 'not_started' && (
                                  <span className={`status-badge ${status}`}>
                                    {status === 'solved' ? '✓ Solved' : 'Attempted'}
                                  </span>
                                )}
                              </div>
                            </>
                          ) : (
                            <span className="problem-loading">Loading problem...</span>
                          )}
                        </div>
                        {pathProblem.isRequired && (
                          <span className="required-badge">Required</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default LearningPathDetail;



