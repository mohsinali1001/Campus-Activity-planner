import { Inbox } from 'lucide-react';

export default function EmptyState({ title, message, action }) {
  return (
    <div className="rounded-xl border border-dashed border-navy-300 bg-white p-8 text-center">
      <Inbox className="mx-auto mb-3 h-9 w-9 text-navy-300" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
      {message && <p className="mx-auto mt-1 max-w-md text-navy-500">{message}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
