/**
 * Small static checks for the code a student submits as a "fix".
 * Tests tell whether the code works; these tell whether it is safe. They are pattern
 * based on purpose (fast, deterministic, no execution) and conservative: `high` findings
 * block a security challenge from being marked solved, everything else is advice.
 */

export type FindingSeverity = 'high' | 'medium' | 'low';

export interface StaticFinding {
  id: string;
  severity: FindingSeverity;
  line: number;
  message: string;
}

interface Rule {
  id: string;
  severity: FindingSeverity;
  languages: ('js' | 'py')[];
  test: (line: string) => boolean;
  message: string;
}

const SQL_WORDS = /\b(SELECT\s.+\sFROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM)\b/i;

const RULES: Rule[] = [
  {
    id: 'hardcoded-secret',
    severity: 'high',
    languages: ['js', 'py'],
    test: (l) =>
      /\b(api[_-]?key|secret|token|passw(or)?d|pwd|auth)\w*\s*[:=]\s*['"`][^'"`\s]{8,}['"`]/i.test(l) ||
      /\b(sk_live\w*|sk-[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,})/.test(l) ||
      /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(l),
    message: 'A secret or API key is written in the source. Read it from the environment instead.',
  },
  {
    id: 'dynamic-eval',
    severity: 'high',
    languages: ['js'],
    test: (l) => /\beval\s*\(/.test(l) || /\bnew\s+Function\s*\(/.test(l),
    message: 'eval / new Function runs text as code. Never feed it user input.',
  },
  {
    id: 'dynamic-eval',
    severity: 'high',
    languages: ['py'],
    test: (l) => /(^|[^\w.])(eval|exec)\s*\(/.test(l),
    message: 'eval / exec runs text as code. Never feed it user input.',
  },
  {
    id: 'shell-execution',
    severity: 'high',
    languages: ['py'],
    test: (l) => /shell\s*=\s*True/.test(l) || /\bos\.(system|popen)\s*\(/.test(l),
    message: 'Running a command through a shell lets user input inject extra commands. Pass an argument list and no shell.',
  },
  {
    id: 'shell-execution',
    severity: 'high',
    languages: ['js'],
    test: (l) => /\bexec(Sync)?\s*\(/.test(l) || /['"`](sh|bash|cmd(\.exe)?)['"`]/.test(l),
    message: 'Running a command through a shell lets user input inject extra commands. Use execFile/spawn with an argument array.',
  },
  {
    id: 'tls-disabled',
    severity: 'high',
    languages: ['js', 'py'],
    test: (l) =>
      /rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED|strictSSL\s*:\s*false|verify\s*=\s*False|_create_unverified_context/.test(l),
    message: 'Certificate checking is turned off, so anyone on the network can impersonate the server.',
  },
  {
    id: 'sql-string-built',
    severity: 'medium',
    languages: ['js'],
    test: (l) => SQL_WORDS.test(l) && (/\$\{/.test(l) || /['"`]\s*\+|\+\s*['"`]/.test(l)),
    message: 'SQL is built by joining strings. Use placeholders, or allow-list any identifier you must insert.',
  },
  {
    id: 'sql-string-built',
    severity: 'medium',
    languages: ['py'],
    test: (l) =>
      SQL_WORDS.test(l) && (/\bf['"]/.test(l) || /\.format\s*\(/.test(l) || /['"]\s*%\s*[(\w]/.test(l) || /['"]\s*\+/.test(l)),
    message: 'SQL is built by joining strings. Use placeholders, or allow-list any identifier you must insert.',
  },
  {
    id: 'weak-random',
    severity: 'medium',
    languages: ['js'],
    test: (l) => /Math\.random\s*\(/.test(l) && /(token|secret|password|session|key|nonce)/i.test(l),
    message: 'Math.random is predictable. Use crypto.randomBytes / crypto.randomUUID for tokens and secrets.',
  },
  {
    id: 'weak-random',
    severity: 'medium',
    languages: ['py'],
    test: (l) => /\brandom\.(random|randint|choice|choices)\s*\(/.test(l) && /(token|secret|password|session|key|nonce)/i.test(l),
    message: 'The random module is predictable. Use the secrets module for tokens and secrets.',
  },
  {
    id: 'raw-html',
    severity: 'medium',
    languages: ['js'],
    test: (l) => /\.innerHTML\s*=|dangerouslySetInnerHTML|document\.write\s*\(/.test(l),
    message: 'Writing raw HTML into the page enables XSS. Use textContent or escape the data.',
  },
  {
    id: 'jwt-decode-only',
    severity: 'medium',
    languages: ['js'],
    test: (l) => /\bjwt\.decode\s*\(/.test(l),
    message: 'jwt.decode does not check the signature. Use jwt.verify.',
  },
  {
    id: 'bare-except',
    severity: 'low',
    languages: ['py'],
    test: (l) => /^\s*except\s*:/.test(l),
    message: 'A bare except hides real bugs and swallows Ctrl+C. Catch the specific exception.',
  },
  {
    id: 'mutable-default',
    severity: 'low',
    languages: ['py'],
    test: (l) => /\bdef\s+\w+\s*\([^)]*=\s*(\[\]|\{\}|set\(\))/.test(l),
    message: 'A mutable default argument is shared between calls. Default to None and create the object inside.',
  },
];

/** Blank out comments but keep line numbers stable. */
function stripComments(code: string, lang: 'js' | 'py'): string {
  if (lang === 'py') return code.replace(/(^|\s)#.*$/gm, '$1');
  return code
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"`\w])\/\/.*$/gm, '$1');
}

export function languageKey(language: string): 'js' | 'py' | null {
  const l = language.trim().toLowerCase();
  if (['javascript', 'js', 'node', 'typescript', 'ts'].includes(l)) return 'js';
  if (['python', 'python3', 'py'].includes(l)) return 'py';
  return null;
}

export function staticCheck(code: string, language: string): StaticFinding[] {
  const lang = languageKey(language);
  if (!lang || !code) return [];
  const lines = stripComments(code, lang).split('\n');
  const seen = new Set<string>();
  const findings: StaticFinding[] = [];
  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (!rule.languages.includes(lang) || !rule.test(line)) continue;
      const key = `${rule.id}:${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push({ id: rule.id, severity: rule.severity, line: i + 1, message: rule.message });
    }
  });
  return findings;
}

/** Categories where unsafe code should stop a challenge from counting as solved. */
export const SECURITY_CATEGORIES = new Set([
  'sql-injection',
  'path-traversal',
  'xss',
  'hardcoded-secret',
  'unsafe-default',
  'command-injection',
  'open-redirect',
  'mass-assignment',
]);

export const blocksSolve = (findings: StaticFinding[], category: string): boolean =>
  SECURITY_CATEGORIES.has(category) && findings.some((f) => f.severity === 'high');
