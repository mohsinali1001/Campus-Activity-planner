import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarPlus } from 'lucide-react';
import PlanActivityCard from '../components/plan/PlanActivityCard.jsx';
import ConflictAlert from '../components/plan/ConflictAlert.jsx';
import ClearPlanButton from '../components/plan/ClearPlanButton.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { usePlan } from '../context/PlanContext.jsx';
import { getConflictMap, getConflictPairs } from '../utils/conflictDetection.js';
import { byDateTime, formatDuration } from '../utils/formatters.js';
import { getSummary } from '../utils/summaryCalculations.js';

export default function MyPlanPage() {
  const { plan, removeActivity, clearPlan } = usePlan();

  const sorted = useMemo(() => [...plan].sort(byDateTime), [plan]);
  const pairs = useMemo(() => getConflictPairs(plan), [plan]);
  const conflictMap = useMemo(() => getConflictMap(plan), [plan]);
  const summary = useMemo(() => getSummary(plan), [plan]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">My Plan</h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            {plan.length === 0
              ? 'Manage your shortlisted activities and check for schedule overlaps.'
              : `${plan.length} ${plan.length === 1 ? 'activity' : 'activities'} shortlisted · ${formatDuration(
                  summary.totalMinutes,
                )} total scheduled`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {plan.length > 0 && (
            <Link to="/summary" className="btn-secondary">
              <span>View summary</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
          <ClearPlanButton count={plan.length} onClear={clearPlan} />
        </div>
      </header>

      {plan.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title="Your plan shortlist is empty"
          message="Browse campus activities and add the ones you plan to attend. Any overlapping time slots will be flagged here."
          action={
            <Link to="/" className="btn-primary">
              Browse activities
            </Link>
          }
        />
      ) : (
        <>
          <ConflictAlert pairs={pairs} />

          <ul className="grid gap-4 md:grid-cols-2">
            {sorted.map((a) => (
              <PlanActivityCard
                key={a.id}
                activity={a}
                conflictsWith={conflictMap.get(a.id)}
                onRemove={removeActivity}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
