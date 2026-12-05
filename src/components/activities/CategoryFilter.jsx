import { useId } from 'react';

export default function CategoryFilter({ categories, value, onChange }) {
  const selectId = useId();
  return (
    <div>
      <label htmlFor={selectId} className="mb-1 block text-sm font-medium text-navy-900">Category</label>
      <select id={selectId} value={value} onChange={(e) => onChange(e.target.value)} className="field">
        {categories.map((c) => <option key={c} value={c}>{c === 'All' ? 'All categories' : c}</option>)}
      </select>
    </div>
  );
}
