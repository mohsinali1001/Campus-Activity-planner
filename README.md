# Campus Activity Planner

React SPA (Vite + JavaScript) for the Full Stack Web Development CCP, Fall 2026 – Air University, Kamra.
Students browse fictional campus activities, build a personal plan, resolve scheduling conflicts and view a category chart.

**Stack:** React 18 · Vite · Tailwind CSS · React Router · Fetch API · Supabase REST (read-only) · Papa Parse · Recharts · Lucide

## 1. Quick start

```bash
npm install
cp .env.example .env      # then fill in your Supabase values (section 2)
npm run dev               # http://localhost:5173
npm test                  # 14 unit tests for conflict/validation/reducer/CSV/summary logic
npm run build             # production build -> dist/
```

> Without a `.env` the app still works: the remote request fails and the **Local CSV** fallback is shown.
> To satisfy the "remote API" criterion you must complete section 2 so the label reads **Source: Remote API**.

## 2. Cloud API setup (Supabase, free plan)

1. Create a project at supabase.com (Free plan).
2. Dashboard → **SQL Editor** → paste and run `supabase/setup.sql`. It creates the `activities` table, inserts **30 fictional records**, enables Row Level Security and adds a **SELECT-only** policy (no insert/update/delete is possible through the API).
3. Dashboard → **Project Settings → API**: copy the *Project URL* and the *publishable / anon* key into `.env`:
   ```
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   ```
4. Never use or commit the `service_role` key. `.env` is git-ignored; only `.env.example` ships.

**Endpoint (for the report):**
`GET https://YOUR_PROJECT_ID.supabase.co/rest/v1/activities?select=*&order=date.asc,start_time.asc`
Header: `apikey: <publishable/anon key>` (legacy JWT anon keys are also sent as `Authorization: Bearer …`).

Database columns are snake_case (`start_time`, `end_time`); the validator accepts these and the CSV's camelCase (`startTime`, `endTime`) and outputs one normalised shape. Postgres `time` values (`10:00:00`) are normalised to `HH:mm`.

## 3. Data flow

```
App → PlanProvider (useReducer) → BrowserRouter → MainLayout (useActivities: fetch once) → Outlet
        ├─ ActivitiesPage → SearchBar · CategoryFilter · SourceBanner · ActivityGrid → ActivityCard · Pagination
        ├─ MyPlanPage     → ConflictAlert · PlanActivityCard · ClearPlanButton → ConfirmModal
        └─ SummaryPage    → stats · CategoryBarChart (lazy-loaded)
MainLayout also hosts ConflictResolutionModal + Toast (driven by PlanContext)

useActivities: Fetch Supabase ─ok→ validate ─→ "Remote API"
                      │ valid empty array → Empty state (no fallback)
                      └ HTTP/network/parse error → fetch /data/activities.csv → Papa Parse → validate → "Local CSV"
                                                   └ both fail → Error state + Retry
```

## 4. Where each required Hook is used

| Hook | Location | Purpose |
|---|---|---|
| `useState` | `ActivitiesPage.jsx`, `useActivities.js`, `ClearPlanButton.jsx`, `PlanContext.jsx` | search, category, page, paginate toggle, loading/error state, modal visibility, pending conflict |
| `useEffect` | `useActivities.js` (fetch on load / retry, AbortController), `SearchBar.jsx`, `Toast.jsx`, `Modal.jsx` | API retrieval, focus, timers, keyboard handling |
| `useMemo` | `ActivitiesPage.jsx` (categories, filtered, page slice), `SummaryPage.jsx`, `MyPlanPage.jsx`, `PlanContext.jsx` | reuse filtered results and summary calculations |
| `useReducer` | `PlanContext.jsx` + `reducers/planReducer.js` | `ADD_ACTIVITY`, `REMOVE_ACTIVITY`, `CLEAR_PLAN` (+ atomic `REPLACE_CONFLICTS`) |
| `useRef` | `SearchBar.jsx` (focus input), `PlanContext.jsx` (latest plan for a stable callback) | focus management, stable handler |
| `useId` | `SearchBar.jsx`, `CategoryFilter.jsx`, `Modal.jsx` | unique label ↔ input ids |
| `useContext` | `PlanContext.jsx` → `usePlan()` in all pages, navbars, modal, toast | share plan across views |
| `useCallback` | `PlanContext.jsx` (`requestAdd`) passed to memoised `ActivityCard`; filter handlers | stable callbacks |

