// Pure business rules for time-slot conflicts (no React imports).

/** "HH:mm" -> minutes since midnight. Numeric comparison, never string comparison. */
export function toMinutes(time) {
  const [h, m] = String(time).split(':').map(Number);
  return h * 60 + m;
}

/**
 * Two activities conflict only when they are on the SAME date and
 * A.start < B.end AND B.start < A.end.
 * Adjacent events (one ends at 11:00, the next starts at 11:00) do NOT conflict.
 */
export function overlaps(a, b) {
  return (
    a.date === b.date &&
    toMinutes(a.startTime) < toMinutes(b.endTime) &&
    toMinutes(b.startTime) < toMinutes(a.endTime)
  );
}

/** Shortlisted activities that clash with `candidate` (the candidate itself is ignored). */
export function findConflicts(candidate, plan) {
  return plan.filter((item) => item.id !== candidate.id && overlaps(candidate, item));
}

/** Every unordered pair of clashing activities inside a plan: [[a, b], ...] */
export function getConflictPairs(plan) {
  const pairs = [];
  for (let i = 0; i < plan.length; i += 1) {
    for (let j = i + 1; j < plan.length; j += 1) {
      if (overlaps(plan[i], plan[j])) pairs.push([plan[i], plan[j]]);
    }
  }
  return pairs;
}

/** Map of activity id -> array of activities it clashes with (only clashing ids appear). */
export function getConflictMap(plan) {
  const map = new Map();
  for (const [a, b] of getConflictPairs(plan)) {
    map.set(a.id, [...(map.get(a.id) ?? []), b]);
    map.set(b.id, [...(map.get(b.id) ?? []), a]);
  }
  return map;
}
