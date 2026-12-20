/**
 * Bug Hunt Page (F4)
 * 
 * Students find and fix subtle bugs in AI-generated code snippets
 * by crafting adversarial test cases and naming root cause categories.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/layout/Header';
import { aiService, BugHuntChallenge, BugHuntResult, BugHuntSkillProfile } from '@/services/aiService';
import { hiringService } from '@/services/hiringService';
import { ROUTES } from '@/constants/routes';
import Loading from '@/components/common/Loading';
import './BugHuntPage.css';

const DEFAULT_CATEGORY_OPTIONS: [string, string][] = [
  ['off-by-one', 'Off-by-One Boundary Condition'],
  ['overflow', 'Integer / Precision Overflow'],
  ['empty-input', 'Empty / Null Input Crash'],
  ['wrong-data-structure', 'Wrong Data Structure (Quadratic TLE)'],
  ['stale-state', 'Stale State / Shared Mutable State'],
  ['type-coercion', 'Sorting / Type Coercion'],
  ['scope-capture', 'Closure / Variable Capture'],
  ['shallow-copy', 'Shallow vs Deep Copy'],
  ['float-precision', 'Floating Point Precision'],
  ['iterator-invalidation', 'Mutation During Iteration'],
  ['async-concurrency', 'Async / Concurrency'],
  ['generator-exhaustion', 'Generator / Iterator Exhaustion'],
  ['sparse-array', 'Sparse Array / delete'],
];

export const BugHuntPage: React.FC = () => {
  const [challenges, setChallenges] = useState<BugHuntChallenge[]>([]);
  const [selectedChallenge, setSelectedChallenge] = useState<BugHuntChallenge | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [adversarialInput, setAdversarialInput] = useState('');
  const [fixedCode, setFixedCode] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('off-by-one');
  const [explanation, setExplanation] = useState('');
  const [result, setResult] = useState<BugHuntResult | null>(null);

  const [selectedLines, setSelectedLines] = useState<number[]>([]);

  // Company exam mode: /bug-hunt?exam=<id>&challenge=<id>
  const [searchParams] = useSearchParams();
  const examId = searchParams.get('exam');
  const challengeParam = searchParams.get('challenge');
  const [examChallengeIds, setExamChallengeIds] = useState<string[] | null>(null);

  // Process signals (advisory flags for reviewers; never a penalty)
  const openedAt = useRef(Date.now());
  const pasteCount = useRef(0);
  const tabHidden = useRef(0);

  const [skills, setSkills] = useState<BugHuntSkillProfile | null>(null);
  const loadSkills = () =>
    aiService
      .getBugHuntSkills()
      .then((res) => res.success && res.data && setSkills(res.data))
      .catch(() => undefined); // not signed in: no profile

  useEffect(() => {
    loadSkills();
  }, []);

  useEffect(() => {
    if (!examId) return;
    hiringService
      .getExamPlay(examId)
      .then((res) => res.success && res.data && setExamChallengeIds(res.data.bugHunt.map((b) => b.challengeId)))
      .catch(() => setExamChallengeIds([]));
  }, [examId]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== 'hidden') return;
      tabHidden.current += 1;
      if (examId) hiringService.reportExamEvent(examId, 'tab_hidden').catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [examId]);

  const onPaste = () => {
    pasteCount.current += 1;
    if (examId) hiringService.reportExamEvent(examId, 'paste').catch(() => undefined);
  };

  const resetProcess = () => {
    openedAt.current = Date.now();
    pasteCount.current = 0;
    tabHidden.current = 0;
  };
  const [categoryOptions, setCategoryOptions] = useState<[string, string][]>(DEFAULT_CATEGORY_OPTIONS);

  useEffect(() => {
    aiService
      .getBugHuntCategories()
      .then((res) => {
        if (res.success && res.data?.length) setCategoryOptions(res.data.map((c) => [c.value, c.label]));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        const res = await aiService.getBugHuntChallenges();
        if (res.success && res.data) {
          setChallenges(res.data);
          const first = res.data.find((c) => c.id === challengeParam) || res.data[0];
          if (first) {
            setSelectedChallenge(first);
            setFixedCode(first.buggy_code);
            resetProcess();
          }
        }
      } catch (err) {
        console.error('Failed to fetch Bug Hunt challenges:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChallenges();
  }, []);

  const handleSelectChallenge = (ch: BugHuntChallenge) => {
    setSelectedChallenge(ch);
    setFixedCode(ch.buggy_code);
    setAdversarialInput('');
    setSelectedLines([]);
    setExplanation('');
    setSelectedCategory('off-by-one');
    setResult(null);
    resetProcess();
  };

  const isReview = selectedChallenge?.kind === 'review';
  const visibleChallenges = examChallengeIds ? challenges.filter((c) => examChallengeIds.includes(c.id)) : challenges;

  const toggleLine = (n: number) =>
    setSelectedLines((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallenge || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await aiService.submitBugHuntAttempt(
        selectedChallenge.id,
        {
          ...(isReview
            ? { adversarialInput: '', fixedCode: '', selectedLines, selectedCategory, explanation }
            : { adversarialInput, fixedCode, selectedCategory, explanation }),
          contestId: examId || undefined,
          process: {
            secondsSpent: Math.round((Date.now() - openedAt.current) / 1000),
            pasteCount: pasteCount.current,
            tabHidden: tabHidden.current,
          },
        }
      );

      if (res.success && res.data) {
        setResult(res.data);
        if (res.data.isSuccessful) loadSkills();
      }
    } catch (err) {
      console.error('Submit attempt failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loading size="lg" text="Loading Bug Hunt Challenges..." />
      </div>
    );
  }

  return (
    <div className="bug-hunt-page-wrapper">
      <Helmet>
        <title>Bug Hunt Mode - AI-Era Coding Practice</title>
      </Helmet>
      <Header />

      <main className="bug-hunt-main">
        {/* Banner */}
        <section className="bug-hunt-hero">
          <h1>🎯 Bug Hunt Mode: Adversarial Debugging</h1>
          <p>
            In the AI era, 70% of software engineering involves evaluating, auditing, and fixing AI-generated code.
            Can you break the code with an adversarial test case, fix the root cause, and categorize the bug?
          </p>
        </section>

        {examId && (
          <div className="bug-hunt-exam-banner" role="status">
            Company exam mode: only the exam&apos;s challenges are listed and your attempts count towards the exam.{' '}
            <Link to={`${ROUTES.EXAM_PLAY}/${examId}`}>Back to the exam</Link>
          </div>
        )}

        {skills && skills.categories.some((c) => c.tried > 0) && (
          <section className="bug-hunt-skills" aria-label="Your Bug Hunt skills">
            <h3>
              Your skills ({skills.summary.solved}/{skills.summary.total} solved)
            </h3>
            <div className="skill-bars">
              {skills.categories
                .filter((c) => c.tried > 0)
                .map((c) => (
                  <div key={c.category} className={`skill-row ${c.level}`} title={`${c.solved}/${c.total} solved, ${c.attempts} attempts`}>
                    <span className="skill-label">{c.label}</span>
                    <span className="skill-track">
                      <span className="skill-fill" style={{ width: `${Math.round((c.solved / c.total) * 100)}%` }} />
                    </span>
                    <span className="skill-count">
                      {c.solved}/{c.total}
                    </span>
                  </div>
                ))}
            </div>
            {skills.summary.needsWork.length > 0 && <p className="skill-hint">Practice next: {skills.summary.needsWork.join(', ')}</p>}
          </section>
        )}

        <div className="bug-hunt-layout">
          {/* Sidebar - Challenges List */}
          <aside className="bug-hunt-sidebar">
            <h3>Challenges ({visibleChallenges.length})</h3>
            <div className="challenge-cards-list">
              {visibleChallenges.map((c) => (
                <div
                  key={c.id}
                  className={`challenge-card-item ${selectedChallenge?.id === c.id ? 'active' : ''}`}
                  onClick={() => handleSelectChallenge(c)}
                >
                  <div className="card-top">
                    <span className={`diff-pill ${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                    <span className="lang-pill">{c.language}</span>
                  </div>
                  <h4>{c.title}</h4>
                  <p>{c.description.substring(0, 75)}...</p>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Challenge Workspace */}
          {selectedChallenge ? (
            <div className="bug-hunt-workspace">
              <div className="workspace-header">
                <h2>{selectedChallenge.title}</h2>
                <p className="challenge-desc">{selectedChallenge.description}</p>
              </div>

              {/* Buggy Code Display */}
              <div className="code-view-box">
                <div className="box-header">
                  <span>🤖 AI-Generated Code (Contains a subtle edge-case flaw)</span>
                  <span className="lang-tag">{selectedChallenge.language}</span>
                </div>
                {isReview ? (
                  <div className="code-pre review-lines" role="group" aria-label="Select the faulty lines">
                    {selectedChallenge.buggy_code.split('\n').map((line, i) => {
                      const n = i + 1;
                      const on = selectedLines.includes(n);
                      return (
                        <button
                          type="button"
                          key={n}
                          className={`review-line${on ? ' selected' : ''}`}
                          aria-pressed={on}
                          onClick={() => toggleLine(n)}
                        >
                          <span className="review-line-no">{n}</span>
                          <code>{line || ' '}</code>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <pre className="code-pre">
                    <code>{selectedChallenge.buggy_code}</code>
                  </pre>
                )}
              </div>

              {/* Submission Form */}
              <form onSubmit={handleSubmit} onPaste={onPaste} className="bug-hunt-form">
                {isReview && (
                  <div className="form-step">
                    <label>
                      <span className="step-num">Step 1 (70%):</span> Click every line that is faulty (
                      {selectedLines.length} selected)
                    </label>
                    <small className="step-hint">Wrong lines cost points, so only mark lines you can justify.</small>
                  </div>
                )}
                {/* Step 1: Adversarial Input */}
                {!isReview && (
                <div className="form-step">
                  <label>
                    <span className="step-num">Step 1 (40%):</span> Write a call that breaks this code:
                  </label>
                  <small className="step-hint">
                    A real call to <code>{selectedChallenge.fn_name || 'the function'}(...)</code>, e.g.{' '}
                    <code>{selectedChallenge.fn_name || 'fn'}([5], 5)</code>. It scores only if the original code returns a
                    different result from the correct solution.
                  </small>
                  <input
                    type="text"
                    className="step-input"
                    placeholder={`${selectedChallenge.fn_name || 'fn'}(...)`}
                    value={adversarialInput}
                    onChange={(e) => setAdversarialInput(e.target.value)}
                    required
                  />
                </div>

                )}

                {/* Step 2: Fix Code */}
                {!isReview && (
                <div className="form-step">
                  <label>
                    <span className="step-num">Step 2 (40%):</span> Refactor & Fix the Code:
                  </label>
                  <textarea
                    className="step-textarea"
                    rows={8}
                    value={fixedCode}
                    onChange={(e) => setFixedCode(e.target.value)}
                    required
                  />
                </div>

                )}

                {/* Step 3 & 4: Category & Explanation */}
                <div className="form-step-row">
                  <div className="form-step flex-1">
                    <label>
                      <span className="step-num">Step {isReview ? 2 : 3} ({isReview ? 30 : 20}%):</span> Vulnerability Category:
                    </label>
                    <select
                      className="step-select"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                      {categoryOptions.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-step flex-2">
                    <label>
                      <span className="step-num">Step 4:</span> Root Cause Explanation:
                    </label>
                    <input
                      type="text"
                      className="step-input"
                      placeholder="Why does the original bug happen in one or two sentences?"
                      value={explanation}
                      onChange={(e) => setExplanation(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="submit-attempt-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Evaluating Testbed...' : '🚀 Submit Adversarial Fix & Verify'}
                </button>
              </form>

              {/* Result Banner */}
              {result && (
                <div className={`attempt-result-card ${result.isSuccessful ? 'success' : 'failed'}`}>
                  <div className="result-score-banner">
                    <h3>{result.isSuccessful ? '🎉 Bug Hunt Solved!' : '⚠️ Attempt Failed'}</h3>
                    <div className="score-badge">Total Score: {result.score} / 100</div>
                  </div>

                  <div className="score-breakdown-grid">
                    <div className="breakdown-card">
                      <span>{isReview ? 'Faulty Lines:' : 'Adversarial Input:'}</span>
                      <strong>{result.bugFoundScore} / {isReview ? 70 : 40}</strong>
                    </div>
                    {!isReview && (
                      <div className="breakdown-card">
                        <span>Fixed Code Tests:</span>
                        <strong>{result.fixScore} / 40</strong>
                      </div>
                    )}
                    <div className="breakdown-card">
                      <span>Category Accuracy:</span>
                      <strong>{result.categoryScore} / {isReview ? 30 : 20}</strong>
                    </div>
                  </div>

                  <p className="result-feedback">{result.feedback}</p>
                  {(result.pointsAwarded || result.examCredit) ? (
                    <p className="result-feedback">
                      {result.pointsAwarded ? `+${result.pointsAwarded} profile points. ` : ''}
                      {result.examCredit ? `+${result.examCredit} exam points.` : ''}
                    </p>
                  ) : null}
                  {result.review && (
                    <p className="result-feedback">
                      Faulty lines found: {result.review.linesFound} / {result.review.linesTotal}
                      {result.review.wrongLines > 0 ? ` (${result.review.wrongLines} wrong)` : ''}
                    </p>
                  )}
                  {result.review?.reasons &&
                    Object.entries(result.review.reasons).map(([line, why]) => (
                      <p key={line} className="result-feedback">
                        Line {line}: {why}
                      </p>
                    ))}
                  {result.bugFoundMessage && <p className="result-feedback">Input: {result.bugFoundMessage}</p>}
                  {result.fix?.error && <p className="result-feedback">Fix: {result.fix.error}</p>}
                  {result.fix && !isReview && (
                    <p className="result-feedback">
                      Tests passed: {result.fix.passed} / {result.fix.total}
                    </p>
                  )}
                  {result.fix?.failedSamples?.map((f, i) => (
                    <pre key={i} className="code-pre">
                      <code>
                        {f.input}
                        {'\n'}expected {f.expected}
                        {'\n'}got      {f.actual}
                      </code>
                    </pre>
                  ))}
                  {result.staticFindings && result.staticFindings.length > 0 && (
                    <div className="result-feedback">
                      <strong>Safety check on your fix:</strong>
                      <ul>
                        {result.staticFindings.map((f, i) => (
                          <li key={i}>
                            [{f.severity}] line {f.line}: {f.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {result.explanationResult && result.explanationResult.source !== 'none' && (
                    <p className="result-feedback">
                      Explanation: {result.explanationResult.score}/100
                      {result.explanationResult.source === 'rubric' ? ' (basic check)' : ''} — {result.explanationResult.feedback}
                    </p>
                  )}
                  {result.tip && <p className="result-feedback">How to spot this next time: {result.tip}</p>}
                  {!result.isSuccessful && result.categoryScore === 0 && (
                    <p className="result-feedback">The selected category is not the real root cause.</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="no-challenge-selected">Select a challenge from the left to start.</div>
          )}
        </div>
      </main>
    </div>
  );
};

export default BugHuntPage;
