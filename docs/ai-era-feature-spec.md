# AI-Era Feature Specification

Status: Draft v1
Companion docs: `ai_era_project.md` (vision and MVP scope), `project.md` (phase roadmap), `LECTCODE_CURSOR_PROMPTS.md` (build prompts)

---

## 1. Purpose

This document turns the AI-era vision into buildable features. The goal is to help students learn problem solving, reasoning, debugging, and interview communication in a world where AI can write code.

Core principle: **the platform teaches the student to think and judge code. It does not hand over finished solutions.**

---

## 2. Target Users

| Persona | Need | Primary features |
|---|---|---|
| Beginner student | Learn patterns from scratch | Hint ladder, learning path |
| Interview candidate | Practice under pressure, explain clearly | Explain Mode, Mock Interview, No-AI mode |
| Working developer | Review AI-generated code safely | Bug Hunt, Adversarial Tests |
| Educator | Track student reasoning | Process analytics, reports |

---

## 3. Two Practice Modes

Every problem can be attempted in one of two modes, chosen by the student.

| Mode | AI assistance | Purpose | Timer |
|---|---|---|---|
| **Learn mode** | Hints, explain, review, complexity | Build understanding | Optional |
| **Interview mode** | Only the interviewer-style follow-up questions, no hints or code | Simulate real interviews | Required |

Interview mode can be toggled to "AI-allowed" for companies that permit AI in interviews. Default is no AI.

---

## 4. Feature Specifications

### F1. Socratic Hint Ladder

**Goal:** Give the smallest useful nudge. Never return full code.

**Levels**

| Level | Name | Example output |
|---|---|---|
| 1 | Concept anchor | "This looks like a sliding window problem." |
| 2 | Invariant hint | "What stays true about the window as you move the right pointer?" |
| 3 | Pseudocode blueprint | Steps in plain language, no language syntax |
| 4 | Edge-case alert | "Check empty input and duplicate values." |

**Rules**
- Level advances only when the student requests it, or after a stuck signal (no code change for 10 minutes, or 3 failed submissions).
- The hint is generated from the problem statement plus the student's current code. Hints about the student's actual bug are preferred over generic hints.
- Each hint request is logged with level, time, and whether the student later solved the problem.

**User flow**
1. Student clicks "Hint".
2. System shows the next level only.
3. Student may request the next level or continue coding.

**Acceptance criteria**
- No response contains a full working solution in any level.
- Level 3 contains no language-specific syntax.
- Hint request works within 5 seconds for typical input, or shows a loading state.

**Existing base:** `POST /api/ai/generate-hints`, `POST /api/ai/ask-mentor` (mode `hint`), frontend `aiService.ts`, `AITutor.tsx`.

---

### F2. Explain Mode (Explain Before Code)

**Goal:** Students must state their approach before the editor unlocks in Interview mode.

**User flow**
1. Student opens a problem and writes the approach in plain text (idea, data structure, time/space estimate).
2. AI asks 2 to 3 follow-up questions, for example "Why a hash map here?" or "What is the worst-case input?"
3. Student answers. Editor unlocks after the answers are submitted.

**Scoring (0 to 4 per dimension)**
- Clarity of approach
- Correctness of data structure choice
- Complexity estimate
- Handling of edge cases

**Acceptance criteria**
- The AI never states the final approach before the student has attempted it.
- Scores are stored per attempt and visible in progress analytics.

**Existing base:** `POST /api/ai/ask-mentor` (mode `chat`). Interview infrastructure: `server/src/services/mockInterviewService.ts`.

---

### F3. Post-Accept AI Code Review

**Goal:** After the test suite passes, review code on five dimensions. Unlocks only after acceptance.

**Dimensions**
1. Algorithmic complexity (measured and stated)
2. Readability and naming
3. Memory and recursion risk
4. Defensive handling (null, empty, overflow)
5. Language idioms

**Output format**
- Strengths (max 2)
- Improvements (max 3), each with a question to the student rather than a rewrite
- Complexity verdict: matches optimal / suboptimal / worst-case risk

**Acceptance criteria**
- Review is only available for submissions with status Accepted.
- Improvements are phrased as questions or hints, not replacement code.

**Existing base:** `POST /api/ai/review-code`, `POST /api/ai/analyze-complexity`, `server/src/services/aiCodeReviewService.ts`, `codeReviewRepository.ts`.

---

### F4. Bug Hunt Mode

**Goal:** Students find and fix bugs in AI-generated code. This is the main skill for working in the AI era.

