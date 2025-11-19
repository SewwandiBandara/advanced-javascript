/**
 * Example: Todo App using Reactive Store
 * Demonstrates all features of the state management library
 */

import { createStore } from '../src/store.js';
import { logger, thunk } from '../src/middleware.js';

// Initial State
const initialState = {
  todos: [],
  filter: 'all', // 'all' | 'active' | 'completed'
  user: null,
  loading: false,
  error: null
};

// Action Types
const ActionTypes = {
  ADD_TODO: 'ADD_TODO',
  TOGGLE_TODO: 'TOGGLE_TODO',
  DELETE_TODO: 'DELETE_TODO',
  SET_FILTER: 'SET_FILTER',
  SET_USER: 'SET_USER',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  FETCH_TODOS_START: 'FETCH_TODOS_START',
  FETCH_TODOS_SUCCESS: 'FETCH_TODOS_SUCCESS',
  FETCH_TODOS_ERROR: 'FETCH_TODOS_ERROR'
};

// Reducer
function todoReducer(state = initialState, action) {
  switch (action.type) {
    case ActionTypes.ADD_TODO:
      return {
        ...state,
        todos: [
          ...state.todos,
          {
            id: Date.now(),
            text: action.payload,
            completed: false,
            createdAt: new Date().toISOString()
          }
        ]
      };

    case ActionTypes.TOGGLE_TODO:
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === action.payload
            ? { ...todo, completed: !todo.completed }
            : todo
        )
      };

    case ActionTypes.DELETE_TODO:
      return {
        ...state,
        todos: state.todos.filter(todo => todo.id !== action.payload)
      };

    case ActionTypes.SET_FILTER:
      return {
        ...state,
        filter: action.payload
      };

    case ActionTypes.SET_USER:
      return {
        ...state,
        user: action.payload
      };

    case ActionTypes.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };

    case ActionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload
      };

    case ActionTypes.FETCH_TODOS_SUCCESS:
      return {
        ...state,
        todos: action.payload,
        loading: false,
        error: null
      };

    default:
      return state;
  }
}

// Action Creators
const actions = {
  addTodo: (text) => ({
    type: ActionTypes.ADD_TODO,
    payload: text
  }),

  toggleTodo: (id) => ({
    type: ActionTypes.TOGGLE_TODO,
    payload: id
  }),

  deleteTodo: (id) => ({
    type: ActionTypes.DELETE_TODO,
    payload: id
  }),

  setFilter: (filter) => ({
    type: ActionTypes.SET_FILTER,
    payload: filter
  }),

  setUser: (user) => ({
    type: ActionTypes.SET_USER,
    payload: user
  }),

  // Async action using thunk
  fetchTodos: () => async (dispatch, getState) => {
    dispatch({ type: ActionTypes.SET_LOADING, payload: true });

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const todos = [
        { id: 1, text: 'Learn state management', completed: false },
        { id: 2, text: 'Build a project', completed: false },
        { id: 3, text: 'Master closures', completed: true }
      ];

      dispatch({
        type: ActionTypes.FETCH_TODOS_SUCCESS,
        payload: todos
      });

      return todos;

    } catch (error) {
      dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
      throw error;
    }
  },

  // Another async action example
  saveTodos: () => async (dispatch, getState) => {
    const { todos } = getState();

    dispatch({ type: ActionTypes.SET_LOADING, payload: true });

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      console.log('Todos saved successfully:', todos);

      dispatch({ type: ActionTypes.SET_LOADING, payload: false });

      return true;

    } catch (error) {
      dispatch({ type: ActionTypes.SET_ERROR, payload: error.message });
      return false;
    }
  }
};

// Selectors
const selectors = {
  getTodos: (state) => state.todos,

  getActiveTodos: (state) =>
    state.todos.filter(todo => !todo.completed),

  getCompletedTodos: (state) =>
    state.todos.filter(todo => todo.completed),

  getVisibleTodos: (state) => {
    const { todos, filter } = state;

    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  },

  getTodoCount: (state) => ({
    total: state.todos.length,
    active: state.todos.filter(t => !t.completed).length,
    completed: state.todos.filter(t => t.completed).length
  })
};

