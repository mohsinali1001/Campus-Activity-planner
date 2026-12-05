import { AlertTriangle } from 'lucide-react';
import { formatDate, formatRange } from '../../utils/formatters.js';

export default function ConflictAlert({ pairs }) {
  if (pairs.length === 0) return null;
  return (
    <div role="alert" className="rounded-xl border border-signal-border bg-signal-light p-4">
      <p className="flex items-center gap-2 font-semibold text-signal">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        {pairs.length} scheduling {pairs.length === 1 ? 'conflict' : 'conflicts'} in your plan
      </p>
      <ul className="mt-2 space-y-1 text-sm text-navy-900">
        {pairs.map(([a, b]) => (
          <li key={`${a.id}-${b.id}`}>
            <strong>{a.title}</strong> ({formatRange(a)}) overlaps <strong>{b.title}</strong> ({formatRange(b)}) on {formatDate(a.date)}.
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-navy-500">Remove one of the overlapping activities to resolve it, or keep both if you plan to attend part of each.</p>
    </div>
  );
}
