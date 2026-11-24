 # AI Content Pipeline

Status: Draft v1
Companion docs: `docs/ai-era-feature-spec.md` (features), `ai_era_project.md` (vision), `project.md` (roadmap)

---

## 1. Purpose

The site must always have useful, published content. This pipeline uses AI to generate problems, tests, hints, and editorials, and only publishes content that passes automated checks and quality rules.

Two guarantees:
1. **Content never runs out.** The site keeps a minimum inventory of published problems per topic and difficulty.
2. **Bad content never goes live.** Nothing is published unless it passes validation. A failed or paused pipeline never removes existing published content.

---

## 2. Scope

In scope:
- Generating problem statements, samples, constraints, and tags
- Generating reference solutions and test cases
- Validating everything by execution
- Publishing, archiving, and reviewing content
- Scheduling, quotas, and cost control

Out of scope (for v1):
- Video generation
- Premium content pricing
- User-submitted problems (separate feature, same validation applies later)

---

## 3. High-Level Flow

```
 ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
 │ 1. Planner   │ → │ 2. Generator │ → │ 3. Validator │ → │ 4. Quality   │ → │ 5. Publisher │
 │ (what to     │   │ (AI writes   │   │ (sandbox run,│   │ (similarity, │   │ (draft /     │
 │  make next)  │   │  content)    │   │  cross-check)│   │  critic, diff│   │  review /    │
 └──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘   │  published)  │
                                                                             └──────────────┘
```

Each stage writes its result to a run record, so any problem can be traced back to the exact run that created it.

---

## 4. Stages

### 4.1 Planner

Decides what to generate next.

**Inputs**
- Inventory counts: published problems per (category, difficulty)
- Target minimums (see section 6)
- Pending queue size
- Remaining daily budget

**Output:** a list of "generation jobs", each with `category_id`, `difficulty_level`, `template` (classic, real-world, bug-hunt), and `language_set`.

**Rules**
- Generate only where inventory is below the minimum.
- Prefer gaps in weak categories over categories that already have plenty.
- Never generate more than the daily cap.

### 4.2 Generator

Asks the AI provider for structured output.

**Output contract (strict JSON, validated by schema before any further step):**

```json
{
  "title": "string",
  "statement_markdown": "string",
  "constraints_text": "string",
  "sample_input": "string",
  "sample_output": "string",
  "sample_explanation": "string",
  "tags": ["string"],
  "difficulty_level": "Easy | Medium | Hard | Expert",
  "reference_solutions": {
    "brute_force": { "python": "string", "javascript": "string" },
    "optimal":     { "python": "string", "javascript": "string" }
  },
  "test_inputs": ["string"],
  "editorial_markdown": "string",
  "hints": ["string", "string", "string", "string"]
}
```

**Rules**
- Prompt states: original problem, not copied from any existing platform.
- Output that fails JSON schema validation is retried once, then the job is marked `failed`.
- Hints follow the 4-level ladder from `docs/ai-era-feature-spec.md` (F1).

### 4.3 Validator

Checks the content by running it. The AI's claims are never trusted on their own.

| Check | How | Pass condition |
|---|---|---|
| Sample correctness | Run `optimal` on `sample_input` | Output equals `sample_output` |
| Brute-force agreement | Run `brute_force` and `optimal` on 200 small random inputs | Outputs match on all |
| Test expected outputs | Compute expected output for each `test_inputs` item with `brute_force` | Computed, not AI-written |
| Language agreement | Run the same inputs in Python and JavaScript | Outputs match |
| Time limit | Run `optimal` on max-size input from constraints | Finishes within `time_limit` |
| Input validity | Check each test input against constraints | All within constraints |

**Result:** a `validation_report` JSON stored with the problem. Any failed check sets the problem to `needs_review` with the failing check named.

**Important:** if `brute_force` and `optimal` disagree, the problem is never published automatically. Either the statement is ambiguous or the solution is wrong.

### 4.4 Quality Checks

Run after validation passes.

