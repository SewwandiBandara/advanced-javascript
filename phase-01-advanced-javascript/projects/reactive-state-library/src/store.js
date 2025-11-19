/**
 * Reactive State Management Library
 * A Redux/Zustand-like state management solution built from scratch
 */

/**
 * Creates a reactive store with state management capabilities
 *
 * @param {Object} initialState - Initial state object
 * @param {Array} middleware - Array of middleware functions
 * @returns {Object} Store instance with methods
 */
export function createStore(initialState = {}, middleware = []) {
  // Private state using closures
  let state = deepClone(initialState);
  let subscribers = new Set();
  let isDispatching = false;
  let actionHistory = [];
  let stateHistory = [deepClone(initialState)];
  let currentHistoryIndex = 0;
  let maxHistorySize = 50;

  // Batch update mechanism
  let batchDepth = 0;
  let pendingNotifications = new Set();

  /**
   * Deep clone utility for immutability
   */
  function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj);
    if (obj instanceof Array) return obj.map(item => deepClone(item));
    if (obj instanceof Object) {
      const cloned = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloned[key] = deepClone(obj[key]);
        }
      }
      return cloned;
    }
  }

  /**
   * Shallow compare for performance
   */
  function shallowEqual(obj1, obj2) {
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    if (keys1.length !== keys2.length) return false;

    for (const key of keys1) {
      if (obj1[key] !== obj2[key]) return false;
    }

    return true;
  }

  /**
   * Get current state (returns a copy for immutability)
   */
  function getState() {
    return deepClone(state);
  }

  /**
   * Subscribe to state changes
   *
   * @param {Function} listener - Callback function (state, action) => void
   * @returns {Function} Unsubscribe function
   */
  function subscribe(listener) {
    if (typeof listener !== 'function') {
      throw new Error('Listener must be a function');
    }

    subscribers.add(listener);

    // Return unsubscribe function
    return function unsubscribe() {
      subscribers.delete(listener);
    };
  }

  /**
   * Notify all subscribers
   */
  function notifySubscribers(action) {
    if (batchDepth > 0) {
      pendingNotifications.add(action);
      return;
    }

    const currentState = deepClone(state);
    subscribers.forEach(listener => {
      try {
        listener(currentState, action);
      } catch (error) {
        console.error('Error in subscriber:', error);
      }
    });
  }

  /**
   * Batch multiple updates
   */
  function batch(fn) {
    batchDepth++;
    try {
      fn();
    } finally {
      batchDepth--;
      if (batchDepth === 0 && pendingNotifications.size > 0) {
        const actions = Array.from(pendingNotifications);
        pendingNotifications.clear();
        actions.forEach(action => notifySubscribers(action));
      }
    }
  }

  /**
   * Dispatch an action
   *
   * @param {Object|Function} action - Action object or thunk function
   * @returns {*} Result of the action
   */
  function dispatch(action) {
    // Handle thunk middleware (async actions)
    if (typeof action === 'function') {
      return action(dispatch, getState);
    }

    // Validate action
    if (!action || typeof action !== 'object') {
      throw new Error('Action must be an object or function');
    }

    if (!action.type) {
      throw new Error('Action must have a type property');
    }

    if (isDispatching) {
      throw new Error('Cannot dispatch while already dispatching');
    }

    try {
      isDispatching = true;

      // Apply middleware
      const middlewareAPI = {
        getState,
        dispatch: (a) => dispatch(a)
      };

      let chain = middleware.map(mw => mw(middlewareAPI));
      let enhancedDispatch = chain.reduceRight(
        (next, mw) => mw(next),
        baseDispatch
      );

      return enhancedDispatch(action);

    } finally {
      isDispatching = false;
    }
  }

  /**
   * Base dispatch without middleware
   */
  function baseDispatch(action) {
    const previousState = state;

    // Update state based on action
    state = reducer(state, action);

    // Record history for time-travel
    if (currentHistoryIndex < stateHistory.length - 1) {
      // Remove future history if we're in the past
      stateHistory = stateHistory.slice(0, currentHistoryIndex + 1);
      actionHistory = actionHistory.slice(0, currentHistoryIndex);
    }

    stateHistory.push(deepClone(state));
    actionHistory.push(action);
    currentHistoryIndex++;

    // Limit history size
    if (stateHistory.length > maxHistorySize) {
      stateHistory.shift();
      actionHistory.shift();
      currentHistoryIndex--;
    }

    // Notify subscribers only if state actually changed
    if (!shallowEqual(previousState, state)) {
      notifySubscribers(action);
    }

    return action;
  }

  /**
   * Default reducer (modify this for your app)
   * In real apps, you'd combine multiple reducers
   */
  function reducer(currentState, action) {
    switch (action.type) {
      case 'SET_STATE':
        return { ...currentState, ...action.payload };

      case 'RESET':
        return deepClone(initialState);

      case 'UPDATE_PROPERTY':
        return {
          ...currentState,
          [action.payload.key]: action.payload.value
        };

      default:
        // If no handler, return state unchanged
        return currentState;
    }
  }

  /**
   * Replace the reducer (useful for code splitting)
   */
  function replaceReducer(newReducer) {
    if (typeof newReducer !== 'function') {
      throw new Error('Reducer must be a function');
    }
    reducer = newReducer;
    dispatch({ type: '@@INIT' });
  }

  /**
   * Time-travel: Go to previous state
   */
  function undo() {
    if (currentHistoryIndex > 0) {
      currentHistoryIndex--;
      state = deepClone(stateHistory[currentHistoryIndex]);
      notifySubscribers({ type: '@@TIME_TRAVEL_UNDO' });
    }
  }

  /**
   * Time-travel: Go to next state
   */
  function redo() {
    if (currentHistoryIndex < stateHistory.length - 1) {
      currentHistoryIndex++;
      state = deepClone(stateHistory[currentHistoryIndex]);
      notifySubscribers({ type: '@@TIME_TRAVEL_REDO' });
    }
  }

  /**
   * Time-travel: Jump to specific state in history
   */
  function jumpToState(index) {
    if (index >= 0 && index < stateHistory.length) {
      currentHistoryIndex = index;
      state = deepClone(stateHistory[index]);
      notifySubscribers({ type: '@@TIME_TRAVEL_JUMP', payload: { index } });
    }
  }

  /**
   * Get action history
   */
  function getHistory() {
    return {
      actions: [...actionHistory],
      states: stateHistory.map(s => deepClone(s)),
      currentIndex: currentHistoryIndex
    };
  }

  /**
   * Clear history
   */
  function clearHistory() {
    actionHistory = [];
    stateHistory = [deepClone(state)];
    currentHistoryIndex = 0;
  }

  /**
   * Export state for persistence
   */
  function exportState() {
    return JSON.stringify({
      state,
      timestamp: Date.now()
    });
  }

  /**
   * Import state from persistence
   */
  function importState(serializedState) {
    try {
      const { state: importedState } = JSON.parse(serializedState);
      state = deepClone(importedState);
      stateHistory = [deepClone(state)];
      actionHistory = [];
      currentHistoryIndex = 0;
      notifySubscribers({ type: '@@IMPORT_STATE' });
    } catch (error) {
      console.error('Failed to import state:', error);
      throw new Error('Invalid state format');
    }
  }

  /**
   * DevTools integration
   */
  function getDevTools() {
    return {
      getState,
      getHistory,
      undo,
      redo,
      jumpToState,
      exportState,
      importState,
      clearHistory,
      subscribers: subscribers.size
    };
  }

  // Return public API
  return {
    getState,
    dispatch,
    subscribe,
    batch,
    replaceReducer,
    undo,
    redo,
    jumpToState,
    getHistory,
    clearHistory,
    exportState,
    importState,
    getDevTools
  };
}

