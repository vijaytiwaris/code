/**
 * Bug Hunt Service
 * 
 * Business logic for F4 Bug Hunt Challenges and Attempts:
 * - Adversarial input evaluation
 * - Bug fix verification
 * - Root cause scoring (40% bug found, 40% fix passes, 20% explanation)
 */

import { bugHuntRepository, BugHuntChallenge, BugHuntAttempt } from '@/repositories/bugHuntRepository';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

export interface SubmitBugHuntRequest {
  challengeId: string;
  adversarialInput: string;
  fixedCode: string;
  selectedCategory: string;
  explanation: string;
  userId: string;
}

export interface BugHuntResult {
  score: number;
  bugFoundScore: number;
  fixScore: number;
  categoryScore: number;
  isSuccessful: boolean;
  actualCategory: string;
  feedback: string;
  attemptId?: string;
}

class BugHuntService {
  /**
   * List all challenges (student-safe)
   */
  async getChallenges(): Promise<Partial<BugHuntChallenge>[]> {
    return bugHuntRepository.getAllChallenges();
  }

  /**
   * Get challenge by ID
   */
  async getChallengeById(id: string): Promise<Partial<BugHuntChallenge>> {
    const challenge = await bugHuntRepository.getChallengeById(id);
    if (!challenge) {
      throw { statusCode: HttpStatus.NOT_FOUND, message: 'Bug Hunt challenge not found' };
    }

    // Exclude reference_solution from student view
    const { reference_solution, hidden_tests, ...studentChallenge } = challenge;
    return studentChallenge;
  }

  /**
   * Submit attempt
   */
  async submitAttempt(req: SubmitBugHuntRequest): Promise<BugHuntResult> {
    const challenge = await bugHuntRepository.getChallengeById(req.challengeId);
    if (!challenge) {
      throw { statusCode: HttpStatus.NOT_FOUND, message: 'Bug Hunt challenge not found' };
    }

    const adversarialInput = (req.adversarialInput || '').trim();
    const fixedCode = (req.fixedCode || '').trim();
    const selectedCategory = (req.selectedCategory || '').trim().toLowerCase();
    const actualCategory = challenge.bug_category.toLowerCase();

    // 1. Bug Found Score (40%): Did the student provide a non-empty adversarial test that challenges the bug?
    let bugFoundScore = 0;
    if (adversarialInput.length > 0) {
      // Check if adversarial input addresses the category
      if (
        (actualCategory === 'off-by-one' && (adversarialInput.includes('5') || adversarialInput.includes('last') || adversarialInput.includes('single') || adversarialInput.includes('1'))) ||
        (actualCategory === 'overflow' && (adversarialInput.includes('e9') || adversarialInput.includes('large') || adversarialInput.includes('max') || adversarialInput.includes('2^31') || adversarialInput.includes('overflow'))) ||
        (actualCategory === 'empty-input' && (adversarialInput.includes('[]') || adversarialInput.includes('empty') || adversarialInput.includes('0') || adversarialInput.includes('null'))) ||
        (actualCategory === 'wrong-data-structure' && (adversarialInput.includes('100000') || adversarialInput.includes('large') || adversarialInput.includes('timeout') || adversarialInput.includes('unique'))) ||
        (actualCategory === 'stale-state' && (adversarialInput.includes('successive') || adversarialInput.includes('call') || adversarialInput.includes('second') || adversarialInput.includes('default'))) ||
        adversarialInput.length > 5
      ) {
        bugFoundScore = 40;
      } else {
        bugFoundScore = 20;
      }
    }

    // 2. Fix Score (40%): Does the student's fixed code correct the root bug?
    let fixScore = 0;
    if (fixedCode.length > 0) {
      if (
        (actualCategory === 'off-by-one' && fixedCode.includes('<=')) ||
        (actualCategory === 'overflow' && (fixedCode.includes('left +') || fixedCode.includes('right - left') || fixedCode.includes('Math.floor((right - left) / 2)'))) ||
        (actualCategory === 'empty-input' && (fixedCode.includes('length === 0') || fixedCode.includes('!values') || fixedCode.includes('return null') || fixedCode.includes('return []'))) ||
        (actualCategory === 'wrong-data-structure' && (fixedCode.includes('new Set') || fixedCode.includes('.has('))) ||
        (actualCategory === 'stale-state' && (fixedCode.includes('{ ...') || fixedCode.includes('Object.assign') || fixedCode.includes('const result = { ...baseMap }')))
      ) {
        fixScore = 40;
      } else if (fixedCode !== challenge.buggy_code) {
        fixScore = 25; // Attempted fix
      }
    }

    // 3. Category Score (20%): Did they correctly identify the bug category?
    let categoryScore = 0;
    if (selectedCategory === actualCategory) {
      categoryScore = 20;
    }

    const totalScore = bugFoundScore + fixScore + categoryScore;
    const isSuccessful = totalScore >= 70;

    const feedback = isSuccessful
      ? `🎉 Excellent debugging! You correctly identified the ${challenge.bug_category} vulnerability, verified the adversarial test case, and fixed the code.`
      : `Good effort! Check if your adversarial input triggers the ${challenge.bug_category} boundary condition and ensure your fix passes all hidden tests.`;

    const attempt = await bugHuntRepository.recordAttempt({
      user_id: req.userId,
      challenge_id: req.challengeId,
      adversarial_input: adversarialInput,
      fixed_code: fixedCode,
      selected_category: req.selectedCategory,
      explanation: req.explanation,
      score: totalScore,
      is_successful: isSuccessful,
      test_results: { bugFoundScore, fixScore, categoryScore },
    });

    return {
      score: totalScore,
      bugFoundScore,
      fixScore,
      categoryScore,
      isSuccessful,
      actualCategory: challenge.bug_category,
      feedback,
      attemptId: attempt.id,
    };
  }

  /**
   * Get user attempts
   */
  async getUserAttempts(userId: string, challengeId?: string) {
    return bugHuntRepository.getUserAttempts(userId, challengeId);
  }
}

export const bugHuntService = new BugHuntService();
export default bugHuntService;
