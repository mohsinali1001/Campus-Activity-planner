import { AlertCircle, CloudOff, Database, FileSpreadsheet, RefreshCw } from 'lucide-react';

/** Displays active data source, fallback details when API fails, and any rejected invalid rows. */
export default function SourceBanner({ source, apiError, rejected, count, onRetry }) {
  const isCsv = source === 'Local CSV';

  return (
    <section aria-label="Data source status" className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          data-testid="source-label"
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
            isCsv
              ? 'bg-amber-50 text-amber-800 ring-amber-600/25'
              : 'bg-emerald-50 text-emerald-800 ring-emerald-600/20'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${isCsv ? 'bg-amber-500' : 'bg-emerald-500'}`}
            aria-hidden="true"
          />
          {isCsv ? (
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Source: {source}
        </span>

        <span className="text-xs font-medium text-slate-500 sm:text-sm">
          {count} valid {count === 1 ? 'activity' : 'activities'} loaded
        </span>
      </div>

      {isCsv && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <CloudOff className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                Remote API unavailable — showing local CSV fallback dataset
              </p>
              {apiError && (
                <p className="mt-0.5 break-words text-xs text-slate-600 sm:text-sm">
                  Details: {apiError}
                </p>
              )}
            </div>
          </div>
          <button type="button" onClick={onRetry} className="btn-secondary shrink-0">
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry remote API
          </button>
        </div>
      )}

      {rejected.length > 0 && (
        <details className="surface-card group px-4 py-3 text-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-slate-800">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                {rejected.length} invalid {rejected.length === 1 ? 'record was' : 'records were'} rejected during validation
              </span>
            </span>
            <span className="text-xs font-semibold text-blue-600 group-open:hidden">Show details</span>
            <span className="hidden text-xs font-semibold text-blue-600 group-open:inline">Hide details</span>
          </summary>
          <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:text-sm">
            {rejected.map((r) => (
              <li key={`${r.row}-${r.reason}`} className="flex items-start gap-2">
                <span className="font-semibold text-slate-700">Row {r.row}:</span>
                <span>{r.reason}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
