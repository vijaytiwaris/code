/**
 * Streak Calendar Component
 * 
 * GitHub-style activity calendar showing daily practice streak
 */

import React, { useMemo } from 'react';
import './StreakCalendar.css';

interface StreakCalendarProps {
  currentStreak: number;
  lastPracticeDate: string | null;
  days?: number; // Number of days to show (default: 365)
}

const StreakCalendar: React.FC<StreakCalendarProps> = ({
  currentStreak,
  lastPracticeDate,
  days = 365,
}) => {
  const calendarData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const data: Array<{ date: Date; count: number }> = [];
    
    // Generate dates for the past N days
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      data.push({ date, count: 0 });
    }

    // Mark practice days
    if (lastPracticeDate) {
      const lastPractice = new Date(lastPracticeDate);
      lastPractice.setHours(0, 0, 0, 0);
      
      // Mark consecutive days from last practice
      let streakDays = currentStreak;
      for (let i = 0; i < streakDays && i < days; i++) {
        const checkDate = new Date(lastPractice);
        checkDate.setDate(checkDate.getDate() - i);
        
        const dayIndex = data.findIndex(
          (d) => d.date.getTime() === checkDate.getTime()
        );
        
        if (dayIndex >= 0) {
          // Assign intensity based on position in streak
          // More recent days have higher intensity
          data[dayIndex].count = Math.max(1, Math.min(4, streakDays - i));
        }
      }
    }

    return data;
  }, [currentStreak, lastPracticeDate, days]);

  const getIntensityClass = (count: number): string => {
    if (count === 0) return 'intensity-0';
    if (count === 1) return 'intensity-1';
    if (count === 2) return 'intensity-2';
    if (count === 3) return 'intensity-3';
    return 'intensity-4';
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Group by weeks
  const weeks: Array<Array<{ date: Date; count: number }>> = [];
  let currentWeek: Array<{ date: Date; count: number }> = [];

  calendarData.forEach((day, index) => {
    const dayOfWeek = day.date.getDay();
    
    // Start new week on Sunday or first day
    if (dayOfWeek === 0 || index === 0) {
      if (currentWeek.length > 0) {
        weeks.push(currentWeek);
      }
      currentWeek = [];
    }
    
    currentWeek.push(day);
  });
  
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  return (
    <div className="streak-calendar">
      <div className="calendar-header">
        <h3>Practice Calendar</h3>
        <div className="streak-info">
          <span className="streak-count">{currentStreak} day streak 🔥</span>
        </div>
      </div>
      
      <div className="calendar-container">
        <div className="calendar-grid">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="calendar-week">
              {week.map((day, dayIndex) => (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={`calendar-day ${getIntensityClass(day.count)}`}
                  title={formatDate(day.date)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="calendar-legend">
        <span>Less</span>
        <div className="legend-squares">
          <div className="legend-square intensity-0" />
          <div className="legend-square intensity-1" />
          <div className="legend-square intensity-2" />
          <div className="legend-square intensity-3" />
          <div className="legend-square intensity-4" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
};

export default StreakCalendar;



