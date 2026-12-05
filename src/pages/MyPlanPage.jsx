import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PlanActivityCard from '../components/plan/PlanActivityCard.jsx';
import ConflictAlert from '../components/plan/ConflictAlert.jsx';
import ClearPlanButton from '../components/plan/ClearPlanButton.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { usePlan } from '../context/PlanContext.jsx';
import { getConflictMap, getConflictPairs } from '../utils/conflictDetection.js';
import { byDateTime } from '../utils/formatters.js';

export default function MyPlanPage() {
  const { plan, removeActivity, clearPlan } = usePlan();
  const sorted = useMemo(() => [...plan].sort(byDateTime), [plan]);
  const pairs = useMemo(() => getConflictPairs(plan), [plan]);
  const conflictMap = useMemo(() => getConflictMap(plan), [plan]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">My Plan</h1>
          <p className="mt-1 text-navy-500">
            {plan.length} {plan.length === 1 ? 'activity' : 'activities'} shortlisted, in date and time order.
          </p>
        </div>
        <ClearPlanButton count={plan.length} onClear={clearPlan} />
      </div>

      {plan.length === 0 ? (
        <EmptyState
          title="Your plan is empty"
          message="Add activities from the Activities view and any scheduling conflicts will show up here."
          action={<Link to="/" className="btn-primary">Browse activities</Link>}
        />
      ) : (
        <>
          <ConflictAlert pairs={pairs} />
          <ul className="grid gap-3 md:grid-cols-2">
            {sorted.map((a) => (
              <PlanActivityCard key={a.id} activity={a} conflictsWith={conflictMap.get(a.id)} onRemove={removeActivity} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
