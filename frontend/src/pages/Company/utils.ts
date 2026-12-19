// Small helpers shared by the company and exam pages

/** `<input type="datetime-local">` value (local time) -> ISO string (UTC) */
export const localInputToIso = (value: string): string => new Date(value).toISOString();

/** Date -> value for `<input type="datetime-local">` in local time */
export const toLocalInput = (d: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const fmtDateTime = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export const fullName = (first?: string | null, last?: string | null): string =>
  [first, last].filter(Boolean).join(' ') || 'Student';

/** Split a free-text box (commas, spaces, new lines) into e-mail candidates */
export const parseEmails = (text: string): string[] =>
  Array.from(new Set(text.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean)));

export const errMsg = (e: any, fallback: string): string =>
  e?.response?.data?.message || e?.message || fallback;

/** Exam lifecycle label from its dates (the DB `status` column is only set on finalize) */
export const examPhase = (startIso: string, endIso: string, status?: string): 'upcoming' | 'live' | 'ended' => {
  if (status === 'ended') return 'ended';
  const now = Date.now();
  if (now < new Date(startIso).getTime()) return 'upcoming';
  if (now > new Date(endIso).getTime()) return 'ended';
  return 'live';
};
