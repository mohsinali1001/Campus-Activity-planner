# Campus Activity Planner — Project Implementation Report

**Course:** Full Stack Web Development — Complex Computing Problem (CCP), Fall 2026  
**Institution:** Air University – Aerospace & Aviation Campus, Kamra (Department of Computer Science)  
**Project Type:** React Single Page Application (SPA) with Supabase REST API and Local CSV Fallback

---

## Section 1 — Project Overview

### Project Name
Campus Activity Planner

### Problem Statement
University students frequently browse multiple campus events—workshops, seminars, competitions, sports fixtures, cultural programs, and career sessions—and need a reliable way to filter events, assemble a personal shortlist, detect overlapping time slots on the same date, and review their schedule distribution even when the remote server is temporarily unreachable or when browsing on mobile devices.

### Purpose
Campus Activity Planner solves this problem with a responsive, three-view React SPA that retrieves fictional campus activity records from a read-only cloud API (Supabase REST), falls back gracefully to a validated local CSV dataset when the remote API fails, prevents duplicate selections, detects same-date time overlaps with explicit student-controlled resolution, and displays a live category distribution bar chart.

### Technology Stack
| Layer | Technology | Version / Role |
|---|---|---|
| Build Tool | Vite | `^5.4.11` (dev server & production bundler) |
| UI Framework | React JS (JavaScript, no TypeScript) | `^18.3.1` |
| Routing | React Router DOM | `^6.28.0` (client-side SPA routing) |
| Styling | Tailwind CSS + PostCSS + Autoprefixer | `^3.4.15` (mobile-first utility styling) |
| Remote HTTP | Browser Fetch API | Native `fetch` + `AbortController` |
| Cloud API | Supabase REST API (read-only) | `public.activities` table with RLS |
| CSV Parsing | Papa Parse | `^5.4.1` (client-side CSV parsing) |
| Data Visualization | Recharts | `^2.13.3` (responsive category bar chart) |
| Icons | Lucide React | `^0.462.0` |
| Unit Testing | Node.js Test Runner | `node --test tests/*.test.js` |

### Main Application Features
1. **Activities Discovery (`/`)**: Live search by title, category, or venue; category dropdown filter; clear-filters reset; data-source indicator (`Remote API` vs `Local CSV`); rejected-row disclosure; pagination (10 per page); skeleton loading, empty, and error/retry states; overlap hint badges; and duplicate-safe "Add to plan" controls.
2. **My Plan Shortlist (`/plan`)**: Chronologically sorted shortlist, live duration summary, individual activity removal, confirmation modal before clearing all items, prominent conflict alert banner, per-card conflict badges, and interactive 3-choice conflict resolution modal.
3. **Schedule Summary (`/summary`)**: Lazy-loaded view with 4 live KPI cards (Shortlisted count, Categories covered, Total scheduled time, Conflicts), a responsive Recharts category bar chart, and a day-by-day itinerary breakdown.

---

## Section 2 — Final Architecture

### High-Level System Architecture
The application is organized into clean, decoupled layers:
- **Presentation Layer (`src/pages/`, `src/components/`)**: Stateless or locally stateful UI components receiving data and callbacks via props and `PlanContext`.
- **State Management Layer (`src/context/PlanContext.jsx`, `src/reducers/planReducer.js`)**: Owns the shortlist state (`useReducer`), pending conflict state, toast notifications, and referentially stable action dispatchers (`useCallback`, `useRef`).
- **Data Access Layer (`src/hooks/useActivities.js`, `src/services/activityApi.js`, `src/services/csvService.js`)**: Attempts remote Supabase REST retrieval first; falls back to `/data/activities.csv` via Papa Parse only when the remote request fails.
- **Business Logic Layer (`src/utils/`)**: Pure JavaScript modules for record validation/normalization (`activityValidation.js`), overlap detection (`conflictDetection.js`), summary metrics (`summaryCalculations.js`), and display formatting (`formatters.js`).

