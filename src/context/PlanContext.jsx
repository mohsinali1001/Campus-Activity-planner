import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { ACTIONS, initialPlan, planReducer } from '../reducers/planReducer.js';
import { findConflicts } from '../utils/conflictDetection.js';

const PlanContext = createContext(null);

export function PlanProvider({ children }) {
  const [plan, dispatch] = useReducer(planReducer, initialPlan);
  const [pending, setPending] = useState(null); // { activity, conflicts } while the student decides
  const [notice, setNotice] = useState(null); // { type, message } toast

  // Keep the latest plan in a ref so `requestAdd` and `removeActivity` stay referentially stable.
  // That allows React.memo(ActivityCard) to skip re-rendering untouched cards.
  const planRef = useRef(plan);
  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  const requestAdd = useCallback((activity) => {
    const current = planRef.current;
    if (current.some((a) => a.id === activity.id)) {
      setNotice({ type: 'info', message: `"${activity.title}" is already in your plan.` });
      return;
    }
    const conflicts = findConflicts(activity, current);
    if (conflicts.length > 0) {
      setPending({ activity, conflicts }); // Never decide silently: prompt the student
      return;
    }
    dispatch({ type: ACTIONS.ADD, payload: activity });
    setNotice({ type: 'success', message: `Added "${activity.title}" to your plan.` });
  }, []);

  const pendingRef = useRef(pending);
  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);

  /** choice: 'keep' | 'replace' | 'cancel' */
  const resolveConflict = useCallback((choice) => {
    const current = pendingRef.current;
    if (!current) return;
    const { activity, conflicts } = current;
    const noun = conflicts.length === 1 ? 'activity' : 'activities';

    if (choice === 'keep') {
      dispatch({ type: ACTIONS.ADD, payload: activity });
      setNotice({
        type: 'warning',
        message: `Added "${activity.title}" despite overlapping ${conflicts.length} ${noun}.`,
      });
    } else if (choice === 'replace') {
      dispatch({
        type: ACTIONS.REPLACE,
        payload: { activity, removeIds: conflicts.map((c) => c.id) },
      });
      setNotice({
        type: 'success',
        message: `Replaced ${conflicts.length} conflicting ${noun} with "${activity.title}".`,
      });
    } else {
      setNotice({
        type: 'info',
        message: `Kept your existing plan. "${activity.title}" was not added.`,
      });
    }

    pendingRef.current = null; // Guard against double click before React re-renders
    setPending(null);
  }, []);

  const removeActivity = useCallback((id) => {
    const target = planRef.current.find((a) => a.id === id);
    dispatch({ type: ACTIONS.REMOVE, payload: id });
    if (target) {
      setNotice({ type: 'info', message: `Removed "${target.title}" from your plan.` });
    }
  }, []);

  const clearPlan = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR });
    setNotice({ type: 'info', message: 'Your plan shortlist was cleared.' });
  }, []);

  const dismissNotice = useCallback(() => setNotice(null), []);

  const planIds = useMemo(() => new Set(plan.map((a) => a.id)), [plan]);

  const value = useMemo(
    () => ({
      plan,
      planIds,
      pending,
      notice,
      requestAdd,
      resolveConflict,
      removeActivity,
      clearPlan,
      dismissNotice,
    }),
    [plan, planIds, pending, notice, requestAdd, resolveConflict, removeActivity, clearPlan, dismissNotice],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error('usePlan must be used inside <PlanProvider>');
  return ctx;
}
