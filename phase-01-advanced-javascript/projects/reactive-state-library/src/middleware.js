/**
 * Common Middleware for Reactive Store
 */

/**
 * Logger Middleware
 * Logs all actions and state changes
 */
export const logger = (store) => (next) => (action) => {
  console.group(`Action: ${action.type}`);
  console.log('Previous State:', store.getState());
  console.log('Action:', action);

  const result = next(action);

  console.log('Next State:', store.getState());
  console.groupEnd();

  return result;
};

/**
 * Thunk Middleware
 * Enables dispatching functions (async actions)
 */
export const thunk = (store) => (next) => (action) => {
  if (typeof action === 'function') {
    return action(store.dispatch, store.getState);
  }
  return next(action);
};

/**
 * Crash Reporter Middleware
 * Catches and reports errors
 */
export const crashReporter = (store) => (next) => (action) => {
  try {
    return next(action);
  } catch (error) {
    console.error('Error caught in crashReporter middleware:');
    console.error('Action:', action);
    console.error('Error:', error);
    console.error('State:', store.getState());

    // In production, send to error tracking service
    // sendErrorToService(error, action, store.getState());

    throw error;
  }
};

/**
 * Performance Monitor Middleware
 * Tracks action execution time
 */
export const performanceMonitor = (store) => (next) => (action) => {
  const start = performance.now();

  const result = next(action);

  const end = performance.now();
  const duration = end - start;

  if (duration > 16) { // Longer than 1 frame (60fps)
    console.warn(`Slow action detected: ${action.type} took ${duration.toFixed(2)}ms`);
  }

  return result;
};

/**
 * Debounce Middleware
 * Debounces specific action types
 *
 * @param {number} delay - Delay in milliseconds
 * @param {Array<string>} actionTypes - Action types to debounce
 */
export function createDebounceMiddleware(delay = 300, actionTypes = []) {
  const timeouts = {};

  return (store) => (next) => (action) => {
    if (!actionTypes.includes(action.type)) {
      return next(action);
    }

    const key = action.type;

    if (timeouts[key]) {
      clearTimeout(timeouts[key]);
    }

    return new Promise((resolve) => {
      timeouts[key] = setTimeout(() => {
        resolve(next(action));
        delete timeouts[key];
      }, delay);
    });
  };
}

/**
 * Throttle Middleware
 * Throttles specific action types
 *
 * @param {number} limit - Time limit in milliseconds
 * @param {Array<string>} actionTypes - Action types to throttle
 */
export function createThrottleMiddleware(limit = 300, actionTypes = []) {
  const lastExecuted = {};

  return (store) => (next) => (action) => {
    if (!actionTypes.includes(action.type)) {
      return next(action);
    }

    const key = action.type;
    const now = Date.now();

    if (lastExecuted[key] && now - lastExecuted[key] < limit) {
      console.log(`Throttled action: ${action.type}`);
      return;
    }

    lastExecuted[key] = now;
    return next(action);
  };
}

/**
 * Validation Middleware
 * Validates action structure
 */
export const validator = (store) => (next) => (action) => {
  if (!action || typeof action !== 'object') {
    console.error('Invalid action: must be an object', action);
    return;
  }

  if (!action.type) {
    console.error('Invalid action: missing type', action);
    return;
  }

  if (typeof action.type !== 'string') {
    console.error('Invalid action: type must be a string', action);
    return;
  }

  return next(action);
};

/**
 * Async Queue Middleware
 * Ensures async actions execute in order
 */
export function createAsyncQueueMiddleware() {
  let queue = Promise.resolve();

  return (store) => (next) => (action) => {
    if (typeof action !== 'function') {
      return next(action);
    }

    // Queue async actions
    queue = queue.then(() => {
      return action(store.dispatch, store.getState);
    }).catch((error) => {
      console.error('Error in async action:', error);
      throw error;
    });

    return queue;
  };
}

/**
 * Local Storage Middleware
 * Automatically persists state to localStorage
 *
 * @param {string} key - localStorage key
 * @param {Array<string>} ignoredActions - Actions that shouldn't trigger save
 */
export function createLocalStorageMiddleware(key = 'app-state', ignoredActions = []) {
  return (store) => (next) => (action) => {
    const result = next(action);

    if (!ignoredActions.includes(action.type)) {
      try {
        const state = store.getState();
        localStorage.setItem(key, JSON.stringify(state));
      } catch (error) {
        console.error('Failed to save state to localStorage:', error);
      }
    }

    return result;
  };
}

/**
 * API Middleware
 * Handles API calls with standard action format
 *
 * Action format:
 * {
 *   type: 'API_REQUEST',
 *   payload: {
 *     url: '/api/endpoint',
 *     method: 'GET',
 *     onSuccess: (data) => ({ type: 'SUCCESS', payload: data }),
 *     onError: (error) => ({ type: 'ERROR', payload: error })
 *   }
 * }
 */
export const apiMiddleware = (store) => (next) => async (action) => {
  if (action.type !== 'API_REQUEST') {
    return next(action);
  }

  const { url, method = 'GET', body, onSuccess, onError } = action.payload;

  try {
    // Dispatch loading action
    next({ type: 'API_REQUEST_START', payload: { url } });

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Dispatch success action
    next({ type: 'API_REQUEST_SUCCESS', payload: { url, data } });

    if (onSuccess) {
      return next(onSuccess(data));
    }

    return data;

  } catch (error) {
    // Dispatch error action
    next({ type: 'API_REQUEST_ERROR', payload: { url, error: error.message } });

    if (onError) {
      return next(onError(error));
    }

    throw error;
  }
};

/**
 * Batch Actions Middleware
 * Allows dispatching multiple actions at once
 *
 * Action format:
 * {
 *   type: 'BATCH_ACTIONS',
 *   payload: [action1, action2, action3]
 * }
 */
export const batchActions = (store) => (next) => (action) => {
  if (action.type !== 'BATCH_ACTIONS') {
    return next(action);
  }

  const actions = action.payload;

  if (!Array.isArray(actions)) {
    console.error('BATCH_ACTIONS payload must be an array');
    return;
  }

  return store.batch(() => {
    actions.forEach(a => next(a));
  });
};

/**
 * Undo/Redo Middleware
 * Tracks undoable actions
 */
export function createUndoMiddleware(undoableActions = []) {
  return (store) => (next) => (action) => {
    if (action.type === 'UNDO') {
      return store.undo();
    }

    if (action.type === 'REDO') {
      return store.redo();
    }

    const result = next(action);

    // Only track specified actions
    if (undoableActions.length === 0 || undoableActions.includes(action.type)) {
      // History is already tracked in the store
    }

    return result;
  };
}

/**
 * DevTools Middleware
 * Integrates with Redux DevTools Extension
 */
export const devTools = (store) => (next) => (action) => {
  const result = next(action);

  // If Redux DevTools is available
  if (typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION__) {
    window.__REDUX_DEVTOOLS_EXTENSION__.send(action, store.getState());
  }

  return result;
};

/**
 * Compose middleware
 */
export function composeMiddleware(...middleware) {
  return middleware.reduce((composed, mw) => {
    return (store) => composed(mw(store));
  });
}

export default {
  logger,
  thunk,
  crashReporter,
  performanceMonitor,
  validator,
  apiMiddleware,
  batchActions,
  devTools,
  createDebounceMiddleware,
  createThrottleMiddleware,
  createAsyncQueueMiddleware,
  createLocalStorageMiddleware,
  createUndoMiddleware
};
