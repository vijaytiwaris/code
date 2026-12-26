/**
 * Creates system.video_solutions, or adds its missing columns, (the problem page requests it).
 * Safe to re-run.
 *
 * Usage (from server/): npx ts-node -r tsconfig-paths/register scripts/migrations/createVideoSolutionsTable.ts
 */
import { pool } from '@/config/database';

const SQL = `
CREATE SCHEMA IF NOT EXISTS system;

CREATE TABLE IF NOT EXISTS system.video_solutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id UUID NOT NULL REFERENCES problems.problems(id) ON DELETE CASCADE ON UPDATE CASCADE,
  video_url VARCHAR(500) NOT NULL,
  video_title VARCHAR(500),
  video_description TEXT,
  video_duration INTEGER,
  video_quality VARCHAR(50),
  video_language VARCHAR(10) DEFAULT 'en',
  is_premium BOOLEAN DEFAULT true,
  views_count INTEGER DEFAULT 0,
  transcript TEXT,
  chapters JSONB,
  available_qualities JSONB,
  thumbnail_url VARCHAR(500),
  provider VARCHAR(50),
  provider_video_id VARCHAR(255),
  created_by UUID REFERENCES users.users_credentials(id) ON DELETE SET NULL ON UPDATE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Older databases have the table without these columns
ALTER TABLE system.video_solutions
  ADD COLUMN IF NOT EXISTS transcript TEXT,
  ADD COLUMN IF NOT EXISTS chapters JSONB,
  ADD COLUMN IF NOT EXISTS available_qualities JSONB,
  ADD COLUMN IF NOT EXISTS thumbnail_url VARCHAR(500),
  ADD COLUMN IF NOT EXISTS provider VARCHAR(50),
  ADD COLUMN IF NOT EXISTS provider_video_id VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_video_solutions_problem ON system.video_solutions(problem_id);
`;

pool
  .query(SQL)
  .then(() => console.log('system.video_solutions is ready'))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
