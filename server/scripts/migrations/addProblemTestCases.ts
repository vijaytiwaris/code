/**
 * Adds the test cases in scripts/data/problem_tests.json and drafts problems that cannot be judged.
 * Safe to re-run: an input the problem already has is skipped. Nothing is deleted.
 *
 * Usage (from server/): npx ts-node -r tsconfig-paths/register scripts/migrations/addProblemTestCases.ts
 */
import fs from 'fs';
import path from 'path';
import { pool } from '@/config/database';

interface NewTest {
  input: string;
  output: string;
  type?: 'sample' | 'hidden';
}

// Async/design problems (and one junk row) that the stdin/stdout judge cannot check.
// They are set to draft, not deleted, and only while they still have no test case.
const UNJUDGEABLE = [
  'dfd', 'promise-all-js', 'deep-clone-object-js', 'event-emitter-js', 'debounce-function-js', 'lru-cache-ttl',
  'package-dependency-resolution', 'log-stream-sliding-window', 'autocomplete-prefix-trie',
  'job-scheduler-priority-queue', 'debounced-event-processor', 'url-shortener-collision',
];

const normalise = (input: string): string => input.replace(/\r/g, '').trim();

async function run() {
  const file = path.join(__dirname, '../data/problem_tests.json');
  const data: Record<string, NewTest[]> = JSON.parse(fs.readFileSync(file, 'utf8'));
  const client = await pool.connect();
  let added = 0;
  const unknown: string[] = [];

  try {
    await client.query('BEGIN');
    for (const [slug, tests] of Object.entries(data)) {
      const problem = await client.query('SELECT id FROM problems.problems WHERE problem_slug = $1', [slug]);
      if (problem.rowCount === 0) {
        unknown.push(slug);
        continue;
      }
      const problemId = problem.rows[0].id;
      const current = await client.query(
        'SELECT input_data, display_order FROM problems.test_cases WHERE problem_id = $1',
        [problemId]
      );
      const have = new Set(current.rows.map((r) => normalise(r.input_data)));
      let order = current.rows.reduce((max, r) => Math.max(max, r.display_order || 0), 0);

      for (const test of tests) {
        if (have.has(normalise(test.input))) continue;
        await client.query(
          `INSERT INTO problems.test_cases (problem_id, test_case_type, input_data, expected_output, display_order)
           VALUES ($1, $2, $3, $4, $5)`,
          [problemId, test.type ?? 'hidden', test.input, test.output, ++order]
        );
        added++;
      }
    }
    const hidden = await client.query(
      `UPDATE problems.problems p SET status = 'draft'
       WHERE p.problem_slug = ANY($1) AND p.status = 'published'
         AND NOT EXISTS (SELECT 1 FROM problems.test_cases t WHERE t.problem_id = p.id)`,
      [UNJUDGEABLE]
    );
    console.log(`Set ${hidden.rowCount} unjudgeable problems to draft`);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  console.log(`Added ${added} test cases. Slugs not found: ${unknown.length ? unknown.join(', ') : 'none'}`);
}

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
