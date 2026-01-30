/**
 * Interview Session Page
 * 
 * Active interview session with timer, problems, and code editor
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate } from 'react-router-dom';
import { mockInterviewService } from '@/services/mockInterviewService';
import { problemService } from '@/services/problemService';
import { UserMockInterview, MockInterviewSubmission, MockInterview } from '@/types/interviews';
import { Problem } from '@/types/problems';
import { SupportedLanguage } from '@/types/submissions';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import InterviewTimer from '@/components/InterviewTimer';
import { CodeEditor, ExecutionResult } from '@/components/CodeEditor';
import toast from 'react-hot-toast';
import './InterviewSession.css';

const InterviewSession: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [userInterview, setUserInterview] = useState<UserMockInterview | null>(null);
  const [interview, setInterview] = useState<MockInterview | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<SupportedLanguage>('Python');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [submittedProblems, setSubmittedProblems] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (id) {
      loadSession();
    }
  }, [id]);

  const loadSession = async () => {
    try {
      setIsLoading(true);
      
      // Try to get feedback first (which means interview is completed)
      try {
        const feedbackResponse = await mockInterviewService.getFeedback(id!);
        if (feedbackResponse.success && feedbackResponse.data) {
          // Interview completed, redirect to feedback
          navigate(`${ROUTES.INTERVIEW_FEEDBACK.replace(':id', id!)}`);
          return;
        }
      } catch (err) {
        // Not completed, continue loading session
      }

      // Get session data
      const sessionResponse = await mockInterviewService.getSession(id!);
      if (sessionResponse.success && sessionResponse.data) {
        setUserInterview(sessionResponse.data.userInterview);
        setInterview(sessionResponse.data.interview);
        
        // Load problem details
        const problemPromises = sessionResponse.data.problems.map((ip: any) =>
          problemService.getProblemById(ip.problemId)
        );
        const problemResponses = await Promise.all(problemPromises);
        const loadedProblems = problemResponses
          .filter((r) => r.success && r.data)
          .map((r) => r.data!)
          .sort((a, b) => {
            const orderA = sessionResponse.data.problems.find((p: any) => p.problemId === a.id)?.problemOrder || 0;
            const orderB = sessionResponse.data.problems.find((p: any) => p.problemId === b.id)?.problemOrder || 0;
            return orderA - orderB;
          });
        
        setProblems(loadedProblems);
      } else {
        toast.error(sessionResponse.message || 'Failed to load session');
      }
    } catch (error: any) {
      toast.error('Failed to load interview session');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!id || !problems[currentProblemIndex]) {
      toast.error('Invalid session or problem');
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code before submitting');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await mockInterviewService.submitSolution(
        id,
        problems[currentProblemIndex].id,
        code,
        language
      );

      if (response.success && response.data) {
        setSubmissionResult(response.data);
        setSubmittedProblems(new Set([...submittedProblems, problems[currentProblemIndex].id]));
        toast.success('Solution submitted successfully!');
      } else {
        toast.error(response.message || 'Failed to submit solution');
      }
    } catch (error: any) {
      toast.error('Failed to submit solution');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextProblem = () => {
    if (currentProblemIndex < problems.length - 1) {
      setCurrentProblemIndex(currentProblemIndex + 1);
      setCode('');
      setSubmissionResult(null);
    }
  };

  const handleCompleteInterview = async () => {
    if (!id) return;

    try {
      const response = await mockInterviewService.completeInterview(id);
      if (response.success && response.data) {
        navigate(`${ROUTES.INTERVIEW_FEEDBACK.replace(':id', id)}`);
      } else {
        toast.error(response.message || 'Failed to complete interview');
      }
    } catch (error: any) {
      toast.error('Failed to complete interview');
    }
  };

  const handleTimeUp = () => {
    toast.error('Time is up! Interview will be completed automatically.');
    if (id) {
      handleCompleteInterview();
    }
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="interview-session-container">
          <div className="interview-session-loading">Loading interview session...</div>
        </div>
        <Footer />
      </>
    );
  }

  const currentProblem = problems[currentProblemIndex];
  const progress = problems.length > 0 ? ((currentProblemIndex + 1) / problems.length) * 100 : 0;

  return (
    <>
      <Helmet>
        <title>Interview Session - LeetCode</title>
        <meta name="description" content="Mock interview session" />
      </Helmet>

      <Header />

      <div className="interview-session-container">
        <div className="interview-session-header">
          <h1>Mock Interview Session</h1>
          {interview && (
            <p>{interview.interviewName}</p>
          )}
        </div>

        {/* Timer */}
        {userInterview?.startedAt && interview && (
          <InterviewTimer
            durationMinutes={interview.durationMinutes}
            startTime={new Date(userInterview.startedAt)}
            onTimeUp={handleTimeUp}
            warningThreshold={5}
          />
        )}

        {/* Progress Indicator */}
        <div className="interview-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-text">
            Problem {currentProblemIndex + 1} of {problems.length}
          </div>
        </div>

        {currentProblem ? (
          <div className="interview-session-content">
            {/* Problem Section */}
            <div className="interview-problem-section">
              <h2>{currentProblem.problemTitle}</h2>
              <div className="problem-difficulty">
                <span className={`difficulty-badge difficulty-${currentProblem.difficultyLevel?.toLowerCase()}`}>
                  {currentProblem.difficultyLevel}
                </span>
              </div>
              <div className="problem-statement">
                {/* Render problem statement - you can use a markdown renderer here */}
                <pre style={{ whiteSpace: 'pre-wrap' }}>{currentProblem.problemStatement}</pre>
              </div>
            </div>

            {/* Code Editor Section */}
            <div className="interview-editor-section">
              <CodeEditor
                code={code}
                language={language}
                onChange={setCode}
                onLanguageChange={setLanguage}
              />

              {submissionResult && (
                <ExecutionResult
                  submission={submissionResult}
                  testResults={[]}
                />
              )}

              <div className="interview-actions">
                <button
                  className="btn-submit"
                  onClick={handleSubmitSolution}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Solution'}
                </button>

                {currentProblemIndex < problems.length - 1 ? (
                  <button
                    className="btn-next"
                    onClick={handleNextProblem}
                  >
                    Next Problem
                  </button>
                ) : (
                  <button
                    className="btn-complete"
                    onClick={handleCompleteInterview}
                  >
                    Complete Interview
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="interview-session-empty">
            No problems available for this interview
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default InterviewSession;

