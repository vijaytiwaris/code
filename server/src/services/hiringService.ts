/**
 * Hiring Service - company side of the platform
 *
 * Companies create timed exams from existing problems, invite students by email,
 * see ranked results, find opted-in talent, and approach students directly.
 * Student contact details are revealed only after the student accepts.
 */

import { HttpStatus } from '@/types/common';
import { hiringRepository, CompanyProfile } from '@/repositories/hiringRepository';
import { problemRepository } from '@/repositories/problemRepository';
import { contestRepository } from '@/repositories/contestRepository';
import { contestProblemRepository } from '@/repositories/contestProblemRepository';
import { bugHuntRepository } from '@/repositories/bugHuntRepository';
import { emailService } from '@/services/emailService';
import logger from '@/utils/logger';

const fail = (statusCode: number, message: string) => ({ statusCode, message });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EXAM_PROBLEMS = 20;
const MAX_INVITES_PER_CALL = 500;

export interface CreateExamInput {
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  durationMinutes: number;
  problems: { problemId: string; points?: number }[];
  /** Optional Bug Hunt challenges ('find and fix the AI's bug') */
  bugHunt?: { challengeId: string; points?: number }[];
  inviteEmails?: string[];
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'exam';

class HiringService {
  async requireCompany(userId: string): Promise<CompanyProfile> {
    const company = await hiringRepository.getCompanyByUserId(userId);
    if (!company) throw fail(HttpStatus.FORBIDDEN, 'No company profile for this account');
    return company;
  }

  /** Talent search and contacting students are limited to admin-verified companies. */
  private requireVerified(company: CompanyProfile): void {
    if (!company.verified) {
      throw fail(HttpStatus.FORBIDDEN, 'Your company must be verified by an admin before contacting students');
    }
  }

  private normalizeEmails(emails: string[] = []): string[] {
    const unique = Array.from(new Set(emails.map((e) => String(e).trim().toLowerCase()).filter(Boolean)));
    if (unique.length > MAX_INVITES_PER_CALL) {
      throw fail(HttpStatus.BAD_REQUEST, `At most ${MAX_INVITES_PER_CALL} invites per request`);
    }
    const bad = unique.filter((e) => !EMAIL_RE.test(e));
    if (bad.length) throw fail(HttpStatus.BAD_REQUEST, `Invalid email: ${bad[0]}`);
    return unique;
  }

  async getMyCompany(userId: string) {
    return this.requireCompany(userId);
  }

  async updateMyCompany(userId: string, data: any) {
    const company = await this.requireCompany(userId);
    return hiringRepository.updateCompany(company.id, {
      companyName: data.companyName,
      website: data.website,
      description: data.description,
      industry: data.industry,
      companySize: data.companySize,
      logoUrl: data.logoUrl,
    });
  }

