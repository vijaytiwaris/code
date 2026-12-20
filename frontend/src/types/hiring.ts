// Company portal types (exams, talent, requests)

export interface CompanyProfile {
  id: string;
  userId: string;
  companyName: string;
  website: string | null;
  description: string | null;
  industry: string | null;
  companySize: string | null;
  logoUrl: string | null;
  verified: boolean;
}

export interface CompanyExamSummary {
  id: string;
  name: string;
  description: string | null;
  start_date: string;
  end_date: string;
  duration_minutes: number;
  status: string;
  invited: number;
  started: number;
}

export interface ExamProblem {
  problem_id: string;
  problem_order: number;
  problem_points: number;
  title: string;
  slug: string;
  difficulty_level: string;
}

export interface ExamInvite {
  email: string;
  invited_at: string;
  started: boolean;
}

export interface CompanyExamDetail {
  exam: CompanyExamSummary & { company_id: string };
  problems: ExamProblem[];
  invites: ExamInvite[];
  bugHunt: ExamBugHuntItem[];
}

export interface ExamBugHuntItem {
  challenge_id: string;
  position: number;
  points: number;
  title: string;
  difficulty: string;
  language: string;
  kind: 'code' | 'review';
}

export interface ExamResultRow {
  user_id: string;
  rank: number | null;
  total_score: number;
  problems_solved: number;
  total_penalty: number;
  started_at: string;
  status: string;
  username: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  tab_hidden: number;
  window_blur: number;
  paste: number;
  copy: number;
  bug_hunt?: {
    title: string;
    attempts: number;
    bestScore: number;
    solved: boolean;
    flags: string[];
  }[];
}

export interface CreateExamInput {
  name: string;
  description?: string;
  startDate: string; // ISO
  endDate: string; // ISO
  durationMinutes: number;
  problems: { problemId: string; points?: number }[];
  bugHunt?: { challengeId: string; points?: number }[];
  inviteEmails?: string[];
}

export interface TalentRow {
  student_id: string;
  first_name: string | null;
  last_name: string | null;
  headline: string | null;
  preferred_roles: string | null;
  problems_solved: number;
  total_points: number;
  current_streak: number;
  level_name: string;
  exams_taken: number;
  /** Only present when the student opted in to share Bug Hunt skills */
  bug_hunt_solved?: number | null;
  bug_hunt_top?: { category: string; solved: number }[] | null;
}

export type InterestStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';

export interface CompanyInterestRow {
  id: string;
  status: InterestStatus;
  message: string | null;
  created_at: string;
  responded_at: string | null;
  student_id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null; // only present once the student accepted
}

export interface StudentInterestRow {
  id: string;
  status: InterestStatus;
  message: string | null;
  created_at: string;
  company_name: string;
  website: string | null;
  verified: boolean;
}

export interface StudentInvite {
  id: string;
  name: string;
  description: string | null;
  start_date: string;
  end_date: string;
  duration_minutes: number;
  status: string;
  company_name: string | null;
  started_at: string | null;
  total_score: number | null;
  problems_solved: number | null;
  rank: number | null;
}

export interface ExamPlay {
  exam: { id: string; name: string; description: string | null; companyName: string | null; durationMinutes: number };
  startedAt: string;
  deadline: string;
  secondsRemaining: number;
  problems: { problemId: string; order: number; points: number; title: string; slug: string; difficulty: string }[];
  bugHunt: { challengeId: string; order: number; points: number; title: string; difficulty: string; kind: 'code' | 'review'; solved: boolean }[];
}

export interface TalentProfile {
  open_to_opportunities: boolean;
  headline?: string | null;
  preferred_roles?: string | null;
  share_bug_hunt?: boolean;
}
