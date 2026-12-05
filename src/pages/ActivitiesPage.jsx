import { useCallback, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import SearchBar from '../components/activities/SearchBar.jsx';
import CategoryFilter from '../components/activities/CategoryFilter.jsx';
import ActivityGrid from '../components/activities/ActivityGrid.jsx';
import Pagination from '../components/activities/Pagination.jsx';
import SourceBanner from '../components/activities/SourceBanner.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { usePlan } from '../context/PlanContext.jsx';
import { findConflicts } from '../utils/conflictDetection.js';

export const PAGE_SIZE = 10;

export default function ActivitiesPage() {
  const { status, activities, source, apiError, error, rejected, retry } = useOutletContext();
  const { plan, planIds, requestAdd } = usePlan();

  // Local UI state (useState)
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [paginate, setPaginate] = useState(true); // Toggle allows comparing paginated vs unpaginated DOM counts

  const categories = useMemo(
    () => ['All', ...[...new Set(activities.map((a) => a.category))].sort()],
    [activities],
  );

  // Derived filtered list (useMemo): filter before paginating.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter(
      (a) =>
        (category === 'All' || a.category === category) &&
        (!q || [a.title, a.category, a.venue].some((field) => field.toLowerCase().includes(q))),
    );
  }, [activities, search, category]);

  const conflictingIds = useMemo(() => {
    const ids = new Set();
    if (plan.length === 0) return ids;
    for (const a of activities) {
      if (!planIds.has(a.id) && findConflicts(a, plan).length > 0) {
        ids.add(a.id);
      }
    }
    return ids;
  }, [activities, plan, planIds]);

  const totalPages = paginate ? Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) : 1;
  const currentPage = Math.min(page, totalPages);
  const startIndex = paginate ? (currentPage - 1) * PAGE_SIZE : 0;

  const visible = useMemo(
    () => (paginate ? filtered.slice(startIndex, startIndex + PAGE_SIZE) : filtered),
    [filtered, paginate, startIndex],
  );

  const handleSearch = useCallback((value) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleCategory = useCallback((value) => {
    setCategory(value);
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch('');
    setCategory('All');
    setPage(1);
  }, []);

  const filtersActive = search !== '' || category !== 'All';
  const rangeStart = filtered.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = startIndex + visible.length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Campus Activities
          </h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            Explore upcoming workshops, seminars, competitions, and student events to build your personal schedule.
          </p>
        </div>

        {plan.length > 0 && (
          <Link to="/plan" className="btn-secondary shrink-0">
            <span>View My Plan ({plan.length})</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </header>

      {status === 'loading' && <LoadingState />}
      {status === 'error' && <ErrorState message={error} onRetry={retry} />}
      {status === 'empty' && (
        <EmptyState
          title="No activities have been published yet"
          message="The remote server responded successfully, but no activities are currently listed."
          action={
            <button type="button" className="btn-primary" onClick={retry}>
              Refresh list
            </button>
          }
        />
      )}

      {status === 'success' && (
        <>
          <SourceBanner
            source={source}
            apiError={apiError}
            rejected={rejected}
            count={activities.length}
            onRetry={retry}
          />

          <section aria-label="Search and filter activities" className="surface-card p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_13rem_auto] sm:items-end">
              <SearchBar value={search} onChange={handleSearch} />
              <CategoryFilter categories={categories} value={category} onChange={handleCategory} />
              <button
                type="button"
                onClick={resetFilters}
                disabled={!filtersActive}
                className="btn-secondary w-full sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 sm:text-sm">
            <p aria-live="polite" data-testid="result-count" className="font-medium">
              {filtered.length === 0
                ? 'Showing 0 activities'
                : paginate
                ? `Showing ${rangeStart}–${rangeEnd} of ${filtered.length} ${
                    filtered.length === 1 ? 'activity' : 'activities'
                  }`
                : `Showing all ${filtered.length} ${filtered.length === 1 ? 'activity' : 'activities'}`}
            </p>

            <label className="inline-flex cursor-pointer items-center gap-2 select-none">
              <input
                type="checkbox"
                checked={paginate}
                onChange={(e) => {
                  setPaginate(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded border-slate-300 accent-blue-600"
              />
              <span>Paginate ({PAGE_SIZE} per page)</span>
            </label>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No matching activities found"
              message="Try clearing your filters or searching with a different title, category, or venue."
              action={
                <button type="button" className="btn-primary" onClick={resetFilters}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <ActivityGrid
                activities={visible}
                planIds={planIds}
                conflictingIds={conflictingIds}
                onAdd={requestAdd}
              />
              {paginate && (
                <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
