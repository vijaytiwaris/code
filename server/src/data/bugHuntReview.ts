/**
 * "Review an AI diff" challenges: the student reads AI-written code and marks the faulty
 * lines. No code is executed; lines are graded against the answer key below.
 */

export interface ReviewChallenge {
  title: string;
  /** What the "AI" was asked to do (shown as the PR description) */
  description: string;
  language: 'JavaScript' | 'Python';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  lines: string[];
  /** 1-based line numbers that contain a real defect */
  faulty: number[];
  /** Why each faulty line is wrong (revealed after a solved attempt) */
  reasons: Record<number, string>;
}

export const REVIEW_CHALLENGES: ReviewChallenge[] = [
  {
    title: 'Review: AI-Written Password Reset Handler',
    description: 'The assistant was asked: "Add a password reset endpoint that emails the user a reset link." Mark every line that is unsafe.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'sql-injection',
    lines: [
      'async function requestReset(req, res) {',
      '  const { email, newPassword } = req.body;',
      "  const user = await db.queryOne(`SELECT * FROM users WHERE email = '${email}'`);",
      "  if (!user) return res.status(404).send('No such user');",
      '  const token = Math.random().toString(36).slice(2);',
      "  await db.query('UPDATE users SET reset_token = $1 WHERE id = $2', [token, user.id]);",
      '  await mailer.send(email, `Reset link: https://app.example.com/reset?token=${token}`);',
      "  console.log('Reset requested for', email, 'new password', newPassword);",
      "  res.send('Check your email');",
      '}',
    ],
    faulty: [3, 5, 8],
    reasons: {
      3: 'The email is concatenated into SQL: SQL injection. Use a parameterized query.',
      5: 'Math.random() is predictable, so reset tokens can be guessed. Use crypto.randomBytes.',
      8: 'The new password is written to the logs in plain text.',
    },
  },
  {
    title: 'Review: AI-Written File Upload Saver',
    description: 'The assistant was asked: "Save an uploaded file into the uploads folder, max 5 MB." Mark the line that lets an attacker write outside the folder.',
    language: 'Python',
    difficulty: 'Easy',
    category: 'path-traversal',
    lines: [
      'import os',
      '',
      'MAX_SIZE = 5 * 1024 * 1024',
      '',
      'def save_upload(upload_dir, filename, data):',
      '    if len(data) > MAX_SIZE:',
      '        raise ValueError("file too large")',
      '    path = os.path.join(upload_dir, filename)',
      '    with open(path, "wb") as f:',
      '        f.write(data)',
      '    return path',
    ],
    faulty: [8],
    reasons: {
      8: 'filename comes from the user; "../../app/config" or an absolute path escapes upload_dir. Use os.path.basename or resolve and check the prefix.',
    },
  },
  {
    title: 'Review: AI-Written Pagination Helper',
    description: 'The assistant was asked: "Return one page of items. The API uses 1-based page numbers." Mark the defective line.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'off-by-one',
    lines: [
      'function getPage(items, page, pageSize) {',
      '  const start = page * pageSize;',
      '  const end = start + pageSize;',
      '  const slice = items.slice(start, end);',
      '  return { page, total: items.length, items: slice };',
      '}',
    ],
    faulty: [2],
    reasons: { 2: 'Pages are 1-based, so the start index must be (page - 1) * pageSize; page 1 currently skips the first page of items.' },
  },
  {
    title: 'Review: AI-Written Weather Fetcher with Cache',
    description: 'The assistant was asked: "Fetch weather for a city and cache the result." Mark every defective line.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'hardcoded-secret',
    lines: [
      "const API_KEY = 'sk_live_9f8e7d6c5b4a_do_not_commit';",
      'const cache = new Map();',
      '',
      'async function fetchWeather(city) {',
      '  if (cache.has(city)) return cache.get(city);',
      '  const res = await fetch(`https://api.weather.example/v1?q=${city}&key=${API_KEY}`);',
      '  const data = res.json();',
      '  cache.set(city, data);',
      '  return data;',
      '}',
    ],
    faulty: [1, 7],
    reasons: {
      1: 'A live API key is committed in source code. Read it from the environment.',
      7: 'res.json() returns a promise; without await the cache stores a promise and errors are not handled.',
    },
  },
  {
    title: 'Review: AI-Written Retry Helper',
    description: 'The assistant was asked: "Retry a failing HTTP call up to 3 times." Mark every defective line.',
    language: 'Python',
    difficulty: 'Medium',
    category: 'stale-state',
    lines: [
      'import requests',
      '',
      'def fetch_with_retry(url, retries=3, errors=[]):',
      '    for attempt in range(retries):',
      '        try:',
      '            return requests.get(url, timeout=5).json()',
      '        except:',
      '            errors.append(attempt)',
      '    return None',
    ],
    faulty: [3, 7],
    reasons: {
      3: 'Mutable default argument: the errors list is shared between all calls.',
      7: 'A bare except also swallows KeyboardInterrupt/SystemExit and hides real bugs; catch requests.RequestException.',
    },
  },
  {
    title: 'Review: AI-Written Admin Middleware',
    description: 'The assistant was asked: "Only allow admins to call this route." Mark the line that makes the check bypassable.',
    language: 'JavaScript',
    difficulty: 'Hard',
    category: 'unsafe-default',
    lines: [
      'function requireAdmin(req, res, next) {',
      '  const token = (req.headers.authorization || "").replace("Bearer ", "");',
      '  const payload = jwt.decode(token);',
      "  if (payload && payload.role === 'admin') return next();",
      "  res.status(403).send('Forbidden');",
      '}',
    ],
    faulty: [3],
    reasons: { 3: 'jwt.decode does not verify the signature. Anyone can forge a token with role "admin". Use jwt.verify with the secret.' },
  },
  {
    title: 'Review: AI-Written Wallet Top-Up',
    description: 'The assistant was asked: "Add money to a user wallet." Mark the line that is injectable.',
    language: 'Python',
    difficulty: 'Medium',
    category: 'sql-injection',
    lines: [
      'def add_payment(db, user_id, amount):',
      '    balance = db.execute(f"SELECT balance FROM wallets WHERE user_id = {user_id}").fetchone()[0]',
      '    new_balance = balance + amount',
      '    db.execute("UPDATE wallets SET balance = ? WHERE user_id = ?", (new_balance, user_id))',
      '    return new_balance',
    ],
    faulty: [2],
    reasons: { 2: 'user_id is interpolated into SQL with an f-string. Use a parameter placeholder like the UPDATE below does.' },
  },
  {
    title: 'Review: AI-Written Delete-User Endpoint',
    description: 'The assistant was asked: "Let a user delete their own account." Mark the line where the real defect is.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'unsafe-default',
    lines: [
      "app.delete('/api/users/:id', authenticate, async (req, res) => {",
      '  const { id } = req.params;',
      "  await db.query('DELETE FROM users WHERE id = $1', [id]);",
      '  res.json({ deleted: id });',
      '});',
    ],
    faulty: [3],
    reasons: { 3: 'There is no check that req.user.id === id (or that the caller is an admin), so any logged-in user can delete any account.' },
  },
];
