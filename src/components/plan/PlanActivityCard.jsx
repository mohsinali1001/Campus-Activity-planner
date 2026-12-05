import { AlertTriangle, Calendar, Clock, MapPin, Trash2 } from 'lucide-react';
import { toMinutes } from '../../utils/conflictDetection.js';
import { categoryBadge, formatDate, formatDuration, formatRange } from '../../utils/formatters.js';

export default function PlanActivityCard({ activity, conflictsWith = [], onRemove }) {
  const hasConflict = conflictsWith.length > 0;
  const durationMinutes = toMinutes(activity.endTime) - toMinutes(activity.startTime);

  return (
    <li
      className={`surface-card flex flex-col justify-between p-4 transition-shadow hover:shadow-card-hover sm:p-5 ${
        hasConflict
          ? 'border-amber-300 border-l-4 border-l-amber-500 bg-amber-50/35'
          : 'border-slate-200/90 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${categoryBadge(activity.category)}`}>
              {activity.category}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {formatDuration(durationMinutes)}
            </span>
            {hasConflict && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                <AlertTriangle className="h-3 w-3 text-amber-700" aria-hidden="true" />
                <span>Conflict</span>
              </span>
            )}
          </div>

          <h3 className="mt-2.5 text-base font-bold text-slate-900 sm:text-lg">{activity.title}</h3>

          <dl className="mt-3 space-y-1.5 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <dt className="sr-only">Date</dt>
              <dd>{formatDate(activity.date)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <dt className="sr-only">Time</dt>
              <dd>{formatRange(activity)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <dt className="sr-only">Venue</dt>
              <dd>{activity.venue}</dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={() => onRemove(activity.id)}
          className="btn-secondary shrink-0 px-3"
          aria-label={`Remove ${activity.title} from plan`}
        >
          <Trash2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="hidden sm:inline">Remove</span>
        </button>
      </div>

      {hasConflict && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 sm:text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>Overlaps with: {conflictsWith.map((c) => c.title).join(', ')}</span>
        </div>
      )}
    </li>
  );
}
