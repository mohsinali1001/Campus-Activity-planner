export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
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
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function byDateTime(a, b) {
  return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
}

// Static class strings so Tailwind can see them. `hex` is used by the chart.
const STYLES = {
  Workshop: { badge: 'bg-blue-100 text-blue-900', hex: '#1F6FD1' },
  Seminar: { badge: 'bg-violet-100 text-violet-900', hex: '#6B4FBB' },
  Competition: { badge: 'bg-pink-100 text-pink-900', hex: '#BE185D' },
  Sports: { badge: 'bg-emerald-100 text-emerald-900', hex: '#1E7B50' },
  'Cultural Event': { badge: 'bg-teal-100 text-teal-900', hex: '#0E7C86' },
  'Career Event': { badge: 'bg-slate-200 text-slate-800', hex: '#475569' },
};
const FALLBACK = { badge: 'bg-gray-100 text-gray-800', hex: '#64748B' };

export const categoryBadge = (c) => (STYLES[c] ?? FALLBACK).badge;
export const categoryColor = (c) => (STYLES[c] ?? FALLBACK).hex;
