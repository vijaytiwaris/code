/**
 * Migration: Hiring / company portal tables
 *
 * Tables created:
 * - hiring.company_profiles   (one per `business` account; verified by an admin)
 * - hiring.exam_invites       (a company invites students, by email, to an exam)
 * - hiring.talent_profiles    (student opt-in: visible to verified companies)
 * - hiring.company_interests  (company -> student approach; contact is revealed only on accept)
 *
 * Also adds contests.contests.company_id: a company exam is a contest owned by a company,
 * which reuses the existing problems / participants / submissions / leaderboard engine.
 */

import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'code',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function runMigration() {
  const client = await pool.connect();
  try {
    console.log('Running hiring tables migration...');
    await client.query('BEGIN');

    await client.query('CREATE SCHEMA IF NOT EXISTS hiring;');

    await client.query(`
      CREATE TABLE IF NOT EXISTS hiring.company_profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL UNIQUE
          REFERENCES users.users_credentials(id) ON DELETE CASCADE ON UPDATE CASCADE,
        company_name VARCHAR(300) NOT NULL,
        website VARCHAR(500),
        description TEXT,
        industry VARCHAR(150),
        company_size VARCHAR(50),
        logo_url VARCHAR(500),
        verified BOOLEAN NOT NULL DEFAULT false,
        verified_at TIMESTAMP,
        verified_by UUID REFERENCES users.users_credentials(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_company_name_len CHECK (char_length(company_name) >= 2)
      );
    `);

    await client.query(`
      ALTER TABLE contests.contests
        ADD COLUMN IF NOT EXISTS company_id UUID
          REFERENCES hiring.company_profiles(id) ON DELETE SET NULL ON UPDATE CASCADE;
    `);
    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_contests_company_id ON contests.contests(company_id);`
    );

    await client.query(`
      CREATE TABLE IF NOT EXISTS hiring.exam_invites (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        contest_id UUID NOT NULL
          REFERENCES contests.contests(id) ON DELETE CASCADE ON UPDATE CASCADE,
        email VARCHAR(255) NOT NULL,
        invited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT uq_exam_invite UNIQUE (contest_id, email)
      );
    `);
    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_exam_invites_email ON hiring.exam_invites(lower(email));`
    );

    await client.query(`
      CREATE TABLE IF NOT EXISTS hiring.talent_profiles (
        user_id UUID PRIMARY KEY
          REFERENCES users.users_credentials(id) ON DELETE CASCADE ON UPDATE CASCADE,
        open_to_opportunities BOOLEAN NOT NULL DEFAULT false,
        headline VARCHAR(200),
        preferred_roles TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS hiring.company_interests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL
          REFERENCES hiring.company_profiles(id) ON DELETE CASCADE ON UPDATE CASCADE,
        student_id UUID NOT NULL
          REFERENCES users.users_credentials(id) ON DELETE CASCADE ON UPDATE CASCADE,
        contest_id UUID REFERENCES contests.contests(id) ON DELETE SET NULL,
        message TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        responded_at TIMESTAMP,
        CONSTRAINT chk_interest_status CHECK (status IN ('pending', 'accepted', 'declined', 'withdrawn')),
        CONSTRAINT uq_company_student UNIQUE (company_id, student_id)
      );
    `);
    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_interests_student ON hiring.company_interests(student_id);`
    );

    await client.query('COMMIT');
    console.log('Hiring tables migration complete.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Hiring tables migration failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
