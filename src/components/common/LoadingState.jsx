export default function LoadingState({ message = 'Loading activities…' }) {
  return (
    <div role="status" aria-live="polite" className="rounded-xl border border-navy-300/40 bg-white p-8 text-center">
      <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-beacon-light border-t-beacon motion-reduce:animate-none" />
      <p className="font-medium text-navy-900">{message}</p>
      <p className="mt-1 text-sm text-navy-500">Contacting the activity server.</p>
    </div>
  );
}
