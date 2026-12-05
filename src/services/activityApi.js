// Remote API service: Supabase REST (read-only, public sample data) via the Fetch API.
const BASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export const isApiConfigured = Boolean(BASE_URL && API_KEY);

// Demo helper: open the app as  http://localhost:5173/?apiFail  to simulate a server outage.
// Evaluated once per page load so "Retry" keeps failing until you reload without the flag.
const SIMULATE_FAILURE =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('apiFail');

export const ACTIVITIES_ENDPOINT = `${BASE_URL || 'https://YOUR_PROJECT_ID.supabase.co'}/rest/v1/activities?select=*&order=date.asc,start_time.asc`;

export async function fetchActivities(signal) {
  if (SIMULATE_FAILURE) throw new Error('Simulated API outage (?apiFail flag is set)');
  if (!isApiConfigured) {
    throw new Error('Remote API is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing)');
  }

  const headers = { apikey: API_KEY, Accept: 'application/json' };
  // Legacy anon keys are JWTs and may also go in Authorization; new "sb_publishable_" keys must not.
  if (API_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${API_KEY}`;

  const response = await fetch(ACTIVITIES_ENDPOINT, { headers, signal });
  if (!response.ok) throw new Error(`Remote API responded with HTTP ${response.status}`);

  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Remote API response was not a JSON array');
  return data;
}
