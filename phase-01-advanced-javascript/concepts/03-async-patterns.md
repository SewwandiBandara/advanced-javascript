# Advanced Async Patterns

## 🎯 What You'll Learn

- Promises in depth (creation, chaining, error handling)
- Async/await patterns and best practices
- Generators and iterators for async control
- Parallel vs sequential execution
- Error handling strategies
- Advanced patterns (retry logic, timeout, race conditions)
- Async iteration and streams

---

## 1. Promises Deep Dive

### Creating Promises

```javascript
// Basic Promise creation
const myPromise = new Promise((resolve, reject) => {
  // Async operation
  setTimeout(() => {
    const success = true;
    if (success) {
      resolve('Operation successful!');
    } else {
      reject(new Error('Operation failed'));
    }
  }, 1000);
});

// Immediately resolved/rejected
const resolved = Promise.resolve('value');
const rejected = Promise.reject(new Error('error'));
```

### Promise States

```javascript
// Promises have 3 states:
// 1. Pending - initial state
// 2. Fulfilled - operation completed successfully
// 3. Rejected - operation failed

function checkPromiseState(promise) {
  const pending = { state: 'pending' };

  return Promise.race([promise, pending])
    .then(
      value => value === pending ? pending : { state: 'fulfilled', value },
      reason => ({ state: 'rejected', reason })
    );
}
```

### Promise Chaining

```javascript
fetch('https://api.example.com/user/1')
  .then(response => response.json())
  .then(user => fetch(`https://api.example.com/posts?userId=${user.id}`))
  .then(response => response.json())
  .then(posts => {
    console.log('User posts:', posts);
    return posts;
  })
  .catch(error => {
    console.error('Error:', error);
  })
  .finally(() => {
    console.log('Cleanup');
  });
```

### Advanced Error Handling

```javascript
// Error recovery
function fetchWithFallback(url) {
  return fetch(url)
    .catch(error => {
      console.warn('Primary fetch failed, trying fallback');
      return fetch('https://fallback-api.example.com');
    })
    .then(response => response.json());
}

// Specific error handling
fetch('/api/data')
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
  })
  .catch(error => {
    if (error.name === 'TypeError') {
      console.error('Network error');
    } else if (error.message.includes('HTTP')) {
      console.error('Server error');
    } else {
      console.error('Unknown error');
    }
    throw error; // Re-throw if you can't handle
  });
```

---

## 2. Async/Await Mastery

### Basic Usage

```javascript
async function fetchUser(id) {
  try {
    const response = await fetch(`/api/users/${id}`);
    const user = await response.json();
    return user;
  } catch (error) {
    console.error('Failed to fetch user:', error);
    throw error;
  }
}

// Using the async function
fetchUser(1)
  .then(user => console.log(user))
  .catch(error => console.error(error));
```

### Parallel vs Sequential Execution

```javascript
// ❌ Sequential (slow - 3 seconds total)
async function sequential() {
  const user1 = await fetchUser(1);    // 1 second
  const user2 = await fetchUser(2);    // 1 second
  const user3 = await fetchUser(3);    // 1 second
  return [user1, user2, user3];
}

// ✅ Parallel (fast - 1 second total)
async function parallel() {
  const [user1, user2, user3] = await Promise.all([
    fetchUser(1),
    fetchUser(2),
    fetchUser(3)
  ]);
  return [user1, user2, user3];
}

// ✅ Parallel with Promise.allSettled (doesn't fail fast)
async function parallelSafe() {
  const results = await Promise.allSettled([
    fetchUser(1),
    fetchUser(2),
    fetchUser(3)
  ]);

  const users = results
    .filter(r => r.status === 'fulfilled')
    .map(r => r.value);

  const errors = results
    .filter(r => r.status === 'rejected')
    .map(r => r.reason);

  return { users, errors };
}
```

### Advanced Patterns

```javascript
// Retry logic
async function fetchWithRetry(url, options = {}) {
  const { retries = 3, delay = 1000 } = options;

  for (let i = 0; i <= retries; i++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (i === retries) throw error;

      console.log(`Retry ${i + 1}/${retries} after ${delay}ms`);
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
}

// Timeout wrapper
function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), ms)
    )
  ]);
}

async function fetchWithTimeout(url, timeout = 5000) {
  return withTimeout(fetch(url), timeout);
}

