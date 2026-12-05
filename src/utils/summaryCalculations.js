import { getConflictPairs, toMinutes } from './conflictDetection.js';

/** [{ category, count }] sorted by count (desc) then name. */
export function getCategoryCounts(plan) {
  const counts = new Map();
  for (const a of plan) counts.set(a.category, (counts.get(a.category) ?? 0) + 1);
  return [...counts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((x, y) => y.count - x.count || x.category.localeCompare(y.category));
}

/**
 * Counting rule for conflicts:
 *  - conflictPairs         = number of distinct overlapping pairs
 *  - conflictingActivities = number of distinct activities that are part of at least one pair
 */
export function getSummary(plan) {
  const pairs = getConflictPairs(plan);
  const involved = new Set();
  pairs.forEach(([a, b]) => { involved.add(a.id); involved.add(b.id); });
  const totalMinutes = plan.reduce((sum, a) => sum + (toMinutes(a.endTime) - toMinutes(a.startTime)), 0);
  return {
    total: plan.length,
    categoryCount: new Set(plan.map((a) => a.category)).size,
    conflictPairs: pairs.length,
    conflictingActivities: involved.size,
    totalMinutes,
  };
}

/** [{ date, items }] grouped by date, items sorted by start time. */
export function groupByDate(plan) {
  const groups = new Map();
  for (const a of plan) groups.set(a.date, [...(groups.get(a.date) ?? []), a]);
  return [...groups.entries()]
    .sort(([d1], [d2]) => d1.localeCompare(d2))
    .map(([date, items]) => ({
      date,
      items: [...items].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime)),
    }));
}
