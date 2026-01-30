/**
 * Topic Detail Page
 * 
 * Display topic overview, problems, statistics, and recommended problems
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { topicPracticeService } from '@/services/topicPracticeService';
import { TopicStats, TopicProgress } from '@/types/topicPractice';
import { Problem } from '@/types/problems';
import Layout from '@/components/layout/Layout';
import ProblemCard from '@/components/ProblemCard';
import toast from 'react-hot-toast';
import './TopicDetail.css';

const TopicDetail: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const [stats, setStats] = useState<TopicStats | null>(null);
  const [progress, setProgress] = useState<TopicProgress | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (categoryId) {
      loadTopicData();
    }
  }, [categoryId]);

  const loadTopicData = async () => {
    if (!categoryId) return;

    try {
      setLoading(true);
      const [statsRes, progressRes, problemsRes] = await Promise.all([
        topicPracticeService.getTopicStats(categoryId),
        topicPracticeService.getTopicProgress(categoryId),
        topicPracticeService.getTopicProblems(categoryId),
      ]);

      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
      if (progressRes.success && progressRes.data) {
        setProgress(progressRes.data);
      }
      if (problemsRes.success && problemsRes.data) {
        setProblems(problemsRes.data);
      }
    } catch (error: any) {
      toast.error('Failed to load topic data');
      console.error('Load topic data error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="topic-detail-loading">Loading topic details...</div>
      </Layout>
    );
  }

  if (!stats || !progress) {
    return (
      <Layout>
        <div className="topic-detail-error">Topic not found</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Helmet>
        <title>{stats.categoryName} - Topics - LeetCode</title>
        <meta name="description" content={`Practice ${stats.categoryName} problems`} />
      </Helmet>

      <div className="topic-detail-page">
        <div className="topic-detail-header">
          <h1>{stats.categoryName}</h1>
          <div className="topic-progress-bar">
            <div
              className="topic-progress-fill"
              style={{ width: `${stats.completionPercentage}%` }}
            />
          </div>
          <div className="topic-progress-text">
            {stats.problemsSolved} / {stats.totalProblems} problems solved ({stats.completionPercentage.toFixed(1)}%)
          </div>
        </div>

        <div className="topic-detail-content">
          <div className="topic-stats-section">
            <h2>Statistics</h2>
            <div className="topic-stats-grid">
              <div className="topic-stat-card">
                <div className="stat-label">Problems Solved</div>
                <div className="stat-value">{stats.problemsSolved}</div>
              </div>
              <div className="topic-stat-card">
                <div className="stat-label">Accuracy</div>
                <div className="stat-value">{stats.accuracy.toFixed(1)}%</div>
              </div>
              <div className="topic-stat-card">
                <div className="stat-label">Average Time</div>
                <div className="stat-value">{stats.averageTimePerProblem.toFixed(1)} min</div>
              </div>
              <div className="topic-stat-card">
                <div className="stat-label">Total Time Spent</div>
                <div className="stat-value">{stats.totalTimeSpent.toFixed(1)} min</div>
              </div>
              <div className="topic-stat-card">
                <div className="stat-label">Current Streak</div>
                <div className="stat-value">{progress.streak} days</div>
              </div>
              <div className="topic-stat-card">
                <div className="stat-label">Problems Attempted</div>
                <div className="stat-value">{stats.problemsAttempted}</div>
              </div>
            </div>

            {stats.weakAreas.length > 0 && (
              <div className="topic-weak-areas">
                <h3>Weak Areas</h3>
                <div className="weak-areas-list">
                  {stats.weakAreas.map((area, index) => (
                    <span key={index} className="weak-area-badge">{area}</span>
                  ))}
                </div>
              </div>
            )}

            {stats.strongAreas.length > 0 && (
              <div className="topic-strong-areas">
                <h3>Strong Areas</h3>
                <div className="strong-areas-list">
                  {stats.strongAreas.map((area, index) => (
                    <span key={index} className="strong-area-badge">{area}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {progress.nextRecommendedProblems.length > 0 && (
            <div className="topic-recommended-section">
              <h2>Recommended Problems</h2>
              <div className="recommended-problems-grid">
                {progress.nextRecommendedProblems.map((problem) => (
                  <ProblemCard key={problem.id} problem={problem} />
                ))}
              </div>
            </div>
          )}

          <div className="topic-problems-section">
            <h2>All Problems</h2>
            <div className="topic-problems-grid">
              {problems.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TopicDetail;



