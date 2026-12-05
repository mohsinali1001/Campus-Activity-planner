import test from 'node:test';
import assert from 'node:assert/strict';
import { overlaps, findConflicts, getConflictPairs } from '../src/utils/conflictDetection.js';
import { validateActivity, validateActivities, normalizeTime } from '../src/utils/activityValidation.js';
import { planReducer, ACTIONS } from '../src/reducers/planReducer.js';
import { getCategoryCounts, getSummary, groupByDate } from '../src/utils/summaryCalculations.js';
import { getConflictMap } from '../src/utils/conflictDetection.js';
import { parseActivitiesCsv } from '../src/services/csvService.js';
import { readFileSync } from 'node:fs';

const act = (id, date, startTime, endTime, category = 'Workshop') =>
  ({ id, title: `A${id}`, category, date, startTime, endTime, venue: 'V' });

test('T-15 same date, overlapping times conflict', () => {
  assert.equal(overlaps(act(1, '2026-12-10', '10:00', '13:00'), act(2, '2026-12-10', '12:00', '15:00')), true);
});
test('T-16 different dates, same times do not conflict', () => {
  assert.equal(overlaps(act(1, '2026-12-10', '10:00', '13:00'), act(2, '2026-12-11', '10:00', '13:00')), false);
});
test('T-17 adjacent intervals do not conflict', () => {
  assert.equal(overlaps(act(1, '2026-12-15', '10:00', '11:30'), act(2, '2026-12-15', '11:30', '13:00')), false);
});
test('times compare numerically, not as strings ("9:00" vs "10:00" style bugs)', () => {
  assert.equal(overlaps(act(1, '2026-12-10', '09:00', '09:30'), act(2, '2026-12-10', '10:00', '11:00')), false);
});
test('findConflicts returns every clashing shortlisted item', () => {
  const plan = [act(1, 'd', '10:00', '12:00'), act(2, 'd', '11:00', '13:00'), act(3, 'd', '15:00', '16:00')].map((a) => ({ ...a, date: '2026-12-10' }));
  assert.deepEqual(findConflicts(act(9, '2026-12-10', '11:30', '12:30'), plan).map((a) => a.id), [1, 2]);
  assert.equal(getConflictPairs(plan).length, 1);
});

test('T-11/T-12 add, and duplicate add is ignored by the reducer', () => {
  let s = planReducer([], { type: ACTIONS.ADD, payload: act(1, '2026-12-10', '10:00', '11:00') });
  s = planReducer(s, { type: ACTIONS.ADD, payload: act(1, '2026-12-10', '10:00', '11:00') });
  assert.equal(s.length, 1);
});
test('T-13/T-14 remove and clear', () => {
  const s = [act(1, '2026-12-10', '10:00', '11:00'), act(2, '2026-12-11', '10:00', '11:00')];
  assert.equal(planReducer(s, { type: ACTIONS.REMOVE, payload: 1 }).length, 1);
  assert.equal(planReducer(s, { type: ACTIONS.CLEAR }).length, 0);
});
test('T-19 replace removes the conflicting item and adds the new one atomically', () => {
  const s = [act(1, '2026-12-10', '10:00', '12:00')];
  const next = planReducer(s, { type: ACTIONS.REPLACE, payload: { activity: act(2, '2026-12-10', '11:00', '13:00'), removeIds: [1] } });
  assert.deepEqual(next.map((a) => a.id), [2]);
});

test('validation accepts Postgres HH:mm:ss times and snake_case keys', () => {
  const r = validateActivity({ id: 5, title: 'X', category: 'Seminar', date: '2026-12-10', start_time: '10:00:00', end_time: '11:30:00', venue: 'Hall' });
  assert.equal(r.ok, true);
  assert.equal(r.record.startTime, '10:00');
  assert.equal(normalizeTime('24:00'), null);
});
test('validation rejects end<=start, bad dates, missing fields and duplicate ids', () => {
  const base = { id: 1, title: 'X', category: 'Seminar', date: '2026-12-10', startTime: '10:00', endTime: '11:00', venue: 'Hall' };
  assert.equal(validateActivity({ ...base, endTime: '10:00' }).ok, false);
  assert.equal(validateActivity({ ...base, date: '2026-02-30' }).ok, false);
  assert.equal(validateActivity({ ...base, venue: '  ' }).ok, false);
  const { valid, rejected } = validateActivities([base, { ...base }]);
  assert.equal(valid.length, 1);
  assert.match(rejected[0].reason, /duplicate/);
});

test('T-07 shipped CSV: 20 valid rows, 3 invalid rows rejected', () => {
  const { valid, rejected } = parseActivitiesCsv(readFileSync(new URL('../public/data/activities.csv', import.meta.url), 'utf8'));
  assert.equal(valid.length, 20);
  assert.equal(rejected.length, 3);
});

test('T-21 summary counts and category chart data', () => {
  const plan = [act(1, '2026-12-10', '10:00', '12:00', 'Workshop'), act(2, '2026-12-10', '11:00', '13:00', 'Seminar'), act(3, '2026-12-11', '10:00', '11:00', 'Workshop')];
  assert.deepEqual(getCategoryCounts(plan), [{ category: 'Workshop', count: 2 }, { category: 'Seminar', count: 1 }]);
  const s = getSummary(plan);
  assert.equal(s.total, 3); assert.equal(s.categoryCount, 2); assert.equal(s.conflictPairs, 1); assert.equal(s.conflictingActivities, 2);
  assert.equal(groupByDate(plan).length, 2);
});

test('exact overlap, partial overlap, and getConflictMap', () => {
  const exactA = act(1, '2026-12-10', '10:00', '12:00');
  const exactB = act(2, '2026-12-10', '10:00', '12:00');
  const insideC = act(3, '2026-12-10', '10:30', '11:30');
  assert.equal(overlaps(exactA, exactB), true);
  assert.equal(overlaps(exactA, insideC), true);
  const map = getConflictMap([exactA, exactB, insideC]);
  assert.equal(map.get(1).length, 2);
  assert.equal(map.get(2).length, 2);
  assert.equal(map.get(3).length, 2);
});

test('CSV parser rejects malformed rows with extra columns while keeping valid rows', () => {
  const csv = [
    'id,title,category,date,startTime,endTime,venue',
    '1,Valid Event,Workshop,2026-12-10,10:00,12:00,Lab 1',
    '2,Extra Col,Seminar,2026-12-10,13:00,14:00,Hall,ExtraValue',
  ].join('\n');
  const { valid, rejected } = parseActivitiesCsv(csv);
  assert.equal(valid.length, 1);
  assert.equal(rejected.length, 1);
  assert.match(rejected[0].reason, /more columns/);
});
