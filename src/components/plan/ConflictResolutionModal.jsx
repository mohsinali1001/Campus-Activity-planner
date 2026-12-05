import { AlertTriangle, Calendar, CheckCircle2, Clock, MapPin, RefreshCw, ShieldCheck } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { usePlan } from '../../context/PlanContext.jsx';
import { categoryBadge, formatDate, formatRange } from '../../utils/formatters.js';

/** Opens whenever the student selects an activity that overlaps their shortlist. The student always decides. */
export default function ConflictResolutionModal() {
  const { pending, resolveConflict } = usePlan();
  if (!pending) return null;

  const { activity, conflicts } = pending;
  const many = conflicts.length > 1;

  return (
    <Modal title="Scheduling conflict detected" onClose={() => resolveConflict('cancel')}>
      <p className="mt-2 text-sm text-slate-600">
        The activity you selected overlaps with {many ? `${conflicts.length} activities` : 'an activity'} already in your shortlist.
      </p>

      {/* New activity preview */}
      <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            New activity
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${categoryBadge(activity.category)}`}>
            {activity.category}
          </span>
        </div>
        <p className="mt-1.5 text-sm font-bold text-slate-900">{activity.title}</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formatDate(activity.date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formatRange(activity)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {activity.venue}
          </span>
        </div>
      </div>

      {/* Conflicting shortlisted activities */}
      <div className="mt-4">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
          <span>Overlaps with {many ? `${conflicts.length} shortlisted activities` : 'shortlisted activity'}</span>
        </p>
        <ul className="mt-2 space-y-2">
          {conflicts.map((c) => (
            <li key={c.id} className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-slate-900">{c.title}</p>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${categoryBadge(c.category)}`}>
                  {c.category}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {formatDate(c.date)} · {formatRange(c)} · {c.venue}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Explicit user decision choices */}
      <div className="mt-5 border-t border-slate-200 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Choose how to proceed
        </p>
        <div className="mt-2.5 flex flex-col gap-2">
          <button
            type="button"
            data-autofocus
            onClick={() => resolveConflict('cancel')}
            className="flex w-full items-start gap-3 rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-left transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-slate-900">
                Keep existing {many ? 'activities' : 'activity'} and cancel
              </span>
              <span className="block text-xs text-slate-500">
                Reject &ldquo;{activity.title}&rdquo; and keep your current shortlist unchanged.
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => resolveConflict('replace')}
            className="flex w-full items-start gap-3 rounded-xl border border-blue-600 bg-blue-600 px-3.5 py-3 text-left text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <RefreshCw className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">
                Replace conflicting {many ? `${conflicts.length} activities` : 'activity'}
              </span>
              <span className="block text-xs text-blue-100">
                Remove the overlapping {many ? 'items' : 'item'} and add &ldquo;{activity.title}&rdquo;.
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => resolveConflict('keep')}
            className="flex w-full items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-left transition-colors hover:bg-amber-100/80"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-amber-950">
                Keep both despite overlap
              </span>
              <span className="block text-xs text-amber-800">
                Add &ldquo;{activity.title}&rdquo; and flag the conflict in My Plan.
              </span>
            </span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
