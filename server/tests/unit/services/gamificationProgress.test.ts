// Unit tests for progress rewards: points per difficulty and once-per-day streak.

import { gamificationService } from '@/services/gamificationService';
import { userGamificationRepository } from '@/repositories/userGamificationRepository';

jest.mock('@/repositories/userGamificationRepository');
jest.mock('@/repositories/userBadgeRepository');
jest.mock('@/utils/logger');

const repo = userGamificationRepository as jest.Mocked<typeof userGamificationRepository>;

const baseGamification = {
  userId: 'u1',
  totalPoints: 0,
  currentLevel: 1,
  levelName: 'Bronze',
  experiencePoints: 0,
  experiencePointsToNextLevel: 1000,
  currentStreak: 0,
  longestStreak: 0,
  problemsSolved: 0,
  contestsParticipated: 0,
  contestsWon: 0,
  lastPracticeDate: null,
} as any;

describe('gamification progress', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    repo.getByUserId.mockResolvedValue({ ...baseGamification });
    repo.createOrUpdate.mockResolvedValue({ ...baseGamification });
    repo.addPoints.mockResolvedValue({ ...baseGamification });
    repo.updateStreak.mockResolvedValue({ ...baseGamification, currentStreak: 1 });
  });

  it.each([
    ['Easy', 10],
    ['Medium', 20],
    ['Hard', 30],
    ['Expert', 40],
  ] as const)('awards %s problems %i points', async (difficulty, expected) => {
    const points = await gamificationService.awardPointsForProblem('u1', difficulty);
    expect(points).toBe(expected);
    expect(repo.addPoints).toHaveBeenCalledWith('u1', expected);
  });

  it('updates the streak when the user has not practiced today', async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    repo.getByUserId.mockResolvedValue({ ...baseGamification, lastPracticeDate: yesterday });

    await gamificationService.recordPracticeDay('u1');

    expect(repo.updateStreak).toHaveBeenCalledWith('u1');
  });

  it('does not touch the streak twice on the same day', async () => {
    repo.getByUserId.mockResolvedValue({ ...baseGamification, lastPracticeDate: new Date() });

    await gamificationService.recordPracticeDay('u1');

    expect(repo.updateStreak).not.toHaveBeenCalled();
  });
});
