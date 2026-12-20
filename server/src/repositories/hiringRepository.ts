/**
 * Hiring Repository - Data Access Layer
 *
 * SQL for the company portal: hiring.company_profiles, hiring.exam_invites,
 * hiring.talent_profiles, hiring.company_interests, and exam (contest) queries.
 */

import { query } from '@/config/database';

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
  createdAt: Date;
}

const mapCompany = (r: any): CompanyProfile => ({
  id: r.id,
  userId: r.user_id,
  companyName: r.company_name,
  website: r.website,
  description: r.description,
  industry: r.industry,
  companySize: r.company_size,
  logoUrl: r.logo_url,
  verified: r.verified,
  createdAt: r.created_at,
});

class HiringRepository {
  // ----------------------------------------------------------------- company
  async createCompany(data: { userId: string; companyName: string }): Promise<CompanyProfile> {
    const r = await query(
      `INSERT INTO hiring.company_profiles (user_id, company_name) VALUES ($1, $2)
       ON CONFLICT (user_id) DO UPDATE SET company_name = EXCLUDED.company_name
       RETURNING *`,
      [data.userId, data.companyName]
    );
    return mapCompany(r.rows[0]);
  }

  async getCompanyByUserId(userId: string): Promise<CompanyProfile | null> {
    const r = await query(`SELECT * FROM hiring.company_profiles WHERE user_id = $1`, [userId]);
    return r.rows[0] ? mapCompany(r.rows[0]) : null;
  }

  async updateCompany(
    companyId: string,
    data: Partial<Pick<CompanyProfile, 'companyName' | 'website' | 'description' | 'industry' | 'companySize' | 'logoUrl'>>
  ): Promise<CompanyProfile> {
    const r = await query(
      `UPDATE hiring.company_profiles SET
         company_name = COALESCE($2, company_name),
         website      = COALESCE($3, website),
         description  = COALESCE($4, description),
         industry     = COALESCE($5, industry),
         company_size = COALESCE($6, company_size),
         logo_url     = COALESCE($7, logo_url),
         updated_at   = CURRENT_TIMESTAMP
       WHERE id = $1 RETURNING *`,
      [
        companyId,
        data.companyName ?? null,
        data.website ?? null,
        data.description ?? null,
        data.industry ?? null,
        data.companySize ?? null,
        data.logoUrl ?? null,
      ]
    );
    return mapCompany(r.rows[0]);
  }

  async setVerified(companyId: string, verified: boolean, adminUserId: string): Promise<CompanyProfile | null> {
    const r = await query(
      `UPDATE hiring.company_profiles
       SET verified = $2, verified_at = CASE WHEN $2 THEN CURRENT_TIMESTAMP ELSE NULL END,
           verified_by = CASE WHEN $2 THEN $3::uuid ELSE NULL END, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 RETURNING *`,
      [companyId, verified, adminUserId]
    );
    return r.rows[0] ? mapCompany(r.rows[0]) : null;
  }

  async listCompanies(): Promise<CompanyProfile[]> {
    const r = await query(`SELECT * FROM hiring.company_profiles ORDER BY created_at DESC`);
    return r.rows.map(mapCompany);
  }

  // ------------------------------------------------------------------- exams
  async setContestCompany(contestId: string, companyId: string): Promise<void> {
    await query(`UPDATE contests.contests SET company_id = $2 WHERE id = $1`, [contestId, companyId]);
  }

  async listExamsByCompany(companyId: string): Promise<any[]> {
    const r = await query(
      `SELECT c.id, c.contest_name AS name, c.contest_description AS description, c.start_date, c.end_date,
              c.duration_minutes, c.contest_status AS status,
              (SELECT COUNT(*)::int FROM hiring.exam_invites i WHERE i.contest_id = c.id) AS invited,
              (SELECT COUNT(*)::int FROM contests.contest_participants p
                 WHERE p.contest_id = c.id AND p.started_at IS NOT NULL) AS started
       FROM contests.contests c WHERE c.company_id = $1 ORDER BY c.start_date DESC`,
      [companyId]
    );
    return r.rows;
  }

  async getExam(contestId: string): Promise<any | null> {
    const r = await query(
      `SELECT c.id, c.company_id, c.contest_name AS name, c.contest_description AS description,
              c.start_date, c.end_date, c.duration_minutes, c.contest_status AS status,
              c.penalty_per_wrong_submission, cp.company_name
       FROM contests.contests c
       LEFT JOIN hiring.company_profiles cp ON cp.id = c.company_id
       WHERE c.id = $1 AND c.company_id IS NOT NULL`,
      [contestId]
    );
    return r.rows[0] || null;
  }

