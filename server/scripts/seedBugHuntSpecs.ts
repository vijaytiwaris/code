/**
 * Link executable specs to Bug Hunt challenges (idempotent).
 *
 * For every spec: the buggy code must FAIL at least one case and the reference solution must
 * PASS every case. A spec that does not satisfy this is NOT written, so a broken answer key
 * can never reach students.
 *
 * Run after migrations/addBugHuntTestSpec.ts:
 *   npx ts-node -r tsconfig-paths/register scripts/seedBugHuntSpecs.ts
 */
import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();
import { BUG_HUNT_SPECS, BUG_CATEGORIES } from '../src/data/bugHuntSpecs';
import { runCases, caseMatches } from '../src/services/bugHuntRunner';
import { PHASE2_CHALLENGES } from '../src/data/bugHuntPhase2';
import { PHASE2B_CHALLENGES } from '../src/data/bugHuntPhase2b';
import { REVIEW_CHALLENGES } from '../src/data/bugHuntReview';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'code',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function main() {
  let ok = 0;
  let bad = 0;
  for (const entry of BUG_HUNT_SPECS) {
    if (!BUG_CATEGORIES[entry.category]) throw new Error(`Unknown category ${entry.category}`);
    const names = [entry.match, entry.spec.fn];
    const found = await pool.query(
      `SELECT id, title, language, buggy_code, reference_solution FROM learning.bug_hunt_challenges
       WHERE ${names.map((_, i) => `buggy_code ~ $${i + 1}`).join(' OR ')} ORDER BY created_at LIMIT 1`,
      names.map((n) => `(function|def)\\s+${n}\\s*\\(`)
    );
    if (!found.rows.length) {
      console.log(`SKIP  ${entry.match}: no challenge row`);
      continue;
    }
    const row = found.rows[0];
    const buggy = entry.override?.buggy_code ?? row.buggy_code;
    const reference = entry.override?.reference_solution ?? row.reference_solution;

    const refRun = await runCases(reference, row.language, entry.spec.cases);
    const buggyRun = await runCases(buggy, row.language, entry.spec.cases);
    const refAll = refRun.ran && entry.spec.cases.every((c, i) => caseMatches(c, refRun.results[i]));
    const buggyFails = !buggyRun.ran || entry.spec.cases.some((c, i) => !caseMatches(c, buggyRun.results[i]));
    if (!refAll || !buggyFails) {
      bad++;
      console.log(`FAIL  ${row.title}: reference passes all=${refAll}, buggy fails some=${buggyFails}`);
      if (!refAll) console.log('      reference run:', JSON.stringify(refRun).slice(0, 600));
      continue;
    }

    const toShown = (c: { expr?: string; body?: string; expected: unknown }) => ({
      input: (c.expr ?? c.body) as string,
      expected: JSON.stringify(c.expected),
    });
    const samples = entry.spec.cases.filter((c) => c.sample).map(toShown);
    const hidden = entry.spec.cases.filter((c) => !c.sample).map(toShown);
    const o = entry.override;
    await pool.query(
      `UPDATE learning.bug_hunt_challenges SET
         test_spec = $2, bug_category = $3, sample_tests = $4, hidden_tests = $5,
         description = COALESCE($6, description), buggy_code = $7, reference_solution = $8,
         reference_failing_input = COALESCE($9, reference_failing_input), title = COALESCE($10, title)
       WHERE id = $1`,
      [
        row.id,
        JSON.stringify(entry.spec),
        entry.category,
        JSON.stringify(samples),
        JSON.stringify(hidden),
        o?.description ?? null,
        buggy,
        reference,
        o?.reference_failing_input ?? null,
        o?.title ?? null,
      ]
    );
    ok++;
    console.log(`OK    ${row.title}`);
  }

  // Phase 2: brand-new challenges (inserted only when the answer key validates)
  for (const ch of [...PHASE2_CHALLENGES, ...PHASE2B_CHALLENGES]) {
    if (!BUG_CATEGORIES[ch.category]) throw new Error(`Unknown category ${ch.category}`);
    const refRun = await runCases(ch.reference_solution, ch.language, ch.spec.cases);
    const buggyRun = await runCases(ch.buggy_code, ch.language, ch.spec.cases);
    const refAll = refRun.ran && ch.spec.cases.every((c, i) => caseMatches(c, refRun.results[i]));
    const buggyFails = !buggyRun.ran || ch.spec.cases.some((c, i) => !caseMatches(c, buggyRun.results[i]));
    if (!refAll || !buggyFails) {
      bad++;
      console.log(`FAIL  ${ch.title}: reference passes all=${refAll}, buggy fails some=${buggyFails}`);
      if (!refAll) console.log('      reference run:', JSON.stringify(refRun).slice(0, 700));
      continue;
    }
    const toShown = (c: { expr?: string; body?: string; expected: unknown }) => ({
      input: (c.expr ?? c.body) as string,
      expected: JSON.stringify(c.expected),
    });
    const values = [
      ch.title, ch.description, ch.buggy_code, ch.language, ch.category, ch.reference_failing_input,
      JSON.stringify(ch.spec.cases.filter((c) => c.sample).map(toShown)),
      JSON.stringify(ch.spec.cases.filter((c) => !c.sample).map(toShown)),
      ch.reference_solution, ch.difficulty, JSON.stringify(ch.spec),
    ];
    const exists = await pool.query('SELECT id FROM learning.bug_hunt_challenges WHERE title = $1', [ch.title]);
    if (exists.rows.length) {
      await pool.query(
        `UPDATE learning.bug_hunt_challenges SET description=$2, buggy_code=$3, language=$4, bug_category=$5,
           reference_failing_input=$6, sample_tests=$7, hidden_tests=$8, reference_solution=$9, difficulty=$10, test_spec=$11
         WHERE id=$1`,
        [exists.rows[0].id, ...values.slice(1)]
      );
      console.log(`UPD   ${ch.title}`);
    } else {
      await pool.query(
        `INSERT INTO learning.bug_hunt_challenges (title, description, buggy_code, language, bug_category,
           reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty, test_spec)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        values
      );
      console.log(`NEW   ${ch.title}`);
    }
    ok++;
  }

  // Review-an-AI-diff challenges (no execution; answer key = faulty line numbers)
  for (const r of REVIEW_CHALLENGES) {
    if (!BUG_CATEGORIES[r.category]) throw new Error(`Unknown category ${r.category}`);
    const valid =
      r.faulty.length > 0 &&
      r.faulty.every((n) => Number.isInteger(n) && n >= 1 && n <= r.lines.length && r.lines[n - 1].trim() !== '') &&
      r.faulty.every((n) => !!r.reasons[n]);
    if (!valid) {
      bad++;
      console.log(`FAIL  ${r.title}: faulty lines out of range, blank, or missing a reason`);
      continue;
    }
    const code = r.lines.join('\n');
    const reviewSpec = JSON.stringify({ kind: 'review', faulty: r.faulty, reasons: r.reasons });
    const exists = await pool.query('SELECT id FROM learning.bug_hunt_challenges WHERE title = $1', [r.title]);
    if (exists.rows.length) {
      await pool.query(
        `UPDATE learning.bug_hunt_challenges SET description=$2, buggy_code=$3, language=$4, bug_category=$5,
           difficulty=$6, review_spec=$7, test_spec=NULL WHERE id=$1`,
        [exists.rows[0].id, r.description, code, r.language, r.category, r.difficulty, reviewSpec]
      );
      console.log(`UPD   ${r.title}`);
    } else {
      await pool.query(
        `INSERT INTO learning.bug_hunt_challenges (title, description, buggy_code, language, bug_category,
           reference_failing_input, sample_tests, hidden_tests, difficulty, review_spec)
         VALUES ($1,$2,$3,$4,$5,'','[]','[]',$6,$7)`,
        [r.title, r.description, code, r.language, r.category, r.difficulty, reviewSpec]
      );
      console.log(`NEW   ${r.title}`);
    }
    ok++;
  }

  console.log(`\n${ok} linked, ${bad} rejected (broken spec)`);
  if (bad) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
