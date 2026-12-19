/**
 * Integration Tests for AI-Era Features (F1–F9) & Content Pipeline HTTP APIs
 * Verifies real Express routes, auth guards, DB persistence, and seeded datasets.
 */

import request from 'supertest';
import app from '@/app';
import { pool } from '@/config/database';
import { generateAccessToken } from '@/utils/encryption';

describe('AI-Era & Content Pipeline Integration API Tests', () => {
  let studentToken = '';
  let studentUserId = '';
  let sampleProblemId = '';
  let bugHuntChallengeId = '';

  beforeAll(async () => {
    // Lookup seeded active student user from PostgreSQL
    const userRes = await pool.query(
      `SELECT c.id, c.email, a.account_type
       FROM users.users_credentials c
       JOIN users.users_account_info a ON a.user_id = c.id
       WHERE a.account_status = 'active'
       ORDER BY (c.email = 'student@gmail.com') DESC
       LIMIT 1`
    );

    if (userRes.rows.length > 0) {
      const u = userRes.rows[0];
      studentUserId = u.id;
      studentToken = generateAccessToken({
        userId: u.id,
        email: u.email,
        role: u.account_type || 'student',
      });
    }

    const probRes = await pool.query(
      `SELECT id FROM problems.problems WHERE status = 'published' LIMIT 1`
    );
    if (probRes.rows.length > 0) {
      sampleProblemId = probRes.rows[0].id;
    }

    const bhRes = await pool.query(`SELECT id FROM learning.bug_hunt_challenges WHERE test_spec->>'fn' = 'binarySearch' LIMIT 1`);
    if (bhRes.rows.length > 0) {
      bugHuntChallengeId = bhRes.rows[0].id;
    }
  });

  afterAll(async () => {
    // Cleanup synthetic integration test artifacts
    if (studentUserId) {
      await pool.query(
        `DELETE FROM learning.explain_attempts WHERE user_id = $1 AND approach_text LIKE '[ITEST]%'`,
        [studentUserId]
      );
      await pool.query(
        `DELETE FROM learning.adversarial_tests WHERE user_id = $1 AND test_input LIKE '[ITEST]%'`,
        [studentUserId]
      );
      await pool.query(
        `DELETE FROM learning.bug_hunt_attempts WHERE user_id = $1 AND explanation LIKE '[ITEST]%'`,
        [studentUserId]
      );
    }
    await pool.end();
  });

  it('F8: GET /api/problems includes seeded real-world engineering problems & mapped AI fields', async () => {
    const res = await request(app).get('/api/problems?search=token%20bucket');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);

    const titles = res.body.data.map((p: any) => p.problemTitle);
    expect(titles.some((t: string) => t.toLowerCase().includes('token bucket'))).toBe(true);
  });

  it('F4: GET /api/bug-hunt/challenges exposes 5+ challenges without reference solutions', async () => {
    const res = await request(app).get('/api/bug-hunt/challenges');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(5);

    res.body.data.forEach((c: any) => {
      expect(c.reference_solution).toBeUndefined();
      expect(c.hidden_tests).toBeUndefined();
    });
  });

  it('F1 & Safety: POST /api/ai/ask-mentor works cleanly and labels heuristic fallback when Gemini key absent', async () => {
    const res = await request(app)
      .post('/api/ai/ask-mentor')
      .send({
        problemId: sampleProblemId,
        mode: 'hint',
        userCode: 'function solve() {}',
        language: 'JavaScript',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.content).toBeTruthy();
    expect(['gemini', 'heuristic-engine']).toContain(res.body.data.provider);
  });

  it('F1: POST /api/ai/generate-hints honors level=1..4 with empty userCode for authenticated student', async () => {
    if (!studentToken || !sampleProblemId) return;

    const res = await request(app)
      .post('/api/ai/generate-hints')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        problemId: sampleProblemId,
        userCode: '',
        level: 3,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(3);
    expect(res.body.data[2].level).toBe(3);
  });

  it('F2: POST /api/ai/explain-approach evaluates approach and returns 0-4 rubric + follow-up questions', async () => {
    if (!sampleProblemId) return;

    const res = await request(app)
      .post('/api/ai/explain-approach')
      .set('Authorization', studentToken ? `Bearer ${studentToken}` : '')
      .send({
        problemId: sampleProblemId,
        approachText:
          '[ITEST] Use a hash map and sliding window invariant, checking empty arrays and overflow edge cases.',
        dataStructure: 'Hash Map',
        estimatedTime: 'O(N)',
        estimatedSpace: 'O(N)',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.passed).toBe(true);
    expect(res.body.data.scores.overall).toBeGreaterThanOrEqual(2.5);
  });

  it('F3: POST /api/ai/review-code rejects unaccepted problems (403) unless user has Accepted submission', async () => {
    if (!studentToken || !sampleProblemId) return;

    // Create a non-accepted problem context or query a problem without accepted submission
    const subCheck = await pool.query(
      `SELECT id FROM problems.problems p
       WHERE status = 'published'
         AND NOT EXISTS (
           SELECT 1 FROM submissions.submissions s
           WHERE s.problem_id = p.id AND s.user_id = $1 AND s.submission_status = 'accepted'
         )
       LIMIT 1`,
      [studentUserId]
    );

    if (subCheck.rows.length > 0) {
      const unacceptedProbId = subCheck.rows[0].id;
      const res = await request(app)
        .post('/api/ai/review-code')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          problemId: unacceptedProbId,
          code: 'function test() { return 1; }',
          language: 'JavaScript',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    }
  });

  it('F4: POST /api/bug-hunt/challenges/:id/attempts validates auth & scores attempt', async () => {
    const unauth = await request(app)
      .post(`/api/bug-hunt/challenges/${bugHuntChallengeId}/attempts`)
      .send({ adversarialInput: 'x', fixedCode: 'y', selectedCategory: 'off-by-one' });
    expect(unauth.status).toBe(401);

    if (!studentToken || !bugHuntChallengeId) return;
    const authRes = await request(app)
      .post(`/api/bug-hunt/challenges/${bugHuntChallengeId}/attempts`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        adversarialInput: 'binarySearch([5], 5)',
        fixedCode: 'function binarySearch(arr, target) { let l=0, r=arr.length-1; while(l<=r){ let m=Math.floor((l+r)/2); if(arr[m]===target) return m; if(arr[m]<target) l=m+1; else r=m-1; } return -1; }',
        selectedCategory: 'off-by-one',
        explanation: '[ITEST] Changed < to <=',
      });

    expect(authRes.status).toBe(200);
    expect(authRes.body.data.score).toBeGreaterThanOrEqual(70);
  });

  it('F5, F6, F7 & F9: Adversarial tests, complexity measurement, simulation & practice analytics work end-to-end', async () => {
    if (!studentToken || !sampleProblemId) return;

    const advRes = await request(app)
      .post(`/api/problems/${sampleProblemId}/adversarial-tests`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ testInput: '[ITEST] 0' });
    expect(advRes.status).toBe(200);
    expect(advRes.body.data.isValuable).toBe(true);

    const compRes = await request(app)
      .post('/api/ai/measure-complexity')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        problemId: sampleProblemId,
        code: 'for (let i = 0; i < n; i++) { sum += i; }',
        language: 'JavaScript',
        statedClass: 'O(N)',
      });
    expect(compRes.status).toBe(200);
    expect(compRes.body.data.measuredClass).toBe('O(N)');
    expect(compRes.body.data.verdict).toBe('matches');

    const simRes = await request(app)
      .post(`/api/interviews/simulate/${sampleProblemId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ style: 'strict', approach: 'Sliding window', code: 'function f(){}' });
    expect(simRes.status).toBe(200);
    expect(simRes.body.data.style).toBe('strict');

    const analyticsRes = await request(app)
      .get('/api/users/me/practice-analytics')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.success).toBe(true);
  });

  it('Content Pipeline APIs (/health, /inventory, /runs, /review-queue, /plan) respond with valid data', async () => {
    const [health, inventory, runs, reviewQueue, plan] = await Promise.all([
      request(app).get('/api/content-pipeline/health'),
      request(app).get('/api/content-pipeline/inventory'),
      request(app).get('/api/content-pipeline/runs'),
      request(app).get('/api/content-pipeline/review-queue'),
      request(app).post('/api/content-pipeline/plan').send({ execute: false }),
    ]);

    expect(health.status).toBe(200);
    expect(['healthy', 'warning', 'critical']).toContain(health.body.data.status);

    expect(inventory.status).toBe(200);
    expect(inventory.body.data.length).toBeGreaterThanOrEqual(5);

    expect(runs.status).toBe(200);
    expect(Array.isArray(runs.body.data)).toBe(true);

    expect(reviewQueue.status).toBe(200);
    expect(Array.isArray(reviewQueue.body.data)).toBe(true);

    expect(plan.status).toBe(200);
    expect(Array.isArray(plan.body.data.plannedJobs)).toBe(true);
  });
});