  async getExamProblems(contestId: string): Promise<any[]> {
    const r = await query(
      `SELECT cp.problem_id, cp.problem_order, cp.problem_points,
              p.problem_title AS title, p.problem_slug AS slug, p.difficulty_level
       FROM contests.contest_problems cp JOIN problems.problems p ON p.id = cp.problem_id
       WHERE cp.contest_id = $1 ORDER BY cp.problem_order`,
      [contestId]
    );
    return r.rows;
  }

  /** Returns the emails that were newly invited (already-invited ones are skipped). */
  async addInvites(contestId: string, emails: string[]): Promise<string[]> {
    const added: string[] = [];
    for (const email of emails) {
      const r = await query(
        `INSERT INTO hiring.exam_invites (contest_id, email) VALUES ($1, lower($2))
         ON CONFLICT (contest_id, email) DO NOTHING`,
        [contestId, email]
      );
      if (r.rowCount) added.push(email.toLowerCase());
    }
    return added;
  }

  async listInvites(contestId: string): Promise<any[]> {
    const r = await query(
      `SELECT i.email, i.invited_at,
              (p.started_at IS NOT NULL) AS started
       FROM hiring.exam_invites i
       LEFT JOIN users.users_credentials u ON lower(u.email) = lower(i.email)
       LEFT JOIN contests.contest_participants p ON p.contest_id = i.contest_id AND p.user_id = u.id
       WHERE i.contest_id = $1 ORDER BY i.invited_at`,
      [contestId]
    );
    return r.rows;
  }

  async isInvited(contestId: string, email: string): Promise<boolean> {
    const r = await query(
      `SELECT 1 FROM hiring.exam_invites WHERE contest_id = $1 AND lower(email) = lower($2)`,
      [contestId, email]
    );
    return r.rows.length > 0;
  }

  async listInvitesForEmail(email: string): Promise<any[]> {
    const r = await query(
      `SELECT c.id, c.contest_name AS name, c.contest_description AS description, c.start_date, c.end_date,
              c.duration_minutes, c.contest_status AS status, cp.company_name,
              p.started_at, p.total_score, p.problems_solved, p.rank
       FROM hiring.exam_invites i
       JOIN contests.contests c ON c.id = i.contest_id
       LEFT JOIN hiring.company_profiles cp ON cp.id = c.company_id
       LEFT JOIN users.users_credentials u ON lower(u.email) = lower(i.email)
       LEFT JOIN contests.contest_participants p ON p.contest_id = c.id AND p.user_id = u.id
       WHERE lower(i.email) = lower($1) ORDER BY c.start_date DESC`,
      [email]
    );
    return r.rows;
  }