  // -------------------------------------------------------------------- exams
  async createExam(userId: string, input: CreateExamInput) {
    const company = await this.requireCompany(userId);

    const name = (input.name || '').trim();
    if (name.length < 3) throw fail(HttpStatus.BAD_REQUEST, 'Exam name must be at least 3 characters');

    const start = new Date(input.startDate);
    const end = new Date(input.endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) throw fail(HttpStatus.BAD_REQUEST, 'Invalid start or end date');
    if (end <= start) throw fail(HttpStatus.BAD_REQUEST, 'End date must be after the start date');

    const windowMinutes = Math.floor((end.getTime() - start.getTime()) / 60000);
    const duration = Math.floor(Number(input.durationMinutes));
    if (!duration || duration < 1) throw fail(HttpStatus.BAD_REQUEST, 'Duration must be at least 1 minute');
    if (duration > windowMinutes) throw fail(HttpStatus.BAD_REQUEST, 'Duration cannot be longer than the exam window');

    const problems = input.problems || [];
    const bugHunt = input.bugHunt || [];
    if (problems.length + bugHunt.length < 1 || problems.length + bugHunt.length > MAX_EXAM_PROBLEMS) {
      throw fail(HttpStatus.BAD_REQUEST, `Pick between 1 and ${MAX_EXAM_PROBLEMS} problems or Bug Hunt challenges`);
    }
    const bhIds = bugHunt.map((b) => b.challengeId);
    if (new Set(bhIds).size !== bhIds.length) throw fail(HttpStatus.BAD_REQUEST, 'Duplicate Bug Hunt challenge in exam');
    for (const b of bugHunt) {
      const ch = await bugHuntRepository.getChallengeById(b.challengeId);
      if (!ch || (!ch.test_spec && !ch.review_spec)) {
        throw fail(HttpStatus.BAD_REQUEST, `Bug Hunt challenge not found: ${b.challengeId}`);
      }
      if (b.points !== undefined && (!Number.isInteger(b.points) || b.points < 1 || b.points > 1000)) {
        throw fail(HttpStatus.BAD_REQUEST, 'Challenge points must be a whole number between 1 and 1000');
      }
    }
    const ids = problems.map((p) => p.problemId);
    if (new Set(ids).size !== ids.length) throw fail(HttpStatus.BAD_REQUEST, 'Duplicate problem in exam');
    for (const p of problems) {
      const found = await problemRepository.getById(p.problemId);
      if (!found) throw fail(HttpStatus.BAD_REQUEST, `Problem not found: ${p.problemId}`);
      if (p.points !== undefined && (!Number.isInteger(p.points) || p.points < 1 || p.points > 1000)) {
        throw fail(HttpStatus.BAD_REQUEST, 'Problem points must be a whole number between 1 and 1000');
      }
    }
    const emails = this.normalizeEmails(input.inviteEmails);

    const contest = await contestRepository.create({
      contestName: name,
      contestSlug: `${slugify(name)}-${Math.random().toString(36).slice(2, 8)}`,
      contestDescription: input.description,
      startDate: start,
      endDate: end,
      durationMinutes: duration,
      contestType: 'special',
      contestStatus: 'upcoming',
      registrationRequired: false,
      isPublic: false,
      accessType: 'invite_only',
      createdBy: userId,
    });
    await hiringRepository.setContestCompany(contest.id, company.id);

    for (let i = 0; i < problems.length; i++) {
      await contestProblemRepository.addProblemToContest(contest.id, problems[i].problemId, i + 1, problems[i].points ?? 100);
    }
    for (let i = 0; i < bugHunt.length; i++) {
      await hiringRepository.addExamBugHunt(contest.id, bugHunt[i].challengeId, problems.length + i + 1, bugHunt[i].points ?? 100);
    }
    const newlyInvited = await hiringRepository.addInvites(contest.id, emails);
    this.sendInviteEmails(newlyInvited, company.companyName, { name, start, end, duration });

    return { id: contest.id, name, invited: newlyInvited.length };
  }

  async listMyExams(userId: string) {
    const company = await this.requireCompany(userId);
    return hiringRepository.listExamsByCompany(company.id);
  }

  /** The exam must belong to the caller's company: never leak other companies' data. */
  private async ownedExam(userId: string, examId: string) {
    const company = await this.requireCompany(userId);
    const exam = await hiringRepository.getExam(examId);
    if (!exam || exam.company_id !== company.id) throw fail(HttpStatus.NOT_FOUND, 'Exam not found');
    return { company, exam };
  }

  async inviteStudents(userId: string, examId: string, emails: string[]) {
    const { company, exam } = await this.ownedExam(userId, examId);
    if (new Date() > new Date(exam.end_date)) throw fail(HttpStatus.BAD_REQUEST, 'This exam has ended');
    const normalized = this.normalizeEmails(emails);
    if (!normalized.length) throw fail(HttpStatus.BAD_REQUEST, 'Provide at least one email');
    const newlyInvited = await hiringRepository.addInvites(examId, normalized);
    this.sendInviteEmails(newlyInvited, company.companyName, {
      name: exam.name,
      start: new Date(exam.start_date),
      end: new Date(exam.end_date),
      duration: exam.duration_minutes,
    });
    return {
      added: newlyInvited.length,
      alreadyInvited: normalized.length - newlyInvited.length,
      emailsEnabled: emailService.isConfigured(),
    };
  }

  /** Fire-and-forget: a mail problem must never fail or delay the invite itself. */
  private sendInviteEmails(
    emails: string[],
    companyName: string,
    exam: { name: string; start: Date; end: Date; duration: number }
  ): void {
    if (!emails.length) return;
    if (!emailService.isConfigured()) {
      logger.warn('SMTP not configured: exam invite emails were not sent');
      return;
    }
    for (const to of emails) {
      emailService
        .sendExamInviteEmail(to, {
          companyName,
          examName: exam.name,
          startDate: exam.start,
          endDate: exam.end,
          durationMinutes: exam.duration,
        })
        .catch((e) => logger.error(`Exam invite email to ${to} failed:`, e));
    }
  }

