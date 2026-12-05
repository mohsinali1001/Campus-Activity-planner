import { useCallback, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import SearchBar from '../components/activities/SearchBar.jsx';
import CategoryFilter from '../components/activities/CategoryFilter.jsx';
import ActivityGrid from '../components/activities/ActivityGrid.jsx';
import Pagination from '../components/activities/Pagination.jsx';
import SourceBanner from '../components/activities/SourceBanner.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { usePlan } from '../context/PlanContext.jsx';

export const PAGE_SIZE = 10;

export default function ActivitiesPage() {
  const { status, activities, source, apiError, error, rejected, retry } = useOutletContext();
  const { requestAdd, planIds } = usePlan();

  // UI state (useState)
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [paginate, setPaginate] = useState(true); // off = "before" measurement, on = "after"

  const categories = useMemo(() => ['All', ...[...new Set(activities.map((a) => a.category))].sort()], [activities]);

  // Derived data (useMemo): filter first, then paginate.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter(
      (a) =>
        (category === 'All' || a.category === category) &&
        (!q || [a.title, a.category, a.venue].some((field) => field.toLowerCase().includes(q))),
    );
  }, [activities, search, category]);

  const totalPages = paginate ? Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) : 1;
  const currentPage = Math.min(page, totalPages);
  const visible = useMemo(
    () => (paginate ? filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE) : filtered),
    [filtered, paginate, currentPage],
  );

  const handleSearch = useCallback((value) => { setSearch(value); setPage(1); }, []);
  const handleCategory = useCallback((value) => { setCategory(value); setPage(1); }, []);
  const resetFilters = useCallback(() => { setSearch(''); setCategory('All'); setPage(1); }, []);
  const filtersActive = search !== '' || category !== 'All';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Activities</h1>
        <p className="mt-1 text-navy-500">Browse workshops, seminars and competitions, then add the ones you want to your plan.</p>
      </div>

      {status === 'loading' && <LoadingState />}
      {status === 'error' && <ErrorState message={error} onRetry={retry} />}
      {status === 'empty' && (
        <EmptyState
          title="No activities have been published yet"
          message="The server responded, but its activity list is empty. Check back later."
          action={<button type="button" className="btn-primary" onClick={retry}>Refresh</button>}
        />
      )}

      {status === 'success' && (
        <>
          <SourceBanner source={source} apiError={apiError} rejected={rejected} count={activities.length} onRetry={retry} />

          <div className="grid gap-3 rounded-xl border border-navy-300/40 bg-white p-4 sm:grid-cols-[1fr_14rem_auto] sm:items-end">
            <SearchBar value={search} onChange={handleSearch} />
            <CategoryFilter categories={categories} value={category} onChange={handleCategory} />
            <button type="button" onClick={resetFilters} disabled={!filtersActive} className="btn-secondary">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset filters
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-navy-500">
            <p aria-live="polite" data-testid="result-count">
              Showing {visible.length} of {filtered.length} {filtered.length === 1 ? 'activity' : 'activities'}
            </p>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={paginate} onChange={(e) => { setPaginate(e.target.checked); setPage(1); }} className="h-4 w-4 accent-beacon" />
              Paginate results ({PAGE_SIZE} per page)
            </label>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No activities match your search"
              message="Try a different keyword or category."
              action={<button type="button" className="btn-primary" onClick={resetFilters}>Reset filters</button>}
            />
          ) : (
            <>
              <ActivityGrid activities={visible} planIds={planIds} onAdd={requestAdd} />
              {paginate && <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />}
            </>
          )}
        </>
      )}
    </div>
  );
}
