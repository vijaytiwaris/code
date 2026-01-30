/**
 * Execution Tracer Component
 * 
 * Step-by-step algorithm execution with play/pause/step controls,
 * speed adjustment, variable watch window, and call stack visualization
 */

import React, { useState, useEffect, useRef } from 'react';
import { ExecutionTrace, ExecutionStep, VariableState, CallStackFrame } from '@/types/codeVisualization';
import { codeVisualizationService } from '@/services/codeVisualizationService';
import Button from '@/components/common/Button';
import './ExecutionTracer.css';

interface ExecutionTracerProps {
  code: string;
  language: string;
  input?: string;
  onStepChange?: (step: ExecutionStep) => void;
}

const ExecutionTracer: React.FC<ExecutionTracerProps> = ({
  code,
  language,
  input = '',
  onStepChange,
}) => {
  const [trace, setTrace] = useState<ExecutionTrace | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1); // 1x, 2x, 0.5x, etc.
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (code && language) {
      loadTrace();
    }
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [code, language, input]);

  useEffect(() => {
    if (isPlaying && trace) {
      playIntervalRef.current = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= trace.steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          const nextStep = prev + 1;
          if (onStepChange && trace.steps[nextStep]) {
            onStepChange(trace.steps[nextStep]);
          }
          return nextStep;
        });
      }, 1000 / speed); // Adjust interval based on speed

      return () => {
        if (playIntervalRef.current) {
          clearInterval(playIntervalRef.current);
        }
      };
    }
  }, [isPlaying, speed, trace]);

  const loadTrace = async () => {
    setIsLoading(true);
    try {
      const response = await codeVisualizationService.generateExecutionTrace(code, language, input);
      if (response.success && response.data) {
        setTrace(response.data);
        setCurrentStep(0);
        if (onStepChange && response.data.steps[0]) {
          onStepChange(response.data.steps[0]);
        }
      }
    } catch (error: any) {
      console.error('Failed to load execution trace:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlay = () => {
    if (!trace) return;
    if (currentStep >= trace.steps.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleStepForward = () => {
    if (!trace || currentStep >= trace.steps.length - 1) return;
    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    if (onStepChange && trace.steps[nextStep]) {
      onStepChange(trace.steps[nextStep]);
    }
  };

  const handleStepBackward = () => {
    if (currentStep <= 0) return;
    const prevStep = currentStep - 1;
    setCurrentStep(prevStep);
    if (onStepChange && trace && trace.steps[prevStep]) {
      onStepChange(trace.steps[prevStep]);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setIsPlaying(false);
    if (onStepChange && trace && trace.steps[0]) {
      onStepChange(trace.steps[0]);
    }
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
  };

  const formatValue = (value: any): string => {
    if (Array.isArray(value)) {
      return `[${value.join(', ')}]`;
    }
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return String(value);
  };

  if (isLoading) {
    return <div className="execution-tracer-loading">Loading execution trace...</div>;
  }

  if (!trace) {
    return <div className="execution-tracer-empty">No execution trace available</div>;
  }

  const step = trace.steps[currentStep];

  return (
    <div className="execution-tracer">
      <div className="execution-tracer-header">
        <h3>Execution Tracer</h3>
        <div className="execution-tracer-info">
          <span>Step {currentStep + 1} of {trace.totalSteps}</span>
          <span>Time: {trace.executionTime}ms</span>
          <span>Memory: {trace.memoryUsage} bytes</span>
        </div>
      </div>

      <div className="execution-tracer-controls">
        <div className="execution-tracer-buttons">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleReset}
            disabled={currentStep === 0}
          >
            ⏮ Reset
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleStepBackward}
            disabled={currentStep === 0}
          >
            ⏪ Step Back
          </Button>
          {isPlaying ? (
            <Button variant="primary" size="sm" onClick={handlePause}>
              ⏸ Pause
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={handlePlay}>
              ▶ Play
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleStepForward}
            disabled={currentStep >= trace.steps.length - 1}
          >
            ⏩ Step Forward
          </Button>
        </div>

        <div className="execution-tracer-speed">
          <label>Speed:</label>
          <select value={speed} onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}>
            <option value={0.25}>0.25x</option>
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
          </select>
        </div>
      </div>

      <div className="execution-tracer-content">
        <div className="execution-tracer-main">
          <div className="execution-tracer-code">
            <h4>Current Line ({step.lineNumber})</h4>
            <pre className="execution-tracer-line">{step.code}</pre>
            {step.output && (
              <div className="execution-tracer-output">
                <strong>Output:</strong> {step.output}
              </div>
            )}
            {step.error && (
              <div className="execution-tracer-error">
                <strong>Error:</strong> {step.error}
              </div>
            )}
          </div>

          <div className="execution-tracer-variables">
            <h4>Variables</h4>
            <div className="variables-list">
              {step.variables.length === 0 ? (
                <div className="no-variables">No variables in this step</div>
              ) : (
                step.variables.map((variable, index) => (
                  <div key={index} className="variable-item">
                    <div className="variable-name">{variable.name}</div>
                    <div className="variable-value">{formatValue(variable.value)}</div>
                    <div className="variable-meta">
                      <span className="variable-type">{variable.type}</span>
                      <span className="variable-scope">{variable.scope}</span>
                      <span className="variable-line">Line {variable.lineNumber}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="execution-tracer-sidebar">
          <div className="execution-tracer-callstack">
            <h4>Call Stack</h4>
            <div className="callstack-list">
              {step.callStack.length === 0 ? (
                <div className="no-callstack">No function calls</div>
              ) : (
                step.callStack.map((frame, index) => (
                  <div key={index} className="callstack-frame">
                    <div className="callstack-function">{frame.functionName}</div>
                    <div className="callstack-line">Line {frame.lineNumber}</div>
                    {frame.variables.length > 0 && (
                      <div className="callstack-variables">
                        {frame.variables.map((v, i) => (
                          <div key={i} className="callstack-variable">
                            {v.name} = {formatValue(v.value)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="execution-tracer-steps">
            <h4>Steps</h4>
            <div className="steps-list">
              {trace.steps.map((s, index) => (
                <div
                  key={index}
                  className={`step-item ${index === currentStep ? 'active' : ''}`}
                  onClick={() => {
                    setCurrentStep(index);
                    if (onStepChange) {
                      onStepChange(s);
                    }
                  }}
                >
                  <div className="step-number">Step {s.stepNumber}</div>
                  <div className="step-line">Line {s.lineNumber}</div>
                  <div className="step-code">{s.code.substring(0, 40)}...</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutionTracer;



