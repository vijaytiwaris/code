/**
 * Recommended Problems Page
 * 
 * Display recommended problems with filters and next problem suggestion
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { recommendationService } from '@/services/recommendationService';
import { Problem } from '@/types/problems';
import Layout from '@/components/layout/Layout';
import ProblemCard from '@/components/ProblemCard';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './RecommendedProblems.css';

const RecommendedProblems: React.FC = () => {
  const { problemId } = useParams<{ problemId?: string }>();
  const [recommendedProblems, setRecommendedProblems] = useState<Problem[]>([]);
  const [nextProblem, setNextProblem] = useState<Problem | null>(null);
  const [similarProblems, setSimilarProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterReason, setFilterReason] = useState<string>('all');

  useEffect(() => {
    loadRecommendations();
    if (problemId) {
      loadSimilarProblems();
    }
  }, [problemId]);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      const [recommendedRes, nextRes] = await Promise.all([
        recommendationService.getRecommendedProblems(20),
        recommendationService.getNextProblem(problemId),
      ]);

      if (recommendedRes.success && recommendedRes.data) {
        setRecommendedProblems(recommendedRes.data);
      }
      if (nextRes.success && nextRes.data) {
        setNextProblem(nextRes.data);
      }
    } catch (error: any) {
      toast.error('Failed to load recommendations');
      console.error('Load recommendations error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSimilarProblems = async () => {
    if (!problemId) return;

    try {
      const response = await recommendationService.getSimilarProblems(problemId, 5);
      if (response.success && response.data) {
        setSimilarProblems(response.data);
      }
    } catch (error: any) {
      console.error('Load similar problems error:', error);
    }
  };

  const filteredProblems = filterReason === 'all'
    ? recommendedProblems
    : recommendedProblems; // In a real app, filter by reason

  return (
    <Layout>
      <Helmet>
        <title>Recommended Problems - LeetCode</title>
        <meta name="description" content="Personalized problem recommendations" />
      </Helmet>

      <div className="recommended-problems-page">
        <div className="recommended-problems-header">
          <h1>Recommended for You</h1>
          <p>Problems tailored to your skill level and learning goals</p>
        </div>

        {nextProblem && (
          <div className="next-problem-section">
            <h2>Next Problem</h2>
            <div className="next-problem-card">
              <ProblemCard problem={nextProblem} />
              <Link to={`${ROUTES.PROBLEM_DETAIL}/${nextProblem.id}`}>
                <Button variant="primary" size="lg" className="start-problem-btn">
                  Start Solving
                </Button>
              </Link>
            </div>
          </div>
        )}

        {problemId && similarProblems.length > 0 && (
          <div className="similar-problems-section">
            <h2>Similar Problems</h2>
            <div className="similar-problems-grid">
              {similarProblems.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          </div>
        )}

        <div className="recommended-problems-section">
          <div className="recommended-problems-header-section">
            <h2>All Recommendations</h2>
            <div className="recommended-filters">
              <button
                className={`filter-btn ${filterReason === 'all' ? 'active' : ''}`}
                onClick={() => setFilterReason('all')}
              >
                All
              </button>
              <button
                className={`filter-btn ${filterReason === 'weak' ? 'active' : ''}`}
                onClick={() => setFilterReason('weak')}
              >
                Weak Areas
              </button>
              <button
                className={`filter-btn ${filterReason === 'trending' ? 'active' : ''}`}
                onClick={() => setFilterReason('trending')}
              >
                Trending
              </button>
              <button
                className={`filter-btn ${filterReason === 'similar' ? 'active' : ''}`}
                onClick={() => setFilterReason('similar')}
              >
                Similar Users
              </button>
            </div>
          </div>

          {loading ? (
            <div className="recommended-loading">Loading recommendations...</div>
          ) : filteredProblems.length === 0 ? (
            <div className="recommended-empty">No recommendations available</div>
          ) : (
            <div className="recommended-problems-grid">
              {filteredProblems.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default RecommendedProblems;



