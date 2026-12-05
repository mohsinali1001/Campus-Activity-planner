import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import CategoryBarChart from '../components/summary/CategoryBarChart.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { usePlan } from '../context/PlanContext.jsx';
import { getCategoryCounts, getSummary, groupByDate } from '../utils/summaryCalculations.js';
import { formatDate, formatDuration, formatRange } from '../utils/formatters.js';

function Stat({ label, value, tone = 'default' }) {
  return (
    <div className={`rounded-xl border p-4 ${tone === 'warn' ? 'border-signal-border bg-signal-light' : 'border-navy-300/40 bg-white'}`}>
      <p className="text-sm text-navy-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tone === 'warn' ? 'text-signal' : 'text-navy-900'}`}>{value}</p>
    </div>
  );
}

export default function SummaryPage() {
  const { plan } = usePlan();
  const summary = useMemo(() => getSummary(plan), [plan]);
  const chartData = useMemo(() => getCategoryCounts(plan), [plan]);
  const days = useMemo(() => groupByDate(plan), [plan]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Summary</h1>
        <p className="mt-1 text-navy-500">A live overview of your shortlisted activities.</p>
      </div>

      {plan.length === 0 ? (
        <EmptyState
          title="Nothing to summarise yet"
          message="Add a few activities and the totals and category chart will appear here."
          action={<Link to="/" className="btn-primary">Browse activities</Link>}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Shortlisted activities" value={summary.total} />
            <Stat label="Categories covered" value={summary.categoryCount} />
            <Stat label="Total time" value={formatDuration(summary.totalMinutes)} />
            <Stat
              label={`Conflicts (${summary.conflictingActivities} activities involved)`}
              value={summary.conflictPairs}
              tone={summary.conflictPairs > 0 ? 'warn' : 'default'}
            />
          </div>

          <section className="rounded-xl border border-navy-300/40 bg-white p-4">
            <h2 className="mb-3 text-lg font-semibold text-navy-900">Activities by category</h2>
            <CategoryBarChart data={chartData} />
          </section>

          <section className="rounded-xl border border-navy-300/40 bg-white p-4">
            <h2 className="mb-3 text-lg font-semibold text-navy-900">Your plan by day</h2>
            <ul className="space-y-4">
              {days.map(({ date, items }) => (
                <li key={date}>
                  <p className="font-semibold text-navy-900">{formatDate(date)}</p>
                  <ul className="mt-1 divide-y divide-navy-300/30 text-sm">
                    {items.map((a) => (
                      <li key={a.id} className="flex flex-wrap justify-between gap-x-4 py-1.5">
                        <span className="text-navy-900">{a.title}</span>
                        <span className="text-navy-500">{formatRange(a)} · {a.venue}</span>
                      </li>
                    ))}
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