// Create Store
const store = createStore(initialState, [logger, thunk]);

// Replace the default reducer
store.replaceReducer(todoReducer);

// Subscribe to changes
const unsubscribe = store.subscribe((state, action) => {
  console.log('\n=== State Updated ===');
  console.log('Action:', action.type);
  console.log('Visible Todos:', selectors.getVisibleTodos(state));
  console.log('Todo Count:', selectors.getTodoCount(state));
  console.log('===================\n');
});

// Demo Usage
console.log('=== Todo App Demo ===\n');

// Add todos
console.log('Adding todos...');
store.dispatch(actions.addTodo('Learn closures'));
store.dispatch(actions.addTodo('Master async patterns'));
store.dispatch(actions.addTodo('Build a project'));

// Toggle a todo
console.log('Toggling first todo...');
const firstTodo = store.getState().todos[0];
store.dispatch(actions.toggleTodo(firstTodo.id));

// Change filter
console.log('Showing only active todos...');
store.dispatch(actions.setFilter('active'));

// Delete a todo
console.log('Deleting a todo...');
const todoToDelete = store.getState().todos[1];
store.dispatch(actions.deleteTodo(todoToDelete.id));

// Batch operations
console.log('Batch operations...');
store.batch(() => {
  store.dispatch(actions.addTodo('Batch todo 1'));
  store.dispatch(actions.addTodo('Batch todo 2'));
  store.dispatch(actions.setFilter('all'));
});

// Time-travel demo
console.log('\n=== Time Travel Demo ===');
console.log('Current state:', store.getState().todos.length, 'todos');

console.log('Undoing last action...');
store.undo();
console.log('After undo:', store.getState().todos.length, 'todos');

console.log('Undoing again...');
store.undo();
console.log('After 2nd undo:', store.getState().todos.length, 'todos');

console.log('Redoing...');
store.redo();
console.log('After redo:', store.getState().todos.length, 'todos');

// Async action demo
console.log('\n=== Async Action Demo ===');
store.dispatch(actions.fetchTodos())
  .then(todos => {
    console.log('Fetched todos:', todos);

    // Save todos
    return store.dispatch(actions.saveTodos());
  })
  .then(saved => {
    console.log('Save result:', saved);
  })
  .catch(error => {
    console.error('Error:', error);
  });

// Export/Import state
console.log('\n=== Export/Import Demo ===');
setTimeout(() => {
  const exported = store.exportState();
  console.log('Exported state:', exported);

  // Modify state
  store.dispatch(actions.addTodo('This will be lost'));
  console.log('Added temporary todo');

  // Import previous state
  store.importState(exported);
  console.log('State restored!');
  console.log('Current todos:', store.getState().todos);

  // DevTools info
  console.log('\n=== DevTools Info ===');
  const devTools = store.getDevTools();
  console.log('Number of subscribers:', devTools.subscribers);
  console.log('History:', devTools.getHistory());

  // Cleanup
  unsubscribe();
  console.log('\n=== Demo Complete ===');
}, 2000);

// Example with React-like hooks (conceptual)
console.log('\n=== React Integration Example ===');

class Component {
  constructor(selector) {
    this.selector = selector;
    this.unsubscribe = null;
  }

  mount() {
    // Subscribe to store changes
    this.unsubscribe = store.subscribe((state) => {
      const selectedState = this.selector(state);
      this.render(selectedState);
    });

    // Initial render
    this.render(this.selector(store.getState()));
  }

  unmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  render(state) {
    // Override in subclass
    console.log('Rendering component with state:', state);
  }
}

class TodoList extends Component {
  constructor() {
    super(selectors.getVisibleTodos);
  }

  render(todos) {
    console.log('TodoList render:', todos.map(t => t.text));
  }
}

class TodoStats extends Component {
  constructor() {
    super(selectors.getTodoCount);
  }

  render(counts) {
    console.log('TodoStats render:', counts);
  }
}

// Mount components
const todoList = new TodoList();
const todoStats = new TodoStats();

// Would trigger re-renders on state changes
// todoList.mount();
// todoStats.mount();

// Export for use in other files
export { store, actions, selectors };
export default store;