## 5. Conflict handling (design justification)

Two activities conflict only if **same date** and `A.start < B.end && B.start < A.end` (minutes since midnight). Back-to-back events (one ends 11:30, next starts 11:30) are *not* conflicts.

When the student adds an overlapping activity, a modal lists every clashing item and offers **Replace conflicting**, **Keep both**, or **Cancel**. Nothing is removed or added until they choose. *Justification:* the student owns their schedule — they may legitimately attend half of two sessions, so a hard block or silent auto-replace would remove control and could discard a choice they cared about. Kept conflicts stay visibly marked in My Plan and counted in Summary.
Duplicates are blocked in the reducer itself (and the button is disabled), so repeated handler calls cannot create duplicates.

## 6. Performance technique & evidence

Techniques: **pagination** (10 per page, applied after filtering), `useMemo`, `React.memo(ActivityCard)` with a stable `onAdd`, and **code-splitting** (`React.lazy`) so Recharts loads only on the Summary view.

Measured from `npm run build` on this project:

| | Before lazy Summary | After |
|---|---|---|
| Initial JS | 611.90 kB (179.25 kB gzip) | 241.12 kB (75.73 kB gzip); Summary chunk 392.54 kB (108.57 kB gzip) loads on demand |

Pagination before/after (the **Paginate results** checkbox toggles it). In the DevTools Console run
`document.querySelectorAll('[data-activity-card]').length`:
- paginate **off** = every filtered card (20 with the CSV fallback, 30 with the API) · paginate **on** = 10.
- Optional: React DevTools **Profiler** → record "type in the search box" with pagination off vs on and compare commit times. Record your own numbers/screenshots for the report.
- Network tab: the `SummaryPage-*.js` chunk is requested only when Summary is first opened.

## 7. Test guide (report: normal use, overlap, API failure)

`npm test` covers T-07 and T-11–T-21 logic. Manual checks:

| Scenario | How |
|---|---|
| Normal (API) | `.env` set → "Source: Remote API", 30 cards over 3 pages |
| API failure | open `http://localhost:5173/?apiFail` (or use a wrong URL/key) → "Source: Local CSV", amber banner, "3 invalid records were rejected", **Retry remote API** |
| Empty array | in Supabase run `truncate activities;` → "No activities have been published yet" (no fallback) |
| Both sources fail | `?apiFail` and temporarily rename `public/data/activities.csv` → Error state with **Try again** |
| Overlap | add *AI and Machine Learning Workshop* (10:00–13:00, 10 Dec) then *Inter-Department Coding Contest* (12:00–15:00) → modal; try all 3 choices |
| Adjacent | add *Research Methods Seminar* (10:00–11:30) then *Hackathon Kickoff* (11:30–13:00, 15 Dec) → no conflict |
| Mobile | DevTools device toolbar at 390 px → single column, bottom tab bar, no horizontal scroll |

`docs/screenshots/` holds desktop + mobile screenshots captured from this build in CSV-fallback mode. **Re-capture them with the Remote API active** for your report.

## 8. Folder structure

```
public/data/activities.csv   fallback data (20 valid + 3 deliberately invalid rows)
supabase/setup.sql           table, 30 sample rows, read-only RLS policy
src/components/{layout,activities,plan,summary,common}
src/pages  src/context  src/reducers  src/hooks  src/services  src/utils
tests/logic.test.js
```

## 9. Assumptions

Fictional data only · single student, no login · in-memory plan (resets on refresh) · activities don't cross midnight · duplicate source IDs: first kept, later rejected · API first, CSV only when the API *fails* · same validator for both sources.
