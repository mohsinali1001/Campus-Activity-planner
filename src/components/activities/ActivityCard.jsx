import { memo } from 'react';
import { AlertTriangle, Calendar, Check, Clock, MapPin, Plus } from 'lucide-react';
import { toMinutes } from '../../utils/conflictDetection.js';
import { categoryAccent, categoryBadge, formatDate, formatDuration, formatRange } from '../../utils/formatters.js';

// React.memo + stable `onAdd` (useCallback in PlanContext) ensures unaffected cards
// skip re-rendering when another activity is added to the shortlist.
function ActivityCard({ activity, inPlan, hasConflict, onAdd }) {
  const durationMinutes = toMinutes(activity.endTime) - toMinutes(activity.startTime);

  return (
    <article
      data-activity-card
      className="surface-card group relative flex h-full flex-col overflow-hidden transition-all duration-150 hover:border-slate-300 hover:shadow-card-hover"
    >
      <div className={`h-1 w-full ${categoryAccent(activity.category)}`} aria-hidden="true" />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${categoryBadge(
              activity.category,
            )}`}
          >
            {activity.category}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {formatDuration(durationMinutes)}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 sm:text-lg">
          {activity.title}
        </h3>

        <dl className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <dt className="sr-only">Date</dt>
            <dd className="truncate">{formatDate(activity.date)}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <dt className="sr-only">Time</dt>
            <dd className="truncate">{formatRange(activity)}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <dt className="sr-only">Venue</dt>
            <dd className="truncate">{activity.venue}</dd>
          </div>
        </dl>

        {!inPlan && hasConflict && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>Overlaps with your current plan</span>
          </p>
        )}

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => onAdd(activity)}
            disabled={inPlan}
            className={`w-full ${inPlan ? 'btn-added' : 'btn-primary'}`}
          >
            {inPlan ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>In your plan</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add to plan</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default memo(ActivityCard);