// Debounced async function
function debounceAsync(fn, delay) {
  let timeoutId;
  let latestResolve;
  let latestReject;

  return function(...args) {
    clearTimeout(timeoutId);

    return new Promise((resolve, reject) => {
      latestResolve = resolve;
      latestReject = reject;

      timeoutId = setTimeout(async () => {
        try {
          const result = await fn.apply(this, args);
          latestResolve(result);
        } catch (error) {
          latestReject(error);
        }
      }, delay);
    });
  };
}
```

---

## 3. Generators for Async Control

### Basic Generators

```javascript
function* numberGenerator() {
  yield 1;
  yield 2;
  yield 3;
}

const gen = numberGenerator();
console.log(gen.next()); // { value: 1, done: false }
console.log(gen.next()); // { value: 2, done: false }
console.log(gen.next()); // { value: 3, done: false }
console.log(gen.next()); // { value: undefined, done: true }
```

### Async Generators

```javascript
async function* asyncNumberGenerator() {
  for (let i = 1; i <= 3; i++) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    yield i;
  }
}

// Consuming async generator
async function consumeAsync() {
  for await (const num of asyncNumberGenerator()) {
    console.log(num); // 1, 2, 3 (with 1 second delay each)
  }
}

// Manual iteration
async function manualConsume() {
  const gen = asyncNumberGenerator();

  let result = await gen.next();
  while (!result.done) {
    console.log(result.value);
    result = await gen.next();
  }
}
```

### Practical Example: Paginated Data

```javascript
async function* fetchPages(url) {
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const response = await fetch(`${url}?page=${page}`);
    const data = await response.json();

    yield data.items;

    hasMore = data.hasMore;
    page++;
  }
}

// Usage
async function getAllItems() {
  const allItems = [];

  for await (const pageItems of fetchPages('/api/items')) {
    allItems.push(...pageItems);
    console.log(`Loaded ${pageItems.length} items`);
  }

  return allItems;
}
```

---

## 4. Promise Combinators

### Promise.all() - All or nothing

```javascript
// All promises must succeed
async function loadDashboard() {
  try {
    const [user, posts, notifications] = await Promise.all([
      fetchUser(),
      fetchPosts(),
      fetchNotifications()
    ]);

    return { user, posts, notifications };
  } catch (error) {
    // If ANY promise fails, entire operation fails
    console.error('Failed to load dashboard:', error);
    throw error;
  }
}
```

### Promise.allSettled() - Wait for all, regardless of outcome

```javascript
async function loadDashboardSafe() {
  const results = await Promise.allSettled([
    fetchUser(),
    fetchPosts(),
    fetchNotifications()
  ]);

  const [userResult, postsResult, notificationsResult] = results;

  return {
    user: userResult.status === 'fulfilled' ? userResult.value : null,
    posts: postsResult.status === 'fulfilled' ? postsResult.value : [],
    notifications: notificationsResult.status === 'fulfilled'
      ? notificationsResult.value
      : []
  };
}
```

### Promise.race() - First to complete wins

```javascript
async function fetchWithFastestMirror(mirrors) {
  return Promise.race(mirrors.map(url => fetch(url)));
}

// Timeout implementation
function timeout(ms) {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Timeout')), ms)
  );
}

async function fetchWithTimeout(url, ms = 5000) {
  return Promise.race([
    fetch(url),
    timeout(ms)
  ]);
}
```

### Promise.any() - First successful completion

```javascript
async function fetchFromMirrors(mirrors) {
  try {
    // Returns first successful response
    const response = await Promise.any(
      mirrors.map(url => fetch(url))
    );
    return response;
  } catch (error) {
    // Only fails if ALL promises fail
    console.error('All mirrors failed:', error);
    throw error;
  }
}
```

---

## 5. Error Handling Strategies

### Try-Catch Blocks

```javascript
async function robustFetch(url) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, data };

  } catch (error) {
    console.error('Fetch failed:', error);
    return { success: false, error: error.message };
  }
}
```

### Global Error Handling

```javascript
// Unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Application specific logging, throwing an error, or other logic here
});

// In browser
window.addEventListener('unhandledrejection', event => {
  console.error('Unhandled promise rejection:', event.reason);
  event.preventDefault();
});
```

### Custom Error Classes

```javascript
class NetworkError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = 'NetworkError';
    this.statusCode = statusCode;
  }
}

class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

async function fetchUser(id) {
  const response = await fetch(`/api/users/${id}`);

  if (!response.ok) {
    throw new NetworkError(
      `Failed to fetch user ${id}`,
      response.status
    );
  }

  const user = await response.json();

  if (!user.email) {
    throw new ValidationError('Email is required', 'email');
  }

  return user;
}

