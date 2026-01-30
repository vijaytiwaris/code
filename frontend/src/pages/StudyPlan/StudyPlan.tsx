/**
 * Study Plan Page
 * 
 * Display daily practice plan, weekly goals, progress tracking, and reminder settings
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { recommendationService } from '@/services/recommendationService';
import { DailyPlan, StudyPlan as StudyPlanType } from '@/types/recommendations';
import Layout from '@/components/layout/Layout';
import ProblemCard from '@/components/ProblemCard';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './StudyPlan.css';

const StudyPlan: React.FC = () => {
  const [dailyPlan, setDailyPlan] = useState<DailyPlan | null>(null);
  const [studyPlan, setStudyPlan] = useState<StudyPlanType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(false);
  const [reminderTime, setReminderTime] = useState<string>('09:00');

  useEffect(() => {
    loadStudyPlan();
  }, []);

  const loadStudyPlan = async () => {
    try {
      setLoading(true);
      const [dailyRes, studyRes] = await Promise.all([
        recommendationService.getDailyPlan(),
        recommendationService.generateStudyPlan(),
      ]);

      if (dailyRes.success && dailyRes.data) {
        setDailyPlan(dailyRes.data);
      }
      if (studyRes.success && studyRes.data) {
        setStudyPlan(studyRes.data);
      }
    } catch (error: any) {
      toast.error('Failed to load study plan');
      console.error('Load study plan error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleReminder = () => {
    setReminderEnabled(!reminderEnabled);
    // In production, save to backend
    toast.success(`Reminders ${!reminderEnabled ? 'enabled' : 'disabled'}`);
  };

  if (loading) {
    return (
      <Layout>
        <div className="study-plan-loading">Loading study plan...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Helmet>
        <title>Study Plan - LeetCode</title>
        <meta name="description" content="Your personalized study plan" />
      </Helmet>

      <div className="study-plan-page">
        <div className="study-plan-header">
          <h1>My Study Plan</h1>
          <p>Your personalized practice schedule</p>
        </div>

        {dailyPlan && (
          <div className="daily-plan-section">
            <div className="daily-plan-header">
              <h2>Today's Plan</h2>
              <div className="daily-plan-date">
                {new Date(dailyPlan.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>

            <div className="daily-plan-stats">
              <div className="daily-stat">
                <span className="stat-label">Problems</span>
                <span className="stat-value">{dailyPlan.totalProblems}</span>
              </div>
              <div className="daily-stat">
                <span className="stat-label">Estimated Time</span>
                <span className="stat-value">{dailyPlan.estimatedTime} min</span>
              </div>
              <div className="daily-stat">
                <span className="stat-label">Topics</span>
                <span className="stat-value">{dailyPlan.topics.length}</span>
              </div>
            </div>

            <div className="daily-difficulty-breakdown">
              <h3>Difficulty Breakdown</h3>
              <div className="difficulty-breakdown-grid">
                <div className="difficulty-item">
                  <span className="difficulty-label">Easy</span>
                  <span className="difficulty-count">{dailyPlan.difficultyBreakdown.Easy}</span>
                </div>
                <div className="difficulty-item">
                  <span className="difficulty-label">Medium</span>
                  <span className="difficulty-count">{dailyPlan.difficultyBreakdown.Medium}</span>
                </div>
                <div className="difficulty-item">
                  <span className="difficulty-label">Hard</span>
                  <span className="difficulty-count">{dailyPlan.difficultyBreakdown.Hard}</span>
                </div>
              </div>
            </div>

            <div className="daily-problems-list">
              <h3>Today's Problems</h3>
              <div className="daily-problems-grid">
                {dailyPlan.problems.map((planProblem) => (
                  <div key={planProblem.problemId} className="daily-problem-item">
                    <ProblemCard problem={planProblem.problem} />
                    {planProblem.completedAt && (
                      <div className="problem-completed-badge">✓ Completed</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {studyPlan && (
          <div className="study-plan-section">
            <div className="study-plan-overview">
              <h2>Study Plan Overview</h2>
              <div className="study-plan-progress">
                <div className="study-plan-progress-bar">
                  <div
                    className="study-plan-progress-fill"
                    style={{ width: `${studyPlan.completionPercentage}%` }}
                  />
                </div>
                <div className="study-plan-progress-text">
                  {studyPlan.problemsCompleted} / {studyPlan.totalProblems} problems completed
                  ({studyPlan.completionPercentage.toFixed(1)}%)
                </div>
              </div>
              <div className="study-plan-dates">
                <span>Start: {new Date(studyPlan.startDate).toLocaleDateString()}</span>
                <span>End: {new Date(studyPlan.endDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        )}

        <div className="reminder-settings-section">
          <h2>Reminder Settings</h2>
          <div className="reminder-settings">
            <label className="reminder-toggle">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={handleToggleReminder}
              />
              <span>Enable daily practice reminders</span>
            </label>
            {reminderEnabled && (
              <div className="reminder-time">
                <label>Reminder Time:</label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="time-input"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StudyPlan;

