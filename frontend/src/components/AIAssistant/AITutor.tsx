/**
 * AI Tutor & Socratic Mentor Component
 * 
 * Implements AI-Era Feature Spec:
 * - F1: Socratic Hint Ladder (Levels 1 to 4)
 * - F2: Explain Mode (Explain Before Code)
 * - F6: Complexity Measurement & Growth Curve
 * - F7: Interview Simulation
 */

import React, { useState } from 'react';
import {
  aiService,
  MentorMode,
  MentorResponse,
  ExplainApproachResponse,
  MeasureComplexityResponse,
} from '@/services/aiService';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import './AITutor.css';

interface AITutorProps {
  problemTitle: string;
  problemStatement?: string;
  problemId?: string;
  currentCode: string;
  language: string;
  acceptedSubmissionId?: string;
  failedAttemptsCount?: number;
  onExplainPassed?: () => void;
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  title?: string;
  content: string;
  mode?: MentorMode;
  provider?: string;
  complexity?: {
    time: string;
    space: string;
  };
  timestamp: Date;
}

export const AITutor: React.FC<AITutorProps> = ({
  problemTitle,
  problemStatement,
  problemId,
  currentCode,
  language,
  acceptedSubmissionId,
  failedAttemptsCount = 0,
  onExplainPassed,
}) => {
  const [activeTab, setActiveTab] = useState<'mentor' | 'ladder' | 'explain' | 'complexity' | 'adversarial' | 'interview'>('mentor');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      title: '👋 Welcome to AI Socratic Mentor!',
      content: `I am your AI Coding Tutor for **${problemTitle}**.\n\nIn the AI era, true mastery comes from understanding invariants, spotting edge cases, and designing optimal algorithms. I will **never give away the full code**, but I will guide your thinking.\n\nChoose an action above or explore the Hint Ladder, Explain Mode, or Complexity Measurement!`,
      provider: 'ai-mentor',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // F1: Socratic Hint Ladder State
  const [ladderLevel, setLadderLevel] = useState<number>(1);
  const [ladderHints, setLadderHints] = useState<Array<{ level: number; title: string; text: string }>>([]);

  // F2: Explain Mode State
  const [approachText, setApproachText] = useState('');
  const [dataStructure, setDataStructure] = useState('Hash Map & Array');
  const [estimatedTime, setEstimatedTime] = useState('O(N)');
  const [estimatedSpace, setEstimatedSpace] = useState('O(N)');
  const [explainResult, setExplainResult] = useState<ExplainApproachResponse | null>(null);

  // F6: Complexity Measurement State
  const [statedClass, setStatedClass] = useState('O(N)');
  const [complexityResult, setComplexityResult] = useState<MeasureComplexityResponse | null>(null);

  // F7: Interview Simulation State
  const [interviewStyle, setInterviewStyle] = useState<'friendly' | 'strict' | 'rapid-fire'>('friendly');
  const [interviewResult, setInterviewResult] = useState<any>(null);

  // F5: Adversarial Tests State
  const [advInput, setAdvInput] = useState('');
  const [advResults, setAdvResults] = useState<Array<{ input: string; isValuable: boolean; passedCorrectSolution: boolean; message: string }>>([]);

  // F3: Gated Post-Accept Review handler
  const handlePostAcceptReview = async () => {
    if (!problemId || isLoading) return;
    if (!acceptedSubmissionId) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'ai',
          title: '🔒 Post-Accept Review Locked (F3)',
          content:
            'Post-accept 5-dimension AI code review only unlocks after you achieve an **Accepted** submission for this problem. Submit a passing solution first!',
          provider: 'heuristic-engine',
          timestamp: new Date(),
        },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: 'user',
        content: 'Run 5-Dimension Post-Accept AI Code Review',
        mode: 'review',
        timestamp: new Date(),
      },
    ]);
    setIsLoading(true);
    try {
      const res = await aiService.reviewCode(currentCode, language, problemId, acceptedSubmissionId);
      if (res.success && res.data) {
        const rev = res.data;
        const suggestionsMd = (rev.suggestions || [])
          .map((s: any, idx: number) => `${idx + 1}. **${s.message}:** ${s.suggestion}`)
          .join('\n');
        const content = `**5-Dimension Scores:**\n- Quality: \`${rev.codeQualityScore}/100\` | Performance: \`${rev.performanceScore}/100\` | Readability: \`${rev.readabilityScore}/100\` | Best Practices: \`${rev.bestPracticesScore}/100\`\n\n**Socratic Improvements (No Code Rewrites):**\n${suggestionsMd || 'Great job — clean and idiomatic!'}`;
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'ai',
            title: `✅ Post-Accept Code Review: ${problemTitle}`,
            content,
            mode: 'review',
            provider: 'heuristic-engine',
            complexity: {
              time: rev.timeComplexity || 'O(N)',
              space: rev.spaceComplexity || 'O(N)',
            },
            timestamp: new Date(),
          },
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'ai',
          title: '🔒 Review Blocked',
          content: err?.message || 'Submission must be Accepted before post-accept review unlocks.',
          provider: 'heuristic-engine',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // F5: Submit Adversarial Test
  const handleAdversarialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemId || !advInput.trim() || isLoading || advResults.length >= 20) return;
    setIsLoading(true);
    try {
      const res = await aiService.submitAdversarialTest(problemId, advInput.trim());
      if (res.data) {
        setAdvResults((prev) => [
          {
            input: advInput.trim(),
            isValuable: Boolean(res.data.isValuable),
            passedCorrectSolution: Boolean(res.data.passedCorrectSolution),
            message: res.data.message || 'Evaluated',
          },
          ...prev,
        ]);
        setAdvInput('');
      }
    } catch (err: any) {
      setAdvResults((prev) => [
        {
          input: advInput.trim(),
          isValuable: false,
          passedCorrectSolution: false,
          message: err?.message || 'Evaluation error',
        },
        ...prev,
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Ask Mentor handler
  const handleAsk = async (mode: MentorMode, customPrompt?: string) => {
    if (isLoading) return;

    const userQuery = customPrompt || (
      mode === 'hint' ? `Give me a Socratic hint` :
      mode === 'review' ? 'Review my current code for bugs, Big-O, and edge cases' :
      mode === 'complexity' ? 'Analyze the Time & Space complexity of my solution' :
      mode === 'edge-cases' ? 'What adversarial edge cases could break my code?' :
      'Explain the algorithmic approach for this problem'
    );

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: userQuery,
      mode,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await aiService.askMentor({
        prompt: customPrompt,
        userCode: currentCode,
        language,
        problemId,
        problemTitle,
        problemStatement,
        mode,
        attemptCount: ladderLevel,
      });

      if (response.success && response.data) {
        const data: MentorResponse = response.data;
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          title: data.title,
          content: data.content,
          mode: data.mode,
          provider: data.provider,
          complexity: data.complexity,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, aiMessage]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'ai',
          title: '⚠️ Network Error',
          content: err?.message || 'Connection failed.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      setInputText('');
    }
  };

  // F1: Request Next Level Hint Ladder
  const handleRequestHintLevel = async (level: number) => {
    if (!problemId || isLoading) return;
    setIsLoading(true);

    try {
      const res = await aiService.generateHints(problemId, currentCode, level, level);
      if (res.success && res.data && res.data.length > 0) {
        const hintObj = res.data[res.data.length - 1];
        const levelTitles = [
          'Concept Anchor',
          'Invariant Hint',
          'Pseudocode Blueprint',
          'Edge-Case Alert',
        ];

        setLadderHints((prev) => [
          ...prev.filter((h) => h.level !== level),
          {
            level,
            title: `Level ${level}: ${levelTitles[level - 1]}`,
            text: hintObj.hint,
          },
        ]);
        setLadderLevel(Math.min(level + 1, 4));
      }
    } catch (e: any) {
      console.error('Failed to get hint ladder:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // F2: Submit Explain Mode
  const handleExplainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemId || !approachText.trim() || isLoading) return;
    setIsLoading(true);

    try {
      const res = await aiService.explainApproach({
        problemId,
        approachText,
        dataStructure,
        estimatedTime,
        estimatedSpace,
      });

      if (res.success && res.data) {
        setExplainResult(res.data);
        if (res.data.passed && onExplainPassed) {
          onExplainPassed();
        }
      }
    } catch (e) {
      console.error('Explain approach failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // F6: Measure Complexity
  const handleMeasureComplexity = async () => {
    if (!currentCode.trim() || isLoading) return;
    setIsLoading(true);

    try {
      const res = await aiService.measureComplexity({
        problemId,
        code: currentCode,
        language,
        statedClass,
      });

      if (res.success && res.data) {
        setComplexityResult(res.data);
      }
    } catch (e) {
      console.error('Measure complexity failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // F7: Simulate Interview
  const handleSimulateInterview = async () => {
    if (!problemId || isLoading) return;
    setIsLoading(true);

    try {
      const res = await aiService.simulateInterview(problemId, {
        style: interviewStyle,
        approach: approachText || 'Proposed algorithm',
        code: currentCode,
      });

      if (res.success && res.data) {
        setInterviewResult(res.data);
      }
    } catch (e) {
      console.error('Interview simulation failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="ai-tutor-container">
      {/* Feature Sub-Navigation */}
      <div className="ai-feature-tabs">
        <button
          className={`ai-sub-tab ${activeTab === 'mentor' ? 'active' : ''}`}
          onClick={() => setActiveTab('mentor')}
        >
          🤖 Socratic Mentor
        </button>
        <button
          className={`ai-sub-tab ${activeTab === 'ladder' ? 'active' : ''}`}
          onClick={() => setActiveTab('ladder')}
        >
          🪜 Hint Ladder
        </button>
        <button
          className={`ai-sub-tab ${activeTab === 'explain' ? 'active' : ''}`}
          onClick={() => setActiveTab('explain')}
        >
          📝 Explain Mode
        </button>
        <button
          className={`ai-sub-tab ${activeTab === 'complexity' ? 'active' : ''}`}
          onClick={() => setActiveTab('complexity')}
        >
          ⚡ Empirical Big-O
        </button>
        <button
          className={`ai-sub-tab ${activeTab === 'adversarial' ? 'active' : ''}`}
          onClick={() => setActiveTab('adversarial')}
        >
          🛡️ Adversarial Tests
        </button>
        <button
          className={`ai-sub-tab ${activeTab === 'interview' ? 'active' : ''}`}
          onClick={() => setActiveTab('interview')}
        >
          🎙️ Mock Interview
        </button>
      </div>

      {failedAttemptsCount >= 3 && (
        <div
          style={{
            background: '#fffbeb',
            borderBottom: '1px solid #fde68a',
            padding: '8px 14px',
            fontSize: '12px',
            color: '#92400e',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>💡 Stuck after {failedAttemptsCount} failed attempts? Try the next Socratic Hint tier!</span>
          <button
            type="button"
            onClick={() => setActiveTab('ladder')}
            style={{
              border: '1px solid #f59e0b',
              background: '#ffffff',
              color: '#b45309',
              borderRadius: '4px',
              padding: '2px 8px',
              fontSize: '11.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Open Hint Ladder
          </button>
        </div>
      )}

      {/* VIEW 1: Socratic Mentor (Chat & Quick Pills) */}
      {activeTab === 'mentor' && (
        <>
          <div className="ai-tutor-quick-bar">
            <button className="ai-pill-btn hint-pill" onClick={() => handleAsk('hint')} disabled={isLoading}>
              💡 Socratic Hint
            </button>
            <button
              className="ai-pill-btn review-pill"
              onClick={handlePostAcceptReview}
              disabled={isLoading}
              title={acceptedSubmissionId ? 'Run F3 5-dimension review on Accepted submission' : 'Unlocks after an Accepted submission'}
            >
              {acceptedSubmissionId ? '🔍 Post-Accept Review' : '🔒 Post-Accept Review'}
            </button>
            <button className="ai-pill-btn complexity-pill" onClick={() => handleAsk('complexity')} disabled={isLoading}>
              ⚡ Complexity
            </button>
            <button className="ai-pill-btn edge-case-pill" onClick={() => handleAsk('edge-cases')} disabled={isLoading}>
              🐞 Edge Cases
            </button>
            <button className="ai-pill-btn explain-pill" onClick={() => handleAsk('explain')} disabled={isLoading}>
              📖 Explain Logic
            </button>
          </div>

          <div className="ai-tutor-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-message ${msg.sender === 'user' ? 'user-msg' : 'ai-msg'}`}>
                <div className="ai-message-header">
                  <span className="ai-message-author">{msg.sender === 'user' ? '👤 You' : '🤖 AI Mentor'}</span>
                  {msg.provider && (
                    <span className={`ai-provider-badge ${msg.provider === 'gemini' ? 'gemini' : 'heuristic'}`}>
                      {msg.provider === 'gemini' ? '✨ Gemini AI' : '🧪 Heuristic Mock (Offline Fallback)'}
                    </span>
                  )}
                  {msg.sender === 'ai' && (
                    <button className="ai-copy-btn" onClick={() => handleCopy(msg.id, msg.content)}>
                      {copiedId === msg.id ? '✓ Copied' : '📋 Copy'}
                    </button>
                  )}
                </div>

                {msg.title && <h4 className="ai-message-title">{msg.title}</h4>}

                {msg.complexity && (
                  <div className="ai-complexity-tags">
                    <span className="complexity-badge time">⏳ Time: {msg.complexity.time}</span>
                    <span className="complexity-badge space">💾 Space: {msg.complexity.space}</span>
                  </div>
                )}

                <div className="ai-message-body">
                  <MarkdownRenderer content={msg.content} />
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="ai-message ai-msg ai-loading-indicator">
                <span className="ai-message-author">🤖 AI Mentor is analyzing...</span>
                <div className="ai-typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
          </div>

          <form
            className="ai-tutor-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              if (inputText.trim() && !isLoading) handleAsk('chat', inputText.trim());
            }}
          >
            <input
              type="text"
              className="ai-tutor-input"
              placeholder="Ask a question about your code or algorithmic approach..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
            />
            <button type="submit" className="ai-tutor-send-btn" disabled={!inputText.trim() || isLoading}>
              Ask
            </button>
          </form>
        </>
      )}

      {/* VIEW 2: F1 Socratic Hint Ladder */}
      {activeTab === 'ladder' && (
        <div className="hint-ladder-view">
          <div className="ladder-header">
            <h3>🪜 4-Tier Socratic Hint Ladder</h3>
            <p>Hints progress from conceptual nudges to edge-case alerts. Full working code is never revealed.</p>
          </div>

          <div className="ladder-steps">
            {[1, 2, 3, 4].map((lvl) => {
              const titles = ['Concept Anchor', 'Invariant Hint', 'Pseudocode Blueprint', 'Edge-Case Alert'];
              const hintForLvl = ladderHints.find((h) => h.level === lvl);
              const isUnlocked = !!hintForLvl;
              const isNext = lvl === ladderLevel;

              return (
                <div key={lvl} className={`ladder-card ${isUnlocked ? 'unlocked' : 'locked'}`}>
                  <div className="ladder-card-header">
                    <div className="ladder-badge">Level {lvl}</div>
                    <div className="ladder-title">{titles[lvl - 1]}</div>
                    {!isUnlocked && (
                      <button
                        className="ladder-unlock-btn"
                        onClick={() => handleRequestHintLevel(lvl)}
                        disabled={isLoading || !isNext}
                      >
                        {isNext ? '🔓 Request Hint' : '🔒 Locked'}
                      </button>
                    )}
                  </div>
                  {isUnlocked && (
                    <div className="ladder-body">
                      <MarkdownRenderer content={hintForLvl.text} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: F2 Explain Mode (Explain Before Code) */}
      {activeTab === 'explain' && (
        <div className="explain-mode-view">
          <div className="explain-header">
            <h3>📝 Explain Before Code (Interview Gate)</h3>
            <p>In the AI era, stating your architectural reasoning and complexity invariants precedes typing code.</p>
          </div>

          <form onSubmit={handleExplainSubmit} className="explain-form">
            <div className="form-group">
              <label>1. Algorithmic Approach & Invariant Idea:</label>
              <textarea
                className="explain-textarea"
                rows={4}
                placeholder="Explain in plain words: How will you traverse the input? What condition triggers a match or update?"
                value={approachText}
                onChange={(e) => setApproachText(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>2. Data Structure Choice:</label>
                <input
                  type="text"
                  className="explain-input"
                  placeholder="e.g. Hash Map, Two Pointers, Monotonic Stack"
                  value={dataStructure}
                  onChange={(e) => setDataStructure(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>3. Estimated Time:</label>
                <input
                  type="text"
                  className="explain-input"
                  placeholder="e.g. O(N) or O(N log N)"
                  value={estimatedTime}
                  onChange={(e) => setEstimatedTime(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>4. Estimated Space:</label>
                <input
                  type="text"
                  className="explain-input"
                  placeholder="e.g. O(1) or O(N)"
                  value={estimatedSpace}
                  onChange={(e) => setEstimatedSpace(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="explain-submit-btn" disabled={isLoading || !approachText.trim()}>
              {isLoading ? 'Evaluating...' : '🚀 Submit Approach for Evaluation'}
            </button>
          </form>

          {explainResult && (
            <div className={`explain-result-card ${explainResult.passed ? 'passed' : 'needs-work'}`}>
              <div className="result-header">
                <h4>{explainResult.passed ? '✅ Approach Approved (Editor Unlocked)' : '⚠️ Needs More Detail'}</h4>
                <div className="overall-score">Score: {explainResult.scores.overall} / 4.0</div>
              </div>

              <div className="rubric-grid">
                <div className="rubric-item">
                  <span>Clarity:</span>
                  <strong>{explainResult.scores.clarity}/4</strong>
                </div>
                <div className="rubric-item">
                  <span>Data Structure:</span>
                  <strong>{explainResult.scores.dataStructure}/4</strong>
                </div>
                <div className="rubric-item">
                  <span>Complexity:</span>
                  <strong>{explainResult.scores.complexity}/4</strong>
                </div>
                <div className="rubric-item">
                  <span>Edge Cases:</span>
                  <strong>{explainResult.scores.edgeCases}/4</strong>
                </div>
              </div>

              <p className="explain-feedback-text">{explainResult.feedback}</p>

              {explainResult.followUpQuestions.length > 0 && (
                <div className="follow-up-box">
                  <h5>Interviewer Follow-Up Questions:</h5>
                  <ul>
                    {explainResult.followUpQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* VIEW 4: F6 Empirical Complexity Measurement */}
      {activeTab === 'complexity' && (
        <div className="complexity-measure-view">
          <div className="complexity-header">
            <h3>⚡ Empirical Complexity Verification</h3>
            <p>Measure code execution scaling across inputs N=[100, 1000, 10000, 100000] to verify your stated Big-O.</p>
          </div>

          <div className="complexity-controls">
            <label>Your Stated Time Complexity:</label>
            <input
              type="text"
              className="stated-class-input"
              value={statedClass}
              onChange={(e) => setStatedClass(e.target.value)}
              placeholder="e.g. O(N) or O(N^2)"
            />
            <button
              className="measure-btn"
              onClick={handleMeasureComplexity}
              disabled={isLoading || !currentCode.trim()}
            >
              {isLoading ? 'Profiling...' : '📊 Run Empirical Scaling Profile'}
            </button>
          </div>

          {complexityResult && (
            <div className="complexity-results-card">
              <div className="verdict-banner">
                <span>Verdict: </span>
                <strong className={`verdict-tag ${complexityResult.verdict}`}>{complexityResult.verdict.toUpperCase()}</strong>
                <span className="measured-badge">Measured: {complexityResult.measuredClass}</span>
              </div>

              <table className="scaling-table">
                <thead>
                  <tr>
                    <th>Input Size (N)</th>
                    <th>Runtime (ms)</th>
                    <th>Scaling Behavior</th>
                  </tr>
                </thead>
                <tbody>
                  {complexityResult.sampleSizes.map((s, idx) => (
                    <tr key={idx}>
                      <td>N = {s.size.toLocaleString()}</td>
                      <td>{s.timeMs} ms</td>
                      <td>{idx === 0 ? 'Baseline' : `${(s.timeMs / (complexityResult.sampleSizes[0].timeMs || 0.01)).toFixed(1)}x`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <p className="complexity-explanation">{complexityResult.explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* VIEW 5: F5 Adversarial Test Writing */}
      {activeTab === 'adversarial' && (
        <div className="explain-mode-view">
          <div className="explain-header">
            <h3>🛡️ Adversarial Test Writing (F5)</h3>
            <p>
              Craft boundary inputs (up to 20 per problem) that pass valid reference solutions while breaking faulty naive code.
            </p>
          </div>

          <form onSubmit={handleAdversarialSubmit} className="explain-form">
            <div className="form-group">
              <label>Adversarial Test Input ({advResults.length}/20 submitted):</label>
              <textarea
                className="explain-textarea"
                rows={3}
                placeholder="e.g. Empty array, duplicate values, or max integer overflow boundary..."
                value={advInput}
                onChange={(e) => setAdvInput(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="explain-submit-btn"
              disabled={isLoading || !advInput.trim() || advResults.length >= 20}
            >
              {isLoading ? 'Running Reference Suite...' : '🧪 Validate Adversarial Test'}
            </button>
          </form>

          {advResults.length > 0 && (
            <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {advResults.map((item, idx) => (
                <div
                  key={idx}
                  className={`explain-result-card ${item.passedCorrectSolution ? 'passed' : 'needs-work'}`}
                  style={{ marginTop: 0 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: 700 }}>
                    <span>{item.isValuable ? '✅ Valuable Adversarial Test' : '⚠️ Rejected Invalid Test'}</span>
                    <span>{item.passedCorrectSolution ? 'Passes Optimal' : 'Fails Reference'}</span>
                  </div>
                  <div style={{ fontSize: '12px', fontFamily: 'monospace', margin: '6px 0', color: '#334155' }}>
                    Input: {item.input}
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569' }}>{item.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 6: F7 Interview Simulation */}
      {activeTab === 'interview' && (
        <div className="interview-sim-view">
          <div className="interview-header">
            <h3>🎙️ AI Interview Simulation</h3>
            <p>Practice explaining and defending your algorithmic solution under simulated interview pressure.</p>
          </div>

          <div className="interview-style-picker">
            <label>Interviewer Style:</label>
            <div className="style-buttons">
              {(['friendly', 'strict', 'rapid-fire'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`style-btn ${interviewStyle === st ? 'active' : ''}`}
                  onClick={() => setInterviewStyle(st)}
                >
                  {st === 'friendly' ? '🤝 Friendly' : st === 'strict' ? '🧐 Strict' : '⚡ Rapid-Fire'}
                </button>
              ))}
            </div>
            <button className="start-sim-btn" onClick={handleSimulateInterview} disabled={isLoading}>
              {isLoading ? 'Generating Questions...' : 'Start Interview Question Round'}
            </button>
          </div>

          {interviewResult && (
            <div className="interview-result-card">
              <h4>Feedback from Interviewer ({interviewResult.style}):</h4>
              <p className="interview-feedback-text">{interviewResult.interviewerFeedback}</p>

              <div className="interview-follow-ups">
                <h5>Follow-Up Probing Questions:</h5>
                <ol>
                  {interviewResult.followUps.map((q: string, i: number) => (
                    <li key={i}>{q}</li>
                  ))}
                </ol>
              </div>

              <div className="interview-rubric">
                <div className="rubric-tag">Clarity: {interviewResult.rubric.clarity}/4</div>
                <div className="rubric-tag">Correctness: {interviewResult.rubric.correctness}/4</div>
                <div className="rubric-tag">Complexity: {interviewResult.rubric.complexity}/4</div>
                <div className="rubric-tag">Time Management: {interviewResult.rubric.timeManagement}/4</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AITutor;
