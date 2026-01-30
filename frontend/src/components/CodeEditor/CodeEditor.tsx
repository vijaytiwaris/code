/**
 * Code Editor Component
 * 
 * Code editor with language selection, syntax highlighting, and submission
 * 
 * NOTE: For full Monaco Editor integration, install @monaco-editor/react
 * For now, using a textarea-based editor with basic features
 */

import React, { useState, useEffect, useRef } from 'react';
import { SupportedLanguage } from '@/types/submissions';
import Button from '@/components/common/Button';
import './CodeEditor.css';

interface CodeEditorProps {
  // Controlled mode props
  code?: string;
  language?: SupportedLanguage;
  onChange?: (code: string) => void;
  onLanguageChange?: (language: SupportedLanguage) => void;
  // Uncontrolled mode props
  initialCode?: string;
  initialLanguage?: SupportedLanguage;
  // Action callbacks
  onSubmit?: (code: string, language: SupportedLanguage) => void;
  onRun?: (code: string, language: SupportedLanguage, input: string) => void;
  isSubmitting?: boolean;
  readOnly?: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({
  // Controlled mode
  code: controlledCode,
  language: controlledLanguage,
  onChange,
  onLanguageChange,
  // Uncontrolled mode
  initialCode = '',
  initialLanguage = 'Python',
  // Actions
  onSubmit,
  onRun,
  isSubmitting = false,
  readOnly = false,
}) => {
  // Determine if we're in controlled or uncontrolled mode
  const isControlled = controlledCode !== undefined;
  
  // Internal state for uncontrolled mode
  const [internalCode, setInternalCode] = useState(initialCode);
  const [internalLanguage, setInternalLanguage] = useState<SupportedLanguage>(initialLanguage);
  
  // Use controlled values if provided, otherwise use internal state
  const code = isControlled ? controlledCode : internalCode;
  const language = isControlled ? (controlledLanguage || 'Python') : internalLanguage;
  
  const [customInput, setCustomInput] = useState('');
  const [fontSize, setFontSize] = useState(14);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Update internal state when initial values change (uncontrolled mode only)
  useEffect(() => {
    if (!isControlled) {
      setInternalCode(initialCode);
    }
  }, [initialCode, isControlled]);

  useEffect(() => {
    if (!isControlled) {
      setInternalLanguage(initialLanguage);
    }
  }, [initialLanguage, isControlled]);

  const languages: SupportedLanguage[] = ['Python', 'Java', 'C++', 'JavaScript', 'Go', 'Rust', 'C#'];

  const codeSnippets: Record<SupportedLanguage, string> = {
    Python: `def solution():
    # Write your code here
    pass`,
    Java: `class Solution {
    public void solution() {
        // Write your code here
    }
}`,
    'C++': `class Solution {
public:
    void solution() {
        // Write your code here
    }
};`,
    JavaScript: `function solution() {
    // Write your code here
}`,
    Go: `func solution() {
    // Write your code here
}`,
    Rust: `fn solution() {
    // Write your code here
}`,
    'C#': `public class Solution {
    public void solution() {
        // Write your code here
    }
}`,
  };

  const handleLanguageChange = (newLanguage: SupportedLanguage) => {
    if (isControlled) {
      onLanguageChange?.(newLanguage);
    } else {
      setInternalLanguage(newLanguage);
      // Optionally load template for new language
      if (!code.trim()) {
        if (onChange) {
          onChange(codeSnippets[newLanguage]);
        } else {
          setInternalCode(codeSnippets[newLanguage]);
        }
      }
    }
  };
  
  const handleCodeChange = (newCode: string) => {
    if (isControlled) {
      onChange?.(newCode);
    } else {
      setInternalCode(newCode);
    }
  };

  const handleSubmit = () => {
    if (onSubmit && code.trim()) {
      onSubmit(code, language);
    }
  };

  const handleRun = () => {
    if (onRun && code.trim()) {
      onRun(code, language, customInput);
    }
  };

  const handleFormat = () => {
    // Basic formatting - in production, use proper formatters
    const formatted = code
      .split('\n')
      .map(line => line.trimEnd())
      .join('\n');
    handleCodeChange(formatted);
  };

  const handleReset = () => {
    handleCodeChange(codeSnippets[language]);
    setCustomInput('');
  };

  return (
    <div className={`code-editor ${theme}`}>
      {/* Toolbar */}
      <div className="code-editor-toolbar">
        <div className="toolbar-left">
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value as SupportedLanguage)}
            className="language-select"
            disabled={readOnly}
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <div className="font-size-control">
            <label>Font Size:</label>
            <input
              type="range"
              min="10"
              max="20"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="font-size-slider"
            />
            <span>{fontSize}px</span>
          </div>

          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
            className="theme-select"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>

        <div className="toolbar-right">
          {!readOnly && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleFormat}
                disabled={!code.trim()}
              >
                Format
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={!code.trim()}
              >
                Reset
              </Button>
              {onRun && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRun}
                  disabled={!code.trim() || isSubmitting}
                >
                  Run
                </Button>
              )}
              {onSubmit && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmit}
                  disabled={!code.trim() || isSubmitting}
                  loading={isSubmitting}
                >
                  Submit
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="code-editor-container">
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => handleCodeChange(e.target.value)}
          className="code-editor-textarea"
          style={{
            fontSize: `${fontSize}px`,
            fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, "source-code-pro", monospace',
          }}
          placeholder={`Enter your ${language} code here...`}
          readOnly={readOnly}
          spellCheck={false}
        />
        <div className="line-numbers">
          {code.split('\n').map((_, index) => (
            <div key={index} className="line-number">
              {index + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Custom Input (for testing) */}
      {onRun && !readOnly && (
        <div className="code-editor-input">
          <label>Custom Input (for testing):</label>
          <textarea
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="input-textarea"
            placeholder="Enter test input here..."
            rows={3}
          />
        </div>
      )}

      {/* Code Statistics */}
      <div className="code-editor-stats">
        <span>Lines: {code.split('\n').length}</span>
        <span>Characters: {code.length}</span>
        <span>Language: {language}</span>
      </div>
    </div>
  );
};

export default CodeEditor;

