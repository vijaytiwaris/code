/**
 * AI Tutor & Socratic Mentor Component
 * 
 * Provides interactive Socratic hints, code reviews, complexity analysis,
 * and adversarial edge-case testing for students solving problems.
 */

import React, { useState } from 'react';
import { aiService, MentorMode, MentorResponse } from '@/services/aiService';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import './AITutor.css';

interface AITutorProps {
  problemTitle: string;
  problemStatement?: string;
  problemId?: string;
  currentCode: string;
  language: string;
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
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      title: '👋 Welcome to AI Socratic Mentor!',
      content: `I am your AI Coding Tutor for **${problemTitle}**.\n\nIn the AI era, true mastery comes from understanding invariants, spotting edge cases, and designing optimal algorithms. I will **never give away the full code**, but I will guide your thinking.\n\nChoose an action above or type your question below!`,
      provider: 'ai-mentor',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attemptCount, setAttemptCount] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAsk = async (mode: MentorMode, customPrompt?: string) => {
    if (isLoading) return;

    const userQuery = customPrompt || (
      mode === 'hint' ? `Give me a Socratic hint (Level ${attemptCount})` :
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
        attemptCount,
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
        if (mode === 'hint') {
          setAttemptCount((prev) => prev + 1);
        }
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          title: '⚠️ Response Error',
          content: 'Unable to generate response from AI Tutor. Please try again.',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (err: any) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        title: '⚠️ Network Error',
        content: err?.message || 'Connection failed. Please check your network or server status.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setInputText('');
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="ai-tutor-container">
      {/* Quick Action Bar */}
      <div className="ai-tutor-quick-bar">
        <button
          className="ai-pill-btn hint-pill"
          onClick={() => handleAsk('hint')}
          disabled={isLoading}
          title="Get guided Socratic questions without spoiling code"
        >
          💡 Socratic Hint
        </button>
        <button
          className="ai-pill-btn review-pill"
          onClick={() => handleAsk('review')}
          disabled={isLoading}
          title="Review currently typed code in editor"
        >
          🔍 Code Review
        </button>
        <button
          className="ai-pill-btn complexity-pill"
          onClick={() => handleAsk('complexity')}
          disabled={isLoading}
          title="Analyze Big-O Time & Space complexity"
        >
          ⚡ Complexity
        </button>
        <button
          className="ai-pill-btn edge-case-pill"
          onClick={() => handleAsk('edge-cases')}
          disabled={isLoading}
          title="Discover boundary tests that could fail"
        >
          🐞 Edge Cases
        </button>
        <button
          className="ai-pill-btn explain-pill"
          onClick={() => handleAsk('explain')}
          disabled={isLoading}
          title="Explain the conceptual architecture"
        >
          📖 Explain Logic
        </button>
      </div>

      {/* Chat Messages Stream */}
      <div className="ai-tutor-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`ai-message ${msg.sender === 'user' ? 'user-msg' : 'ai-msg'}`}>
            <div className="ai-message-header">
              <span className="ai-message-author">
                {msg.sender === 'user' ? '👤 You' : '🤖 AI Mentor'}
              </span>
              {msg.provider && (
                <span className={`ai-provider-badge ${msg.provider === 'gemini' ? 'gemini' : 'heuristic'}`}>
                  {msg.provider === 'gemini' ? '✨ Gemini AI' : '⚡ Smart Engine'}
                </span>
              )}
              {msg.sender === 'ai' && (
                <button
                  className="ai-copy-btn"
                  onClick={() => handleCopy(msg.id, msg.content)}
                  title="Copy text"
                >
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

      {/* Input Bar */}
      <form
        className="ai-tutor-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          if (inputText.trim() && !isLoading) {
            handleAsk('chat', inputText.trim());
          }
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
        <button
          type="submit"
          className="ai-tutor-send-btn"
          disabled={!inputText.trim() || isLoading}
        >
          Ask
        </button>
      </form>
    </div>
  );
};

export default AITutor;