/**
 * Combine multiple reducers into one
 *
 * @param {Object} reducers - Object with reducer functions
 * @returns {Function} Combined reducer
 */
export function combineReducers(reducers) {
  const reducerKeys = Object.keys(reducers);

  return function combination(state = {}, action) {
    const nextState = {};
    let hasChanged = false;

    for (const key of reducerKeys) {
      const reducer = reducers[key];
      const previousStateForKey = state[key];
      const nextStateForKey = reducer(previousStateForKey, action);

      nextState[key] = nextStateForKey;
      hasChanged = hasChanged || nextStateForKey !== previousStateForKey;
    }

    return hasChanged ? nextState : state;
  };
}

/**
 * Apply middleware to store
 *
 * @param {...Function} middleware - Middleware functions
 * @returns {Function} Store enhancer
 */
export function applyMiddleware(...middleware) {
  return (createStore) => (initialState) => {
    const store = createStore(initialState, middleware);
    return store;
  };
}

/**
 * Compose multiple store enhancers
 *
 * @param {...Function} funcs - Functions to compose
 * @returns {Function} Composed function
 */
export function compose(...funcs) {
  if (funcs.length === 0) {
    return arg => arg;
  }

  if (funcs.length === 1) {
    return funcs[0];
  }

  return funcs.reduce((a, b) => (...args) => a(b(...args)));
}

export default createStore;
