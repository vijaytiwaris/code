/**
 * Migration (Bug Hunt phase 4):
 *  - hiring.exam_bug_hunt: Bug Hunt challenges that are part of a company exam
 *  - learning.bug_hunt_attempts.contest_id: which exam an attempt belongs to (NULL = practice)
 *  - hiring.talent_profiles.share_bug_hunt: student opt-in to show Bug Hunt skills to companies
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

async function run() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS hiring.exam_bug_hunt (
        contest_id UUID NOT NULL REFERENCES contests.contests(id) ON DELETE CASCADE,
        challenge_id UUID NOT NULL REFERENCES learning.bug_hunt_challenges(id) ON DELETE CASCADE,
        position INT NOT NULL DEFAULT 1,
        points INT NOT NULL DEFAULT 100,
        PRIMARY KEY (contest_id, challenge_id)
      );
    `);
    await pool.query(`ALTER TABLE learning.bug_hunt_attempts ADD COLUMN IF NOT EXISTS contest_id UUID;`);
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_bug_hunt_attempts_user_challenge ON learning.bug_hunt_attempts (user_id, challenge_id);`
    );
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_bug_hunt_attempts_contest ON learning.bug_hunt_attempts (contest_id) WHERE contest_id IS NOT NULL;`
    );
    await pool.query(
      `ALTER TABLE hiring.talent_profiles ADD COLUMN IF NOT EXISTS share_bug_hunt BOOLEAN NOT NULL DEFAULT false;`
    );
    console.log('Bug Hunt phase 4 migration complete.');
  } catch (e) {
    console.error('Migration failed:', e);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
run();
