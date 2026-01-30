/**
 * Submission Detail Page
 * 
 * Displays detailed submission information including code and test results
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { submissionService } from '@/services/submissionService';
import { problemService } from '@/services/problemService';
import { Submission, SubmissionTestResult } from '@/types/submissions';
import { Problem } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { CodeEditor, ExecutionResult } from '@/components/CodeEditor';
import toast from 'react-hot-toast';
import './SubmissionDetail.css';

const SubmissionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [testResults, setTestResults] = useState<SubmissionTestResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(ROUTES.USERS_LOGIN);
      return;
    }

    const fetchSubmission = async () => {
      if (!id) {
        setError('Submission ID is required');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const [submissionResponse, testResultsResponse] = await Promise.all([
          submissionService.getSubmissionById(id),
          submissionService.getTestResults(id),
        ]);

        if (submissionResponse.success && submissionResponse.data) {
          const submissionData = submissionResponse.data;
          setSubmission(submissionData);
          
          // Fetch problem information if not included in response
          if (submissionData.problemId) {
            try {
              const problemResponse = await problemService.getProblemById(submissionData.problemId);
              if (problemResponse.success && problemResponse.data) {
                setProblem(problemResponse.data);
              }
            } catch (err) {
              console.error('Failed to fetch problem:', err);
            }
          }
        } else {
          setError(submissionResponse.message || 'Failed to fetch submission');
          toast.error(submissionResponse.message || 'Failed to fetch submission');
        }

        if (testResultsResponse.success && testResultsResponse.data) {
          setTestResults(testResultsResponse.data);
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch submission';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubmission();
  }, [id, isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Loading Submission - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading submission..." />
        <Footer />
      </>
    );
  }

  if (error || !submission) {
    return (
      <>
        <Helmet>
          <title>Submission Not Found - LeetCode</title>
        </Helmet>
        <Header />
        <div className="submission-detail-container">
          <div className="error-container">
            <h2>Submission Not Found</h2>
            <p>{error || 'The submission you are looking for does not exist.'}</p>
            <Link to={ROUTES.SUBMISSIONS}>
              <Button variant="primary">Back to Submissions</Button>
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
        <title>Submission Details - LeetCode</title>
        <meta name="description" content="View detailed submission information" />
      </Helmet>
      
      <Header />
      
      <div className="submission-detail-container">
        <div className="submission-detail-content">
          <div className="submission-detail-header">
            <div className="header-top">
              <div>
                <h1>Submission Details</h1>
                {problem && (
                  <div className="problem-link-section">
                    <Link to={`${ROUTES.PROBLEMS}/${problem.id}`} className="problem-link">
                      <span className="problem-title">{problem.problemTitle}</span>
                      <span className={`difficulty-badge difficulty-${problem.difficultyLevel.toLowerCase()}`}>
                        {problem.difficultyLevel}
                      </span>
                    </Link>
                  </div>
                )}
              </div>
              <div className="header-actions">
                {problem && (
                  <Link to={`${ROUTES.PROBLEMS}/${problem.id}`}>
                    <Button variant="outline" size="sm">View Problem</Button>
                  </Link>
                )}
                <Link to={ROUTES.SUBMISSIONS}>
                  <Button variant="outline" size="sm">Back to Submissions</Button>
                </Link>
              </div>
            </div>
            <div className="submission-meta">
              <span>Submitted: {new Date(submission.submittedAt).toLocaleString()}</span>
              <span>Language: {submission.language}</span>
              {submission.isBestSubmission && (
                <span className="best-badge">⭐ Best Submission</span>
              )}
            </div>
          </div>

          {/* Execution Results */}
          <ExecutionResult submission={submission} testResults={testResults} />

          {/* Code Display */}
          <div className="submission-code-section">
            <h2>Code</h2>
            <CodeEditor
              initialCode={submission.codeContent}
              initialLanguage={submission.language}
              readOnly={true}
            />
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default SubmissionDetail;



