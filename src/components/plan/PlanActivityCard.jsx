import { AlertTriangle, Clock, MapPin, Trash2 } from 'lucide-react';
import { categoryBadge, formatDate, formatRange } from '../../utils/formatters.js';

export default function PlanActivityCard({ activity, conflictsWith = [], onRemove }) {
  const hasConflict = conflictsWith.length > 0;
  return (
    <li className={`rounded-xl border p-4 ${hasConflict ? 'border-signal-border bg-signal-light' : 'border-navy-300/40 bg-white'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${categoryBadge(activity.category)}`}>{activity.category}</span>
          <h3 className="mt-2 text-lg font-semibold text-navy-900">{activity.title}</h3>
          <p className="mt-1 text-sm text-navy-500">{formatDate(activity.date)}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-navy-500"><Clock className="h-4 w-4" aria-hidden="true" />{formatRange(activity)}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-navy-500"><MapPin className="h-4 w-4" aria-hidden="true" />{activity.venue}</p>
        </div>
        <button type="button" onClick={() => onRemove(activity.id)} className="btn-secondary shrink-0" aria-label={`Remove ${activity.title} from plan`}>
          <Trash2 className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">Remove</span>
        </button>
      </div>
      {hasConflict && (
        <p className="mt-3 flex items-start gap-2 text-sm font-medium text-signal">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Overlaps with {conflictsWith.map((c) => c.title).join(', ')}
        </p>
      )}
    </li>
  );
}
