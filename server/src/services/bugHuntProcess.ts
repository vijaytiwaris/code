/**
 * Process signals for a Bug Hunt attempt. Reported by the browser, so they can be faked:
 * they are FLAGS shown to a human reviewer, never an automatic penalty.
 */

export interface ProcessInput {
  secondsSpent?: unknown;
  pasteCount?: unknown;
  tabHidden?: unknown;
}

export interface ProcessSummary {
  secondsSpent: number;
  pasteCount: number;
  tabHidden: number;
  attemptNumber: number;
  flags: string[];
}

const clampInt = (v: unknown, max: number): number => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0;
};

export function summarizeProcess(
  input: ProcessInput | undefined,
  attemptNumber: number,
  solved: boolean
): ProcessSummary {
  const secondsSpent = clampInt(input?.secondsSpent, 86400);
  const pasteCount = clampInt(input?.pasteCount, 1000);
  const tabHidden = clampInt(input?.tabHidden, 1000);

  const flags: string[] = [];
  if (solved && attemptNumber === 1 && secondsSpent < 30) flags.push('fast_solve');
  if (pasteCount >= 3) flags.push('pasted_code');
  if (tabHidden >= 5) flags.push('tab_switching');
  if (attemptNumber >= 8) flags.push('many_attempts');

  return { secondsSpent, pasteCount, tabHidden, attemptNumber, flags };
}

export const FLAG_LABELS: Record<string, string> = {
  fast_solve: 'Solved on the first try in under 30 seconds',
  pasted_code: 'Pasted text several times',
  tab_switching: 'Left the page 5+ times',
  many_attempts: '8+ attempts',
};
