# Live deploy checklist (Coolify + Docker Compose)

For the release that adds the company portal (exams, talent search), the judge fixes,
daily progress and the light/dark theme. Do the steps in order.

## 1. Before deploying

- [ ] **Back up the live database** (`pg_dump`). The migrations below only add tables/columns,
      but take the backup anyway.
- [ ] **Check for accounts created with the old registration hole.** Before this release anyone
      could self-register as `admin`. Run on the live DB and review the result:
      ```sql
      SELECT u.id, u.email, a.account_type, a.created_at
      FROM users.users_credentials u
      JOIN users.users_account_info a ON a.user_id = u.id
      WHERE a.account_type = 'admin'
      ORDER BY a.created_at;
      ```
      Every row must be a person you know. Change or delete the others.

## 2. Environment variables (Coolify -> Environment Variables, runtime only)

All of these are already passed through in `docker-compose.yml`.

| Variable | Needed for | Value |
|---|---|---|
| `EXECUTION_MODE` | Judge | leave unset (defaults to `sandbox`, the Docker sandbox service) |
| `SANDBOX_URL` | Judge | leave unset (defaults to `http://sandbox:4017`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Exam invite emails | your SMTP provider |
| `FROM_EMAIL`, `FROM_NAME` | Exam invite emails | sender address/name |
| `FRONTEND_URL` | Links inside emails | public URL of the site, no trailing slash |

Without `SMTP_USER`/`SMTP_PASS` the app still works: invites are saved, the company sees a notice
that no email was sent, and students find the exam under **Exams & Jobs** after logging in.

Keep "Available at Buildtime" **unchecked** for all of them (see `deployrule.md`).

## 3. Deploy

- [ ] Push `main` (already done up to `3b63134`) and trigger the deploy in Coolify.
- [ ] Wait until the `backend`, `sandbox`, `redis` and frontend containers are healthy
      (the backend waits for the sandbox healthcheck).

## 4. Run the database migrations (once, after the backend container is up)

The production image only has runtime dependencies, so `ts-node` (a devDependency) is probably **not**
available inside the container. The reliable way is to run the scripts from your laptop, in the
`server/` folder, with the live database values in the environment:

```powershell
$env:DB_HOST="<live db host>"; $env:DB_PORT="5432"; $env:DB_NAME="<db>"; $env:DB_USER="<user>"; $env:DB_PASSWORD="<password>"
npx ts-node scripts/migrations/createHiringTables.ts
npx ts-node scripts/migrations/createExamEventsTable.ts
# Bug Hunt (grader, challenges, exams):
npx ts-node scripts/migrations/addBugHuntTestSpec.ts
npx ts-node scripts/migrations/addBugHuntPhase4.ts
npx ts-node -r tsconfig-paths/register scripts/migrations/createVideoSolutionsTable.ts
npx ts-node -r tsconfig-paths/register scripts/migrations/addProblemTestCases.ts   # adds 746 test cases, drafts 12 unjudgeable problems
npx ts-node -r tsconfig-paths/register scripts/seedBugHuntSpecs.ts   # validates and loads 71 challenges
```

(The database must be reachable from your machine; open its port temporarily or use an SSH tunnel.
If `ts-node` does work in the backend container terminal, running the same two commands there is fine too.)

Both are safe to re-run (`IF NOT EXISTS`). Until they are applied, `/api/hiring/*` returns 500 and
the public contest list may fail, because it now filters on `contests.company_id`.

## 5. Smoke test (about 10 minutes)

1. `GET /health` returns 200.
2. **Judge:** open a problem as a student, submit a correct solution (expect Accepted),
   a wrong one (expect Wrong Answer with the failing case), and `while True: pass`
   (expect Time Limit Exceeded). If every run times out, the sandbox is unreachable: check
   `SANDBOX_URL` and the `sandbox-network`.
3. **Company flow:**
   1. Register a company at `/register` (provider option). It starts **unverified**.
   2. As an admin, verify it. There is no admin screen for this yet, so use the API:
      `PUT /api/hiring/admin/companies/<company_id>/verify` with an admin token.
      List companies with `GET /api/hiring/admin/companies`.
   3. As the company: create an exam, invite a test student's email.
   4. As that student: **Exams & Jobs** shows the invite; start it, solve a problem.
   5. As the company: ranking shows the student; after the exam closes press **Finalize results**.
4. **Privacy:** the company exam must **not** appear on `/contests`, and
   `GET /api/contests/<exam_id>/problems` must return 404.
5. **Theme:** the header has a moon/sun button; light is the default.

## 6. Known gaps (not blockers)

- Proctoring only records tab switches, window blur, paste and copy. These are flags for the
  company to review, not proof of cheating.
- No admin UI for company verification (API only).
- `/api/video-solutions/...` returns 500 when its table is missing. This is an old issue.
- C++ submissions need a full `main()` reading stdin. LeetCode-style `class Solution` works for
  Python and JavaScript only.

## Rollback

The new tables and the `contests.contests.company_id` column are additive, so rolling the
containers back to the previous image is safe. The old version simply ignores them.