1. **Duplicate check:** normalize title and compare with existing problems (title similarity and statement embedding similarity if available). Threshold: above 0.85 similarity goes to `needs_review`.
2. **Originality check:** same similarity check against a reference list of known problem titles (maintained by educators).
3. **Critic pass:** a second AI call reviews the statement for ambiguity, missing constraints, and sample consistency. Output: pass / revise with reasons.
4. **Difficulty estimate:** AI label is stored as `suggested_difficulty`. Real difficulty is updated later from solve rate.

### 4.5 Publisher

Decides the final status.

| Condition | Status |
|---|---|
| Any validation check failed | `needs_review` |
| Duplicate or originality flag | `needs_review` |
| Critic says revise | `needs_review` |
| All checks pass, and sampling rule does not select it | `published` |
| All checks pass, and sampling rule selects it (for example 10%) | `draft`, then human review, then `published` |
| Rejected by a human reviewer | `archived` |

Status values use the existing `problems.problems.status` column: `draft`, `published`, `archived`. `needs_review` is added as a new value (see section 7).

---

## 5. Human Review

### 5.1 Review queue (admin panel)

Shows each problem with:
- Statement preview and rendered samples
- Validation report (which checks passed or failed)
- Duplicate candidates with similarity scores
- Reference solutions and generated tests
- Actions: approve (publish), edit and re-validate, reject (archive), regenerate

### 5.2 Rules for reviewers
- Reviewer does not need to read every line of a passing problem. Focus on the statement clarity and the editorial.
- Any edit to statement, samples, or solutions triggers full re-validation before publish is allowed.
- Reviewer ID and timestamp are stored.

### 5.3 Sampling
- Passing problems are sampled for human review at a fixed rate (start at 10%).
- If sampled problems show more than 5% issues, the sampling rate goes up automatically.

---

## 6. Content Inventory Guarantees

These rules keep the site populated.

**Minimum inventory (per category and difficulty)**

| Difficulty | Minimum published per category |
|---|---|
| Easy | 15 |
| Medium | 20 |
| Hard | 10 |

These numbers are starting points. Adjust them after the first month based on user activity.

**Safety rules**
- Auto-archive is never applied to published problems by the pipeline. Only a human can archive a published problem.
- If the pipeline stops (provider down, budget used up), the site keeps serving all currently published content.
- A "content health" check runs daily and alerts the team if any category falls below its minimum and the pipeline has not produced replacements in 48 hours.

**Fallback**
- If inventory drops below the minimum, the planner raises that gap's priority.
- If the AI provider is unavailable, the planner waits and retries with backoff. It does not publish unvalidated content as a workaround.

---

## 7. Data Model

### 7.1 Changes to `problems.problems`

The table already has `status` (`draft`, `published`, `archived`), `author_id`, and `editorial`. Add:

| Column | Type | Purpose |
|---|---|---|
| `status` | (existing) | Add value `needs_review` to the allowed set |
| `generated_by` | VARCHAR(20), default `'human'` | `human` or `ai` |
| `generation_run_id` | UUID, nullable, FK to `problems.content_generation_runs.id` | Traces the creating run |
| `validation_report` | JSONB, nullable | Stored check results |
| `suggested_difficulty` | VARCHAR(20), nullable | AI-estimated difficulty |
| `review_status` | VARCHAR(20), nullable | `pending`, `approved`, `rejected` |
| `reviewed_by` | UUID, nullable, FK to `users.users_credentials.id` | Reviewer |
| `reviewed_at` | TIMESTAMP, nullable | Review time |

### 7.2 New tables

**`problems.content_generation_runs`** (one row per generation job)
- `id` UUID PK
- `category_id` UUID FK
- `difficulty_level` VARCHAR(20)
- `template` VARCHAR(50)
- `status` VARCHAR(20): `queued`, `generating`, `validating`, `completed`, `failed`
- `provider` VARCHAR(50), `model` VARCHAR(100)
- `input_tokens` INTEGER, `output_tokens` INTEGER, `estimated_cost_usd` DECIMAL(10,4)
- `error_message` TEXT, nullable
- `created_at`, `completed_at`

