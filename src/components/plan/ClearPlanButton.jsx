import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import ConfirmModal from '../common/ConfirmModal.jsx';

export default function ClearPlanButton({ count, onClear }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={count === 0}
        className="btn-danger-outline"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        <span>Clear plan</span>
      </button>

      {open && (
        <ConfirmModal
          title="Clear your entire shortlist?"
          message={`All ${count} shortlisted ${count === 1 ? 'activity' : 'activities'} will be removed from My Plan. This action cannot be undone.`}
          confirmLabel="Clear all activities"
          onCancel={() => setOpen(false)}
          onConfirm={() => {
            onClear();
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
