/**
 * Gamification Profile Page
 * 
 * Displays user gamification data: points, level, streak, badges, learning goals
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { gamificationService } from '@/services/gamificationService';
import { UserGamification, UserBadge, UserLearningGoal, LevelName } from '@/types/gamification';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import BadgeCard from '@/components/BadgeCard';
import StreakCalendar from '@/components/StreakCalendar';
import toast from 'react-hot-toast';
import './Profile.css';

const GamificationProfile: React.FC = () => {
  const [gamification, setGamification] = useState<UserGamification | null>(null);
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [goals, setGoals] = useState<UserLearningGoal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [gamificationResponse, badgesResponse, goalsResponse] = await Promise.all([
        gamificationService.getGamificationData(),
        gamificationService.getBadges(),
        gamificationService.getLearningGoals(),
      ]);

      if (gamificationResponse.success && gamificationResponse.data) {
        setGamification(gamificationResponse.data);
      }

      if (badgesResponse.success && badgesResponse.data) {
        setBadges(badgesResponse.data);
      }

      if (goalsResponse.success && goalsResponse.data) {
        setGoals(goalsResponse.data);
      }
    } catch (error: any) {
      toast.error('Failed to load gamification data');
    } finally {
      setIsLoading(false);
    }
  };

  const getLevelColor = (level: LevelName): string => {
    const colors: Record<LevelName, string> = {
      Bronze: '#cd7f32',
      Silver: '#c0c0c0',
      Gold: '#ffd700',
      Platinum: '#00d4ff',
      Diamond: '#b9f2ff',
      Master: '#ff6b6b',
    };
    return colors[level] || '#666';
  };

  const getProgressPercentage = (): number => {
    if (!gamification) return 0;
    const total = gamification.experiencePointsToNextLevel + gamification.experiencePoints;
    if (total === 0) return 0;
    return (gamification.experiencePoints / total) * 100;
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="gamification-profile-container">
          <div className="loading">Loading gamification data...</div>
        </div>
        <Footer />
      </>
    );
  }

  if (!gamification) {
    return (
      <>
        <Header />
        <div className="gamification-profile-container">
          <div className="error">No gamification data found</div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Gamification Profile - LeetCode</title>
        <meta name="description" content="Your gamification profile with points, badges, and achievements" />
      </Helmet>

      <Header />

      <div className="gamification-profile-container">
        <div className="profile-header">
          <h1>Gamification Profile</h1>
        </div>

        {/* Stats Overview */}
        <div className="stats-grid">
          <div className="stat-card points-card">
            <div className="stat-label">Total Points</div>
            <div className="stat-value">{gamification.totalPoints.toLocaleString()}</div>
          </div>

          <div className="stat-card level-card" style={{ borderColor: getLevelColor(gamification.levelName) }}>
            <div className="stat-label">Level</div>
            <div className="stat-value" style={{ color: getLevelColor(gamification.levelName) }}>
              {gamification.levelName} ({gamification.currentLevel})
            </div>
            <div className="level-progress">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${getProgressPercentage()}%`,
                    backgroundColor: getLevelColor(gamification.levelName),
                  }}
                />
              </div>
              <div className="progress-text">
                {gamification.experiencePoints} / {gamification.experiencePoints + gamification.experiencePointsToNextLevel} XP
              </div>
            </div>
          </div>

          <div className="stat-card streak-card">
            <div className="stat-label">Current Streak</div>
            <div className="stat-value">🔥 {gamification.currentStreak} days</div>
            <div className="stat-subtext">Longest: {gamification.longestStreak} days</div>
          </div>

          <div className="stat-card problems-card">
            <div className="stat-label">Problems Solved</div>
            <div className="stat-value">{gamification.problemsSolved}</div>
          </div>

          <div className="stat-card contests-card">
            <div className="stat-label">Contests</div>
            <div className="stat-value">
              {gamification.contestsParticipated} participated
              {gamification.contestsWon > 0 && `, ${gamification.contestsWon} won`}
            </div>
          </div>
        </div>

        {/* Streak Calendar */}
        <div className="section">
          <StreakCalendar
            currentStreak={gamification.currentStreak}
            lastPracticeDate={gamification.lastPracticeDate}
            days={365}
          />
        </div>

        {/* Badges */}
        <div className="section">
          <h2>Badges ({badges.length})</h2>
          {badges.length === 0 ? (
            <div className="empty-state">No badges earned yet. Keep practicing!</div>
          ) : (
            <div className="badges-grid">
              {badges.map((badge) => (
                <BadgeCard key={badge.id} badge={badge} size="md" />
              ))}
            </div>
          )}
        </div>

        {/* Learning Goals */}
        <div className="section">
          <h2>Learning Goals</h2>
          {goals.length === 0 ? (
            <div className="empty-state">No learning goals set. Create one to get started!</div>
          ) : (
            <div className="goals-list">
              {goals.map((goal) => {
                const progress = (goal.currentValue / goal.targetValue) * 100;
                return (
                  <div key={goal.id} className="goal-card">
                    <div className="goal-header">
                      <h3>{goal.goalTitle}</h3>
                      <span className={`goal-status goal-status-${goal.status}`}>
                        {goal.status}
                      </span>
                    </div>
                    {goal.goalDescription && (
                      <p className="goal-description">{goal.goalDescription}</p>
                    )}
                    <div className="goal-progress">
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${Math.min(100, progress)}%` }}
                        />
                      </div>
                      <div className="progress-text">
                        {goal.currentValue} / {goal.targetValue} {goal.unit}
                        {progress >= 100 && ' ✓'}
                      </div>
                    </div>
                    <div className="goal-meta">
                      <span>Type: {goal.goalType}</span>
                      {goal.endDate && (
                        <span>Deadline: {new Date(goal.endDate).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default GamificationProfile;



