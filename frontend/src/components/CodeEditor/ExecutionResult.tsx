/**
 * Execution Result Component
 * 
 * Displays code execution results, test case results, and errors
 */

import React from 'react';
import { Submission, SubmissionTestResult, SubmissionStatus } from '@/types/submissions';
import './ExecutionResult.css';

interface ExecutionResultProps {
  submission?: Submission;
  testResults?: SubmissionTestResult[];
  customRunResult?: {
    output?: string;
    error?: string;
    executionTime?: number;
  };
}

const ExecutionResult: React.FC<ExecutionResultProps> = ({
  submission,
  testResults = [],
  customRunResult,
}) => {
  const getStatusColor = (status: SubmissionStatus | string) => {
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

  const getStatusText = (status: SubmissionStatus | string) => {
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

  // Show custom run result if available
  if (customRunResult && !submission) {
    return (
      <div className="execution-result">
        <div className="result-header">
          <h3>Execution Result</h3>
        </div>
        <div className="result-content">
          {customRunResult.error ? (
            <div className="result-error">
              <h4>Error:</h4>
              <pre>{customRunResult.error}</pre>
            </div>
          ) : (
            <div className="result-output">
              <h4>Output:</h4>
              <pre>{customRunResult.output || '(no output)'}</pre>
            </div>
          )}
          {customRunResult.executionTime && (
            <div className="result-metrics">
              <span>Execution Time: {customRunResult.executionTime}ms</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!submission) {
    return null;
  }

  return (
    <div className="execution-result">
      <div className="result-header">
        <h3>Submission Result</h3>
        <span className={`status-badge ${getStatusColor(submission.submissionStatus)}`}>
          {getStatusText(submission.submissionStatus)}
        </span>
      </div>

      <div className="result-content">
        {/* Summary */}
        <div className="result-summary">
          <div className="summary-item">
            <span className="summary-label">Test Cases:</span>
            <span className="summary-value">
              {submission.testCasesPassed} / {submission.totalTestCases} passed
            </span>
          </div>
          {submission.executionTime && (
            <div className="summary-item">
              <span className="summary-label">Execution Time:</span>
              <span className="summary-value">{submission.executionTime}ms</span>
            </div>
          )}
          {submission.memoryUsed && (
            <div className="summary-item">
              <span className="summary-label">Memory Used:</span>
              <span className="summary-value">{submission.memoryUsed} KB</span>
            </div>
          )}
          {submission.isBestSubmission && (
            <div className="summary-item">
              <span className="summary-badge-best">⭐ Best Submission</span>
            </div>
          )}
        </div>

        {/* Error Message */}
        {submission.errorMessage && (
          <div className="result-error">
            <h4>Error:</h4>
            <pre>{submission.errorMessage}</pre>
          </div>
        )}

        {/* Test Case Results */}
        {testResults.length > 0 && (
          <div className="test-results">
            <h4>Test Case Results:</h4>
            <div className="test-results-list">
              {testResults.map((result, index) => (
                <div key={result.id || index} className={`test-result-item ${result.executionStatus === 'passed' ? 'passed' : 'failed'}`}>
                  <div className="test-result-header">
                    <span className="test-case-number">Test Case {index + 1}</span>
                    <span className={`test-status ${result.executionStatus}`}>
                      {result.executionStatus === 'passed' ? '✓ Passed' : '✗ Failed'}
                    </span>
                  </div>
                  {result.executionTime && (
                    <div className="test-result-metrics">
                      <span>Time: {result.executionTime}ms</span>
                      {result.memoryUsed && <span>Memory: {result.memoryUsed} KB</span>}
                    </div>
                  )}
                  {result.errorMessage && (
                    <div className="test-result-error">
                      <pre>{result.errorMessage}</pre>
                    </div>
                  )}
                  {result.actualOutput && result.executionStatus === 'failed' && (
                    <div className="test-result-diff">
                      <div className="diff-item">
                        <span className="diff-label">Expected:</span>
                        <pre>{result.actualOutput}</pre>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExecutionResult;



