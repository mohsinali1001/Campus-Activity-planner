// Shortlist state machine used with useReducer.
export const initialPlan = [];

export const ACTIONS = {
  ADD: 'ADD_ACTIVITY',
  REMOVE: 'REMOVE_ACTIVITY',
  REPLACE: 'REPLACE_CONFLICTS',
  CLEAR: 'CLEAR_PLAN',
};

export function planReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD:
      // Duplicate protection lives in the reducer, so it holds even if a handler fires twice.
      if (state.some((a) => a.id === action.payload.id)) return state;
      return [...state, action.payload];

    case ACTIONS.REMOVE:
      return state.filter((a) => a.id !== action.payload);

    case ACTIONS.REPLACE: {
      // Atomic "replace conflicting activity": remove the chosen ones, then add the new one.
      const { activity, removeIds } = action.payload;
      const kept = state.filter((a) => !removeIds.includes(a.id));
      return kept.some((a) => a.id === activity.id) ? kept : [...kept, activity];
    }

    case ACTIONS.CLEAR:
      return state.length === 0 ? state : [];

    default:
      return state;
  }
}
