/**
 * Interview List Page
 * 
 * Displays available mock interviews with filters
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mockInterviewService';
import { MockInterview, InterviewFilters, InterviewType, DifficultyLevel } from '@/types/interviews';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';
import './InterviewList.css';

const InterviewList: React.FC = () => {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState<MockInterview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<InterviewType | ''>('');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadInterviews();
  }, [typeFilter, difficultyFilter]);

  const loadInterviews = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const filters: InterviewFilters = {};
      if (typeFilter) filters.interviewType = typeFilter;
      if (difficultyFilter) filters.difficultyLevel = difficultyFilter;

      const response = await mockInterviewService.getAllInterviews(filters);

      if (response.success && response.data) {
        let filteredInterviews = response.data;

        // Apply search filter
        if (searchQuery.trim()) {
          filteredInterviews = filteredInterviews.filter((interview) =>
            interview.interviewName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            interview.description?.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }

        setInterviews(filteredInterviews);
      } else {
        setError(response.message || 'Failed to fetch interviews');
        toast.error(response.message || 'Failed to fetch interviews');
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to fetch interviews';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartInterview = async (interviewId: string) => {
    try {
      const response = await mockInterviewService.startInterview(interviewId);
      if (response.success && response.data) {
        navigate(`${ROUTES.INTERVIEW_SESSION.replace(':id', response.data.id)}`);
      } else {
        toast.error(response.message || 'Failed to start interview');
      }
    } catch (err: any) {
      toast.error('Failed to start interview');
    }
  };

  const getTypeLabel = (type: InterviewType): string => {
    const labels: Record<InterviewType, string> = {
      technical: 'Technical',
      system_design: 'System Design',
      behavioral: 'Behavioral',
      mixed: 'Mixed',
    };
    return labels[type] || type;
  };

  const getDifficultyColor = (difficulty: DifficultyLevel | null): string => {
    if (!difficulty) return '#666';
    const colors: Record<DifficultyLevel, string> = {
      Easy: '#4caf50',
      Medium: '#ff9800',
      Hard: '#f44336',
      Expert: '#9c27b0',
    };
    return colors[difficulty] || '#666';
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="interview-list-container">
          <div className="interview-list-loading">Loading interviews...</div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Mock Interviews - LeetCode</title>
        <meta name="description" content="Practice with mock coding interviews" />
      </Helmet>

      <Header />

      <div className="interview-list-container">
        <div className="interview-list-header">
          <h1>Mock Interviews</h1>
          <p>Practice coding interviews with real problems</p>
        </div>

        {/* Filters */}
        <div className="interview-list-filters">
          <div className="filter-group">
            <label>Search</label>
            <input
              type="text"
              placeholder="Search interviews..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                loadInterviews();
              }}
            />
          </div>

          <div className="filter-group">
            <label>Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as InterviewType | '')}
            >
              <option value="">All Types</option>
              <option value="technical">Technical</option>
              <option value="system_design">System Design</option>
              <option value="behavioral">Behavioral</option>
              <option value="mixed">Mixed</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Difficulty</label>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | '')}
            >
              <option value="">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
              <option value="Expert">Expert</option>
            </select>
          </div>
        </div>

        {/* Interview Cards */}
        {error ? (
          <div className="interview-list-error">{error}</div>
        ) : interviews.length === 0 ? (
          <div className="interview-list-empty">No interviews found</div>
        ) : (
          <div className="interview-list-grid">
            {interviews.map((interview) => (
              <div key={interview.id} className="interview-card">
                <div className="interview-card-header">
                  <h3>{interview.interviewName}</h3>
                  {interview.isPremium && <span className="premium-badge">Premium</span>}
                </div>

                <div className="interview-card-info">
                  <div className="info-item">
                    <span className="info-label">Type:</span>
                    <span className="info-value">{getTypeLabel(interview.interviewType)}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Duration:</span>
                    <span className="info-value">{interview.durationMinutes} minutes</span>
                  </div>
                  {interview.difficultyLevel && (
                    <div className="info-item">
                      <span className="info-label">Difficulty:</span>
                      <span
                        className="info-value"
                        style={{ color: getDifficultyColor(interview.difficultyLevel) }}
                      >
                        {interview.difficultyLevel}
                      </span>
                    </div>
                  )}
                  {interview.problems && (
                    <div className="info-item">
                      <span className="info-label">Problems:</span>
                      <span className="info-value">{interview.problems.length}</span>
                    </div>
                  )}
                  <div className="info-item">
                    <span className="info-label">Mode:</span>
                    <span className="info-value">{interview.interviewMode}</span>
                  </div>
                </div>

                {interview.description && (
                  <p className="interview-card-description">{interview.description}</p>
                )}

                <button
                  className="btn-start-interview"
                  onClick={() => handleStartInterview(interview.id)}
                >
                  Start Interview
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default InterviewList;