  async getExamDetail(userId: string, examId: string) {
    const { exam } = await this.ownedExam(userId, examId);
    const [problems, invites, bugHunt] = await Promise.all([
      hiringRepository.getExamProblems(examId),
      hiringRepository.listInvites(examId),
      hiringRepository.getExamBugHunt(examId),
    ]);
    return { exam, problems, invites, bugHunt };
  }

  async getResults(userId: string, examId: string) {
    await this.ownedExam(userId, examId);
    const [results, process] = await Promise.all([
      hiringRepository.getExamResults(examId),
      hiringRepository.getExamBugHuntProcess(examId),
    ]);
    // Bug Hunt activity per student, with process flags (for a human to judge, never auto-penalised)
    return results.map((r: any) => ({
      ...r,
      bug_hunt: process
        .filter((p: any) => p.user_id === r.user_id)
        .map((p: any) => ({ title: p.title, attempts: p.attempts, bestScore: p.best_score, solved: p.solved, flags: p.flags })),
    }));
  }

  // ------------------------------------------------------------------- talent
  async searchTalent(userId: string, q: { minSolved?: number; minPoints?: number; limit?: number; offset?: number }) {
    const company = await this.requireCompany(userId);
    this.requireVerified(company);
    return hiringRepository.searchTalent({
      minSolved: q.minSolved,
      minPoints: q.minPoints,
      limit: Math.min(Math.max(q.limit || 20, 1), 50),
      offset: Math.max(q.offset || 0, 0),
    });
  }

  async expressInterest(userId: string, data: { studentId: string; message?: string; contestId?: string }) {
    const company = await this.requireCompany(userId);
    this.requireVerified(company);

    if (!(await hiringRepository.isOpenToOpportunities(data.studentId))) {
      throw fail(HttpStatus.FORBIDDEN, 'This student is not open to opportunities');
    }
    if (data.message && data.message.length > 2000) throw fail(HttpStatus.BAD_REQUEST, 'Message is too long');

    if (data.contestId) {
      const exam = await hiringRepository.getExam(data.contestId);
      if (!exam || exam.company_id !== company.id) throw fail(HttpStatus.BAD_REQUEST, 'Exam not found');
    }

    const interest = await hiringRepository.createInterest({
      companyId: company.id,
      studentId: data.studentId,
      contestId: data.contestId,
      message: data.message,
    });
    if (!interest) throw fail(HttpStatus.CONFLICT, 'You have already approached this student');
    return interest;
  }

  async listMyInterests(userId: string) {
    const company = await this.requireCompany(userId);
    return hiringRepository.listInterestsByCompany(company.id);
  }

  // ------------------------------------------------------------ student side
  async getMyTalentProfile(userId: string) {
    return (await hiringRepository.getTalentProfile(userId)) || { user_id: userId, open_to_opportunities: false };
  }

  async updateMyTalentProfile(userId: string, data: any) {
    if (typeof data.openToOpportunities !== 'boolean') {
      throw fail(HttpStatus.BAD_REQUEST, 'openToOpportunities (true/false) is required');
    }
    return hiringRepository.upsertTalentProfile(userId, {
      openToOpportunities: data.openToOpportunities,
      headline: data.headline ? String(data.headline).slice(0, 200) : null,
      preferredRoles: data.preferredRoles ? String(data.preferredRoles).slice(0, 1000) : null,
      shareBugHunt: data.shareBugHunt === true,
    });
  }

  async listInterestsForStudent(userId: string) {
    return hiringRepository.listInterestsForStudent(userId);
  }

  async respondToInterest(userId: string, interestId: string, accept: boolean) {
    const updated = await hiringRepository.respondToInterest(interestId, userId, accept);
    if (!updated) throw fail(HttpStatus.NOT_FOUND, 'No pending request found');
    return updated;
  }

  // -------------------------------------------------------------------- admin
  async setCompanyVerified(adminUserId: string, companyId: string, verified: boolean) {
    const company = await hiringRepository.setVerified(companyId, verified, adminUserId);
    if (!company) throw fail(HttpStatus.NOT_FOUND, 'Company not found');
    return company;
  }

  async listCompanies() {
    return hiringRepository.listCompanies();
  }
}

export const hiringService = new HiringService();
