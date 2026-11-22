/**
 * Migration: Create AI Content Pipeline Tables and Schema Extensions
 * 
 * Modifies:
 * - problems.problems (add status 'needs_review', generated_by, generation_run_id, validation_report, suggested_difficulty, review_status, reviewed_by, reviewed_at)
 * 
 * Tables created:
 * - problems.content_generation_runs
 * - problems.content_reference_solutions
 * - problems.content_review_actions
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
    console.log('🔄 Running AI Content Pipeline Tables Migration...');
    await client.query('BEGIN');

    // 1. Update chk_status constraint on problems.problems to include 'needs_review'
    console.log('🔧 Updating problems.problems chk_status constraint...');
    await client.query(`
      ALTER TABLE problems.problems DROP CONSTRAINT IF EXISTS chk_status;
      ALTER TABLE problems.problems ADD CONSTRAINT chk_status 
        CHECK (status IN ('draft', 'published', 'archived', 'needs_review'));
    `);

    // 2. Add content pipeline columns to problems.problems
    console.log('🔧 Adding content pipeline columns to problems.problems...');
    await client.query(`
      ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS generated_by VARCHAR(20) DEFAULT 'human';
      ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS generation_run_id UUID;
      ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS validation_report JSONB;
      ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS suggested_difficulty VARCHAR(20);
      ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS review_status VARCHAR(20) DEFAULT 'pending';
      ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS reviewed_by UUID;
      ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP WITH TIME ZONE;
    `);

    // 3. Create problems.content_generation_runs
    console.log('🔧 Creating problems.content_generation_runs...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS problems.content_generation_runs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id UUID REFERENCES problems.problem_categories(id) ON DELETE SET NULL,
        difficulty_level VARCHAR(20) NOT NULL,
        template VARCHAR(50) DEFAULT 'classic',
        status VARCHAR(20) NOT NULL DEFAULT 'queued',
        provider VARCHAR(50) DEFAULT 'gemini',
        model VARCHAR(100),
        input_tokens INTEGER DEFAULT 0,
        output_tokens INTEGER DEFAULT 0,
        estimated_cost_usd DECIMAL(10,4) DEFAULT 0.0000,
        error_message TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP WITH TIME ZONE
      );
      CREATE INDEX IF NOT EXISTS idx_gen_runs_status ON problems.content_generation_runs(status);
      CREATE INDEX IF NOT EXISTS idx_gen_runs_category ON problems.content_generation_runs(category_id);
    `);

    // 4. Link FK from problems.problems(generation_run_id) to problems.content_generation_runs(id)
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'fk_problem_generation_run'
        ) THEN
          ALTER TABLE problems.problems
            ADD CONSTRAINT fk_problem_generation_run
            FOREIGN KEY (generation_run_id) REFERENCES problems.content_generation_runs(id) ON DELETE SET NULL;
        END IF;
      END $$;
    `);

    // 5. Create problems.content_reference_solutions
    console.log('🔧 Creating problems.content_reference_solutions...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS problems.content_reference_solutions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        problem_id UUID NOT NULL REFERENCES problems.problems(id) ON DELETE CASCADE,
        kind VARCHAR(20) NOT NULL,
        language VARCHAR(20) NOT NULL,
        source_code TEXT NOT NULL,
        verified BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_ref_solutions_problem ON problems.content_reference_solutions(problem_id);
    `);

    // 6. Create problems.content_review_actions
    console.log('🔧 Creating problems.content_review_actions...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS problems.content_review_actions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        problem_id UUID NOT NULL REFERENCES problems.problems(id) ON DELETE CASCADE,
        reviewer_id UUID REFERENCES users.users_credentials(id) ON DELETE SET NULL,
        action VARCHAR(20) NOT NULL,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_review_actions_problem ON problems.content_review_actions(problem_id);
    `);

    // 7. Seed standard problem categories if missing
    console.log('🔧 Seeding standard categories...');
    await client.query(`
      INSERT INTO problems.problem_categories (id, category_name, category_slug, description)
      VALUES
        (gen_random_uuid(), 'Algorithms', 'algorithms', 'Core algorithms, sorting, searching, greedy, divide and conquer'),
        (gen_random_uuid(), 'Data Structures', 'data-structures', 'Arrays, Linked Lists, Stacks, Queues, Hash Tables'),
        (gen_random_uuid(), 'Dynamic Programming', 'dynamic-programming', 'Optimization problems, memoization, tabulation'),
        (gen_random_uuid(), 'Trees & Graphs', 'trees-and-graphs', 'Binary Trees, BSTs, DFS, BFS, Shortest Paths'),
        (gen_random_uuid(), 'System Design & Real-World', 'system-design', 'High-throughput, real-world distributed architectures')
      ON CONFLICT (category_slug) DO NOTHING;
    `);

    await client.query('COMMIT');
    console.log('🎉 AI Content Pipeline migration completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