**Challenge structure**
- A code snippet written to look correct. It passes about 80% of sample tests but fails a hidden edge case.
- Each challenge has: problem reference, buggy code, known bug category (off-by-one, overflow, empty input, wrong data structure, stale state), and hidden test cases.

**User flow**
1. Student reads the code and the sample tests.
2. Student writes an adversarial test input that makes the code fail.
3. Student fixes the code. Hidden tests run.
4. Student names the bug category and explains the root cause in one or two sentences.

**Scoring**
- Bug found (adversarial input that fails): 40%
- Fix passes hidden tests: 40%
- Root cause explanation matches the category: 20%

**Acceptance criteria**
- The buggy code is stored with the challenge. It is never generated live for the student, so answers are reproducible.
- Each challenge has at least one reference adversarial input.

**Data (proposed tables, to be added to `code.sql`)**
- `learning.bug_hunt_challenges`: id, problem_id, buggy_code, language, bug_category, reference_failing_input, created_at
- `learning.bug_hunt_attempts`: id, user_id, challenge_id, adversarial_input, fixed_code, score, explanation, submitted_at

---

### F5. Adversarial Test Writing

**Goal:** Students write tests that break solutions, for their own code and for others' code.

**Flow**
1. For a problem, student submits test inputs (up to 20 per attempt).
2. Each test is run against a set of reference solutions (correct and known-wrong).
3. Test is "valuable" if it fails at least one known-wrong solution and passes all correct ones.

**Acceptance criteria**
- Tests that fail a correct reference solution are rejected with an explanation (the test input is invalid, not the solution).
- Valid tests are counted in the student's profile.

**Note:** Requires per-problem reference solutions (correct and wrong), written by educators. The AI can draft them, but a human must approve them.

---

### F6. Complexity Verification

**Goal:** Verify complexity by measurement, not only by asking the AI.

**Flow**
1. After acceptance, the system runs the student's code on generated inputs of size 10^2, 10^3, 10^4, 10^5 (with the problem's constraints).
2. Measured runtime growth is fitted to O(1), O(log N), O(N), O(N log N), O(N²).
3. Result is shown next to the student's stated complexity.
4. AI asks: "What input would make this run in worst-case time?" The student answers, then the system runs that input.

**Acceptance criteria**
- Runtime measurement uses the existing sandbox limits, with a per-run timeout.
- Result shows measured vs stated complexity with a short explanation.

**Existing base:** `server/src/services/codeExecutionService.ts`, `codeVisualizationService.ts`.

---

### F7. Interview Simulation

**Goal:** Practice the communication part of interviews.

**Flow**
1. Student picks a problem and an interviewer style (friendly, strict, rapid-fire).
2. Student explains the approach, then codes.
3. Interviewer asks follow-ups based on the code: "Why not a heap?", "What if the input streams?", "How would this scale to 10 million records?"
4. Final report: clarity, correctness, complexity, handling of follow-ups, time management.

**Acceptance criteria**
- Interviewer does not give hints in strict mode.
- Report is saved and visible in the progress dashboard.

**Existing base:** `server/src/services/mockInterviewService.ts`, `mockInterviewFeedbackRepository.ts`, `frontend/src/pages/Interviews/`.

---

### F8. Real-World Problem Set

**Goal:** Practice with engineering problems, not only puzzles.

**Initial set (pick 8 for MVP)**
- Token bucket rate limiter
- LRU cache with TTL
- Dependency resolution (topological sort for package installs)
- Log stream sliding window aggregator
- Autocomplete with prefix trie
- Job scheduler with priority queue
- Debounced event processor
- URL shortener with collision handling

Each problem has the same features as standard problems (hints, review, bug hunt).

---

### F9. Progress and Practice Plan

**Metrics**
- Problems solved, split by mode (Learn, Interview)
- Hint dependency: average hint level used per solved problem (should fall over time)
- Explain Mode scores over time
- Bug Hunt accuracy by bug category
- Complexity accuracy (stated vs measured)
- Weekly active practice days

**Practice plan**
- Weekly targets (for example: 3 problems, 1 bug hunt, 1 mock interview)
- Next problems chosen from weak categories
- Clear note when a skill is improving or stalled

---

## 5. Safety and Prompt Rules

These rules apply to every AI prompt in the system.

