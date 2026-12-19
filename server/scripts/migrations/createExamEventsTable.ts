/**
 * Migration: exam integrity events (basic proctoring signals)
 *
 * hiring.exam_events logs things the browser can report during a company exam
 * (tab hidden, window blur, paste, copy). These are signals for the company to review,
 * not proof of cheating: nothing here disqualifies a student automatically.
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
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`
      CREATE TABLE IF NOT EXISTS hiring.exam_events (
        id BIGSERIAL PRIMARY KEY,
        contest_id UUID NOT NULL
          REFERENCES contests.contests(id) ON DELETE CASCADE ON UPDATE CASCADE,
        user_id UUID NOT NULL
          REFERENCES users.users_credentials(id) ON DELETE CASCADE ON UPDATE CASCADE,
        event_type VARCHAR(30) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_exam_event_type CHECK (event_type IN ('tab_hidden', 'window_blur', 'paste', 'copy'))
      );
    `);
    await client.query(
      `CREATE INDEX IF NOT EXISTS idx_exam_events_contest_user ON hiring.exam_events(contest_id, user_id);`
    );
    await client.query('COMMIT');
    console.log('Exam events migration complete.');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', e);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

run();
