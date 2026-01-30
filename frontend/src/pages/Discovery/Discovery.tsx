/**
 * Discovery Page
 * 
 * Shows trending problems, most solved, recently added, editor's picks, similar problems, and recommended problems
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { searchService } from '@/services/searchService';
import { Problem } from '@/types/problems';
import { TrendingProblem, SimilarProblem } from '@/types/search';
import { ROUTES } from '@/constants/routes';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import Header from '@/components/layout/Header';
import './Discovery.css';

const Discovery: React.FC = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [trending, setTrending] = useState<TrendingProblem[]>([]);
  const [mostSolved, setMostSolved] = useState<Problem[]>([]);
  const [recent, setRecent] = useState<Problem[]>([]);
  const [editorsPicks, setEditorsPicks] = useState<Problem[]>([]);
  const [recommended, setRecommended] = useState<Problem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDiscoveryData();
  }, [isAuthenticated]);

  const loadDiscoveryData = async () => {
    setIsLoading(true);
    try {
      const [trendingRes, mostSolvedRes, recentRes, editorsPicksRes, recommendedRes] = await Promise.all([
        searchService.getTrendingProblems(10),
        searchService.getMostSolvedProblems(10),
        searchService.getRecentlyAddedProblems(10),
        searchService.getEditorsPicks(10),
        isAuthenticated ? searchService.getRecommendedProblems(10) : Promise.resolve({ success: false, data: [] }),
      ]);

      if (trendingRes.success) setTrending(trendingRes.data || []);
      if (mostSolvedRes.success) setMostSolved(mostSolvedRes.data || []);
      if (recentRes.success) setRecent(recentRes.data || []);
      if (editorsPicksRes.success) setEditorsPicks(editorsPicksRes.data || []);
      if (recommendedRes.success && recommendedRes.data) setRecommended(recommendedRes.data);
    } catch (error) {
      console.error('Failed to load discovery data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getDifficultyBadgeClass = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'difficulty-easy';
      case 'Medium':
        return 'difficulty-medium';
      case 'Hard':
        return 'difficulty-hard';
      case 'Expert':
        return 'difficulty-expert';
      default:
        return '';
    }
  };

  const ProblemCard: React.FC<{ problem: Problem }> = ({ problem }) => (
    <Link
      to={ROUTES.PROBLEM_DETAIL.replace(':id', problem.id)}
      className="discovery-problem-card"
    >
      <div className="problem-card-header">
        <h3>{problem.problemTitle}</h3>
        {problem.isPremium && <span className="premium-badge">Premium</span>}
        <span className={`difficulty-badge ${getDifficultyBadgeClass(problem.difficultyLevel)}`}>
          {problem.difficultyLevel}
        </span>
      </div>
      {problem.acceptanceRate !== undefined && (
        <div className="problem-card-meta">
          <span>Acceptance: {problem.acceptanceRate.toFixed(1)}%</span>
          {problem.totalSubmissions !== undefined && (
            <span>Submissions: {problem.totalSubmissions.toLocaleString()}</span>
          )}
        </div>
      )}
    </Link>
  );

  if (isLoading) {
    return (
      <div className="discovery-container">
        <div className="loading-state">Loading discovery data...</div>
      </div>
    );
  }

  return (
    <>
      <Header />
      <Helmet>
        <title>Discover Problems - LeetCode</title>
      </Helmet>
      <div className="discovery-container">
        <div className="discovery-header">
          <h1>Discover Problems</h1>
          <p>Explore trending, popular, and recommended problems</p>
        </div>

        {/* Trending Problems */}
        {trending.length > 0 && (
          <section className="discovery-section">
            <h2>🔥 Trending Problems</h2>
            <div className="problems-grid">
              {trending.map((item) => (
                <ProblemCard key={item.problem.id} problem={item.problem} />
              ))}
            </div>
          </section>
        )}

        {/* Recommended Problems */}
        {isAuthenticated && recommended.length > 0 && (
          <section className="discovery-section">
            <h2>⭐ Recommended For You</h2>
            <div className="problems-grid">
              {recommended.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          </section>
        )}

        {/* Most Solved Problems */}
        {mostSolved.length > 0 && (
          <section className="discovery-section">
            <h2>📊 Most Solved Problems</h2>
            <div className="problems-grid">
              {mostSolved.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          </section>
        )}

        {/* Editor's Picks */}
        {editorsPicks.length > 0 && (
          <section className="discovery-section">
            <h2>✨ Editor's Picks</h2>
            <div className="problems-grid">
              {editorsPicks.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Added Problems */}
        {recent.length > 0 && (
          <section className="discovery-section">
            <h2>🆕 Recently Added</h2>
            <div className="problems-grid">
              {recent.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default Discovery;

