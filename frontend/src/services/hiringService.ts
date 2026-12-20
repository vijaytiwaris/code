/**
 * Hiring Service - company portal, student exams and talent opt-in
 * All endpoints live under /api/hiring
 */

import { apiService } from './api';
import { ApiResponse } from '@/types/api';
import {
  CompanyProfile,
  CompanyExamSummary,
  CompanyExamDetail,
  ExamResultRow,
  CreateExamInput,
  TalentRow,
  CompanyInterestRow,
  StudentInterestRow,
  StudentInvite,
  ExamPlay,
  TalentProfile,
} from '@/types/hiring';

const BASE = '/api/hiring';

class HiringService {
  // ---- company
  getCompany(): Promise<ApiResponse<CompanyProfile>> {
    return apiService.get(`${BASE}/company/me`);
  }
  updateCompany(data: Partial<CompanyProfile>): Promise<ApiResponse<CompanyProfile>> {
    return apiService.put(`${BASE}/company/me`, data);
  }
  listExams(): Promise<ApiResponse<CompanyExamSummary[]>> {
    return apiService.get(`${BASE}/company/exams`);
  }
  createExam(data: CreateExamInput): Promise<ApiResponse<{ id: string; name: string; invited: number }>> {
    return apiService.post(`${BASE}/company/exams`, data);
  }
  getExam(id: string): Promise<ApiResponse<CompanyExamDetail>> {
    return apiService.get(`${BASE}/company/exams/${id}`);
  }
  inviteStudents(id: string, emails: string[]): Promise<ApiResponse<{ added: number; alreadyInvited: number; emailsEnabled: boolean }>> {
    return apiService.post(`${BASE}/company/exams/${id}/invites`, { emails });
  }
  getResults(id: string): Promise<ApiResponse<ExamResultRow[]>> {
    return apiService.get(`${BASE}/company/exams/${id}/results`);
  }
  finalizeExam(id: string): Promise<ApiResponse<ExamResultRow[]>> {
    return apiService.post(`${BASE}/company/exams/${id}/finalize`);
  }
  searchTalent(params: { minSolved?: number; minPoints?: number }): Promise<ApiResponse<TalentRow[]>> {
    return apiService.get(`${BASE}/company/talent`, params);
  }
  listCompanyInterests(): Promise<ApiResponse<CompanyInterestRow[]>> {
    return apiService.get(`${BASE}/company/interests`);
  }
  expressInterest(data: { studentId: string; message?: string; contestId?: string }): Promise<ApiResponse<unknown>> {
    return apiService.post(`${BASE}/company/interests`, data);
  }

  // ---- student
  myInvites(): Promise<ApiResponse<StudentInvite[]>> {
    return apiService.get(`${BASE}/me/invites`);
  }
  /** Report a browser integrity signal during an exam (fire-and-forget). */
  reportExamEvent(id: string, type: 'tab_hidden' | 'window_blur' | 'paste' | 'copy'): Promise<ApiResponse<{ recorded: boolean }>> {
    return apiService.post(`${BASE}/me/exams/${id}/events`, { type });
  }

  startExam(id: string): Promise<ApiResponse<ExamPlay>> {
    return apiService.post(`${BASE}/me/exams/${id}/start`);
  }
  getExamPlay(id: string): Promise<ApiResponse<ExamPlay>> {
    return apiService.get(`${BASE}/me/exams/${id}`);
  }
  getTalentProfile(): Promise<ApiResponse<TalentProfile>> {
    return apiService.get(`${BASE}/me/talent-profile`);
  }
  updateTalentProfile(data: {
    openToOpportunities: boolean;
    headline?: string;
    preferredRoles?: string;
    shareBugHunt?: boolean;
  }): Promise<ApiResponse<TalentProfile>> {
    return apiService.put(`${BASE}/me/talent-profile`, data);
  }
  myInterests(): Promise<ApiResponse<StudentInterestRow[]>> {
    return apiService.get(`${BASE}/me/interests`);
  }
  respondToInterest(id: string, accept: boolean): Promise<ApiResponse<unknown>> {
    return apiService.post(`${BASE}/me/interests/${id}/respond`, { accept });
  }
}

export const hiringService = new HiringService();
