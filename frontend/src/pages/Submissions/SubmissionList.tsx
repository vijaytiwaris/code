/**
 * Submission List Page
 * 
 * Displays user's submission history with filters
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { submissionService } from '@/services/submissionService';
import { problemService } from '@/services/problemService';
import { Submission, SubmissionFilters, SubmissionStatus, SupportedLanguage } from '@/types/submissions';
import { Problem } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';

import toast from 'react-hot-toast';
import './SubmissionList.css';

const SubmissionList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [problemsMap, setProblemsMap] = useState<Record<string, Problem>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<SubmissionFilters>({
    problemId: searchParams.get('problemId') || undefined,
    language: searchParams.get('language') as SupportedLanguage | undefined,
    submissionStatus: searchParams.get('status') as SubmissionStatus | undefined,
    page: parseInt(searchParams.get('page') || '1', 10),
    limit: 20,
  });

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate(ROUTES.USERS_LOGIN);
      return;
    }

    const fetchSubmissions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await submissionService.getUserSubmissions(user.id, filters);

        if (response.success && response.data) {
          setSubmissions(response.data);

          // Fetch problem information for all submissions
          const problemIds = [...new Set(response.data.map(s => s.problemId))];
          const problems: Record<string, Problem> = {};

          await Promise.all(
            problemIds.map(async (problemId) => {
              try {
                const problemResponse = await problemService.getProblemById(problemId);
                if (problemResponse.success && problemResponse.data) {
                  problems[problemId] = problemResponse.data;
                }
              } catch (err) {
                console.error(`Failed to fetch problem ${problemId}:`, err);
              }
            })
          );

          setProblemsMap(problems);
        } else {
          setError(response.message || 'Failed to fetch submissions');
          toast.error(response.message || 'Failed to fetch submissions');
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch submissions';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubmissions();
  }, [isAuthenticated, user, filters, navigate]);

  const getStatusColor = (status: SubmissionStatus) => {
    switch (status) {
      case 'accepted':
        return 'status-accepted';
      case 'wrong_answer':
        return 'status-wrong-answer';
      case 'time_limit_exceeded':
        return 'status-time-limit';
      case 'memory_limit_exceeded':
        return 'status-memory-limit';
      case 'runtime_error':
      case 'compilation_error':
        return 'status-error';
      case 'pending':
      case 'processing':
        return 'status-pending';
      default:
        return 'status-default';
    }
  };

  const getStatusText = (status: SubmissionStatus) => {
    switch (status) {
      case 'accepted':
        return 'Accepted';
      case 'wrong_answer':
        return 'Wrong Answer';
      case 'time_limit_exceeded':
        return 'Time Limit Exceeded';
      case 'memory_limit_exceeded':
        return 'Memory Limit Exceeded';
      case 'runtime_error':
        return 'Runtime Error';
      case 'compilation_error':
        return 'Compilation Error';
      case 'pending':
        return 'Pending';
      case 'processing':
        return 'Processing';
      default:
        return status;
    }
  };

  const handleFilterChange = (key: keyof SubmissionFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1, // Reset to first page
    }));
  };

  const clearFilters = () => {
    setFilters({ page: 1, limit: 20 });
  };

  if (!isAuthenticated || !user) {
    return null; // Will redirect
  }

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Submissions - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading submissions..." />

      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>My Submissions - LeetCode</title>
        <meta name="description" content="View your code submission history" />
      </Helmet>

      <Header />

      <div className="submission-list-container">
        <div className="submission-list-content">
          <div className="submission-list-header">
            <h1>My Submissions</h1>
            <p>View and manage your code submissions</p>
          </div>

          {/* Filters */}
          <div className="submission-filters">
            <select
              value={filters.language || ''}
              onChange={(e) => handleFilterChange('language', e.target.value || undefined)}
              className="filter-select"
            >
              <option value="">All Languages</option>
              <option value="Python">Python</option>
              <option value="Java">Java</option>
              <option value="C++">C++</option>
              <option value="JavaScript">JavaScript</option>
              <option value="Go">Go</option>
              <option value="Rust">Rust</option>
              <option value="C#">C#</option>
            </select>

            <select
              value={filters.submissionStatus || ''}
              onChange={(e) => handleFilterChange('submissionStatus', e.target.value || undefined)}
              className="filter-select"
            >
              <option value="">All Status</option>
              <option value="accepted">Accepted</option>
              <option value="wrong_answer">Wrong Answer</option>
              <option value="time_limit_exceeded">Time Limit Exceeded</option>
              <option value="memory_limit_exceeded">Memory Limit Exceeded</option>
              <option value="runtime_error">Runtime Error</option>
              <option value="compilation_error">Compilation Error</option>
            </select>

            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>

          {/* Submissions List */}
          {error ? (
            <div className="error-message">{error}</div>
          ) : submissions.length === 0 ? (
            <div className="no-submissions">
              <p>No submissions found.</p>
            </div>
          ) : (
            <div className="submissions-table">
              <table>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Problem</th>
                    <th>Language</th>
                    <th>Status</th>
                    <th>Runtime</th>
                    <th>Memory</th>
                    <th>Test Cases</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((submission) => (
                    <tr key={submission.id}>
                      <td>{new Date(submission.submittedAt).toLocaleString()}</td>
                      <td>
                        {problemsMap[submission.problemId] ? (
                          <Link
                            to={`${ROUTES.PROBLEMS}/${submission.problemId}`}
                            className="problem-link"
                          >
                            {problemsMap[submission.problemId].problemTitle}
                            <span className={`difficulty-badge difficulty-${problemsMap[submission.problemId].difficultyLevel.toLowerCase()}`}>
                              {problemsMap[submission.problemId].difficultyLevel}
                            </span>
                          </Link>
                        ) : (
                          <Link
                            to={`${ROUTES.PROBLEMS}/${submission.problemId}`}
                            className="problem-link"
                          >
                            Problem {submission.problemId.substring(0, 8)}...
                          </Link>
                        )}
                      </td>
                      <td>{submission.language}</td>
                      <td>
                        <span className={`status-badge ${getStatusColor(submission.submissionStatus)}`}>
                          {getStatusText(submission.submissionStatus)}
                        </span>
                        {submission.isBestSubmission && (
                          <span className="best-badge">⭐</span>
                        )}
                      </td>
                      <td>{submission.executionTime ? `${submission.executionTime}ms` : '-'}</td>
                      <td>{submission.memoryUsed ? `${submission.memoryUsed} KB` : '-'}</td>
                      <td>
                        {submission.testCasesPassed}/{submission.totalTestCases}
                      </td>
                      <td>
                        <Link
                          to={`${ROUTES.SUBMISSION_DETAIL}/${submission.id}`}
                          className="view-link"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>


    </>
  );
};

export default SubmissionList;



