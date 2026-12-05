import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({ title = 'Activities could not be loaded', message, onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center shadow-card">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-semibold text-rose-950">{title}</h2>
      {message && (
        <p className="mx-auto mt-1.5 max-w-xl break-words text-sm text-rose-800">{message}</p>
      )}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-6">
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  );
}
