// Shared validation for BOTH the remote API and the CSV fallback,
// so both sources produce identical activity objects.
import { toMinutes } from './conflictDetection.js';

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d(?:\.\d+)?)?$/;

export function isValidDate(value) {
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

/** Accepts "HH:mm" or Postgres "HH:mm:ss"; returns "HH:mm" or null. */
export function normalizeTime(value) {
  const m = TIME_RE.exec(String(value ?? '').trim());
  return m ? `${m[1]}:${m[2]}` : null;
}

const text = (v) => (v === undefined || v === null ? '' : String(v).trim());
// Supabase columns are snake_case; the CSV uses camelCase. Accept both.
const pick = (obj, ...keys) => {
  for (const k of keys) if (obj?.[k] !== undefined && obj[k] !== null) return obj[k];
  return undefined;
};

/** Returns { ok: true, record } or { ok: false, reason }. */
export function validateActivity(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: 'Record is not an object' };
  }
  if (raw.__parsed_extra) return { ok: false, reason: 'Row has more columns than the header' };

  const problems = [];
  const id = text(raw.id);
  const title = text(raw.title);
  const category = text(raw.category);
  const venue = text(raw.venue);
  const date = text(raw.date);
  const startTime = normalizeTime(pick(raw, 'startTime', 'start_time'));
  const endTime = normalizeTime(pick(raw, 'endTime', 'end_time'));

  if (!id) problems.push('missing id');
  if (!title) problems.push('missing title');
  if (!category) problems.push('missing category');
  if (!venue) problems.push('missing venue');
  if (!date) problems.push('missing date');
  else if (!isValidDate(date)) problems.push(`invalid date "${date}"`);
  if (!startTime) problems.push('missing or invalid start time');
  if (!endTime) problems.push('missing or invalid end time');
  if (startTime && endTime && toMinutes(endTime) <= toMinutes(startTime)) {
    problems.push('end time must be later than start time');
  }
  if (problems.length) return { ok: false, reason: problems.join('; ') };

  const numericId = /^\d+$/.test(id) ? Number(id) : id;
  return { ok: true, record: { id: numericId, title, category, date, startTime, endTime, venue } };
}

/**
 * Validates a list of raw records.
 * Rule for duplicate ids: the FIRST occurrence is kept, later ones are rejected.
 */
export function validateActivities(rawList) {
  const valid = [];
  const rejected = [];
  const seen = new Set();
  rawList.forEach((raw, index) => {
    const result = validateActivity(raw);
    if (!result.ok) return rejected.push({ row: index + 1, reason: result.reason });
    if (seen.has(result.record.id)) {
      return rejected.push({ row: index + 1, reason: `duplicate id ${result.record.id}` });
    }
    seen.add(result.record.id);
    valid.push(result.record);
  });
  return { valid, rejected };
}
