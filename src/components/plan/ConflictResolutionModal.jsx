import Modal from '../common/Modal.jsx';
import { usePlan } from '../../context/PlanContext.jsx';
import { formatDate, formatRange } from '../../utils/formatters.js';

/** Opens whenever the student tries to add an activity that overlaps the plan. The student always chooses. */
export default function ConflictResolutionModal() {
  const { pending, resolveConflict } = usePlan();
  if (!pending) return null;
  const { activity, conflicts } = pending;
  const many = conflicts.length > 1;

  return (
    <Modal title="This activity overlaps your plan" onClose={() => resolveConflict('cancel')}>
      <p className="mt-2 text-navy-500">
        <strong className="text-navy-900">{activity.title}</strong> runs {formatRange(activity)} on {formatDate(activity.date)}, which clashes with:
      </p>
      <ul className="mt-3 space-y-2">
        {conflicts.map((c) => (
          <li key={c.id} className="rounded-lg border border-signal-border bg-signal-light p-3 text-sm">
            <p className="font-semibold text-navy-900">{c.title}</p>
            <p className="text-navy-500">{formatRange(c)} · {c.venue}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-navy-500">Nothing changes until you choose:</p>
      <div className="mt-3 flex flex-col gap-2">
        <button type="button" data-autofocus onClick={() => resolveConflict('replace')} className="btn-primary">
          Replace {many ? `${conflicts.length} conflicting activities` : 'the conflicting activity'}
        </button>
        <button type="button" onClick={() => resolveConflict('keep')} className="btn-secondary">Keep both</button>
        <button type="button" onClick={() => resolveConflict('cancel')} className="btn-secondary">Cancel — don’t add</button>
      </div>
    </Modal>
  );
}
