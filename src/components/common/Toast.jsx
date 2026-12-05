import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { usePlan } from '../../context/PlanContext.jsx';

const STYLE = {
  success: { cls: 'border-ok bg-ok-light text-ok', Icon: CheckCircle2 },
  warning: { cls: 'border-signal-border bg-signal-light text-signal', Icon: AlertCircle },
  info: { cls: 'border-beacon bg-beacon-light text-beacon-dark', Icon: Info },
};

export default function Toast() {
  const { notice, dismissNotice } = usePlan();

  useEffect(() => {
    if (!notice) return undefined;
    const id = setTimeout(dismissNotice, 4000);
    return () => clearTimeout(id);
  }, [notice, dismissNotice]);

  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-40 flex justify-center px-4 md:bottom-6">
      {notice && (
        <div className={`pointer-events-auto flex max-w-md items-start gap-3 rounded-xl border-l-4 bg-white px-4 py-3 shadow-lg ${STYLE[notice.type].cls}`}>
          {(() => { const { Icon } = STYLE[notice.type]; return <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />; })()}
          <p className="text-sm font-medium text-navy-900">{notice.message}</p>
          <button type="button" onClick={dismissNotice} aria-label="Dismiss message" className="-mr-1 rounded p-1 text-navy-500 hover:bg-mist">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
