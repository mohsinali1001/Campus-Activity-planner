export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatShortDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatRange(a) {
  return `${formatTime(a.startTime)} – ${formatTime(a.endTime)}`;
}

export function formatDuration(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function byDateTime(a, b) {
  return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
}

// Static Tailwind class strings so JIT includes every utility. `hex` is used by the Recharts bar chart.
const STYLES = {
  Workshop: {
    badge: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    accent: 'bg-blue-600',
    hex: '#2563EB',
  },
  Seminar: {
    badge: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20',
    accent: 'bg-violet-600',
    hex: '#7C3AED',
  },
  Competition: {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    accent: 'bg-rose-600',
    hex: '#E11D48',
  },
  Sports: {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    accent: 'bg-emerald-600',
    hex: '#059669',
  },
  'Cultural Event': {
    badge: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20',
    accent: 'bg-teal-600',
    hex: '#0D9488',
  },
  'Career Event': {
    badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
    accent: 'bg-indigo-600',
    hex: '#4F46E5',
  },
};

const FALLBACK = {
  badge: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
  accent: 'bg-slate-500',
  hex: '#64748B',
};

export const categoryBadge = (c) => (STYLES[c] ?? FALLBACK).badge;
export const categoryAccent = (c) => (STYLES[c] ?? FALLBACK).accent;
export const categoryColor = (c) => (STYLES[c] ?? FALLBACK).hex;
