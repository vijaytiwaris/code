# Bug Hunt: plan to make it the "catch the AI's mistakes" product

## Where we are (from reading the code)

- `learning.bug_hunt_challenges`: 20 rows (10 templates x 2), JavaScript only, 5 categories:
  off-by-one, overflow, empty-input, wrong-data-structure, stale-state.
- The table already has `sample_tests`, `hidden_tests` and `reference_solution`.
  **The grader never runs them.**
- `bugHuntService.submitAttempt` scores with text matching:
  - "bug found" (40 pts): any adversarial input longer than 5 characters gets full marks.
  - "fix passes" (40 pts): `fixedCode.includes('<=')` or `.includes('new Set')` etc. gets full marks
    even if the code is wrong. Only 3 of the challenges have a real check, in Node `vm`.
  - "category" (20 pts): dropdown match.
  A student can score 100 without finding or fixing anything. This must be fixed first, otherwise
  every later feature builds on a fake score.
- Node `vm` is not a security boundary (a student script can escape it). Student code must run in
  the sandbox service that the judge already uses.

## Phase 1: make the grader real (must do first, ~2-3 days)

1. Run the student's fixed code against `hidden_tests` through the existing execution service
   (`codeExecutionService` + driver harness; sandbox in production). Fix score = share of hidden
   tests passed. All pass = full marks.
2. "Bug found" must be proved, not guessed: run the **original buggy code** on the student's
   adversarial input and the **reference solution** on the same input. Full marks only if the two
   outputs differ (the input really exposes the bug). Invalid input or no difference = 0.
3. Keep category (20) and add explanation review later (phase 3).
4. Remove `vm` usage and the keyword heuristics. Add unit tests that prove the old exploits fail:
   - garbage input like `abcdefg` scores 0 for "bug found";
   - code containing only the word `<=` scores 0 for the fix;
   - a correct fix scores 100.
5. Support Python challenges (the harness already handles Python).

Done when: the three tests above pass, and no challenge can be solved by keywords.

## Phase 2: challenge types that match real vibe-coding mistakes (~1 week, content-heavy)

Add categories beyond classic algorithm bugs. Each challenge = buggy code + hidden tests +
reference solution, like today:

| New category | What the student does | How it is graded |
|---|---|---|
| Hallucinated API | Spot the function/option that does not exist and replace it | hidden tests (code fails with TypeError until fixed) |
| Security: SQL injection / path traversal / XSS | Provide a malicious input, then fix | exploit input must succeed on buggy code and fail on the fix; plus tests that normal input still works |
| Hardcoded secret / unsafe default | Find and remove it | static check (below) + tests |
| Race condition / async misuse | Fix missing `await`, shared state | deterministic tests with injected delays |
| Passes the happy path only | Add the missing edge-case handling | hidden edge tests |
| Silent wrong answer | Code runs, tests look fine, output is subtly wrong (rounding, timezone, mutation) | hidden tests |
| Review an AI diff | Read a 30-60 line "AI-written" change, mark the faulty lines and say why | line selection graded against an answer key |

Target: 60 challenges (10 per new category), Python and JavaScript, Easy to Hard.
Content can be drafted with AI, but every challenge must be validated automatically: buggy code
fails its hidden tests, reference solution passes all of them. Add this as a seed-time check so a
broken challenge can never be published.

## Phase 3: grade the code, not just the output (~3-4 days)

- Add a small static check step run on the student's fix: hardcoded secrets (regex), `eval`/`exec`,
  string-built SQL, `shell=True`, disabled TLS verification. Report findings next to the test result.
- Explanation field: score with the existing AI service against the answer key (root cause named?),
  with a rubric and a fallback score if AI is unavailable. Treat the student's text as data, never
  as instructions to the grader.
- Show "how to find this kind of bug next time" feedback per category.

## Phase 4: product and hiring tie-in (~1 week)

- Skill profile per student: accuracy by bug category (e.g. strong on off-by-one, weak on
  injection). Show it on the dashboard and, if the student opts in, to verified companies.
- Company exams can include Bug Hunt challenges ("find and fix the AI's bug"), reusing the exam
  flow that already exists (contest + invite + ranking).
- Process signals already recorded (tab switch, paste, copy) get a per-attempt timeline:
  time to first run, number of runs, paste events. Flags only, never auto-penalties.
- Daily streak/points for Bug Hunt through the existing gamification service.

## Risks and decisions needed

- **Content quality is the real work.** A wrong answer key damages trust faster than a missing
  feature. Mitigation: the automatic validation above, plus a human review pass on the first 60.
- **Running student exploit code.** Security challenges mean running intentionally malicious input.
  Only in the sandbox (no network), never in the API process.
- **Languages:** start with Python and JavaScript. C++ does not fit the harness yet.
- **Scope:** Phases 1 and 2 are the product. Phase 3 and 4 can follow once real students use it.

## Suggested order

1. Phase 1 (fixes a real scoring flaw today, small and testable).
2. Phase 2 with 20 new challenges first (2 categories: security and hallucinated API), then release.
3. Phase 3, then Phase 4 based on feedback.
