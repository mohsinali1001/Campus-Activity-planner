import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

export default function CategoryFilter({ categories, value, onChange }) {
  const selectId = useId();

  return (
    <div className="min-w-0">
      <label htmlFor={selectId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
        Category
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="field appearance-none pr-9"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All categories' : c}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