**`problems.content_reference_solutions`**
- `id` UUID PK, `problem_id` UUID FK
- `kind` VARCHAR(20): `brute_force`, `optimal`
- `language` VARCHAR(20), `source_code` TEXT
- `verified` BOOLEAN

**`problems.content_review_actions`** (audit trail)
- `id` UUID PK, `problem_id` UUID FK, `reviewer_id` UUID FK
- `action` VARCHAR(20): `approve`, `reject`, `edit`, `regenerate`
- `notes` TEXT, `created_at`

Before creating these, confirm naming against `server/scripts/database/code.sql`. Names here follow the existing `schema.table` convention.

---

## 8. Scheduling and Jobs

The project already uses Bull queues with cron repeat jobs (`server/src/jobs/cleanupJobs.ts`). The pipeline follows the same pattern.

| Job | Schedule | Purpose |
|---|---|---|
| `planner` | Every 6 hours | Compute gaps, enqueue generation jobs |
| `generator` | Queue worker, concurrency 2 | Call AI provider, store raw output |
| `validator` | Queue worker, concurrency 2 | Run sandbox checks |
| `publisher` | Triggered after validation | Set final status |
| `content-health` | Daily at 08:00 | Inventory report and alerts |

**Retries:** generator and validator retry 2 times with exponential backoff. After that the run is marked `failed` and visible in the admin panel.

**Concurrency:** keep low, because each validation run uses sandbox resources.

---

## 9. Cost and Quotas

- **Daily generation cap:** start at 20 problems per day. Raise after monitoring.
- **Monthly budget cap:** set in environment config. When 80% is reached, planner drops to minimum-only generation. At 100%, pipeline pauses.
- **Token logging:** every run stores token counts and estimated cost (section 7.2).
- **Batching:** generate problems in batches per category to reuse prompt context.
- **Cheaper model for critic and similarity-related steps**, stronger model for generation. Model names are configuration, not code.

---

## 10. Security and Compliance

- **API keys:** stored in environment variables, never in code, never in logs.
  - Current code passes the Gemini key in the URL query string (`server/src/services/aiCodeReviewService.ts`). Move it to a request header before the pipeline uses the same service.
- **Sandbox:** all generated code runs in the existing sandbox with time and memory limits. Generated code is treated as untrusted.
- **Prompt content:** only problem-related text is sent to the provider. No user personal data.
- **Copyright:** prompts require original problems. Similarity checks guard against copies of known problems. Educators maintain a list of titles to avoid.
- **Labeling:** AI-generated problems show an "AI-generated" label in the UI until a human has reviewed them. Label removal is recorded in `content_review_actions`.

---

## 11. Observability

Metrics to track:
- Published problems per category and difficulty (vs minimums)
- Runs by status (completed, failed, needs_review)
- Validation failure reasons (top 5)
- Human review approval rate
- Cost per published problem
- Time from run start to publish

Alerts:
- Category below minimum for more than 48 hours
- Validation failure rate above 40% in a day
- Monthly budget above 80%
- Provider errors above 10% of calls

---

## 12. Milestones

| Milestone | Scope | Done when |
|---|---|---|
| P0 | Manual script: generate 10 problems for one category, run validator locally | 8 or more of 10 pass validation, and you have reviewed them by hand |
| P1 | Schema changes and validator in the server, sandbox integration | Validation report is stored for every generated problem |
| P2 | Admin review queue (approve, edit, reject, regenerate) | Reviewer can publish a problem end to end |
| P3 | Planner, scheduled jobs, inventory minimums | Site stays above minimums for 2 weeks without manual generation |
| P4 | Content health dashboard, alerts, cost controls | Alerts fire in a test, budget pause works |

---

## 13. Open Questions

1. Which AI provider(s) for generation and for critic? Keep provider-agnostic from day one?
2. Which languages must reference solutions cover at launch?
3. Who owns the "avoid these titles" list and the reviewers?
4. Minimum inventory numbers: are the starting values (15 / 20 / 10 per category) right for your launch?
5. Sampling rate for human review: start at 10%, or 100% for the first month?
6. Monthly AI budget amount?
