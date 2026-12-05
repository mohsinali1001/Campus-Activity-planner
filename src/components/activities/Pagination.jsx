import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between gap-3">
      <button type="button" className="btn-secondary" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous
      </button>
      <p className="text-sm font-medium text-navy-500" aria-live="polite">Page {page} of {totalPages}</p>
      <button type="button" className="btn-secondary" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
        Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
