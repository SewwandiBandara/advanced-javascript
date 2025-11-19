# Project 1: Custom Reactive State Management Library

## 🎯 Project Overview

Build a production-quality state management library similar to Redux/Zustand from scratch. This project demonstrates mastery of:

- ✅ Closures and lexical scope
- ✅ Prototypal inheritance and classes
- ✅ Functional programming patterns
- ✅ Event-driven architecture
- ✅ Immutability
- ✅ Middleware pattern
- ✅ Performance optimization

## 📋 Features to Implement

### Core Features
- [x] Create centralized store
- [x] Subscribe to state changes
- [x] Unsubscribe from updates
- [x] Immutable state updates
- [x] Middleware support
- [x] Action creators
- [x] Selectors with memoization

### Advanced Features
- [x] Time-travel debugging
- [x] DevTools integration
- [x] Async action support
- [x] Computed values (derived state)
- [x] Batch updates
- [x] Performance monitoring

## 🏗️ Architecture

```
ReactiveStore
├── State Management
│   ├── Current state (private)
│   ├── State history (for time-travel)
│   └── Subscribers
├── Actions
│   ├── Action creators
│   └── Action handlers
├── Middleware
│   ├── Logger middleware
│   ├── Thunk middleware (async)
│   └── Custom middleware
├── Selectors
│   ├── Basic selectors
│   └── Memoized selectors
└── DevTools
    ├── State snapshots
    ├── Action history
    └── Time-travel
```

## 💻 Implementation

See the following files:
- `src/store.js` - Main store implementation
- `src/middleware.js` - Middleware utilities
- `src/selectors.js` - Selector utilities
- `src/devtools.js` - DevTools integration
- `examples/` - Usage examples
- `tests/` - Test suite

## 🚀 Quick Start

```javascript
import { createStore } from './src/store.js';
import { logger, thunk } from './src/middleware.js';

// Create store with middleware
const store = createStore(
  {
    count: 0,
    user: null,
    todos: []
  },
  [logger, thunk]
);

// Subscribe to changes
const unsubscribe = store.subscribe((state, action) => {
  console.log('State changed:', state);
  console.log('Action:', action);
});

// Dispatch actions
store.dispatch({ type: 'INCREMENT' });
store.dispatch({ type: 'SET_USER', payload: { name: 'Alice' } });

// Async actions (with thunk middleware)
store.dispatch(async (dispatch, getState) => {
  const response = await fetch('/api/user');
  const user = await response.json();
  dispatch({ type: 'SET_USER', payload: user });
});

// Unsubscribe
unsubscribe();
```

## 📝 Requirements

1. **State Management**
   - Store must maintain immutable state
   - Support multiple subscribers
   - Notify subscribers on state changes
   - Allow unsubscribing

2. **Actions**
   - Accept action objects with `type` and optional `payload`
   - Support async actions via middleware
   - Validate action types

3. **Middleware**
   - Chain multiple middleware functions
   - Support async middleware
   - Provide access to dispatch and getState

4. **DevTools**
   - Record action history
   - Support state snapshots
   - Enable time-travel debugging
   - Export/import state

5. **Performance**
   - Memoize selectors
   - Batch state updates
   - Optimize subscriber notifications

## 🎓 Learning Objectives

By completing this project, you'll understand:

1. **Closures**: Private state management and encapsulation
2. **Functional Programming**: Pure functions, immutability, composition
3. **Event Systems**: Publish-subscribe pattern
4. **Middleware Pattern**: Composable behavior extensions
5. **Performance Optimization**: Memoization, batching, shallow comparison

## 📚 Implementation Guide

### Step 1: Basic Store (30 minutes)
- Create store class
- Implement getState(), setState()
- Add subscribe/unsubscribe

### Step 2: Action System (30 minutes)
- Implement dispatch()
- Add action validation
- Create action creators

### Step 3: Middleware (45 minutes)
- Implement middleware chain
- Create logger middleware
- Add thunk middleware for async

### Step 4: Selectors (30 minutes)
- Create selector utilities
- Implement memoization
- Add reselect-like functionality

### Step 5: DevTools (45 minutes)
- Add action history
- Implement time-travel
- Create state snapshots

### Step 6: Advanced Features (60 minutes)
- Computed values
- Batch updates
- Performance monitoring

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test store.test.js
```

## 💡 Bonus Challenges

1. **React Integration**: Create hooks (useStore, useSelector)
2. **Persistence**: Save/load state from localStorage
3. **Undo/Redo**: Implement undo/redo functionality
4. **TypeScript**: Add full type safety
5. **React DevTools**: Integration with browser extension

## 📖 Usage Examples

See `examples/` directory for:
- Counter app
- Todo list
- Async data fetching
- Complex state management

## 🎯 Success Criteria

- [ ] All core features implemented
- [ ] All tests passing
- [ ] DevTools functional
- [ ] Performance optimized
- [ ] Well documented
- [ ] Example apps working

---

**Time Estimate**: 4-6 hours
**Difficulty**: Advanced
**Prerequisites**: Complete all Phase 1 concepts

Good luck! 🚀
