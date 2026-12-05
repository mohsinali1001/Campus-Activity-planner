import { BarChart3, CalendarDays, ListChecks } from 'lucide-react';

export const NAV_LINKS = [
  { to: '/', label: 'Activities', icon: CalendarDays, end: true },
  { to: '/plan', label: 'My Plan', icon: ListChecks, showCount: true },
  { to: '/summary', label: 'Summary', icon: BarChart3 },
];
