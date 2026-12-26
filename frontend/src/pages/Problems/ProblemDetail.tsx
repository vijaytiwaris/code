/**
 * Problem Detail Page
 * 
 * Displays detailed problem information with markdown rendering,
 * code editor, hints, and related problems
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { hiringService } from '@/services/hiringService';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { problemService } from '@/services/problemService';
import { submissionService } from '@/services/submissionService';
import { Problem, ProblemHint, ProblemFilters, ProblemCategory } from '@/types/problems';
import { Submission, SubmissionTestResult, SupportedLanguage } from '@/types/submissions';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';

import { CodeEditor, ExecutionResult } from '@/components/CodeEditor';
import { discussionService } from '@/services/discussionService';
import { Discussion, DiscussionType, DiscussionFilters } from '@/types/community';
import DiscussionCard from '@/components/Discussion/DiscussionCard';
import DiscussionForm from '@/components/Discussion/DiscussionForm';
import { systemService } from '@/services/systemService';
import { VideoSolution } from '@/types/system';
import { VideoPlayer } from '@/components/VideoPlayer';
import UpgradePrompt from '@/components/UpgradePrompt';
import { ExecutionTracer, DataStructureViewer } from '@/components/CodeVisualization';
import { AITutor } from '@/components/AIAssistant';
import toast from 'react-hot-toast';
import './ProblemDetail.css';

const ProblemDetail: React.FC = () => {
  const { id, slug } = useParams<{ id?: string; slug?: string }>();
  // Exam mode: opened from a company exam (?exam=<id>), submissions count for that exam
  const [searchParams] = useSearchParams();
  const examId = searchParams.get('exam') || undefined;

  // Exam mode integrity signals: reported to the company as flags, never auto-penalised
  useEffect(() => {
    if (!examId) return;
    const report = (type: 'tab_hidden' | 'window_blur' | 'paste' | 'copy') => {
      hiringService.reportExamEvent(examId, type).catch(() => undefined);
    };
    const onVisibility = () => {
      if (document.hidden) report('tab_hidden');
    };
    const onBlur = () => report('window_blur');
    const onPaste = () => report('paste');
    const onCopy = () => report('copy');
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('paste', onPaste);
    document.addEventListener('copy', onCopy);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('copy', onCopy);
    };
  }, [examId]);
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [hints, setHints] = useState<ProblemHint[]>([]);
  const [relatedProblems, setRelatedProblems] = useState<Problem[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [currentSubmission, setCurrentSubmission] = useState<Submission | null>(null);
  const [testResults, setTestResults] = useState<SubmissionTestResult[]>([]);
  const [customRunResult, setCustomRunResult] = useState<{
    output?: string;
    error?: string;
    executionTime?: number;
    success?: boolean;
    status?: string;
  } | null>(null);
  const [customInput, setCustomInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHints, setShowHints] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'problem' | 'editor' | 'discussion' | 'videos' | 'visualization'>('problem');
  const [leftPanelTab, setLeftPanelTab] = useState<'description' | 'note' | 'editorial' | 'solutions' | 'submissions' | 'ai-mentor'>('description');
  const [rightPanelTab, setRightPanelTab] = useState<'testcase' | 'testresult'>('testcase');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<SupportedLanguage>('Python');

  // AI-Era Two Practice Modes State (F2 Explain Mode & Interview Mode)
  const [practiceMode, setPracticeMode] = useState<'learn' | 'interview'>('learn');
  const [isExplainUnlocked, setIsExplainUnlocked] = useState<boolean>(false);
  const [aiAllowedInterview, setAiAllowedInterview] = useState<boolean>(false);
  const [interviewSeconds, setInterviewSeconds] = useState<number>(0);

  useEffect(() => {
    let interval: any = null;
    if (practiceMode === 'interview') {
      interval = setInterval(() => {
        setInterviewSeconds((s) => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [practiceMode]);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [isLoadingDiscussions, setIsLoadingDiscussions] = useState(false);
  const [showDiscussionForm, setShowDiscussionForm] = useState(false);
  const [discussionFilter, setDiscussionFilter] = useState<DiscussionType | 'all'>('all');
  const [discussionSort, setDiscussionSort] = useState<'newest' | 'oldest' | 'upvotes' | 'replies'>('newest');
  const [videoSolutions, setVideoSolutions] = useState<VideoSolution[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoSolution | null>(null);
  const [visualizationStep, setVisualizationStep] = useState<number>(0);

  // Problem List Sidebar State
  const [sidebarProblems, setSidebarProblems] = useState<Problem[]>([]);
  const [sidebarFilters, setSidebarFilters] = useState<ProblemFilters>({
    page: 1,
    limit: 100, // Increased to show more problems
  });
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState<string>('');
  const [sidebarCategories, setSidebarCategories] = useState<ProblemCategory[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // Fetch sidebar problems and categories
  useEffect(() => {
    const fetchSidebarData = async () => {
      try {
        // Fetch categories
        const categoriesResponse = await problemService.getAllCategories();
        if (categoriesResponse.success && categoriesResponse.data) {
          setSidebarCategories(categoriesResponse.data);
        }

        // Fetch all problems for sidebar (with search and filters)
        const filters: ProblemFilters = {
          ...sidebarFilters,
          search: sidebarSearchQuery.trim() || undefined,
        };

        const problemsResponse = await problemService.getAllProblems(filters);
        if (problemsResponse.success && problemsResponse.data) {
          setSidebarProblems(problemsResponse.data);
        }
      } catch (err) {
        console.error('Failed to fetch sidebar data:', err);
      }
    };

    fetchSidebarData();
  }, [sidebarFilters, sidebarSearchQuery]);

  useEffect(() => {
    const fetchProblem = async () => {
      setIsLoading(true);
      setError(null);

      try {
        let response;
        if (slug) {
          response = await problemService.getProblemBySlug(slug);
        } else if (id) {
          response = await problemService.getProblemById(id);
        } else {
          setError('Problem ID or slug is required');
          setIsLoading(false);
          return;
        }

        if (response.success && response.data) {
          setProblem(response.data);

          // Fetch hints and related problems
          if (response.data.id) {
            try {
              const hintsResponse = await problemService.getHints(response.data.id);
              if (hintsResponse.success && hintsResponse.data) {
                setHints(hintsResponse.data);
              }
            } catch (err) {
              console.error('Failed to fetch hints:', err);
            }

            try {
              const relatedResponse = await problemService.getRelatedProblems(response.data.id);
              if (relatedResponse.success && relatedResponse.data) {
                setRelatedProblems(relatedResponse.data);
              }
            } catch (err) {
              console.error('Failed to fetch related problems:', err);
            }

            // Fetch video solutions
            try {
              setIsLoadingVideos(true);
              const videosResponse = await systemService.getVideoSolutionsByProblem(response.data.id);
              if (videosResponse.success && videosResponse.data) {
                setVideoSolutions(videosResponse.data);
              }
            } catch (err) {
              console.error('Failed to fetch video solutions:', err);
            } finally {
              setIsLoadingVideos(false);
            }
          }
        } else {
          setError(response.message || 'Failed to fetch problem');
          toast.error(response.message || 'Failed to fetch problem');
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch problem';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProblem();
  }, [id, slug]);

  useEffect(() => {
    if (activeTab === 'discussion' && problem?.id) {
      fetchDiscussions();
    }
  }, [activeTab, problem?.id, discussionFilter, discussionSort]);

  const fetchDiscussions = async () => {
    if (!problem?.id) return;

    setIsLoadingDiscussions(true);
    try {
      const filters: DiscussionFilters = {
        sortBy: discussionSort,
      };
      if (discussionFilter !== 'all') {
        filters.discussionType = discussionFilter as DiscussionType;
      }

      const response = await discussionService.getDiscussionsByProblemId(problem.id, filters);
      if (response.success && response.data) {
        setDiscussions(response.data);
      } else {
        toast.error(response.message || 'Failed to fetch discussions');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to fetch discussions');
    } finally {
      setIsLoadingDiscussions(false);
    }
  };

  const handleCreateDiscussion = async (data: { title: string; content: string; type: DiscussionType }) => {
    if (!problem?.id) return;

    try {
      const response = await discussionService.createDiscussion({
        problemId: problem.id,
        discussionTitle: data.title,
        discussionContent: data.content,
        discussionType: data.type,
      });

      if (response.success && response.data) {
        setDiscussions((prev) => [response.data!, ...prev]);
        setShowDiscussionForm(false);
        toast.success('Discussion created successfully');
      } else {
        throw new Error(response.message || 'Failed to create discussion');
      }
    } catch (err: any) {
      throw err;
    }
  };

  // Fetch user submissions for this problem
  useEffect(() => {
    const fetchSubmissions = async () => {
      if (!isAuthenticated || !user?.id || !problem?.id) return;

      try {
        const response = await submissionService.getUserSubmissions(user.id, {
          problemId: problem.id,
          limit: 10,
        });
        if (response.success && response.data) {
          setSubmissions(response.data);
          // Set latest submission as current
          if (response.data.length > 0) {
            setCurrentSubmission(response.data[0]);
            // Fetch test results for latest submission
            const testResponse = await submissionService.getTestResults(response.data[0].id);
            if (testResponse.success && testResponse.data) {
              setTestResults(testResponse.data);
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch submissions:', err);
      }
    };

    fetchSubmissions();
  }, [isAuthenticated, user?.id, problem?.id]);

  const getDifficultyColor = (difficulty: string) => {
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
        return 'difficulty-easy';
    }
  };

  const toggleHint = (hintNumber: number) => {
    setShowHints((prev) =>
      prev.includes(hintNumber)
        ? prev.filter((n) => n !== hintNumber)
        : [...prev, hintNumber]
    );
  };

  const handleSubmit = async (submittedCode: string, submittedLanguage: SupportedLanguage) => {
    if (!isAuthenticated) {
      toast.error('Please login to submit solutions');
      navigate(ROUTES.USERS_LOGIN);
      return;
    }

    if (!problem?.id || !user?.id) {
      toast.error('Unable to submit solution');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await submissionService.submitSolution({
        problemId: problem.id,
        code: submittedCode,
        language: submittedLanguage,
        contestId: examId,
      });

      if (response.success && response.data) {
        setCurrentSubmission(response.data);

        // Check if submission was saved but not evaluated
        if (response.data.submissionStatus === 'internal_error' &&
          response.data.errorMessage?.includes('No test cases')) {
          toast('Submission saved, but this problem has no test cases for evaluation.', {
            icon: '⚠️',
            duration: 5000,
          });
        } else {
          toast.success('Solution submitted successfully!');
        }

        // Fetch test results (if available)
        if (response.data.totalTestCases > 0) {
          const testResponse = await submissionService.getTestResults(response.data.id);
          if (testResponse.success && testResponse.data) {
            setTestResults(testResponse.data);
          }
        }

        // Refresh submissions list
        const submissionsResponse = await submissionService.getUserSubmissions(user.id, {
          problemId: problem.id,
          limit: 10,
        });
        if (submissionsResponse.success && submissionsResponse.data) {
          setSubmissions(submissionsResponse.data);
        }

        // Switch to test result tab if there are results
        if (response.data.totalTestCases > 0) {
          setRightPanelTab('testresult');
        }
      } else {
        const errorMsg = response.message || 'Failed to submit solution';
        if (errorMsg.includes('No test cases')) {
          toast('This problem does not have test cases yet. Your submission has been saved but cannot be evaluated.', {
            icon: '⚠️',
            duration: 5000,
          });
        } else {
          toast.error(errorMsg);
        }
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to submit solution';

      // Handle specific error cases with user-friendly messages
      if (errorMessage.includes('No test cases found')) {
        toast.error('This problem does not have test cases yet. Your submission has been saved but cannot be evaluated.', {
          duration: 5000,
        });
        setError('No test cases available for evaluation. Submission saved.');
      } else if (errorMessage.includes('not authenticated') || errorMessage.includes('login')) {
        toast.error('Please login to submit solutions');
        navigate(ROUTES.USERS_LOGIN);
      } else {
        toast.error(errorMessage);
        setError(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRun = async (runCode: string, runLanguage: SupportedLanguage, input: string) => {
    if (!isAuthenticated) {
      toast.error('Please login to run code');
      navigate(ROUTES.USERS_LOGIN);
      return;
    }

    if (!runCode.trim()) {
      toast.error('Please write some code before running');
      return;
    }

    try {
      toast.loading('Running code...', { id: 'run-code' });

      const response = await submissionService.executeCode({
        code: runCode,
        language: runLanguage,
        input: input || '',
        timeLimit: problem?.timeLimit || 5000,
        memoryLimit: problem?.spaceLimit ? (problem.spaceLimit * 1024) : undefined,
      });

      toast.dismiss('run-code');

      if (response.success && response.data) {
        const result = response.data;
        setCustomRunResult({
          output: result.output || result.error || 'No output',
          error: result.error,
          executionTime: result.executionTime || 0,
          success: result.success,
          status: result.status,
        });

        // Switch to test result tab to show output
        setRightPanelTab('testresult');

        if (result.success) {
          toast.success(`Code executed successfully in ${result.executionTime || 0}ms`);
        } else {
          toast.error(result.error || 'Code execution failed');
        }
      } else {
        toast.error(response.message || 'Failed to execute code');
      }
    } catch (error: any) {
      toast.dismiss('run-code');
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to execute code';
      toast.error(errorMessage);
      setCustomRunResult({
        output: errorMessage,
        error: errorMessage,
        executionTime: 0,
        success: false,
        status: 'error',
      });
      setRightPanelTab('testresult');
    }
  };

  const renderMarkdown = (text: string) => {
    // Simple markdown rendering (can be enhanced with a library like react-markdown)
    // For now, we'll do basic formatting
    return text
      .split('\n')
      .map((line, index) => {
        // Headers
        if (line.startsWith('### ')) {
          return <h3 key={index}>{line.replace('### ', '')}</h3>;
        }
        if (line.startsWith('## ')) {
          return <h2 key={index}>{line.replace('## ', '')}</h2>;
        }
        if (line.startsWith('# ')) {
          return <h1 key={index}>{line.replace('# ', '')}</h1>;
        }
        // Code blocks
        if (line.startsWith('```')) {
          return <br key={index} />;
        }
        // Bold
        const boldRegex = /\*\*(.*?)\*\*/g;
        if (boldRegex.test(line)) {
          const parts = line.split(/(\*\*.*?\*\*)/g);
          return (
            <p key={index}>
              {parts.map((part, i) =>
                part.startsWith('**') && part.endsWith('**') ? (
                  <strong key={i}>{part.slice(2, -2)}</strong>
                ) : (
                  part
                )
              )}
            </p>
          );
        }
        // Regular paragraph
        if (line.trim()) {
          return <p key={index}>{line}</p>;
        }
        return <br key={index} />;
      });
  };

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Loading Problem - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading problem..." />

      </>
    );
  }

  if (error || !problem) {
    return (
      <>
        <Helmet>
          <title>Problem Not Found - LeetCode</title>
        </Helmet>
        <Header />
        <div className="problem-detail-container">
          <div className="error-container">
            <h2>Problem Not Found</h2>
            <p>{error || 'The problem you are looking for does not exist.'}</p>
            <Link to={ROUTES.PROBLEMS}>
              <Button variant="primary">Back to Problems</Button>
            </Link>
          </div>
        </div>

      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{problem.problemTitle} - LeetCode</title>
        <meta name="description" content={problem.problemStatement.substring(0, 160)} />
      </Helmet>

      <Header />

      {examId && (
        <div
          role="status"
          style={{
            background: 'rgba(255,161,22,0.12)',
            borderBottom: '1px solid #ffa116',
            color: '#ffc01e',
            padding: '0.5rem 1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>
            <strong>Exam mode:</strong> submissions count towards the company exam. Tab switches, paste and copy are logged for the company.
          </span>
          <Link to={`${ROUTES.EXAM_PLAY}/${examId}`} style={{ color: '#ffa116', fontWeight: 600 }}>
            ← Back to exam
          </Link>
        </div>
      )}

      <div className="problem-detail-container">
        <div className="problem-detail-split-view">
          {/* Problem List Sidebar */}
          {isSidebarOpen && (
            <aside className="problem-list-sidebar">
              <div className="sidebar-header">
                <h3>Problem List</h3>
                <span className="problem-count-badge">{sidebarProblems.length} Qts</span>
                <button
                  className="sidebar-close-btn"
                  onClick={() => setIsSidebarOpen(false)}
                  aria-label="Close sidebar"
                >
                  ×
                </button>
              </div>

              {/* Sidebar Search */}
              <div className="sidebar-search">
                <input
                  type="text"
                  placeholder="Search problems by word..."
                  value={sidebarSearchQuery}
                  onChange={(e) => setSidebarSearchQuery(e.target.value)}
                  className="sidebar-search-input"
                />
              </div>

              {/* Problem List */}
              <div className="sidebar-problem-list">
                {sidebarProblems.length === 0 ? (
                  <div className="sidebar-no-problems">
                    <p>No problems found. Try adjusting your search or filters.</p>
                  </div>
                ) : (
                  sidebarProblems.map((p) => (
                    <Link
                      key={p.id}
                      to={`${ROUTES.PROBLEMS}/${p.id}`}
                      className={`sidebar-problem-item ${problem?.id === p.id ? 'active' : ''}`}
                      onClick={() => {
                        // Close sidebar on mobile after selection
                        if (window.innerWidth < 1024) {
                          setIsSidebarOpen(false);
                        }
                      }}
                    >
                      <div className="problem-item-content">
                        <div className="problem-item-title">{p.problemTitle}</div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </aside>
          )}

          {/* Sidebar Toggle Button (when closed) */}
          {!isSidebarOpen && (
            <button
              className="sidebar-toggle-btn"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              ☰
            </button>
          )}

          {/* Left Panel - Problem Description */}
          <div className="problem-left-panel">
            {/* Problem Header */}
            <div className="problem-header-compact">
              <div className="problem-header-top">
                <h1 className="problem-detail-title">{problem.problemTitle}</h1>
                {problem.isPremium && (
                  <span className="premium-badge-small">Premium</span>
                )}
                {problem.generatedBy === 'ai' && problem.reviewStatus !== 'approved' && (
                  <span
                    style={{
                      marginLeft: '8px',
                      fontSize: '11px',
                      background: '#fef3c7',
                      color: '#92400e',
                      border: '1px solid #fde68a',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 600,
                      alignSelf: 'center',
                    }}
                    title="Generated by AI Content Pipeline (Pending Educator Review)"
                  >
                    🤖 AI-Generated
                  </span>
                )}
              </div>
              <div className="problem-header-meta">
                <span className={`difficulty-badge-small ${getDifficultyColor(problem.difficultyLevel)}`}>
                  {problem.difficultyLevel}
                </span>
                <span className="acceptance-rate-small">
                  {problem.acceptanceRate.toFixed(1)}% Acceptance
                </span>
                {/* AI-Era Practice Mode Switch */}
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ display: 'inline-flex', background: '#f1f5f9', borderRadius: '6px', padding: '2px', border: '1px solid #cbd5e1' }}>
                    <button
                      type="button"
                      onClick={() => setPracticeMode('learn')}
                      style={{
                        padding: '4px 10px',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        background: practiceMode === 'learn' ? '#ffffff' : 'transparent',
                        color: practiceMode === 'learn' ? '#4f46e5' : '#64748b',
                        boxShadow: practiceMode === 'learn' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                      }}
                    >
                      📚 Learn Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPracticeMode('interview');
                        if (!isExplainUnlocked && !aiAllowedInterview) {
                          setLeftPanelTab('ai-mentor');
                        }
                      }}
                      style={{
                        padding: '4px 10px',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        background: practiceMode === 'interview' ? '#ffffff' : 'transparent',
                        color: practiceMode === 'interview' ? '#dc2626' : '#64748b',
                        boxShadow: practiceMode === 'interview' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                      }}
                    >
                      🎙️ Interview Mode {practiceMode === 'interview' && `(${Math.floor(interviewSeconds / 60)}:${(interviewSeconds % 60).toString().padStart(2, '0')})`}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Left Panel Tabs */}
            <div className="problem-left-tabs">
              <button
                className={`left-tab-button ${leftPanelTab === 'description' ? 'active' : ''}`}
                onClick={() => setLeftPanelTab('description')}
              >
                Description
              </button>
              <button
                className={`left-tab-button ${leftPanelTab === 'note' ? 'active' : ''}`}
                onClick={() => setLeftPanelTab('note')}
              >
                Note
              </button>
              <button
                className={`left-tab-button ${leftPanelTab === 'editorial' ? 'active' : ''}`}
                onClick={() => setLeftPanelTab('editorial')}
              >
                Editorial
              </button>
              <button
                className={`left-tab-button ${leftPanelTab === 'solutions' ? 'active' : ''}`}
                onClick={() => setLeftPanelTab('solutions')}
              >
                Solutions
              </button>
              <button
                className={`left-tab-button ${leftPanelTab === 'submissions' ? 'active' : ''}`}
                onClick={() => setLeftPanelTab('submissions')}
              >
                Submissions
              </button>
              <button
                className={`left-tab-button ${leftPanelTab === 'ai-mentor' ? 'active' : ''}`}
                onClick={() => setLeftPanelTab('ai-mentor')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  color: leftPanelTab === 'ai-mentor' ? '#4f46e5' : '#6366f1',
                  fontWeight: 600,
                }}
              >
                <span>🤖</span> AI Mentor
              </button>
            </div>

            {/* Left Panel Content */}
            <div className="problem-left-content">
              {/* Description Tab Content */}
              {leftPanelTab === 'description' && (
                <>
                  {/* Problem Statement */}
                  <div className="problem-statement" style={{ marginBottom: '24px' }}>
                    {renderMarkdown(problem.problemStatement)}
                  </div>

                  {/* Constraints */}
                  {problem.constraintsText && (
                    <div style={{ marginBottom: '24px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Constraints:</h3>
                      <div className="problem-constraints">
                        {renderMarkdown(problem.constraintsText)}
                      </div>
                    </div>
                  )}

                  {/* Sample Input/Output */}
                  {(problem.sampleInput || problem.sampleOutput) && (
                    <div style={{ marginBottom: '24px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Example {problem.sampleInput ? '1' : ''}:</h3>
                      {problem.sampleInput && (
                        <div className="sample-io">
                          <strong>Input:</strong>
                          <pre className="code-block">{problem.sampleInput}</pre>
                        </div>
                      )}
                      {problem.sampleOutput && (
                        <div className="sample-io">
                          <strong>Output:</strong>
                          <pre className="code-block">{problem.sampleOutput}</pre>
                        </div>
                      )}
                      {problem.sampleExplanation && (
                        <div className="sample-explanation">
                          <strong>Explanation:</strong>
                          <p>{problem.sampleExplanation}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Hints Section */}
                  {hints.length > 0 && (
                    <div style={{ marginBottom: '24px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Hints:</h3>
                      <div className="hints-container">
                        {hints.map((hint) => (
                          <div key={hint.id} className="hint-item">
                            <button
                              className="hint-toggle"
                              onClick={() => toggleHint(hint.hintNumber)}
                            >
                              Hint {hint.hintNumber}
                              {hint.isPremium && <span className="premium-badge-small">Premium</span>}
                            </button>
                            {showHints.includes(hint.hintNumber) && (
                              <div className="hint-content">
                                {hint.hintText}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Related Problems */}
                  {relatedProblems.length > 0 && (
                    <div style={{ marginBottom: '24px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Related Problems:</h3>
                      <div className="related-problems">
                        {relatedProblems.map((related) => (
                          <Link
                            key={related.id}
                            to={`${ROUTES.PROBLEM_DETAIL}/${related.id}`}
                            className="related-problem-link"
                          >
                            {related.problemTitle}
                            <span className={`difficulty-badge-small ${getDifficultyColor(related.difficultyLevel)}`}>
                              {related.difficultyLevel}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Note Tab Content */}
              {leftPanelTab === 'note' && (
                <div className="problem-section">
                  <p>Take notes about this problem here...</p>
                </div>
              )}

              {/* Editorial Tab Content */}
              {leftPanelTab === 'editorial' && (
                <div className="problem-section">
                  {problem.editorial ? (
                    <div className="problem-statement">
                      {renderMarkdown(problem.editorial)}
                    </div>
                  ) : (
                    <p>No editorial available for this problem yet.</p>
                  )}
                </div>
              )}

              {/* Solutions Tab Content */}
              {leftPanelTab === 'solutions' && (
                <div className="problem-section">
                  <p>Community solutions will be displayed here...</p>
                </div>
              )}

              {/* Submissions Tab Content */}
              {leftPanelTab === 'submissions' && (
                <div className="problem-section">
                  {submissions.length > 0 ? (
                    <div className="submission-history-list">
                      {submissions.map((submission) => (
                        <div
                          key={submission.id}
                          className={`submission-history-item ${submission.id === currentSubmission?.id ? 'active' : ''}`}
                          onClick={() => {
                            setCurrentSubmission(submission);
                            submissionService.getTestResults(submission.id).then((res) => {
                              if (res.success && res.data) {
                                setTestResults(res.data);
                              }
                            });
                          }}
                        >
                          <div className="submission-history-header">
                            <span className="submission-time">
                              {new Date(submission.submittedAt).toLocaleString()}
                            </span>
                            <span className={`submission-status ${submission.submissionStatus}`}>
                              {submission.submissionStatus}
                            </span>
                          </div>
                          <div className="submission-history-meta">
                            <span>{submission.language}</span>
                            {submission.executionTime && (
                              <span>{submission.executionTime}ms</span>
                            )}
                            <span>
                              {submission.testCasesPassed}/{submission.totalTestCases} passed
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No submissions yet. Submit your solution to see it here.</p>
                  )}
                </div>
              )}

              {/* AI Mentor Tab Content */}
              {leftPanelTab === 'ai-mentor' && (
                <div className="problem-section" style={{ padding: 0 }}>
                  <AITutor
                    problemTitle={problem.problemTitle}
                    problemStatement={problem.problemStatement}
                    problemId={problem.id}
                    currentCode={code}
                    language={language}
                    acceptedSubmissionId={
                      submissions.find((s) => s.submissionStatus === 'accepted')?.id ||
                      (currentSubmission?.submissionStatus === 'accepted' ? currentSubmission.id : undefined)
                    }
                    failedAttemptsCount={
                      submissions.filter((s) => s.submissionStatus !== 'accepted').length
                    }
                    onExplainPassed={() => setIsExplainUnlocked(true)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Code Editor */}
          <div className="problem-right-panel">
            {/* Code Editor Header */}
            <div className="code-editor-header">
              <div className="language-selector">
                <select
                  className="language-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                >
                  <option value="Python">Python</option>
                  <option value="Java">Java</option>
                  <option value="C++">C++</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="Go">Go</option>
                  <option value="Rust">Rust</option>
                  <option value="C#">C#</option>
                </select>
              </div>
              <div className="code-editor-actions">
                <button
                  className="ai-assist-button"
                  onClick={() => setLeftPanelTab('ai-mentor')}
                  title="Ask AI Mentor to review your code or give a Socratic hint"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '6px 12px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginRight: '8px',
                  }}
                >
                  <span>✨</span> AI Assist
                </button>
                <button
                  className="run-button"
                  onClick={() => handleRun(code, language, customInput)}
                  disabled={isSubmitting}
                >
                  Run
                </button>
                <button
                  className="submit-button"
                  onClick={() => handleSubmit(code, language)}
                  disabled={isSubmitting || !isAuthenticated}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </div>

            {/* Code Editor Container */}
            <div className="code-editor-container">
              <div className="code-editor-wrapper">
                {!isAuthenticated ? (
                  <div className="editor-login-prompt" style={{ padding: '24px', textAlign: 'center' }}>
                    <p>You need to log in / sign up to run or submit</p>
                    <Link to={ROUTES.USERS_LOGIN}>
                      <Button variant="primary">Login</Button>
                    </Link>
                  </div>
                ) : practiceMode === 'interview' && !isExplainUnlocked && !aiAllowedInterview ? (
                  <div style={{ padding: '36px 24px', textAlign: 'center', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', margin: '20px' }}>
                    <h3 style={{ color: '#991b1b', margin: '0 0 10px 0', fontSize: '18px' }}>🎙️ Interview Mode: Explain Approach First</h3>
                    <p style={{ color: '#7f1d1d', fontSize: '13.5px', maxWidth: '500px', margin: '0 auto 20px auto', lineHeight: 1.5 }}>
                      In Interview Mode, candidate must articulate their approach, data structure choice, and complexity invariants in Explain Mode before coding.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => setLeftPanelTab('ai-mentor')}
                        style={{ padding: '9px 18px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}
                      >
                        📝 State Approach in AI Mentor
                      </button>
                      <button
                        onClick={() => setAiAllowedInterview(true)}
                        style={{ padding: '9px 18px', background: '#ffffff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}
                      >
                        ⚡ Unlock Editor (AI-Allowed Mode)
                      </button>
                    </div>
                  </div>
                ) : (
                  <CodeEditor
                    code={code}
                    language={language}
                    onChange={setCode}
                    onLanguageChange={setLanguage}
                    onSubmit={handleSubmit}
                    onRun={handleRun}
                    isSubmitting={isSubmitting}
                  />
                )}
              </div>
            </div>

            {/* Right Panel Tabs */}
            <div className="problem-right-tabs">
              <button
                className={`right-tab-button ${rightPanelTab === 'testcase' ? 'active' : ''}`}
                onClick={() => setRightPanelTab('testcase')}
              >
                Testcase
              </button>
              <button
                className={`right-tab-button ${rightPanelTab === 'testresult' ? 'active' : ''}`}
                onClick={() => setRightPanelTab('testresult')}
              >
                Test Result
              </button>
            </div>

            {/* Testcase/Test Result Panel */}
            <div className="test-panel">
              {rightPanelTab === 'testcase' && (
                <div>
                  <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
                    Custom testcase input (for Run button)
                  </p>
                  <textarea
                    className="testcase-input"
                    placeholder="Enter custom testcase input here..."
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                  />
                </div>
              )}
              {rightPanelTab === 'testresult' && (
                <div>
                  {currentSubmission ? (
                    <div className={`test-result ${currentSubmission.submissionStatus === 'accepted' ? 'success' : 'error'}`}>
                      <div style={{ fontWeight: 600, marginBottom: '8px' }}>
                        {currentSubmission.submissionStatus}
                      </div>
                      {currentSubmission.executionTime && (
                        <div className="test-result-info">
                          Runtime: {currentSubmission.executionTime}ms
                        </div>
                      )}
                      {!!currentSubmission.memoryUsed && (
                        <div className="test-result-info">
                          Memory: {currentSubmission.memoryUsed}MB
                        </div>
                      )}
                      {testResults.length > 0 && (
                        <div className="test-result-info" style={{ marginTop: '12px' }}>
                          Test Cases: {testResults.filter(t => t.executionStatus === 'passed').length}/{testResults.length} passed
                        </div>
                      )}
                    </div>
                  ) : customRunResult ? (
                    <div className={`test-result ${customRunResult.success ? 'success' : 'error'}`}>
                      <div style={{ fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {customRunResult.success ? '✓ Execution Successful' : '✗ Execution Failed'}
                        {customRunResult.status && (
                          <span style={{ fontSize: '12px', opacity: 0.7 }}>
                            ({customRunResult.status})
                          </span>
                        )}
                      </div>
                      {customRunResult.executionTime !== undefined && (
                        <div className="test-result-info">
                          Runtime: {customRunResult.executionTime}ms
                        </div>
                      )}
                      {customRunResult.output && (
                        <div style={{ marginTop: '12px' }}>
                          <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '13px' }}>Output:</div>
                          <pre style={{
                            whiteSpace: 'pre-wrap',
                            fontFamily: 'monospace',
                            fontSize: '13px',
                            background: 'rgba(0,0,0,0.05)',
                            padding: '8px',
                            borderRadius: '4px',
                            margin: 0
                          }}>
                            {customRunResult.output}
                          </pre>
                        </div>
                      )}
                      {customRunResult.error && (
                        <div style={{ marginTop: '12px' }}>
                          <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '13px', color: '#dc2626' }}>Error:</div>
                          <pre style={{
                            whiteSpace: 'pre-wrap',
                            fontFamily: 'monospace',
                            fontSize: '13px',
                            background: 'rgba(220,38,38,0.1)',
                            padding: '8px',
                            borderRadius: '4px',
                            margin: 0,
                            color: '#dc2626'
                          }}>
                            {customRunResult.error}
                          </pre>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ color: '#6b7280', fontSize: '13px' }}>
                      No test results yet. Run or submit your code to see results.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Legacy Tabs for Discussion, Videos, Visualization (below split view) */}
        <div className="problem-detail-content" style={{ maxWidth: '1200px', margin: '24px auto', padding: '0 24px' }}>
          <div className="problem-tabs">
            <button
              className={`tab-button ${activeTab === 'discussion' ? 'active' : ''}`}
              onClick={() => setActiveTab('discussion')}
            >
              Discussion
            </button>
            {videoSolutions.length > 0 && (
              <button
                className={`tab-button ${activeTab === 'videos' ? 'active' : ''}`}
                onClick={() => setActiveTab('videos')}
              >
                Video Solutions ({videoSolutions.length})
              </button>
            )}
            <button
              className={`tab-button ${activeTab === 'visualization' ? 'active' : ''}`}
              onClick={() => setActiveTab('visualization')}
            >
              Visualization
            </button>
          </div>

          {/* Code Editor Tab - Legacy (hidden, using split view instead) */}
          {activeTab === 'editor' && (
            <div className="problem-tab-content problem-editor-layout">
              {!isAuthenticated ? (
                <div className="editor-login-prompt">
                  <h2>Login Required</h2>
                  <p>Please login to access the code editor and submit solutions.</p>
                  <Link to={ROUTES.USERS_LOGIN}>
                    <Button variant="primary">Login</Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="editor-split-view">
                    {/* Problem Statement (Left) */}
                    <div className="editor-problem-panel">
                      <h3>Problem Statement</h3>
                      <div className="problem-statement-compact">
                        {renderMarkdown(problem.problemStatement)}
                      </div>
                      {problem.sampleInput && (
                        <div className="sample-io-compact">
                          <h4>Sample Input:</h4>
                          <pre>{problem.sampleInput}</pre>
                        </div>
                      )}
                      {problem.sampleOutput && (
                        <div className="sample-io-compact">
                          <h4>Sample Output:</h4>
                          <pre>{problem.sampleOutput}</pre>
                        </div>
                      )}
                    </div>

                    {/* Code Editor (Right) */}
                    <div className="editor-code-panel">
                      <CodeEditor
                        initialCode={code}
                        initialLanguage={language}
                        onSubmit={handleSubmit}
                        onRun={handleRun}
                        isSubmitting={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Execution Results */}
                  {(currentSubmission || customRunResult) && (
                    <ExecutionResult
                      submission={currentSubmission || undefined}
                      testResults={testResults}
                      customRunResult={customRunResult || undefined}
                    />
                  )}

                  {/* Submission History */}
                  {submissions.length > 0 && (
                    <div className="submission-history">
                      <h3>Submission History</h3>
                      <div className="submission-history-list">
                        {submissions.slice(0, 5).map((submission) => (
                          <div
                            key={submission.id}
                            className={`submission-history-item ${submission.id === currentSubmission?.id ? 'active' : ''}`}
                            onClick={() => {
                              setCurrentSubmission(submission);
                              submissionService.getTestResults(submission.id).then((res) => {
                                if (res.success && res.data) {
                                  setTestResults(res.data);
                                }
                              });
                            }}
                          >
                            <div className="submission-history-header">
                              <span className="submission-time">
                                {new Date(submission.submittedAt).toLocaleString()}
                              </span>
                              <span className={`submission-status ${submission.submissionStatus}`}>
                                {submission.submissionStatus}
                              </span>
                            </div>
                            <div className="submission-history-meta">
                              <span>{submission.language}</span>
                              {submission.executionTime && (
                                <span>{submission.executionTime}ms</span>
                              )}
                              <span>
                                {submission.testCasesPassed}/{submission.totalTestCases} passed
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Discussion Tab */}
          {activeTab === 'discussion' && (
            <div className="problem-tab-content">
              <div className="discussion-section">
                <div className="discussion-header">
                  <h2>Discussions</h2>
                  {isAuthenticated && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setShowDiscussionForm(!showDiscussionForm)}
                    >
                      {showDiscussionForm ? 'Cancel' : 'New Discussion'}
                    </Button>
                  )}
                </div>

                {showDiscussionForm && isAuthenticated && (
                  <DiscussionForm
                    problemId={problem.id}
                    onSubmit={handleCreateDiscussion}
                    onCancel={() => setShowDiscussionForm(false)}
                  />
                )}

                {!isAuthenticated && (
                  <div className="discussion-login-prompt">
                    <p>Please login to create discussions</p>
                    <Link to={ROUTES.USERS_LOGIN}>
                      <Button variant="primary" size="sm">Login</Button>
                    </Link>
                  </div>
                )}

                <div className="discussion-filters">
                  <div className="filter-group">
                    <label>Type:</label>
                    <select
                      value={discussionFilter}
                      onChange={(e) => setDiscussionFilter(e.target.value as DiscussionType | 'all')}
                      className="filter-select"
                    >
                      <option value="all">All</option>
                      <option value="question">Questions</option>
                      <option value="solution">Solutions</option>
                      <option value="hint">Hints</option>
                      <option value="clarification">Clarifications</option>
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>Sort by:</label>
                    <select
                      value={discussionSort}
                      onChange={(e) => setDiscussionSort(e.target.value as any)}
                      className="filter-select"
                    >
                      <option value="newest">Newest</option>
                      <option value="oldest">Oldest</option>
                      <option value="upvotes">Most Upvoted</option>
                      <option value="replies">Most Replies</option>
                    </select>
                  </div>
                </div>

                {isLoadingDiscussions ? (
                  <Loading text="Loading discussions..." />
                ) : discussions.length === 0 ? (
                  <div className="no-discussions">
                    <p>No discussions yet. Be the first to start a discussion!</p>
                  </div>
                ) : (
                  <div className="discussions-list">
                    {discussions.map((discussion) => (
                      <DiscussionCard
                        key={discussion.id}
                        discussion={discussion}
                        onVoteChange={fetchDiscussions}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Video Solutions Tab */}
          {activeTab === 'videos' && (
            <div className="problem-tab-content">
              {isLoadingVideos ? (
                <Loading text="Loading video solutions..." />
              ) : videoSolutions.length === 0 ? (
                <div className="no-videos">
                  <p>No video solutions available for this problem yet.</p>
                </div>
              ) : (
                <div className="video-solutions-tab">
                  {videoSolutions.map((video) => (
                    <div key={video.id} className="video-solution-card">
                      <div className="video-solution-header">
                        <h3>{video.videoTitle || 'Video Solution'}</h3>
                        {video.isPremium && (
                          <div className="video-premium-indicator">
                            <span className="premium-badge-small">Premium</span>
                          </div>
                        )}
                      </div>
                      {video.videoDescription && (
                        <p className="video-solution-description">{video.videoDescription}</p>
                      )}
                      <div className="video-solution-meta">
                        {video.videoDuration && (
                          <span>Duration: {Math.floor(video.videoDuration / 60)}:{(video.videoDuration % 60).toString().padStart(2, '0')}</span>
                        )}
                        {video.videoQuality && <span>Quality: {video.videoQuality}</span>}
                        <span>Views: {video.viewsCount}</span>
                      </div>
                      {video.isPremium && (!isAuthenticated || !user) ? (
                        <UpgradePrompt
                          title="Premium Video Solution"
                          message="This video solution is available for premium members only."
                          feature="video_solutions"
                        />
                      ) : (
                        <VideoPlayer
                          video={video}
                          onProgressUpdate={async (currentTime, watchedDuration) => {
                            if (isAuthenticated && user) {
                              try {
                                await systemService.updateVideoProgress(video.id, currentTime, watchedDuration);
                              } catch (err) {
                                // Silently fail
                              }
                            }
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Visualization Tab */}
          {activeTab === 'visualization' && (
            <div className="problem-tab-content">
              {!isAuthenticated ? (
                <div className="visualization-login-prompt">
                  <h2>Login Required</h2>
                  <p>Please login to access code visualization features.</p>
                  <Link to={ROUTES.USERS_LOGIN}>
                    <Button variant="primary">Login</Button>
                  </Link>
                </div>
              ) : (
                <div className="visualization-container">
                  <div className="visualization-header">
                    <h2>Code Visualization</h2>
                    <p>Visualize your code execution step-by-step and see data structures in action</p>
                  </div>
                  <div className="visualization-content">
                    <div className="visualization-panel">
                      <ExecutionTracer
                        code={code || '// Write code in the Code Editor tab to visualize execution'}
                        language={language}
                        input=""
                        onStepChange={(step) => {
                          setVisualizationStep(step.stepNumber);
                        }}
                      />
                    </div>
                    <div className="visualization-panel">
                      <DataStructureViewer
                        code={code || '// Write code in the Code Editor tab to visualize data structures'}
                        language={language}
                        currentStep={visualizationStep}
                        onStepChange={setVisualizationStep}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>


    </>
  );
};

export default ProblemDetail;