  /** Start (or resume) an attempt. started_at is only ever set once. */
  async startParticipant(contestId: string, userId: string): Promise<any> {
    const r = await query(
      `INSERT INTO contests.contest_participants (contest_id, user_id, registration_status, started_at)
       VALUES ($1, $2, 'started', CURRENT_TIMESTAMP)
       ON CONFLICT (contest_id, user_id) DO UPDATE
         SET registration_status = CASE WHEN contests.contest_participants.started_at IS NULL
                                        THEN 'started' ELSE contests.contest_participants.registration_status END,
             started_at = COALESCE(contests.contest_participants.started_at, CURRENT_TIMESTAMP),
             updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [contestId, userId]
    );
    return r.rows[0];
  }

  async getParticipant(contestId: string, userId: string): Promise<any | null> {
    const r = await query(
      `SELECT * FROM contests.contest_participants WHERE contest_id = $1 AND user_id = $2`,
      [contestId, userId]
    );
    return r.rows[0] || null;
  }

  async countWrongBefore(participantId: string, problemId: string): Promise<number> {
    const r = await query(
      `SELECT COUNT(*)::int AS n FROM contests.contest_submissions
       WHERE participant_id = $1 AND problem_id = $2 AND is_accepted = false`,
      [participantId, problemId]
    );
    return r.rows[0].n;
  }

  async hasAccepted(participantId: string, problemId: string): Promise<boolean> {
    const r = await query(
      `SELECT 1 FROM contests.contest_submissions
       WHERE participant_id = $1 AND problem_id = $2 AND is_accepted = true LIMIT 1`,
      [participantId, problemId]
    );
    return r.rows.length > 0;
  }

  // ----------------------------------------------------------- exam bug hunt
  async getExamBugHunt(contestId: string): Promise<any[]> {
    const r = await query(
      `SELECT eb.challenge_id, eb.position, eb.points, c.title, c.difficulty, c.language,
              CASE WHEN c.review_spec IS NOT NULL THEN 'review' ELSE 'code' END AS kind
       FROM hiring.exam_bug_hunt eb
       JOIN learning.bug_hunt_challenges c ON c.id = eb.challenge_id
       WHERE eb.contest_id = $1 ORDER BY eb.position`,
      [contestId]
    );
    return r.rows;
  }

  async addExamBugHunt(contestId: string, challengeId: string, position: number, points: number): Promise<void> {
    await query(
      `INSERT INTO hiring.exam_bug_hunt (contest_id, challenge_id, position, points) VALUES ($1, $2, $3, $4)
       ON CONFLICT (contest_id, challenge_id) DO NOTHING`,
      [contestId, challengeId, position, points]
    );
  }

  async hasExamBugHuntSolved(contestId: string, userId: string, challengeId: string): Promise<boolean> {
    const r = await query(
      `SELECT 1 FROM learning.bug_hunt_attempts
       WHERE contest_id = $1 AND user_id = $2 AND challenge_id = $3 AND is_successful = true LIMIT 1`,
      [contestId, userId, challengeId]
    );
    return r.rows.length > 0;
  }

  /** Per student and challenge: attempts, best score, and the process flags recorded with each attempt. */
  async getExamBugHuntProcess(contestId: string): Promise<any[]> {
    const r = await query(
      `SELECT a.user_id, c.title, COUNT(*)::int AS attempts, MAX(a.score)::int AS best_score,
              bool_or(a.is_successful) AS solved,
              COALESCE(json_agg(DISTINCT f) FILTER (WHERE f IS NOT NULL), '[]'::json) AS flags
       FROM learning.bug_hunt_attempts a
       JOIN learning.bug_hunt_challenges c ON c.id = a.challenge_id
       LEFT JOIN LATERAL jsonb_array_elements_text(COALESCE(a.test_results->'process'->'flags', '[]'::jsonb)) f ON true
       WHERE a.contest_id = $1
       GROUP BY a.user_id, c.title`,
      [contestId]
    );
    return r.rows;
  }

  async getExamResults(contestId: string): Promise<any[]> {
    const r = await query(
      `SELECT p.user_id, p.rank, p.total_score, p.problems_solved, p.total_penalty,
              p.started_at, p.registration_status AS status,
              u.username, u.email, a.first_name, a.last_name,
              COALESCE(ev.tab_hidden, 0)::int AS tab_hidden,
              COALESCE(ev.window_blur, 0)::int AS window_blur,
              COALESCE(ev.paste, 0)::int AS paste,
              COALESCE(ev.copy, 0)::int AS copy
       FROM contests.contest_participants p
       LEFT JOIN (
         SELECT user_id,
                count(*) FILTER (WHERE event_type = 'tab_hidden') AS tab_hidden,
                count(*) FILTER (WHERE event_type = 'window_blur') AS window_blur,
                count(*) FILTER (WHERE event_type = 'paste') AS paste,
                count(*) FILTER (WHERE event_type = 'copy') AS copy
         FROM hiring.exam_events WHERE contest_id = $1 GROUP BY user_id
       ) ev ON ev.user_id = p.user_id
       JOIN users.users_credentials u ON u.id = p.user_id
       LEFT JOIN users.users_account_info a ON a.user_id = u.id
       WHERE p.contest_id = $1 AND p.started_at IS NOT NULL
       ORDER BY p.total_score DESC, p.total_penalty ASC`,
      [contestId]
    );
    return r.rows;
  }

  async addExamEvent(contestId: string, userId: string, eventType: string): Promise<void> {
    await query(
      `INSERT INTO hiring.exam_events (contest_id, user_id, event_type)
       SELECT $1, $2, $3
       WHERE (SELECT count(*) FROM hiring.exam_events WHERE contest_id = $1 AND user_id = $2) < 500`,
      [contestId, userId, eventType]
    );
  }

  async markExamFinalized(contestId: string): Promise<boolean> {
    // Atomic: only the first caller flips live/upcoming -> ended, so points are awarded once.
    const r = await query(
      `UPDATE contests.contests SET contest_status = 'ended'
       WHERE id = $1 AND contest_status <> 'ended' RETURNING id`,
      [contestId]
    );
    return (r.rowCount || 0) > 0;
  }

  // ------------------------------------------------------------------ talent
  async getTalentProfile(userId: string): Promise<any | null> {
    const r = await query(`SELECT * FROM hiring.talent_profiles WHERE user_id = $1`, [userId]);
    return r.rows[0] || null;
  }

  async upsertTalentProfile(
    userId: string,
    data: { openToOpportunities: boolean; headline?: string | null; preferredRoles?: string | null; shareBugHunt?: boolean }
  ): Promise<any> {
    const r = await query(
      `INSERT INTO hiring.talent_profiles (user_id, open_to_opportunities, headline, preferred_roles, share_bug_hunt)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id) DO UPDATE SET open_to_opportunities = EXCLUDED.open_to_opportunities,
         headline = EXCLUDED.headline, preferred_roles = EXCLUDED.preferred_roles,
         share_bug_hunt = EXCLUDED.share_bug_hunt,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, data.openToOpportunities, data.headline ?? null, data.preferredRoles ?? null, data.shareBugHunt ?? false]
    );
    return r.rows[0];
  }

  /** Only students who opted in, with active accounts. Never returns email/phone. */
  async searchTalent(filters: { minSolved?: number; minPoints?: number; limit: number; offset: number }): Promise<any[]> {
    const r = await query(
      `SELECT t.user_id AS student_id,
              a.first_name, a.last_name, t.headline, t.preferred_roles,
              COALESCE(g.problems_solved, 0) AS problems_solved,
              COALESCE(g.total_points, 0) AS total_points,
              COALESCE(g.current_streak, 0) AS current_streak,
              COALESCE(g.level_name, 'Bronze') AS level_name,
              CASE WHEN t.share_bug_hunt THEN
                (SELECT COUNT(DISTINCT a.challenge_id)::int FROM learning.bug_hunt_attempts a
                  WHERE a.user_id = t.user_id AND a.is_successful) END AS bug_hunt_solved,
              CASE WHEN t.share_bug_hunt THEN
                (SELECT COALESCE(json_agg(x), '[]'::json) FROM (
                   SELECT c.bug_category AS category, COUNT(DISTINCT a.challenge_id)::int AS solved
                   FROM learning.bug_hunt_attempts a
                   JOIN learning.bug_hunt_challenges c ON c.id = a.challenge_id
                   WHERE a.user_id = t.user_id AND a.is_successful
                   GROUP BY c.bug_category ORDER BY solved DESC, c.bug_category LIMIT 3) x) END AS bug_hunt_top,
              (SELECT COUNT(*)::int FROM contests.contest_participants cpp
                 JOIN contests.contests cc ON cc.id = cpp.contest_id
                 WHERE cpp.user_id = t.user_id AND cc.company_id IS NOT NULL AND cpp.started_at IS NOT NULL) AS exams_taken
       FROM hiring.talent_profiles t
       JOIN users.users_account_info a ON a.user_id = t.user_id
       LEFT JOIN users.user_gamification g ON g.user_id = t.user_id
       WHERE t.open_to_opportunities = true AND a.account_status = 'active' AND a.account_type = 'student'
         AND COALESCE(g.problems_solved, 0) >= $1 AND COALESCE(g.total_points, 0) >= $2
       ORDER BY total_points DESC, problems_solved DESC
       LIMIT $3 OFFSET $4`,
      [filters.minSolved ?? 0, filters.minPoints ?? 0, filters.limit, filters.offset]
    );
    return r.rows;
  }

  // --------------------------------------------------------------- interests
  async isOpenToOpportunities(studentId: string): Promise<boolean> {
    const r = await query(
      `SELECT 1 FROM hiring.talent_profiles WHERE user_id = $1 AND open_to_opportunities = true`,
      [studentId]
    );
    return r.rows.length > 0;
  }

  async createInterest(data: { companyId: string; studentId: string; contestId?: string | null; message?: string | null }): Promise<any> {
    const r = await query(
      `INSERT INTO hiring.company_interests (company_id, student_id, contest_id, message)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (company_id, student_id) DO NOTHING
       RETURNING *`,
      [data.companyId, data.studentId, data.contestId ?? null, data.message ?? null]
    );
    return r.rows[0] || null;
  }

  /** Student contact (email) is returned only when the student accepted. */
  async listInterestsByCompany(companyId: string): Promise<any[]> {
    const r = await query(
      `SELECT i.id, i.status, i.message, i.created_at, i.responded_at, i.student_id,
              a.first_name, a.last_name,
              CASE WHEN i.status = 'accepted' THEN u.email END AS email
       FROM hiring.company_interests i
       JOIN users.users_credentials u ON u.id = i.student_id
       LEFT JOIN users.users_account_info a ON a.user_id = u.id
       WHERE i.company_id = $1 ORDER BY i.created_at DESC`,
      [companyId]
    );
    return r.rows;
  }

  async listInterestsForStudent(studentId: string): Promise<any[]> {
    const r = await query(
      `SELECT i.id, i.status, i.message, i.created_at, i.responded_at,
              cp.company_name, cp.website, cp.verified
       FROM hiring.company_interests i JOIN hiring.company_profiles cp ON cp.id = i.company_id
       WHERE i.student_id = $1 AND i.status <> 'withdrawn' ORDER BY i.created_at DESC`,
      [studentId]
    );
    return r.rows;
  }

  async respondToInterest(interestId: string, studentId: string, accept: boolean): Promise<any | null> {
    const r = await query(
      `UPDATE hiring.company_interests
       SET status = $3, responded_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND student_id = $2 AND status = 'pending' RETURNING *`,
      [interestId, studentId, accept ? 'accepted' : 'declined']
    );
    return r.rows[0] || null;
  }
}

export const hiringRepository = new HiringRepository();
