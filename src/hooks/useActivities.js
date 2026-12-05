import { useCallback, useEffect, useState } from 'react';
import { fetchActivities } from '../services/activityApi.js';
import { loadCsvActivities } from '../services/csvService.js';
import { validateActivities } from '../utils/activityValidation.js';

export const SOURCES = { API: 'Remote API', CSV: 'Local CSV' };

const INITIAL = { status: 'loading', activities: [], source: null, rejected: [], apiError: null, error: null };
const isAbort = (err) => err?.name === 'AbortError';

/** API first; CSV only when the API request FAILS. A valid empty API array is "empty", not a failure. */
async function loadActivities(signal) {
  let apiError;
  try {
    const raw = await fetchActivities(signal);
    if (raw.length === 0) return { ...INITIAL, status: 'empty', source: SOURCES.API };
    const { valid, rejected } = validateActivities(raw);
    if (valid.length === 0) throw new Error('API responded but no record passed validation');
    return { ...INITIAL, status: 'success', activities: valid, source: SOURCES.API, rejected };
  } catch (err) {
    if (isAbort(err)) throw err;
    apiError = err.message;
  }

  try {
    const { valid, rejected } = await loadCsvActivities(signal);
    if (valid.length === 0) throw new Error('CSV contained no valid records');
    return { ...INITIAL, status: 'success', activities: valid, source: SOURCES.CSV, rejected, apiError };
  } catch (err) {
    if (isAbort(err)) throw err;
    return { ...INITIAL, status: 'error', error: `Remote API: ${apiError}. Local CSV: ${err.message}.` };
  }
}

export function useActivities() {
  const [state, setState] = useState(INITIAL);
  const [attempt, setAttempt] = useState(0); // bumping this re-runs the effect = retry

  useEffect(() => {
    const controller = new AbortController();
    setState(INITIAL); // show the loading state on first load AND on retry
    loadActivities(controller.signal)
      .then(setState)
      .catch((err) => { if (!isAbort(err)) setState({ ...INITIAL, status: 'error', error: err.message }); });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