### Component Hierarchy
```text
App
└── PlanProvider (useReducer + useContext)
    └── BrowserRouter
        └── MainLayout (useActivities -> Outlet context)
            ├── Navbar (desktop segmented navigation + My Plan count badge)
            ├── MobileNavigation (fixed bottom tab bar < 768px)
            ├── ConflictResolutionModal (3-choice conflict prompt)
            ├── Toast (auto-dismissing action feedback)
            └── Routes
                ├── "/" -> ActivitiesPage
                │   ├── SourceBanner
                │   ├── SearchBar + CategoryFilter
                │   ├── ActivityGrid -> ActivityCard (React.memo)
                │   ├── Pagination
                │   └── LoadingState / EmptyState / ErrorState
                ├── "/plan" -> MyPlanPage
                │   ├── ClearPlanButton -> ConfirmModal -> Modal
                │   ├── ConflictAlert
                │   └── PlanActivityCard
                └── "/summary" -> SummaryPage (React.lazy + Suspense)
                    ├── StatCard (4 summary metrics)
                    ├── CategoryBarChart (Recharts)
                    └── Date-grouped Itinerary
```

### Data Flow & API Architecture
1. `MainLayout` invokes `useActivities()` once so navigating between `/`, `/plan`, and `/summary` does not trigger redundant network requests.
2. `useActivities()` creates an `AbortController` inside `useEffect` and calls `fetchActivities(signal)`.
3. If Supabase returns `200 OK` with `[]`, the UI shows the `EmptyState` without falling back to CSV.
4. If Supabase returns records, `validateActivities()` normalizes snake_case columns (`start_time`, `end_time`) and `HH:mm:ss` timestamps into `{ id, title, category, date, startTime, endTime, venue }`, deduplicates IDs, and sets `source = "Remote API"`.
5. If Supabase fails (network error, non-2xx HTTP status, missing `.env`, or `?apiFail` simulation), `loadCsvActivities(signal)` fetches `/data/activities.csv`, parses it with Papa Parse, validates every row through the exact same `validateActivities()` pipeline, and sets `source = "Local CSV"`.
6. If both sources fail or contain zero valid records, `ErrorState` is shown with a `Try again` retry button.

### Architecture Diagram
```mermaid
flowchart TD
  UI["React SPA (MainLayout + BrowserRouter)"] --> Act["ActivitiesPage (/)"]
  UI --> Plan["MyPlanPage (/plan)"]
  UI --> Sum["SummaryPage (/summary, lazy)"]

  Act --> Ctx["PlanContext (useContext + useReducer)"]
  Plan --> Ctx
  Sum --> Ctx

  Ctx --> Red["planReducer (ADD, REMOVE, REPLACE, CLEAR)"]
  Ctx --> Conf["conflictDetection.js (same date + time overlap)"]

  UI --> Hook["useActivities Hook (useEffect + AbortController)"]
  Hook --> Api["activityApi.js (Supabase REST via Fetch)"]
  Api -->|Success| Val["activityValidation.js"]
  Api -->|Failure / ?apiFail| Csv["csvService.js (Papa Parse /data/activities.csv)"]
  Csv --> Val
  Val -->|Valid Records| UI
```

---

## Section 3 — Final Folder Structure

