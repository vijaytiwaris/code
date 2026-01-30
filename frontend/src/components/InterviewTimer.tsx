/**
 * Interview Timer Component
 * 
 * Countdown timer for mock interviews
 */

import React, { useState, useEffect } from 'react';
import './InterviewTimer.css';

interface InterviewTimerProps {
  durationMinutes: number;
  startTime: Date | null;
  onTimeUp?: () => void;
  warningThreshold?: number; // Minutes remaining to show warning
}

const InterviewTimer: React.FC<InterviewTimerProps> = ({
  durationMinutes,
  startTime,
  onTimeUp,
  warningThreshold = 5,
}) => {
  const [timeRemaining, setTimeRemaining] = useState<number>(durationMinutes * 60); // in seconds
  const [isWarning, setIsWarning] = useState(false);

  useEffect(() => {
    if (!startTime) {
      setTimeRemaining(durationMinutes * 60);
      return;
    }

    const interval = setInterval(() => {
      const now = new Date();
      const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      const remaining = Math.max(0, durationMinutes * 60 - elapsed);

      setTimeRemaining(remaining);

      // Check warning threshold
      const minutesRemaining = remaining / 60;
      setIsWarning(minutesRemaining <= warningThreshold && minutesRemaining > 0);

      // Check if time is up
      if (remaining === 0 && onTimeUp) {
        onTimeUp();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, durationMinutes, warningThreshold, onTimeUp]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = (): number => {
    if (!startTime) return 100;
    return (timeRemaining / (durationMinutes * 60)) * 100;
  };

  return (
    <div className={`interview-timer ${isWarning ? 'warning' : ''} ${timeRemaining === 0 ? 'expired' : ''}`}>
      <div className="timer-display">
        <div className="timer-time">{formatTime(timeRemaining)}</div>
        {isWarning && timeRemaining > 0 && (
          <div className="timer-warning">Time running out!</div>
        )}
        {timeRemaining === 0 && (
          <div className="timer-expired">Time's up!</div>
        )}
      </div>
      <div className="timer-progress">
        <div
          className="timer-progress-bar"
          style={{ width: `${getProgress()}%` }}
        />
      </div>
    </div>
  );
};

export default InterviewTimer;



