# Exercises: Advanced Async Patterns

## Exercise 1: Promise Basics (Easy)

Create a function `delay(ms)` that returns a promise that resolves after `ms` milliseconds.

```javascript
// Usage:
await delay(1000); // Waits 1 second
console.log('Done!');
```

**Test:**
```javascript
const start = Date.now();
await delay(2000);
const elapsed = Date.now() - start;
console.assert(elapsed >= 2000 && elapsed < 2100);
```

---

## Exercise 2: Retry Logic (Medium)

Implement a `retry(fn, maxAttempts, delayMs)` function that retries an async function up to `maxAttempts` times with a delay between attempts.

```javascript
async function unreliableAPI() {
  if (Math.random() < 0.7) {
    throw new Error('API Error');
  }
  return 'Success!';
}

const result = await retry(unreliableAPI, 5, 1000);
console.log(result); // Eventually succeeds
```

**Requirements:**
- Retry on failure
- Add delay between attempts
- Throw error if all attempts fail
- Log each attempt

---

## Exercise 3: Promise Pool (Medium)

Create a `promisePool(tasks, concurrency)` function that executes promises with limited concurrency.

```javascript
const tasks = [
  () => fetch('/api/1'),
  () => fetch('/api/2'),
  () => fetch('/api/3'),
  () => fetch('/api/4'),
  () => fetch('/api/5')
];

// Execute max 2 at a time
const results = await promisePool(tasks, 2);
```

**Test:**
```javascript
let activeCount = 0;
let maxActive = 0;

const tasks = Array.from({ length: 10 }, (_, i) => async () => {
  activeCount++;
  maxActive = Math.max(maxActive, activeCount);
  await delay(100);
  activeCount--;
  return i;
});

await promisePool(tasks, 3);
console.assert(maxActive === 3); // Never exceeded concurrency limit
```

---

## Exercise 4: Timeout Wrapper (Medium)

Create a `withTimeout(promise, ms)` function that rejects if the promise takes longer than `ms`.

```javascript
const slowOperation = new Promise(resolve =>
  setTimeout(() => resolve('Done'), 5000)
);

try {
  await withTimeout(slowOperation, 2000);
} catch (error) {
  console.log(error.message); // "Operation timed out"
}
```

---

## Exercise 5: Sequential vs Parallel (Medium)

Implement both sequential and parallel execution patterns:

```javascript
const urls = [
  '/api/users',
  '/api/posts',
  '/api/comments'
];

// Sequential: One after another
async function fetchSequential(urls) {
  // Your implementation
}

// Parallel: All at once
async function fetchParallel(urls) {
  // Your implementation
}

// Test performance
const start1 = Date.now();
await fetchSequential(urls);
const time1 = Date.now() - start1;

const start2 = Date.now();
await fetchParallel(urls);
const time2 = Date.now() - start2;

console.log(`Sequential: ${time1}ms, Parallel: ${time2}ms`);
console.assert(time2 < time1); // Parallel should be faster
```

---

## Exercise 6: Cache with Expiration (Hard)

Create an async cache that stores results with expiration:

```javascript
class AsyncCache {
  constructor(ttl = 60000) {
    this.ttl = ttl;
    // Your implementation
  }

  async get(key, fetchFn) {
    // If cached and not expired, return cached value
    // Otherwise, call fetchFn, cache result, and return
  }

  clear() {
    // Clear all cached values
  }
}

// Usage:
const cache = new AsyncCache(5000); // 5 second TTL

const data1 = await cache.get('user:1', () => fetchUser(1));
const data2 = await cache.get('user:1', () => fetchUser(1)); // From cache, doesn't call fetchUser

await delay(6000);
const data3 = await cache.get('user:1', () => fetchUser(1)); // Expired, fetches again
```

---

## Exercise 7: Debounced Async Function (Hard)

Create a `debounceAsync(fn, delay)` that debounces an async function:

```javascript
const search = debounceAsync(async (query) => {
  const results = await fetch(`/api/search?q=${query}`);
  return results;
}, 300);

// Rapid calls
search('a'); // Cancelled
search('ab'); // Cancelled
search('abc'); // This one executes after 300ms
```

**Requirements:**
- Cancel previous pending calls
- Return promise that resolves with result
- Handle errors properly

---

## Exercise 8: Queue with Priorities (Hard)

Implement a priority queue for async tasks:

```javascript
class PriorityQueue {
  constructor(concurrency = 1) {
    // Your implementation
  }

  async add(task, priority = 0) {
    // Add task with priority (higher = more important)
    // Return promise that resolves when task completes
  }
}

// Usage:
const queue = new PriorityQueue(2);

queue.add(async () => {
  console.log('Low priority');
  await delay(100);
}, 0);

queue.add(async () => {
  console.log('High priority');
  await delay(100);
}, 10);

// Output: "High priority" executes first
```

---

## Exercise 9: Async Iterator (Hard)

Create an async iterator for paginated API:

```javascript
class PaginatedAPI {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async *[Symbol.asyncIterator]() {
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await fetch(`${this.baseUrl}?page=${page}`);
      const data = await response.json();

      for (const item of data.items) {
        yield item;
      }

      hasMore = data.hasMore;
      page++;
    }
  }
}

// Usage:
const api = new PaginatedAPI('/api/items');

for await (const item of api) {
  console.log(item);
  // Automatically fetches next page when needed
}
```

---

## Bonus Challenge: Race with Index

Create a `Promise.raceWithIndex()` that returns both the value and the index of the winning promise:

```javascript
function raceWithIndex(promises) {
  // Your implementation
}

const promises = [
  delay(300).then(() => 'slow'),
  delay(100).then(() => 'fast'),
  delay(200).then(() => 'medium')
];

const { value, index } = await raceWithIndex(promises);
console.log(value); // 'fast'
console.log(index); // 1
```

---

## Submission Guidelines

1. Create `async-patterns-solutions.js`
2. Implement all exercises
3. Add comprehensive tests
4. Include error handling
5. Add comments explaining async behavior

**Time Estimate:** 3-4 hours