```text
campus-activity-planner/
├── .env                          # Local Supabase URL & anon key (git-ignored)
├── .env.example                  # Placeholder env template (no real credentials)
├── .gitignore                    # Excludes node_modules, dist, .env
├── index.html                    # Entry HTML document
├── package.json                  # Dependencies and npm scripts
├── postcss.config.js             # PostCSS configuration
├── tailwind.config.js            # Tailwind CSS theme and font configuration
├── vite.config.js                # Vite React plugin configuration
├── README.md                     # Quick-start, setup, and test instructions
├── PROJECT_IMPLEMENTATION_REPORT.md
├── docs/
│   ├── implementation document/
│   │   └── Campus_Activity_Planner_Full_Implementation_Document.docx
│   └── screenshots/              # Baseline screenshots from prior build
├── public/
│   └── data/
│       └── activities.csv        # 20 valid + 3 deliberately invalid fallback records
├── supabase/
│   └── setup.sql                 # Table schema, 30 sample rows, read-only RLS policy
├── tests/
│   └── logic.test.js             # 14 automated unit tests (node --test)
└── src/
    ├── App.jsx                   # Router and lazy SummaryPage route
    ├── main.jsx                  # React root mount
    ├── index.css                 # Tailwind directives and reusable component classes
    ├── components/
    │   ├── activities/           # ActivityCard, ActivityGrid, CategoryFilter, Pagination, SearchBar, SourceBanner
    │   ├── common/               # ConfirmModal, EmptyState, ErrorState, LoadingState, Modal, Toast
    │   ├── layout/               # MainLayout, MobileNavigation, Navbar, navLinks.js
    │   ├── plan/                 # ClearPlanButton, ConflictAlert, ConflictResolutionModal, PlanActivityCard
    │   └── summary/              # CategoryBarChart
    ├── context/
    │   └── PlanContext.jsx       # Shared shortlist state, conflict flow, and toast notices
    ├── hooks/
    │   └── useActivities.js      # Remote API fetch + CSV fallback lifecycle
    ├── pages/
    │   ├── ActivitiesPage.jsx    # Catalog view with search, filter, and pagination
    │   ├── MyPlanPage.jsx        # Shortlist management and conflict overview
    │   └── SummaryPage.jsx       # KPI metrics, category bar chart, and itinerary
    ├── reducers/
    │   └── planReducer.js        # Pure reducer for shortlist transitions
    ├── services/
    │   ├── activityApi.js        # Supabase REST client using Fetch API
    │   └── csvService.js         # Papa Parse loader for /data/activities.csv
    └── utils/
        ├── activityValidation.js # Shared schema, date, time, and ID validation
        ├── conflictDetection.js  # Minutes conversion and same-date overlap helpers
        ├── formatters.js         # Date/time/duration formatters and category colors
        └── summaryCalculations.js# Derived totals, category counts, and date grouping
```

---

## Section 4 — Implemented Features

- **Activities Discovery (`ActivitiesPage.jsx`)**: Renders responsive 1/2/3-column activity cards (`ActivityGrid`, `ActivityCard`) displaying category badge, duration, title, formatted date, 12-hour time range, venue, and an inline `"Overlaps with your current plan"` indicator when an un-added activity clashes with a shortlisted item.
- **Search & Category Filtering (`SearchBar.jsx`, `CategoryFilter.jsx`)**: Case-insensitive search across `title`, `category`, and `venue`, paired with a dynamically derived category dropdown (`All` + sorted unique categories) and a `Clear filters` button.
- **Pagination (`Pagination.jsx`, `ActivitiesPage.jsx`)**: Configured at `PAGE_SIZE = 10`. Filtering executes before pagination, and changing search or category resets `page` to `1`. Includes Previous/Next buttons, responsive page number buttons (`sm+`), item range counter (`Showing 1–10 of 30`), and a `Paginate (10 per page)` toggle for performance comparison.
- **My Plan (`MyPlanPage.jsx`, `PlanActivityCard.jsx`, `ClearPlanButton.jsx`)**: Chronologically sorted shortlist (`byDateTime`), individual removal with toast feedback, and a `Clear plan` button guarded by `ConfirmModal`.
- **Duplicate Prevention (`PlanContext.jsx`, `planReducer.js`, `ActivityCard.jsx`)**: Enforced both in the UI (`disabled={inPlan}` + `"In your plan"` label) and inside `planReducer` (`ADD_ACTIVITY` checks `state.some((a) => a.id === action.payload.id)`) as well as `requestAdd`.
- **Conflict Detection (`conflictDetection.js`)**: Converts `HH:mm` to minutes since midnight (`toMinutes`) and checks `a.date === b.date && toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(b.startTime) < toMinutes(a.endTime)`. Adjacent activities (`11:30` end and `11:30` start) do not conflict.
- **Conflict Resolution (`ConflictResolutionModal.jsx`)**: Displays the newly selected activity alongside all overlapping shortlisted activities and requires an explicit student choice:
  1. **Keep existing activity/activities and cancel** (`resolveConflict('cancel')`)
  2. **Replace conflicting activity/activities** (`resolveConflict('replace')` via atomic `REPLACE_CONFLICTS` reducer action)
  3. **Keep both despite overlap** (`resolveConflict('keep')`)
