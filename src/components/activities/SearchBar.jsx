import { useEffect, useId, useRef } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange }) {
  const inputId = useId(); // unique id links <label> and <input>
  const inputRef = useRef(null); // used to focus the field

  // Focus on first render on larger screens (avoids popping the keyboard open on phones).
  useEffect(() => {
    if (window.matchMedia('(min-width: 768px)').matches) inputRef.current?.focus();
  }, []);

  const clear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-navy-900">Search activities</label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" aria-hidden="true" />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Title, category or venue"
          className="field pl-9 pr-10"
          autoComplete="off"
        />
        {value && (
          <button type="button" onClick={clear} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-navy-500 hover:bg-mist">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
