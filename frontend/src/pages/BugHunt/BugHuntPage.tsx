/**
 * Bug Hunt Page (F4)
 * 
 * Students find and fix subtle bugs in AI-generated code snippets
 * by crafting adversarial test cases and naming root cause categories.
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/layout/Header';
import { aiService, BugHuntChallenge, BugHuntResult } from '@/services/aiService';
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
          if (res.data.length > 0) {
            setSelectedChallenge(res.data[0]);
            setFixedCode(res.data[0].buggy_code);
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
    setExplanation('');
    setSelectedCategory('off-by-one');
    setResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallenge || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await aiService.submitBugHuntAttempt(selectedChallenge.id, {
        adversarialInput,
        fixedCode,
        selectedCategory,
        explanation,
      });

      if (res.success && res.data) {
        setResult(res.data);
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

        <div className="bug-hunt-layout">
          {/* Sidebar - Challenges List */}
          <aside className="bug-hunt-sidebar">
            <h3>Challenges ({challenges.length})</h3>
            <div className="challenge-cards-list">
              {challenges.map((c) => (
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
                <pre className="code-pre">
                  <code>{selectedChallenge.buggy_code}</code>
                </pre>
              </div>

              {/* Submission Form */}
              <form onSubmit={handleSubmit} className="bug-hunt-form">
                {/* Step 1: Adversarial Input */}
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

                {/* Step 2: Fix Code */}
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

                {/* Step 3 & 4: Category & Explanation */}
                <div className="form-step-row">
                  <div className="form-step flex-1">
                    <label>
                      <span className="step-num">Step 3 (20%):</span> Vulnerability Category:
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
                      <span>Adversarial Input:</span>
                      <strong>{result.bugFoundScore} / 40</strong>
                    </div>
                    <div className="breakdown-card">
                      <span>Fixed Code Tests:</span>
                      <strong>{result.fixScore} / 40</strong>
                    </div>
                    <div className="breakdown-card">
                      <span>Category Accuracy:</span>
                      <strong>{result.categoryScore} / 20</strong>
                    </div>
                  </div>

                  <p className="result-feedback">{result.feedback}</p>
                  {result.bugFoundMessage && <p className="result-feedback">Input: {result.bugFoundMessage}</p>}
                  {result.fix?.error && <p className="result-feedback">Fix: {result.fix.error}</p>}
                  {result.fix && (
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
