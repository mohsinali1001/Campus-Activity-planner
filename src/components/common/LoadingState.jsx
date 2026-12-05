export default function LoadingState({ message = 'Loading campus activities…', variant = 'cards' }) {
  if (variant === 'compact') {
    return (
      <div role="status" aria-live="polite" className="surface-card p-10 text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600 motion-reduce:animate-none" />
        <p className="text-sm font-semibold text-slate-900">{message}</p>
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className="space-y-5">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600 motion-reduce:animate-none" />
        <span>{message}</span>
      </div>

      {/* Filter toolbar skeleton */}
      <div className="surface-card grid gap-3 p-4 sm:grid-cols-[1fr_14rem_auto]">
        <div className="h-10 animate-pulse rounded-lg bg-slate-200/80 motion-reduce:animate-none" />
        <div className="h-10 animate-pulse rounded-lg bg-slate-200/80 motion-reduce:animate-none" />
        <div className="h-10 w-full animate-pulse rounded-lg bg-slate-200/80 motion-reduce:animate-none sm:w-28" />
      </div>

      {/* Responsive activity card skeletons */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="surface-card flex flex-col p-5">
            <div className="flex items-center justify-between">
              <div className="h-5 w-24 animate-pulse rounded-full bg-slate-200 motion-reduce:animate-none" />
              <div className="h-4 w-14 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
            </div>
            <div className="mt-4 h-5 w-4/5 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
            <div className="mt-2 h-5 w-2/3 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
            <div className="mt-5 space-y-2.5">
              <div className="h-4 w-36 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
              <div className="h-4 w-40 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
              <div className="h-4 w-44 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
            </div>
            <div className="mt-6 h-10 w-full animate-pulse rounded-lg bg-slate-200/80 motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