// Usage
try {
  const user = await fetchUser(123);
} catch (error) {
  if (error instanceof NetworkError) {
    console.error('Network issue:', error.statusCode);
  } else if (error instanceof ValidationError) {
    console.error('Invalid data:', error.field);
  } else {
    console.error('Unknown error:', error);
  }
}
```

---

## 6. Advanced Async Patterns

### Queue with Concurrency Limit

```javascript
class AsyncQueue {
  constructor(concurrency = 1) {
    this.concurrency = concurrency;
    this.running = 0;
    this.queue = [];
  }

  async add(fn) {
    while (this.running >= this.concurrency) {
      await new Promise(resolve => this.queue.push(resolve));
    }

    this.running++;

    try {
      return await fn();
    } finally {
      this.running--;
      const resolve = this.queue.shift();
      if (resolve) resolve();
    }
  }
}

// Usage
const queue = new AsyncQueue(2); // Max 2 concurrent operations

const tasks = Array.from({ length: 10 }, (_, i) =>
  queue.add(async () => {
    console.log(`Task ${i} started`);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Task ${i} completed`);
    return i;
  })
);

await Promise.all(tasks);
```

### Async Pool

```javascript
async function asyncPool(poolLimit, array, iteratorFn) {
  const results = [];
  const executing = [];

  for (const [index, item] of array.entries()) {
    const promise = Promise.resolve().then(() => iteratorFn(item, index));
    results.push(promise);

    if (poolLimit <= array.length) {
      const e = promise.then(() => executing.splice(executing.indexOf(e), 1));
      executing.push(e);

      if (executing.length >= poolLimit) {
        await Promise.race(executing);
      }
    }
  }

  return Promise.all(results);
}

// Usage: Process 100 items with max 5 concurrent operations
const items = Array.from({ length: 100 }, (_, i) => i);

await asyncPool(5, items, async (item) => {
  const result = await processItem(item);
  return result;
});
```

### State Machine for Async Operations

```javascript
class AsyncStateMachine {
  constructor(initialState) {
    this.state = initialState;
    this.transitions = {};
  }

  addTransition(from, to, action) {
    if (!this.transitions[from]) {
      this.transitions[from] = {};
    }
    this.transitions[from][to] = action;
  }

  async transition(to, ...args) {
    const from = this.state;
    const action = this.transitions[from]?.[to];

    if (!action) {
      throw new Error(`Invalid transition from ${from} to ${to}`);
    }

    console.log(`Transitioning: ${from} -> ${to}`);
    await action(...args);
    this.state = to;
  }

  getState() {
    return this.state;
  }
}

// Usage
const connection = new AsyncStateMachine('disconnected');

connection.addTransition('disconnected', 'connecting', async () => {
  console.log('Initiating connection...');
  await new Promise(resolve => setTimeout(resolve, 1000));
});

connection.addTransition('connecting', 'connected', async () => {
  console.log('Finalizing connection...');
  await new Promise(resolve => setTimeout(resolve, 500));
});

connection.addTransition('connected', 'disconnected', async () => {
  console.log('Closing connection...');
  await new Promise(resolve => setTimeout(resolve, 300));
});

await connection.transition('connecting');
await connection.transition('connected');
console.log(connection.getState()); // 'connected'
```

---

## 7. Async Iteration

### for-await-of Loop

```javascript
async function* dataStream() {
  const items = ['a', 'b', 'c', 'd'];

  for (const item of items) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    yield item;
  }
}

// Consuming
async function processStream() {
  for await (const item of dataStream()) {
    console.log('Received:', item);
  }
}
```

### Async Iterators

```javascript
const asyncIterable = {
  [Symbol.asyncIterator]() {
    let i = 0;

    return {
      async next() {
        if (i < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          return { value: i++, done: false };
        }
        return { done: true };
      }
    };
  }
};

// Usage
for await (const value of asyncIterable) {
  console.log(value); // 0, 1, 2
}
```

---

## 🎯 Key Takeaways

1. **Promises are the foundation** of async JavaScript
2. **Async/await makes async code readable** but understand Promises underneath
3. **Choose the right combinator**:
   - `Promise.all()` - Need all results, fail fast
   - `Promise.allSettled()` - Want all results, regardless of errors
   - `Promise.race()` - First to complete
   - `Promise.any()` - First to succeed
4. **Always handle errors** - Use try-catch, .catch(), or error boundaries
5. **Beware of sequential vs parallel** - Don't accidentally make sequential what should be parallel
6. **Generators provide advanced control** - Use for pagination, streaming, etc.
7. **Implement retry and timeout logic** for robust applications

---

## 📚 Next Steps

- Complete [exercises](../exercises/03-async-patterns.md)
- Study [examples](../examples/03-async-patterns/)
- Build async utilities library

---

## 🔗 Resources

- [MDN: Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [MDN: async/await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [JavaScript.info: Async/await](https://javascript.info/async-await)
