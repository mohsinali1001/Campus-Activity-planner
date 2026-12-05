// CSV fallback: fetch the bundled file and parse it with Papa Parse.
import Papa from 'papaparse';
import { validateActivities } from '../utils/activityValidation.js';

export const CSV_PATH = `${import.meta.env?.BASE_URL ?? "/"}data/activities.csv`;

/** Parses CSV text -> { valid, rejected }. Exported separately so it can be unit-tested. */
export function parseActivitiesCsv(csvText) {
  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
    transform: (v) => (typeof v === 'string' ? v.trim() : v),
  });
  return validateActivities(parsed.data);
}

export async function loadCsvActivities(signal) {
  const response = await fetch(CSV_PATH, { signal });
  if (!response.ok) throw new Error(`CSV file could not be loaded (HTTP ${response.status})`);
  return parseActivitiesCsv(await response.text());
}