1. **No verbatim solutions.** System prompt forbids complete working code in any response, unless the feature explicitly allows it (none in MVP).
2. **Hint-first.** Lower-level hints before higher-level ones.
3. **Cite the student's code.** Feedback references the student's actual lines or inputs where possible.
4. **Refuse direct-answer requests** with a short Socratic redirect.
5. **Tone:** constructive, precise, not condescending.

**Operational safety**
- Gemini call currently passes the API key in the URL query string (`aiCodeReviewService.ts`). Move it to a request header, and never log the URL.
- Rate limit AI endpoints per user (existing `rateLimiter.ts`). Suggested starting point: 20 AI requests per user per hour on free tier.
- Store prompts and responses for audit, but strip personal data before storage.
- AI fallback: if no API key is set, the service returns a clearly labeled mock response, never a silent fake.

**Model note:** `aiCodeReviewService.ts` uses `gemini-1.5-flash`. Verify this model is still available before release and keep the model name in configuration, not in code.

---

## 6. API Summary

| Feature | Endpoint | Status |
|---|---|---|
| Hint ladder | `POST /api/ai/generate-hints` | Exists, add `level` parameter |
| Socratic chat, Explain Mode | `POST /api/ai/ask-mentor` | Exists, add `explain` mode |
| Post-accept review | `POST /api/ai/review-code` | Exists, add acceptance check |
| Complexity analysis | `POST /api/ai/analyze-complexity` | Exists |
| Complexity measurement | `POST /api/ai/measure-complexity` | New |
| Bug Hunt challenges | `GET /api/bug-hunt/challenges`, `GET /api/bug-hunt/challenges/:id` | New |
| Bug Hunt submission | `POST /api/bug-hunt/challenges/:id/attempts` | New |
| Adversarial tests | `POST /api/problems/:id/adversarial-tests` | New |
| Interview simulation | `POST /api/interviews/simulate/:problemId` | New (extends existing mock interview) |
| Progress analytics | `GET /api/users/me/practice-analytics` | New |

---

## 7. Data Changes

New tables (add to `server/scripts/database/code.sql` following existing naming):
- `learning.hint_requests`: id, user_id, problem_id, level, requested_at, solved_after
- `learning.explain_attempts`: id, user_id, problem_id, approach_text, scores (JSONB), created_at
- `learning.bug_hunt_challenges`, `learning.bug_hunt_attempts` (see F4)
- `learning.adversarial_tests`: id, user_id, problem_id, test_input, failed_references (JSONB), is_valid, created_at
- `submissions.complexity_measurements`: id, submission_id, measured_class, stated_class, sample_sizes (JSONB), created_at

Before creating these, confirm the exact schema names in `code.sql`. Names above are proposals.

---

## 8. Non-Functional Requirements

- Hint and review responses: under 5 seconds p95, or streamed.
- Code execution (including complexity runs): sandboxed, with time and memory limits from the problem definition.
- Accessibility: all features keyboard-operable; hints readable by screen readers.
- Language support for MVP: Python, JavaScript, Java, C++. Bug Hunt snippets must exist in each language, or be limited to supported languages.
- Privacy: AI prompts contain only the problem and the student's code, not profile data.

---

## 9. Milestones

| Milestone | Scope | Features |
|---|---|---|
| M1 | Learn mode core | F1 hint ladder, F3 post-accept review (fix key handling first) |
| M2 | Explain and Interview | F2 Explain Mode, F7 interview simulation, no-AI mode |
| M3 | Bug Hunt and tests | F4 Bug Hunt (10 challenges), F5 adversarial tests |
| M4 | Verification and real-world | F6 complexity measurement, F8 real-world set (8 problems) |
| M5 | Analytics | F9 progress and practice plan |

Each milestone ends with: tests for acceptance criteria, a short manual test script, and an update to this document.

---

## 10. Open Questions

1. Which languages must be supported at launch?
2. Who writes and approves Bug Hunt challenges and reference solutions (educators, or AI-drafted with review)?
3. Which AI provider is final (Gemini, or a provider-agnostic interface)?
4. Should AI-allowed interview mode be shown to students by default, or only for specific company profiles?
5. Is there a budget per user for AI calls, and what happens when it is exceeded?

---

## 11. Glossary

- **Hint ladder:** Four graduated hint levels from concept to edge case.
- **Explain Mode:** Student states the approach before coding.
- **Bug Hunt:** Find and fix a bug in given code, with an adversarial input.
- **Adversarial test:** An input that breaks a wrong solution but not a correct one.
- **Measured complexity:** Growth class estimated from runtime on increasing input sizes.
