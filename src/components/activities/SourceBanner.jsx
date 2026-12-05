import { CloudOff, Database, FileSpreadsheet, RefreshCw } from 'lucide-react';

/** Shows the active data source, why a fallback happened, and any rejected records. */
export default function SourceBanner({ source, apiError, rejected, count, onRetry }) {
  const isCsv = source === 'Local CSV';
  return (
    <section aria-label="Data source" className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          data-testid="source-label"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${isCsv ? 'bg-signal-light text-signal' : 'bg-ok-light text-ok'}`}
        >
          {isCsv ? <FileSpreadsheet className="h-4 w-4" aria-hidden="true" /> : <Database className="h-4 w-4" aria-hidden="true" />}
          Source: {source}
        </span>
        <span className="text-sm text-navy-500">{count} activities loaded</span>
      </div>

      {isCsv && (
        <div className="flex flex-col gap-3 rounded-xl border border-signal-border bg-signal-light p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <CloudOff className="mt-0.5 h-5 w-5 shrink-0 text-signal" aria-hidden="true" />
            <div>
              <p className="font-semibold text-navy-900">The remote server is unavailable, so you’re viewing the local CSV copy.</p>
              {apiError && <p className="mt-0.5 text-sm text-navy-500">Reason: {apiError}</p>}
            </div>
          </div>
          <button type="button" onClick={onRetry} className="btn-secondary shrink-0">
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry remote API
          </button>
        </div>
      )}

      {rejected.length > 0 && (
        <details className="rounded-xl border border-navy-300/40 bg-white p-3 text-sm">
          <summary className="cursor-pointer font-medium text-navy-900">
            {rejected.length} invalid {rejected.length === 1 ? 'record was' : 'records were'} rejected
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-navy-500">
            {rejected.map((r) => <li key={`${r.row}-${r.reason}`}>Record {r.row}: {r.reason}</li>)}
          </ul>
        </details>
      )}
    </section>
  );
}
