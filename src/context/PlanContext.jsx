import {
  createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState,
} from 'react';
import { ACTIONS, initialPlan, planReducer } from '../reducers/planReducer.js';
import { findConflicts } from '../utils/conflictDetection.js';

const PlanContext = createContext(null);

export function PlanProvider({ children }) {
  const [plan, dispatch] = useReducer(planReducer, initialPlan);
  const [pending, setPending] = useState(null); // { activity, conflicts } while the student decides
  const [notice, setNotice] = useState(null); // { type, message } toast

  // Keep the latest plan in a ref so `requestAdd` can stay referentially stable.
  // That is what lets React.memo(ActivityCard) skip re-rendering untouched cards.
  const planRef = useRef(plan);
  useEffect(() => { planRef.current = plan; }, [plan]);

  const requestAdd = useCallback((activity) => {
    const current = planRef.current;
    if (current.some((a) => a.id === activity.id)) {
      setNotice({ type: 'info', message: `"${activity.title}" is already in your plan.` });
      return;
    }
    const conflicts = findConflicts(activity, current);
    if (conflicts.length > 0) {
      setPending({ activity, conflicts }); // never decide silently: ask the student
      return;
    }
    dispatch({ type: ACTIONS.ADD, payload: activity });
    setNotice({ type: 'success', message: `Added "${activity.title}" to your plan.` });
  }, []);

  const pendingRef = useRef(pending);
  useEffect(() => { pendingRef.current = pending; }, [pending]);

  /** choice: 'keep' | 'replace' | 'cancel' */
  const resolveConflict = useCallback((choice) => {
    const current = pendingRef.current;
    if (!current) return;
    const { activity, conflicts } = current;
    const noun = conflicts.length === 1 ? 'activity' : 'activities';
    if (choice === 'keep') {
      dispatch({ type: ACTIONS.ADD, payload: activity });
      setNotice({ type: 'warning', message: `Added "${activity.title}". It overlaps with ${conflicts.length} other ${noun}.` });
    } else if (choice === 'replace') {
      dispatch({ type: ACTIONS.REPLACE, payload: { activity, removeIds: conflicts.map((c) => c.id) } });
      setNotice({ type: 'success', message: `Replaced the conflicting ${noun} with "${activity.title}".` });
    } else {
      setNotice({ type: 'info', message: `"${activity.title}" was not added.` });
    }
    pendingRef.current = null; // guards against a double click before React re-renders
    setPending(null);
  }, []);

  const removeActivity = useCallback((id) => dispatch({ type: ACTIONS.REMOVE, payload: id }), []);
  const clearPlan = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR });
    setNotice({ type: 'info', message: 'Your plan was cleared.' });
  }, []);
  const dismissNotice = useCallback(() => setNotice(null), []);

  const planIds = useMemo(() => new Set(plan.map((a) => a.id)), [plan]);

  const value = useMemo(
    () => ({ plan, planIds, pending, notice, requestAdd, resolveConflict, removeActivity, clearPlan, dismissNotice }),
    [plan, planIds, pending, notice, requestAdd, resolveConflict, removeActivity, clearPlan, dismissNotice],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error('usePlan must be used inside <PlanProvider>');
  return ctx;
}
