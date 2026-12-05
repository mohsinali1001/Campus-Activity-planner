import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({ title = 'Activities could not be loaded', message, onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <AlertTriangle className="mx-auto mb-3 h-9 w-9 text-red-700" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-red-900">{title}</h2>
      {message && <p className="mx-auto mt-1 max-w-xl break-words text-sm text-red-900/80">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-5">
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  );
}
