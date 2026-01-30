/**
 * Contest Timer Component
 * 
 * Countdown timer for upcoming/live contests
 */

import React, { useState, useEffect } from 'react';
import { Contest } from '@/types/contests';
import './ContestTimer.css';

interface ContestTimerProps {
  contest: Contest;
  onContestStart?: () => void;
  onContestEnd?: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number; // milliseconds
}

const ContestTimer: React.FC<ContestTimerProps> = ({ contest, onContestStart, onContestEnd }) => {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date().getTime();
      const startTime = new Date(contest.startDate).getTime();
      const endTime = new Date(contest.endDate).getTime();

      if (now < startTime) {
        // Contest hasn't started yet
        const remaining = startTime - now;
        setTimeRemaining(calculateTimeRemaining(remaining));
        setIsLive(false);
        setHasEnded(false);
      } else if (now >= startTime && now < endTime) {
        // Contest is live
        const remaining = endTime - now;
        setTimeRemaining(calculateTimeRemaining(remaining));
        setIsLive(true);
        setHasEnded(false);
        if (onContestStart && !isLive) {
          onContestStart();
        }
      } else {
        // Contest has ended
        setTimeRemaining(null);
        setIsLive(false);
        setHasEnded(true);
        if (onContestEnd && !hasEnded) {
          onContestEnd();
        }
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [contest, onContestStart, onContestEnd, isLive, hasEnded]);

  const calculateTimeRemaining = (milliseconds: number): TimeRemaining => {
    const days = Math.floor(milliseconds / (1000 * 60 * 60 * 24));
    const hours = Math.floor((milliseconds % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);

    return {
      days,
      hours,
      minutes,
      seconds,
      total: milliseconds,
    };
  };

  if (hasEnded) {
    return (
      <div className="contest-timer ended">
        <div className="timer-label">Contest Ended</div>
        <div className="timer-message">This contest has concluded.</div>
      </div>
    );
  }

  if (!timeRemaining) {
    return null;
  }

  return (
    <div className={`contest-timer ${isLive ? 'live' : 'upcoming'}`}>
      <div className="timer-label">
        {isLive ? '⏱️ Contest Ends In' : '⏰ Contest Starts In'}
      </div>
      <div className="timer-display">
        {timeRemaining.days > 0 && (
          <div className="timer-unit">
            <span className="timer-value">{String(timeRemaining.days).padStart(2, '0')}</span>
            <span className="timer-label-small">Days</span>
          </div>
        )}
        <div className="timer-unit">
          <span className="timer-value">{String(timeRemaining.hours).padStart(2, '0')}</span>
          <span className="timer-label-small">Hours</span>
        </div>
        <div className="timer-unit">
          <span className="timer-value">{String(timeRemaining.minutes).padStart(2, '0')}</span>
          <span className="timer-label-small">Minutes</span>
        </div>
        <div className="timer-unit">
          <span className="timer-value">{String(timeRemaining.seconds).padStart(2, '0')}</span>
          <span className="timer-label-small">Seconds</span>
        </div>
      </div>
    </div>
  );
};

export default ContestTimer;



