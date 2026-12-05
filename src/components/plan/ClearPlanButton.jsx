import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import ConfirmModal from '../common/ConfirmModal.jsx';

export default function ClearPlanButton({ count, onClear }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} disabled={count === 0} className="btn-danger-outline">
        <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear plan
      </button>
      {open && (
        <ConfirmModal
          title="Clear your whole plan?"
          message={`All ${count} shortlisted ${count === 1 ? 'activity' : 'activities'} will be removed. This can’t be undone.`}
          confirmLabel="Clear plan"
          onCancel={() => setOpen(false)}
          onConfirm={() => { onClear(); setOpen(false); }}
        />
      )}
    </>
  );
}
