/**
 * Migration: Create AI-Era Database Tables
 * 
 * Tables created:
 * - learning.hint_requests
 * - learning.explain_attempts
 * - learning.bug_hunt_challenges
 * - learning.bug_hunt_attempts
 * - learning.adversarial_tests
 * - submissions.complexity_measurements
 */

import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'code',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'ekta',
});

async function runMigration() {
  const client = await pool.connect();
  try {
    console.log('🔄 Running AI-Era Tables Migration...');
    await client.query('BEGIN');

    // Ensure schemas exist
    await client.query('CREATE SCHEMA IF NOT EXISTS learning;');
    await client.query('CREATE SCHEMA IF NOT EXISTS submissions;');

    // 1. learning.hint_requests
    await client.query(`
      CREATE TABLE IF NOT EXISTS learning.hint_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        problem_id UUID NOT NULL,
        level INT NOT NULL CHECK (level BETWEEN 1 AND 4),
        hint_text TEXT,
        requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        solved_after BOOLEAN DEFAULT FALSE
      );
      CREATE INDEX IF NOT EXISTS idx_hint_requests_user ON learning.hint_requests(user_id);
      CREATE INDEX IF NOT EXISTS idx_hint_requests_problem ON learning.hint_requests(problem_id);
    `);
    console.log('✅ Created learning.hint_requests');

    // 2. learning.explain_attempts
    await client.query(`
      CREATE TABLE IF NOT EXISTS learning.explain_attempts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        problem_id UUID NOT NULL,
        approach_text TEXT NOT NULL,
        data_structure VARCHAR(100),
        estimated_time VARCHAR(50),
        estimated_space VARCHAR(50),
        scores JSONB NOT NULL DEFAULT '{}',
        feedback TEXT,
        follow_up_questions JSONB NOT NULL DEFAULT '[]',
        follow_up_answers JSONB NOT NULL DEFAULT '[]',
        passed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_explain_attempts_user ON learning.explain_attempts(user_id);
      CREATE INDEX IF NOT EXISTS idx_explain_attempts_problem ON learning.explain_attempts(problem_id);
    `);
    console.log('✅ Created learning.explain_attempts');

    // 3. learning.bug_hunt_challenges
    await client.query(`
      CREATE TABLE IF NOT EXISTS learning.bug_hunt_challenges (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        problem_id UUID,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        buggy_code TEXT NOT NULL,
        language VARCHAR(50) NOT NULL DEFAULT 'JavaScript',
        bug_category VARCHAR(100) NOT NULL,
        reference_failing_input TEXT NOT NULL,
        sample_tests JSONB NOT NULL DEFAULT '[]',
        hidden_tests JSONB NOT NULL DEFAULT '[]',
        reference_solution TEXT,
        difficulty VARCHAR(20) DEFAULT 'Medium',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Created learning.bug_hunt_challenges');

    // 4. learning.bug_hunt_attempts
    await client.query(`
      CREATE TABLE IF NOT EXISTS learning.bug_hunt_attempts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        challenge_id UUID NOT NULL REFERENCES learning.bug_hunt_challenges(id) ON DELETE CASCADE,
        adversarial_input TEXT NOT NULL,
        fixed_code TEXT NOT NULL,
        selected_category VARCHAR(100),
        explanation TEXT,
        score INT NOT NULL DEFAULT 0,
        is_successful BOOLEAN DEFAULT FALSE,
        test_results JSONB DEFAULT '{}',
        submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_bug_hunt_attempts_user ON learning.bug_hunt_attempts(user_id);
    `);
    console.log('✅ Created learning.bug_hunt_attempts');

    // 5. learning.adversarial_tests
    await client.query(`
      CREATE TABLE IF NOT EXISTS learning.adversarial_tests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        problem_id UUID NOT NULL,
        test_input TEXT NOT NULL,
        failed_references JSONB NOT NULL DEFAULT '[]',
        passed_correct_solution BOOLEAN DEFAULT TRUE,
        is_valuable BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_adversarial_tests_problem ON learning.adversarial_tests(problem_id);
    `);
    console.log('✅ Created learning.adversarial_tests');

    // 6. submissions.complexity_measurements
    await client.query(`
      CREATE TABLE IF NOT EXISTS submissions.complexity_measurements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        submission_id UUID,
        user_id UUID,
        problem_id UUID,
        measured_class VARCHAR(50) NOT NULL,
        stated_class VARCHAR(50),
        sample_sizes JSONB NOT NULL DEFAULT '[]',
        verdict VARCHAR(50) NOT NULL DEFAULT 'matches',
        explanation TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_complexity_measurements_user ON submissions.complexity_measurements(user_id);
    `);
    console.log('✅ Created submissions.complexity_measurements');

    await client.query('COMMIT');
    console.log('🎉 AI-Era Migration successfully finished!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', err);
    process.exit(1);
  } finally {
    client.release();
    pool.end();
  }
}

runMigration();
