/**
 * Exam Service - student side of company exams (a company exam is a contest owned by a company)
 *
 * Handles starting an attempt, time-window enforcement, recording exam submissions,
 * and finalizing results (ranking + rewards).
 */

import { HttpStatus } from '@/types/common';
import { hiringRepository } from '@/repositories/hiringRepository';
import { contestSubmissionRepository } from '@/repositories/contestSubmissionRepository';
import { contestParticipantRepository } from '@/repositories/contestParticipantRepository';
import { contestService } from '@/services/contestService';
import { gamificationService } from '@/services/gamificationService';
import logger from '@/utils/logger';

export interface ExamSubmitContext {
  exam: any;
  participant: any;
  problem: { problem_id: string; problem_points: number };
}

const fail = (statusCode: number, message: string) => ({ statusCode, message });
export const EXAM_EVENT_TYPES = ['tab_hidden', 'window_blur', 'paste', 'copy'];

class ExamService {
  /** Exams the student was invited to (matched by account email). */
  async listMyInvites(email: string): Promise<any[]> {
    return hiringRepository.listInvitesForEmail(email);
  }

  /** The student's personal deadline: min(exam end, started_at + duration). */
  private deadline(exam: any, participant: any): Date {
    const personal = new Date(new Date(participant.started_at).getTime() + exam.duration_minutes * 60000);
    const end = new Date(exam.end_date);
    return personal < end ? personal : end;
  }

  async startExam(userId: string, email: string, contestId: string): Promise<any> {
    const exam = await hiringRepository.getExam(contestId);
    if (!exam) throw fail(HttpStatus.NOT_FOUND, 'Exam not found');

    if (!(await hiringRepository.isInvited(contestId, email))) {
      throw fail(HttpStatus.FORBIDDEN, 'You are not invited to this exam');
    }
    if (exam.status === 'cancelled') throw fail(HttpStatus.BAD_REQUEST, 'This exam was cancelled');

    const now = new Date();
    if (now < new Date(exam.start_date)) throw fail(HttpStatus.BAD_REQUEST, 'This exam has not started yet');
    if (now > new Date(exam.end_date)) throw fail(HttpStatus.BAD_REQUEST, 'This exam has ended');

    const participant = await hiringRepository.startParticipant(contestId, userId);
    return this.buildPlay(exam, participant);
  }

  async getPlay(userId: string, contestId: string): Promise<any> {
    const exam = await hiringRepository.getExam(contestId);
    if (!exam) throw fail(HttpStatus.NOT_FOUND, 'Exam not found');
    const participant = await hiringRepository.getParticipant(contestId, userId);
    if (!participant?.started_at) throw fail(HttpStatus.FORBIDDEN, 'Start the exam first');
    return this.buildPlay(exam, participant);
  }

  private async buildPlay(exam: any, participant: any): Promise<any> {
    const deadline = this.deadline(exam, participant);
    const problems = await hiringRepository.getExamProblems(exam.id);
    return {
      exam: {
        id: exam.id,
        name: exam.name,
        description: exam.description,
        companyName: exam.company_name,
        durationMinutes: exam.duration_minutes,
      },
      startedAt: participant.started_at,
      deadline,
      secondsRemaining: Math.max(0, Math.floor((deadline.getTime() - Date.now()) / 1000)),
      bugHunt: await Promise.all(
        (await hiringRepository.getExamBugHunt(exam.id)).map(async (b) => ({
          challengeId: b.challenge_id,
          order: b.position,
          points: b.points,
          title: b.title,
          difficulty: b.difficulty,
          kind: b.kind,
          solved: await hiringRepository.hasExamBugHuntSolved(exam.id, participant.user_id, b.challenge_id),
        }))
      ),
      problems: problems.map((p) => ({
        problemId: p.problem_id,
        order: p.problem_order,
        points: p.problem_points,
        title: p.title,
        slug: p.slug,
        difficulty: p.difficulty_level,
      })),
    };
  }

  /**
   * Record a browser-reported integrity signal (tab hidden, blur, paste, copy).
   * Only while the student's attempt is running; capped so a script can't flood the table.
   */
  async recordEvent(userId: string, contestId: string, type: string): Promise<void> {
    if (!EXAM_EVENT_TYPES.includes(type)) throw fail(HttpStatus.BAD_REQUEST, 'Unknown event type');
    const exam = await hiringRepository.getExam(contestId);
    if (!exam) throw fail(HttpStatus.NOT_FOUND, 'Exam not found');
    const participant = await hiringRepository.getParticipant(contestId, userId);
    if (!participant?.started_at) throw fail(HttpStatus.FORBIDDEN, 'Start the exam first');
    if (new Date() > this.deadline(exam, participant)) return; // exam over: nothing to record
    await hiringRepository.addExamEvent(contestId, userId, type);
  }

