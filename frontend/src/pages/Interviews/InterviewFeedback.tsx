/**
 * Interview Feedback Page
 * 
 * Displays interview performance feedback and recommendations
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mockInterviewService';
import { MockInterviewFeedback } from '@/types/interviews';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';
import './InterviewFeedback.css';

const InterviewFeedback: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<MockInterviewFeedback | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadFeedback();
    }
  }, [id]);

  const loadFeedback = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await mockInterviewService.getFeedback(id!);

      if (response.success && response.data) {
        setFeedback(response.data);
      } else {
        setError(response.message || 'Failed to fetch feedback');
        toast.error(response.message || 'Failed to fetch feedback');
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to fetch feedback';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!feedback) return;

    const report = {
      performanceSummary: feedback.performanceSummary,
      strengths: feedback.strengths,
      areasOfImprovement: feedback.areasOfImprovement,
      recommendedProblems: feedback.recommendedProblems,
      recommendedTopics: feedback.recommendedTopics,
      interviewReport: feedback.interviewReport,
      feedbackGeneratedAt: feedback.feedbackGeneratedAt,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-feedback-${id}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderPerformanceGraph = () => {
    if (!feedback?.interviewReport?.submissions) {
      return <div className="no-data">No performance data available</div>;
    }

    const submissions = feedback.interviewReport.submissions;
    const maxTime = Math.max(...submissions.map((s: any) => s.timeTakenMinutes || 0), 1);

    return (
      <div className="performance-graph">
        <h3>Time Taken per Problem</h3>
        <div className="graph-container">
          {submissions.map((submission: any, index: number) => {
            const height = submission.timeTakenMinutes
              ? (submission.timeTakenMinutes / maxTime) * 100
              : 0;
            return (
              <div key={index} className="graph-bar-container">
                <div className="graph-bar-wrapper">
                  <div
                    className={`graph-bar ${submission.isSolved ? 'solved' : 'unsolved'}`}
                    style={{ height: `${height}%` }}
                    title={`Problem ${submission.problemOrder}: ${submission.timeTakenMinutes || 0} minutes`}
                  />
                </div>
                <div className="graph-label">
                  P{submission.problemOrder}
                  {submission.isSolved ? '✓' : '✗'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="interview-feedback-container">
          <div className="interview-feedback-loading">Loading feedback...</div>
        </div>
        <Footer />
      </>
    );
  }

  if (error || !feedback) {
    return (
      <>
        <Header />
        <div className="interview-feedback-container">
          <div className="interview-feedback-error">
            {error || 'Feedback not found'}
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const report = feedback.interviewReport;

  return (
    <>
      <Helmet>
        <title>Interview Feedback - LeetCode</title>
        <meta name="description" content="Mock interview performance feedback" />
      </Helmet>

      <Header />

      <div className="interview-feedback-container">
        <div className="interview-feedback-header">
          <h1>Interview Feedback</h1>
          <button className="btn-download" onClick={handleDownloadReport}>
            Download Report
          </button>
        </div>

        {/* Performance Summary */}
        <div className="feedback-section">
          <h2>Performance Summary</h2>
          <div className="performance-stats-grid">
            <div className="stat-card">
              <div className="stat-label">Problems Solved</div>
              <div className="stat-value">
                {report?.problemsSolved || 0} / {report?.totalProblems || 0}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Average Time</div>
              <div className="stat-value">
                {report?.averageTimePerProblem
                  ? `${Math.round(report.averageTimePerProblem)} min`
                  : 'N/A'}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Code Quality</div>
              <div className="stat-value">
                {report?.codeQualityScore
                  ? `${Math.round(report.codeQualityScore)}/100`
                  : 'N/A'}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Performance Rating</div>
              <div className="stat-value">
                {report?.performanceRating
                  ? `${report.performanceRating.toFixed(1)}/5.0`
                  : 'N/A'}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Overall Score</div>
              <div className="stat-value">
                {report?.overallScore
                  ? `${Math.round(report.overallScore)}/100`
                  : 'N/A'}
              </div>
            </div>
          </div>

          {feedback.performanceSummary && (
            <div className="performance-summary-text">
              <p>{feedback.performanceSummary}</p>
            </div>
          )}
        </div>

        {/* Performance Graph */}
        {renderPerformanceGraph()}

        {/* Strengths */}
        {feedback.strengths && feedback.strengths.length > 0 && (
          <div className="feedback-section">
            <h2>Strengths</h2>
            <ul className="feedback-list">
              {feedback.strengths.map((strength, index) => (
                <li key={index} className="strength-item">
                  ✓ {strength}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Areas of Improvement */}
        {feedback.areasOfImprovement && feedback.areasOfImprovement.length > 0 && (
          <div className="feedback-section">
            <h2>Areas of Improvement</h2>
            <ul className="feedback-list">
              {feedback.areasOfImprovement.map((area, index) => (
                <li key={index} className="improvement-item">
                  • {area}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommended Problems */}
        {feedback.recommendedProblems && feedback.recommendedProblems.length > 0 && (
          <div className="feedback-section">
            <h2>Recommended Problems</h2>
            <div className="recommended-problems">
              {feedback.recommendedProblems.map((problemId, index) => (
                <Link
                  key={index}
                  to={`${ROUTES.PROBLEM_DETAIL}/${problemId}`}
                  className="recommended-problem-link"
                >
                  Problem {problemId.substring(0, 8)}...
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Topics */}
        {feedback.recommendedTopics && feedback.recommendedTopics.length > 0 && (
          <div className="feedback-section">
            <h2>Recommended Topics</h2>
            <div className="recommended-topics">
              {feedback.recommendedTopics.map((topic, index) => (
                <span key={index} className="topic-tag">
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="feedback-actions">
          <Link to={ROUTES.INTERVIEWS} className="btn-back">
            Back to Interviews
          </Link>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default InterviewFeedback;



