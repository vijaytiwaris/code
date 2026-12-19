/**
 * Code Editor Component (Monaco Editor IDE)
 *
 * Full VS Code Monaco Editor with language selection, dark/light themes,
 * font-size controls, formatting, and Run/Submit actions.
 */

import React, { useState, useEffect, useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { SupportedLanguage } from '@/types/submissions';
import Button from '@/components/common/Button';
import './CodeEditor.css';

interface CodeEditorProps {
  code?: string;
  language?: SupportedLanguage;
  onChange?: (code: string) => void;
  onLanguageChange?: (language: SupportedLanguage) => void;
  initialCode?: string;
  initialLanguage?: SupportedLanguage;
  onSubmit?: (code: string, language: SupportedLanguage) => void;
  onRun?: (code: string, language: SupportedLanguage, input: string) => void;
  isSubmitting?: boolean;
  readOnly?: boolean;
}

const MONACO_LANGUAGE_MAP: Record<SupportedLanguage, string> = {
  Python: 'python',
  JavaScript: 'javascript',
  'C++': 'cpp',
  Java: 'java',
  Go: 'go',
  Rust: 'rust',
  'C#': 'csharp',
};

const CodeEditor: React.FC<CodeEditorProps> = ({
  code: controlledCode,
  language: controlledLanguage,
  onChange,
  onLanguageChange,
  initialCode = '',
  initialLanguage = 'Python',
  onSubmit,
  onRun,
  isSubmitting = false,
  readOnly = false,
}) => {
  const isControlled = controlledCode !== undefined;

  const [internalCode, setInternalCode] = useState(initialCode);
  const [internalLanguage, setInternalLanguage] = useState<SupportedLanguage>(initialLanguage);

  const code = isControlled ? controlledCode : internalCode;
  const language = isControlled ? (controlledLanguage || 'Python') : internalLanguage;

  const [customInput, setCustomInput] = useState('');
  const [fontSize, setFontSize] = useState(14);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  );
  const editorRef = useRef<any>(null);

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

  const languages: SupportedLanguage[] = ['Python', 'JavaScript', 'C++', 'Java', 'Go', 'Rust', 'C#'];

  const codeSnippets: Record<SupportedLanguage, string> = {
    Python: `def solve(nums, target=None):
    # Write your Python solution here
    pass`,
    JavaScript: `function solve(nums, target) {
    // Write your JavaScript solution here
}`,
    'C++': `class Solution {
public:
    void solve() {
        // Write your C++ solution here
    }
};`,
    Java: `class Solution {
    public void solve() {
        // Write your Java solution here
    }
}`,
    Go: `func solve() {
    // Write your Go solution here
}`,
    Rust: `fn solve() {
    // Write your Rust solution here
}`,
    'C#': `public class Solution {
    public void Solve() {
        // Write your C# solution here
    }
}`,
  };

  const handleEditorDidMount: OnMount = (editor) => {
    editorRef.current = editor;
  };

  const handleLanguageChange = (newLanguage: SupportedLanguage) => {
    if (isControlled) {
      onLanguageChange?.(newLanguage);
    } else {
      setInternalLanguage(newLanguage);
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
    if (editorRef.current) {
      editorRef.current.getAction('editor.action.formatDocument')?.run();
    }
    const formatted = code
      .split('\n')
      .map((line) => line.trimEnd())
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
            <label>Font:</label>
            <input
              type="range"
              min="12"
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
            <option value="dark">Dark</option>
            <option value="light">Light</option>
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

      {/* Monaco IDE Container */}
      <div className="code-editor-container" style={{ minHeight: '420px', height: '100%' }}>
        <Editor
          height="100%"
          min-height="420px"
          language={MONACO_LANGUAGE_MAP[language] || 'python'}
          value={code}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          onChange={(val) => handleCodeChange(val ?? '')}
          onMount={handleEditorDidMount}
          options={{
            fontSize,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'on',
            readOnly,
            padding: { top: 12, bottom: 12 },
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            renderLineHighlight: 'all',
          }}
        />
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
