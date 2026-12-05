import { AlertTriangle } from 'lucide-react';
import { formatDate, formatRange } from '../../utils/formatters.js';

export default function ConflictAlert({ pairs }) {
  if (pairs.length === 0) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-amber-200 bg-amber-50/90 p-4 shadow-card sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-amber-950 sm:text-base">
            {pairs.length} scheduling {pairs.length === 1 ? 'conflict' : 'conflicts'} detected in your shortlist
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-800">
            {pairs.map(([a, b]) => (
              <li key={`${a.id}-${b.id}`} className="leading-relaxed">
                <span className="font-semibold text-slate-900">{a.title}</span>{' '}
                <span className="text-slate-600">({formatRange(a)})</span> overlaps{' '}
                <span className="font-semibold text-slate-900">{b.title}</span>{' '}
                <span className="text-slate-600">({formatRange(b)})</span> on{' '}
                <span className="font-medium text-slate-900">{formatDate(a.date)}</span>.
              </li>
            ))}
          </ul>
          <p className="mt-2.5 text-xs text-amber-900/80 sm:text-sm">
            Remove an overlapping activity below to resolve the clash, or keep both if you intend to attend parts of each.
          </p>
        </div>
      </div>
    </div>
  );
}