- **Summary & Category Chart (`SummaryPage.jsx`, `CategoryBarChart.jsx`)**: Live KPI cards, Recharts `BarChart` wrapped in `ResponsiveContainer` with custom tooltip and accessible `aria-label`, and a date-grouped itinerary showing overlap indicators.
- **API Integration & CSV Fallback (`activityApi.js`, `csvService.js`, `useActivities.js`)**: Uses Fetch API with `AbortController`, handles loading skeletons (`LoadingState`), empty arrays (`EmptyState`), HTTP/network failures, `?apiFail` simulation, Papa Parse CSV parsing, and `SourceBanner` labeling (`Remote API` vs `Local CSV`) plus rejected-row reporting.
- **Validation & Error Handling (`activityValidation.js`, `ErrorState.jsx`)**: Validates required `id`, `title`, `category`, `venue`, valid calendar `date` (`YYYY-MM-DD`), valid 24-hour `startTime`/`endTime`, `endTime > startTime`, and duplicate source IDs (keeps first, rejects duplicates).

---

## Section 5 — Supabase Configuration

- **Table Name**: `public.activities` (defined in [setup.sql](file:///d:/FSD/Theory/Assignment%2003/campus-activity-planner/supabase/setup.sql))
- **Column Structure**:
  - `id` (`integer primary key`)
  - `title` (`text not null`)
  - `category` (`text not null`)
  - `date` (`date not null`)
  - `start_time` (`time not null`)
  - `end_time` (`time not null`, with constraint `end_time > start_time`)
  - `venue` (`text not null`)
- **Sample Records**: `supabase/setup.sql` seeds 30 fictional Air University Kamra campus activities across 6 categories (`Workshop`, `Seminar`, `Competition`, `Career Event`, `Sports`, `Cultural Event`).
- **REST API Endpoint Format**:
  `GET https://<PROJECT_ID>.supabase.co/rest/v1/activities?select=*&order=date.asc,start_time.asc`
  Headers: `apikey: <VITE_SUPABASE_ANON_KEY>`, `Accept: application/json` (plus `Authorization: Bearer <VITE_SUPABASE_ANON_KEY>` when using a legacy JWT `eyJ...` key).
- **Environment Variables**:
  - `VITE_SUPABASE_URL` (configured in local `.env`; placeholder in `.env.example`)
  - `VITE_SUPABASE_ANON_KEY` (configured in local `.env`; placeholder in `.env.example`)
  - Never expose `service_role` keys or database passwords in frontend code.
- **Row Level Security (RLS)**: Enabled on `public.activities` with a single read-only policy (`"Public read access"` for `select` to `anon, authenticated` using `(true)`). No insert, update, or delete policies exist for public clients.
- **SQL Files**: `supabase/setup.sql` was inspected and verified compatible with the frontend validator (`start_time`/`end_time` and `HH:mm:ss` normalization). No additional SQL files were needed.
- **Manual SQL Execution**: Verify that `supabase/setup.sql` has already been executed in your Supabase Dashboard → SQL Editor so the remote table contains the 30 sample records.

---

## Section 6 — React Hooks Implementation

| Hook | Purpose | File Location | Component / Function | Implementation Details |
|---|---|---|---|---|
| `useState` | Manage search, category, pagination, loading/error state, modal & notice state | `src/pages/ActivitiesPage.jsx`, `src/hooks/useActivities.js`, `src/context/PlanContext.jsx`, `src/components/plan/ClearPlanButton.jsx` | `ActivitiesPage`, `useActivities`, `PlanProvider`, `ClearPlanButton` | Controls `search`, `category`, `page`, `paginate` toggle; tracks async fetch `status`, `activities`, `source`, `error`, `attempt`; manages `pending` conflict state, `notice` toast, and confirmation modal open state. |
| `useEffect` | Fetch remote API data on mount/retry, manage focus, keyboard shortcuts, and timers | `src/hooks/useActivities.js`, `src/components/activities/SearchBar.jsx`, `src/components/common/Modal.jsx`, `src/components/common/Toast.jsx`, `src/context/PlanContext.jsx` | `useActivities`, `SearchBar`, `Modal`, `Toast`, `PlanProvider` | Triggers Fetch + CSV fallback on mount and when `attempt` increments (with `AbortController` cleanup); focuses search input on desktop & handles `/` shortcut; handles modal Escape/Tab focus trap; auto-dismisses toast after 4s; syncs refs. |
| `useMemo` | Avoid recalculating filtered lists, sorted shortlists, conflicts, and chart/summary data | `src/pages/ActivitiesPage.jsx`, `src/pages/MyPlanPage.jsx`, `src/pages/SummaryPage.jsx`, `src/context/PlanContext.jsx` | `ActivitiesPage`, `MyPlanPage`, `SummaryPage`, `PlanProvider` | Memoizes `categories`, `filtered`, `conflictingIds`, paginated `visible` slice; memoizes `sorted`, `pairs`, `conflictMap`, `summary`, `chartData`, `days`, `planIds` `Set`, and Context `value`. |
| `useReducer` | Manage shortlist state transitions (`ADD`, `REMOVE`, `REPLACE`, `CLEAR`) | `src/context/PlanContext.jsx` + `src/reducers/planReducer.js` | `PlanProvider`, `planReducer` | Owns the `plan` array state machine and enforces duplicate-ID prevention and atomic conflict replacement inside the pure reducer. |
| `useRef` | Manage DOM input/modal focus and keep stable references for callbacks | `src/components/activities/SearchBar.jsx`, `src/components/common/Modal.jsx`, `src/context/PlanContext.jsx` | `SearchBar`, `Modal`, `PlanProvider` | `inputRef` focuses the search box on desktop mount, clear click, and `/` shortcut; `panelRef` manages modal focus trapping; `planRef`/`pendingRef` keep `requestAdd` and `removeActivity` referentially stable. |
| `useId` | Associate form labels and dialog headings with unique accessible IDs | `src/components/activities/SearchBar.jsx`, `src/components/activities/CategoryFilter.jsx`, `src/components/common/Modal.jsx` | `SearchBar`, `CategoryFilter`, `Modal` | Generates collision-free `inputId`, `selectId`, and `titleId` for `<label htmlFor>` and `aria-labelledby`. |
| `useContext` | Share shortlist state and actions across all routes and layout components | `src/context/PlanContext.jsx` (`usePlan()`) | `ActivitiesPage`, `MyPlanPage`, `SummaryPage`, `Navbar`, `MobileNavigation`, `ConflictResolutionModal`, `Toast` | Exposes `plan`, `planIds`, `pending`, `notice`, `requestAdd`, `resolveConflict`, `removeActivity`, `clearPlan`, and `dismissNotice` without prop drilling. |
| `useCallback` | Provide referentially stable handlers to child and memoized components | `src/context/PlanContext.jsx`, `src/pages/ActivitiesPage.jsx`, `src/hooks/useActivities.js` | `PlanProvider`, `ActivitiesPage`, `useActivities` | Stabilizes `requestAdd` (passed to `React.memo(ActivityCard)`), `resolveConflict`, `removeActivity`, `clearPlan`, `dismissNotice`, `handleSearch`, `handleCategory`, `resetFilters`, and `retry`. |

---

## Section 7 — Performance Optimization

### Implemented Optimizations
1. **Pagination (`PAGE_SIZE = 10`)**: Filtering runs first (`useMemo`), then `filtered.slice(startIndex, startIndex + 10)` limits rendered `ActivityCard` items to at most 10 per page. Changing search or category resets `page` to `1`.
2. **Memoized Derived Calculations (`useMemo`)**: Prevents recomputing filtered lists, category lists, conflict maps, and summary aggregations on unrelated renders.
3. **Component Memoization (`React.memo` + `useCallback` + `useRef`)**: `ActivityCard` is wrapped in `React.memo`, and `requestAdd` in `PlanContext` uses `planRef` with `useCallback(..., [])`. Adding an activity only updates the props of the affected card(s) rather than re-rendering every card in the grid.
4. **Route Code-Splitting (`React.lazy` + `Suspense`)**: `SummaryPage` (which imports Recharts) is lazily loaded so initial bundle download stays lean until `/summary` is visited.

### Measured Production Build Evidence (`npm run build`)
Observed directly from Vite production build output:
- `dist/index.html`: `0.62 kB` (`0.39 kB` gzip)
- `dist/assets/index-DSciDIC9.css`: `32.68 kB` (`6.21 kB` gzip)
- `dist/assets/index-DzjUIT9K.js`: `241.12 kB` (`75.73 kB` gzip)
- `dist/assets/SummaryPage-Bt3fvQ3t.js`: `392.54 kB` (`108.57 kB` gzip) — split into an on-demand chunk loaded only when opening `/summary`.

### Browser DOM & Profiler Evidence (Pending Manual Capture)
Live Chrome DevTools inspection could not be automated from this session because Chrome remote debugging (`chrome://inspect/#remote-debugging`) was not active (`DevToolsActivePort` not found). Capture the exact before/after metrics manually in Chrome DevTools using the built-in `Paginate (10 per page)` checkbox:
- **Before (uncheck `Paginate (10 per page)`)**: Run `document.querySelectorAll('[data-activity-card]').length` and `document.querySelectorAll('*').length` in DevTools Console, and record a React DevTools Profiler commit while typing in the search bar or adding an activity.
- **After (keep `Paginate (10 per page)` checked)**: Run the same console queries (`[data-activity-card]` count caps at `10` instead of `20` CSV / `30` API) and compare Profiler render duration.

---

## Section 8 — Responsive Design

### Implemented Responsive Strategy
- **Mobile (`320px–767px`)**: Single-column activity and shortlist grids (`grid-cols-1`), compact sticky top brand bar, fixed 3-tab bottom navigation (`MobileNavigation.jsx`) with icon-anchored badge counts, vertically stacked search/category/clear controls, full-width buttons, bottom-sheet modal alignment (`items-end sm:items-center`), `min-w-0` + `truncate` on metadata rows to prevent horizontal overflow, and responsive Recharts container (`h-72 w-full min-w-0`).
- **Tablet (`768px–1023px`)**: Top segmented navigation bar (`Navbar.jsx`) replaces mobile bottom bar at `md:` (`768px`), two-column activity grid (`sm:grid-cols-2`), horizontal 3-column filter toolbar (`sm:grid-cols-[1fr_13rem_auto]`), and two-column summary stat cards (`sm:grid-cols-2`).
- **Desktop (`1024px+`)**: Three-column activity grid (`lg:grid-cols-3`), four-column summary KPI strip (`lg:grid-cols-4`), centered `max-w-6xl` container, top-right desktop toast positioning (`md:right-6 md:top-20`) so toasts never obscure bottom content, and clean desktop footer.

### Viewport Verification Status
Responsive CSS utilities were refactored for `320px`, `375px`, `425px`, `768px`, `1024px`, and `1440px` (`overflow-x: hidden` on `body`, `min-w-0` on grid/flex children, `max-h-[90vh]` on modals). **Live visual/DOM verification across those 6 viewport widths in Chrome is pending manual check** (see Section 11) because Chrome remote debugging was unavailable during this run.

---

## Section 9 — Testing Report

### Automated Unit Tests (`npm test`)
Executed `node --test tests/*.test.js` — **14 of 14 tests passed (0 failed, 0 skipped)**:

| Test Case | Scenario Verified | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| `T-15` | Same date, overlapping times | Overlap detected (`true`) | Returned `true` | Passed (Automated) |
| `T-16` | Different dates, same times | No overlap (`false`) | Returned `false` | Passed (Automated) |
| `T-17` | Adjacent intervals (`11:30` end / `11:30` start) | No overlap (`false`) | Returned `false` | Passed (Automated) |
| Time comparison | Numerical vs string (`09:00–09:30` vs `10:00–11:00`) | No overlap (`false`) | Returned `false` | Passed (Automated) |
| Multi-conflict | `findConflicts` & `getConflictPairs` | Returns all clashing IDs `[1, 2]` | Returned `[1, 2]` | Passed (Automated) |
| `T-11 / T-12` | Reducer `ADD_ACTIVITY` & duplicate prevention | Second add ignored, length stays `1` | Length remained `1` | Passed (Automated) |
| `T-13 / T-14` | Reducer `REMOVE_ACTIVITY` & `CLEAR_PLAN` | Removes item; clears to `0` | Passed assertions | Passed (Automated) |
| `T-19` | Reducer `REPLACE_CONFLICTS` | Removes conflicting IDs, adds new item | Plan became `[2]` | Passed (Automated) |
| Validation (API) | Snake_case keys & Postgres `HH:mm:ss` | Normalized to `HH:mm`; `24:00` rejected | Passed assertions | Passed (Automated) |
| Validation (rules) | Rejects `end <= start`, bad date, blank venue, duplicate IDs | Invalid rows rejected with reasons | Passed assertions | Passed (Automated) |
| `T-07` | Shipped `public/data/activities.csv` via Papa Parse | 20 valid rows kept, 3 invalid rejected | 20 valid, 3 rejected | Passed (Automated) |
| `T-21` | `getCategoryCounts`, `getSummary`, `groupByDate` | Accurate counts, conflict pairs, date groups | Passed assertions | Passed (Automated) |
| Exact/partial overlap | Exact & nested overlaps + `getConflictMap` | All overlapping items mapped | Passed assertions | Passed (Automated) |
| Malformed CSV | Extra columns (`__parsed_extra`) | Extra-column row rejected | 1 valid, 1 rejected | Passed (Automated) |

### End-to-End Browser & Build Checks

| Test ID / Check | Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| Build check | `npm run build` | Clean bundle in `dist/` with no errors | Succeeded in `18.21s` (`dist/` generated) | Passed |
| Dev server boot | `npm run dev` | Vite serves `http://localhost:5173/` | Ready in `1145 ms` | Passed |
| `T-01` – `T-06`, `T-08` – `T-10`, `T-18`, `T-20`, `T-22` – `T-24` | Live browser SPA navigation, Supabase API fetch, loading/empty/error/retry UI, `?apiFail` CSV fallback UI, conflict modal clicks, chart render, responsive viewports, and DevTools Profiler | All interactive flows & viewports pass without console errors | Not executed via Chrome MCP (`DevToolsActivePort` missing because Chrome remote debugging was not enabled) | Pending Manual Browser Verification |

---

## Section 10 — Installation and Running Instructions

### Prerequisites
- Node.js 18+ and npm
- A free Supabase project (or rely on the built-in Local CSV fallback for offline testing)

### Setup & Run Commands
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (if not already present)
cp .env.example .env
# Edit .env with your public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# 3. Run unit tests
npm test

# 4. Start development server (http://localhost:5173)
npm run dev

# 5. Build production bundle (outputs to dist/)
npm run build
```

---

## Section 11 — External Actions Required

1. **Verify Live Supabase Data Execution (Mandatory if not already run)**
   - **Why**: Editing local files does not alter your cloud Supabase database.
   - **Steps**: Open your Supabase Dashboard → **SQL Editor**, paste and run `supabase/setup.sql`, and confirm `public.activities` contains 30 rows with the `"Public read access"` RLS policy enabled.
   - **Verification**: Start `npm run dev`, open `http://localhost:5173/`, and confirm the badge reads `Source: Remote API` with `30 valid activities loaded`.

2. **Run Live Browser QA & Capture Updated Screenshots (Mandatory for Submission)**
   - **Why**: Automated Chrome DevTools testing could not connect because Chrome remote debugging was not active; existing images in `docs/screenshots/` are from the pre-redesign CSV-mode build.
   - **Steps**:
     1. Run `npm run dev` and open `http://localhost:5173/` in Chrome.
     2. Test normal API load (`Source: Remote API`), search/category filters, pagination, adding/removing/clearing items, duplicate prevention, all 3 conflict modal options, adjacent events, Summary bar chart, and `http://localhost:5173/?apiFail` (CSV fallback + rejected rows).
     3. Check DevTools Device Toolbar at `320px`, `375px`, `425px`, `768px`, `1024px`, and `1440px` for zero horizontal scroll and clean layout.
     4. Capture fresh screenshots for Desktop and Mobile (Activities, Conflict Modal, My Plan, Summary, CSV Fallback) and replace/update `docs/screenshots/`.

3. **Capture Before/After Performance Evidence (Mandatory for Report/Demo)**
   - **Why**: The assignment requires real browser-tool measurements.
   - **Steps**:
     1. On `http://localhost:5173/`, uncheck **Paginate (10 per page)**, open DevTools Console, and run `document.querySelectorAll('[data-activity-card]').length` (expected: `30` with API, `20` with CSV). Optionally record a React DevTools Profiler snapshot while filtering/adding.
     2. Re-check **Paginate (10 per page)** and run the same command (expected: `10`) and repeat the Profiler recording.
     3. Save the screenshots/numbers in your final Word report.

4. **Prepare University Submission Package (Mandatory)**
   - **Why**: Assignment requires a Word (`.docx`) report and a ZIP archive without `node_modules`.
   - **Steps**: Transfer the architecture diagram, screenshots, test table, Hook table, and performance evidence into your Word submission document, and zip the project folder excluding `node_modules/` and `dist/` (and exclude `.env` if instructed to ship `.env.example` only).

---

## Section 12 — Final Completion Status

| ID | Requirement | Status | Notes |
|---|---|---|---|
| R-01 | Three-view SPA without reload | Completed | Implemented with React Router (`MainLayout`, `/`, `/plan`, `/summary`) |
| R-02 | Reusable components and props | Completed | `ActivityCard`, `ActivityGrid`, `PlanActivityCard`, `Modal`, etc. |
| R-03 | Search and category filter | Completed | `SearchBar` + `CategoryFilter` + `Clear filters` |
| R-04 | Remote JSON API (10+ records) | Requires External Action | `activityApi.js` & `supabase/setup.sql` (30 records) ready; verify live Supabase response in browser |
| R-05 | 7 mandatory activity fields | Completed | Enforced across SQL, CSV, and `activityValidation.js` |
| R-06 | Loading, empty, error & retry states | Completed | Skeleton `LoadingState`, `EmptyState`, `ErrorState` with retry |
| R-07 | Shortlist add, remove, clear | Completed | `PlanContext` + `planReducer` + `ConfirmModal` |
| R-08 | Duplicate prevention | Completed | Enforced in `planReducer`, `requestAdd`, and `ActivityCard` |
| R-09 | Same-date conflict detection | Completed | Verified via unit tests (`T-15`–`T-17`, numerical minutes) |
| R-10 | User-controlled conflict resolution | Completed | `ConflictResolutionModal` with Keep Existing/Cancel, Replace, Keep Both |
| R-11 | CSV fallback & invalid row rejection | Completed | Papa Parse + `validateActivities` verified (`T-07`, 20 valid / 3 rejected) |
| R-12 | Active source indicator | Completed | `SourceBanner` shows `Remote API` or `Local CSV` |
| R-13 | Category bar chart | Completed | Recharts `CategoryBarChart` connected to live shortlist state |
| R-14 | All 8 React Hooks meaningfully used | Completed | Documented in Section 6 with exact file locations |
| R-15 | Additional optimization + browser evidence | Partially Completed | Pagination, `useMemo`, `React.memo`, `React.lazy` built; manual browser DOM/Profiler capture pending |
| R-16 | Word submission report & screenshots | Requires External Action | Markdown report complete; Word doc conversion & fresh screenshots pending |
| R-17 | Project ZIP & demo | Requires External Action | Ready to package excluding `node_modules/` after manual browser verification |

---

## Section 13 — Remaining Issues and Recommendations

1. **Live Browser & Supabase End-to-End Check Pending**: Chrome DevTools MCP could not attach during this session because remote debugging (`chrome://inspect/#remote-debugging`) was disabled. Run the manual browser checklist in Section 11 to confirm live Supabase connectivity, all interactive flows, and responsive rendering across `320px–1440px`.
2. **Pre-Redesign Screenshots**: The PNG files currently in `docs/screenshots/` reflect the earlier baseline UI in CSV-fallback mode and should be replaced with fresh screenshots after starting the redesigned app.
3. **In-Memory Shortlist Scope**: As specified by the assignment assumptions, shortlisted items live in React memory and reset on browser refresh; `localStorage` persistence was intentionally omitted to keep state behavior predictable for demonstration and testing.
