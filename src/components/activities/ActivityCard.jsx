import { memo } from 'react';
import { Check, Clock, MapPin, Plus } from 'lucide-react';
import { categoryBadge, formatDate, formatRange } from '../../utils/formatters.js';

// React.memo + a stable `onAdd` (useCallback in PlanContext) means a card only
// re-renders when ITS activity or ITS inPlan flag changes.
function ActivityCard({ activity, inPlan, onAdd }) {
  return (
    <article data-activity-card className="flex h-full flex-col rounded-xl border border-navy-300/40 bg-white p-4 shadow-sm">
      <span className={`self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ${categoryBadge(activity.category)}`}>
        {activity.category}
      </span>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-navy-900">{activity.title}</h3>
      <dl className="mt-3 space-y-1.5 text-sm text-navy-500">
        <div className="flex items-center gap-2"><dt className="sr-only">Date</dt><dd>{formatDate(activity.date)}</dd></div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Time</dt><dd>{formatRange(activity)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Venue</dt><dd>{activity.venue}</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={() => onAdd(activity)}
        disabled={inPlan}
        className={`mt-4 ${inPlan ? 'btn-added' : 'btn-primary'}`}
      >
        {inPlan ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
        {inPlan ? 'In your plan' : 'Add to plan'}
      </button>
    </article>
  );
}

export default memo(ActivityCard);
