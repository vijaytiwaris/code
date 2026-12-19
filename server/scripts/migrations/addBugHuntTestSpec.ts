/**
 * Migration: executable test spec for Bug Hunt challenges.
 * Adds learning.bug_hunt_challenges.test_spec (JSONB). Challenges without a spec are
 * not gradable and are not offered to students.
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
    await pool.query('ALTER TABLE learning.bug_hunt_challenges ADD COLUMN IF NOT EXISTS test_spec JSONB;');
    // "Review an AI diff" challenges: line answer key instead of executable tests
    await pool.query('ALTER TABLE learning.bug_hunt_challenges ADD COLUMN IF NOT EXISTS review_spec JSONB;');
    console.log('Bug Hunt test_spec migration complete.');
  } catch (e) {
    console.error('Migration failed:', e);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
run();
