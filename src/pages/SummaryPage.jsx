import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BarChart3, CalendarCheck, Clock, Layers } from 'lucide-react';
import CategoryBarChart from '../components/summary/CategoryBarChart.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { usePlan } from '../context/PlanContext.jsx';
import { getConflictMap } from '../utils/conflictDetection.js';
import { categoryBadge, formatDate, formatDuration, formatRange } from '../utils/formatters.js';
import { getCategoryCounts, getSummary, groupByDate } from '../utils/summaryCalculations.js';

function StatCard({ label, value, subtext, icon: Icon, tone = 'default' }) {
  const isWarn = tone === 'warn';
  return (
    <div
      className={`surface-card p-4 sm:p-5 ${
        isWarn ? 'border-amber-300 bg-amber-50/70' : 'bg-white'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            isWarn ? 'bg-amber-100 text-amber-700' : 'bg-blue-50 text-blue-600'
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl ${isWarn ? 'text-amber-800' : 'text-slate-900'}`}>
        {value}
      </p>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </div>
  );
}

export default function SummaryPage() {
  const { plan } = usePlan();
  const summary = useMemo(() => getSummary(plan), [plan]);
  const chartData = useMemo(() => getCategoryCounts(plan), [plan]);
  const days = useMemo(() => groupByDate(plan), [plan]);
  const conflictMap = useMemo(() => getConflictMap(plan), [plan]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Schedule Summary
          </h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            Live breakdown of your shortlisted campus activities across categories and dates.
          </p>
        </div>

        {plan.length > 0 && (
          <Link to="/plan" className="btn-secondary shrink-0">
            Manage My Plan
          </Link>
        )}
      </header>

      {plan.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No activities shortlisted yet"
          message="Add activities to your plan to view live summary statistics, category distribution, and your daily itinerary."
          action={
            <Link to="/" className="btn-primary">
              Browse activities
            </Link>
          }
        />
      ) : (
        <>
          <section aria-label="Summary metrics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Shortlisted"
              value={summary.total}
              subtext={summary.total === 1 ? '1 activity selected' : `${summary.total} activities selected`}
              icon={CalendarCheck}
            />
            <StatCard
              label="Categories"
              value={summary.categoryCount}
              subtext="Distinct activity types"
              icon={Layers}
            />
            <StatCard
              label="Total time"
              value={formatDuration(summary.totalMinutes)}
              subtext="Combined event duration"
              icon={Clock}
            />
            <StatCard
              label="Conflicts"
              value={summary.conflictPairs}
              subtext={
                summary.conflictPairs > 0
                  ? `${summary.conflictingActivities} activities involved`
                  : 'No overlapping times'
              }
              icon={AlertTriangle}
              tone={summary.conflictPairs > 0 ? 'warn' : 'default'}
            />
          </section>

          <section className="surface-card p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                  Activities by category
                </h2>
                <p className="text-xs text-slate-500 sm:text-sm">
                  Updates automatically whenever you add, remove, or replace activities.
                </p>
              </div>
            </div>
            <CategoryBarChart data={chartData} />
          </section>

          <section className="surface-card p-4 sm:p-6">
            <h2 className="mb-4 text-base font-bold text-slate-900 sm:text-lg">
              Itinerary by date
            </h2>
            <ul className="space-y-5">
              {days.map(({ date, items }) => (
                <li key={date} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                  <p className="text-sm font-bold text-slate-900">{formatDate(date)}</p>
                  <ul className="mt-2 space-y-2">
                    {items.map((a) => {
                      const overlaps = conflictMap.has(a.id);
                      return (
                        <li
                          key={a.id}
                          className={`flex flex-col gap-1.5 rounded-lg border px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between ${
                            overlaps
                              ? 'border-amber-200 bg-amber-50/60'
                              : 'border-slate-100 bg-slate-50/70'
                          }`}
                        >
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${categoryBadge(
                                a.category,
                              )}`}
                            >
                              {a.category}
                            </span>
                            <span className="font-semibold text-slate-900">{a.title}</span>
                            {overlaps && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                                Overlap
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 text-xs text-slate-600 sm:text-sm">
                            {formatRange(a)} · {a.venue}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