  /** Throws if this student may not submit this problem to this exam right now. */
  async assertCanSubmit(userId: string, contestId: string, problemId: string): Promise<ExamSubmitContext> {
    const exam = await hiringRepository.getExam(contestId);
    if (!exam) throw fail(HttpStatus.NOT_FOUND, 'Exam not found');

    const participant = await hiringRepository.getParticipant(contestId, userId);
    if (!participant?.started_at) throw fail(HttpStatus.FORBIDDEN, 'Start the exam before submitting');
    if (participant.registration_status === 'disqualified') {
      throw fail(HttpStatus.FORBIDDEN, 'You have been disqualified from this exam');
    }
    if (new Date() > this.deadline(exam, participant)) {
      throw fail(HttpStatus.FORBIDDEN, 'Time is up: this exam no longer accepts submissions');
    }

    const problems = await hiringRepository.getExamProblems(contestId);
    const problem = problems.find((p) => p.problem_id === problemId);
    if (!problem) throw fail(HttpStatus.BAD_REQUEST, 'This problem is not part of the exam');

    return { exam, participant, problem };
  }

  /** Throws if this student may not submit this Bug Hunt challenge to this exam right now. */
  async assertCanSubmitBugHunt(userId: string, contestId: string, challengeId: string): Promise<any> {
    const exam = await hiringRepository.getExam(contestId);
    if (!exam) throw fail(HttpStatus.NOT_FOUND, 'Exam not found');
    const participant = await hiringRepository.getParticipant(contestId, userId);
    if (!participant?.started_at) throw fail(HttpStatus.FORBIDDEN, 'Start the exam before submitting');
    if (participant.registration_status === 'disqualified') {
      throw fail(HttpStatus.FORBIDDEN, 'You have been disqualified from this exam');
    }
    if (new Date() > this.deadline(exam, participant)) {
      throw fail(HttpStatus.FORBIDDEN, 'Time is up: this exam no longer accepts submissions');
    }
    const items = await hiringRepository.getExamBugHunt(contestId);
    const item = items.find((b) => b.challenge_id === challengeId);
    if (!item) throw fail(HttpStatus.BAD_REQUEST, 'This challenge is not part of the exam');
    const alreadySolved = await hiringRepository.hasExamBugHuntSolved(contestId, userId, challengeId);
    return { exam, participant, item, alreadySolved };
  }

  /** A solved Bug Hunt challenge counts like a solved problem: points, solved count, time. */
  async recordBugHuntSolved(ctx: { exam: any; participant: any; item: any; alreadySolved: boolean }): Promise<void> {
    if (ctx.alreadySolved) return;
    const { participant, item } = ctx;
    const minutesFromStart = Math.max(
      0,
      Math.floor((Date.now() - new Date(participant.started_at).getTime()) / 60000)
    );
    // Re-read so two challenges solved back to back do not overwrite each other's score
    const fresh = (await hiringRepository.getParticipant(ctx.exam.id, participant.user_id)) || participant;
    await contestParticipantRepository.updateScore(fresh.id, {
      totalScore: fresh.total_score + item.points,
      problemsSolved: fresh.problems_solved + 1,
      totalPenalty: fresh.total_penalty + minutesFromStart,
    });
  }

  /** Record a judged submission against the exam and refresh the participant's running score. */
  async recordSubmission(ctx: ExamSubmitContext, submission: { id: string }, accepted: boolean): Promise<void> {
    const { exam, participant, problem } = ctx;
    const problemId = problem.problem_id;
    const now = new Date();
    const minutesFromStart = Math.max(
      0,
      Math.floor((now.getTime() - new Date(participant.started_at).getTime()) / 60000)
    );

    const alreadyAccepted = await hiringRepository.hasAccepted(participant.id, problemId);
    const wrongBefore = accepted && !alreadyAccepted ? await hiringRepository.countWrongBefore(participant.id, problemId) : 0;
    const firstAccept = accepted && !alreadyAccepted;

    await contestSubmissionRepository.create({
      contestId: exam.id,
      participantId: participant.id,
      problemId,
      submissionId: submission.id,
      submissionTime: now,
      minutesFromStart,
      isAccepted: accepted,
      penaltyMinutes: wrongBefore * (exam.penalty_per_wrong_submission || 0),
      pointsEarned: firstAccept ? problem.problem_points : 0,
    });

    if (firstAccept) {
      await contestParticipantRepository.updateScore(participant.id, {
        totalScore: participant.total_score + problem.problem_points,
        problemsSolved: participant.problems_solved + 1,
        totalPenalty: participant.total_penalty + minutesFromStart + wrongBefore * (exam.penalty_per_wrong_submission || 0),
      });
    }
  }

  /** After the exam: compute final ranks once and reward participants. */
  async finalize(contestId: string): Promise<any[]> {
    const exam = await hiringRepository.getExam(contestId);
    if (!exam) throw fail(HttpStatus.NOT_FOUND, 'Exam not found');
    if (new Date() < new Date(exam.end_date)) {
      throw fail(HttpStatus.BAD_REQUEST, 'The exam is still running');
    }

    const firstTime = await hiringRepository.markExamFinalized(contestId);
    await contestService.calculateLeaderboard(contestId);
    const results = await hiringRepository.getExamResults(contestId);

    if (firstTime) {
      for (const r of results) {
        try {
          await gamificationService.awardPointsForContest(r.user_id, r.rank);
        } catch (error: any) {
          logger.error('Failed to reward exam participant', { userId: r.user_id, error: error?.message });
        }
      }
    }
    // Results are re-read after ranks were written
    return hiringRepository.getExamResults(contestId);
  }
}

export const examService = new ExamService();
