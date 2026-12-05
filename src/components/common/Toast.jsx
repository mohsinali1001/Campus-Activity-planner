import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { usePlan } from '../../context/PlanContext.jsx';

const STYLE = {
  success: {
    cls: 'border-emerald-200 bg-white text-emerald-700 ring-1 ring-emerald-500/15',
    badge: 'bg-emerald-50 text-emerald-700',
    Icon: CheckCircle2,
  },
  warning: {
    cls: 'border-amber-200 bg-white text-amber-700 ring-1 ring-amber-500/20',
    badge: 'bg-amber-50 text-amber-700',
    Icon: AlertCircle,
  },
  info: {
    cls: 'border-blue-200 bg-white text-blue-700 ring-1 ring-blue-500/15',
    badge: 'bg-blue-50 text-blue-700',
    Icon: Info,
  },
};

export default function Toast() {
  const { notice, dismissNotice } = usePlan();

  useEffect(() => {
    if (!notice) return undefined;
    const id = setTimeout(dismissNotice, 4000);
    return () => clearTimeout(id);
  }, [notice, dismissNotice]);

  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-20 z-40 flex justify-center md:inset-x-auto md:bottom-auto md:right-6 md:top-20 md:justify-end"
    >
      {notice && (
        <div
          className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl border px-4 py-3 shadow-lg ${STYLE[notice.type].cls}`}
        >
          {(() => {
            const { Icon, badge } = STYLE[notice.type];
            return (
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${badge}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            );
          })()}
          <p className="flex-1 text-sm font-medium text-slate-800">{notice.message}</p>
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
