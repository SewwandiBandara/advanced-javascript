# Solutions: Event Loop Deep Dive

## Exercise 1 Solution: Predict Output

```javascript
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');

// Output:
// 1
// 4
// 3
// 2
```

**Explanation:**
1. **'1'** - Synchronous, executes immediately
2. **'4'** - Synchronous, executes immediately
3. **'3'** - Microtask (Promise), executes after sync code
4. **'2'** - Macrotask (setTimeout), executes after microtasks

**Queue Processing:**
- Call stack: console.log('1'), console.log('4')
- Microtask queue: Promise callback
- Macrotask queue: setTimeout callback

---

## Exercise 2 Solution: Execution Timeline

```javascript
console.log('Start');

setTimeout(() => {
  console.log('Timeout 1');
  Promise.resolve().then(() => console.log('Promise in Timeout 1'));
}, 0);

Promise.resolve()
  .then(() => {
    console.log('Promise 1');
    setTimeout(() => console.log('Timeout in Promise 1'), 0);
  })
  .then(() => console.log('Promise 2'));

console.log('End');

// Output:
// Start
// End
// Promise 1
// Promise 2
// Timeout 1
// Promise in Timeout 1
// Timeout in Promise 1
```

**Timeline:**
```
Call Stack          Microtask Queue           Macrotask Queue
-----------         ---------------           ---------------
console.log('Start')
setTimeout()                                  → Timeout 1
Promise chain       → Promise 1, Promise 2
console.log('End')
[EMPTY]
                    ← Promise 1 executes
                      setTimeout()                            → Timeout in Promise 1
                    ← Promise 2 executes
[EMPTY]
                                              ← Timeout 1 executes
                    → Promise in Timeout 1
                    ← Promise in Timeout 1 executes
[EMPTY]
                                              ← Timeout in Promise 1 executes
```

---

## Exercise 3 Solution: visualizeEventLoop()

```javascript
function visualizeEventLoop(code) {
  const log = [];
  const originalLog = console.log;
  const startTime = Date.now();

  console.log = (...args) => {
    log.push({
      time: Date.now() - startTime,
      message: args.join(' '),
      type: 'log'
    });
    originalLog(...args);
  };

  try {
    eval(code);

    // Wait for async operations
    setTimeout(() => {
      console.log = originalLog;
      console.table(log);
    }, 1000);
  } catch (error) {
    console.log = originalLog;
    console.error('Error:', error);
  }

  return log;
}

// Test
const code = `
  console.log('Sync 1');
  setTimeout(() => console.log('Macro 1'), 0);
  Promise.resolve().then(() => console.log('Micro 1'));
  console.log('Sync 2');
`;

visualizeEventLoop(code);
```

---

## Exercise 4 Solution: demonstrateQueues()

```javascript
async function demonstrateQueues() {
  const events = [];

  // Add various async operations
  setTimeout(() => events.push('setTimeout 1'), 0);
  setTimeout(() => events.push('setTimeout 2'), 0);

  queueMicrotask(() => events.push('queueMicrotask 1'));
  queueMicrotask(() => events.push('queueMicrotask 2'));

  Promise.resolve().then(() => events.push('Promise 1'));
  Promise.resolve().then(() => events.push('Promise 2'));

  // Wait for all to complete
  await new Promise(resolve => setTimeout(resolve, 10));

  return events;
}

// Expected order
const result = await demonstrateQueues();
console.log(result);
// ['queueMicrotask 1', 'queueMicrotask 2', 'Promise 1', 'Promise 2', 'setTimeout 1', 'setTimeout 2']

console.assert(result[0] === 'queueMicrotask 1');
console.assert(result[result.length - 1] === 'setTimeout 2');
```

---

## Exercise 5 Solution: Non-Blocking Processing

```javascript
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Blocking version (bad)
function processLargeArray(arr) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    result.push(expensiveOperation(arr[i]));
  }
  return result;
}

// Non-blocking version (good)
async function processLargeArrayNonBlocking(arr, chunkSize = 100) {
  const result = [];

  for (let i = 0; i < arr.length; i += chunkSize) {
    const chunk = arr.slice(i, i + chunkSize);

    // Process chunk
    for (const item of chunk) {
      result.push(expensiveOperation(item));
    }

    // Yield to event loop
    await delay(0);

    // Optional: Report progress
    if (i % 1000 === 0) {
      console.log(`Processed ${i}/${arr.length} items`);
    }
  }

  return result;
}

// Helper
function expensiveOperation(x) {
  return x * x;
}

// Test
const largeArray = Array.from({ length: 10000 }, (_, i) => i);

const start = Date.now();
const result = await processLargeArrayNonBlocking(largeArray);
const duration = Date.now() - start;

console.log('Processed', result.length, 'items in', duration, 'ms');
console.assert(result.length === 10000);
```

---

## Exercise 6 Solution: Task Scheduler

```javascript
class TaskScheduler {
  constructor() {
    this.queue = [];
    this.running = false;
  }

  addTask(fn, priority = 0) {
    this.queue.push({ fn, priority });
    // Sort by priority (higher first)
    this.queue.sort((a, b) => b.priority - a.priority);
  }

  async run() {
    if (this.running) return;
    this.running = true;

    while (this.queue.length > 0) {
      const { fn } = this.queue.shift();

      try {
        await fn();
      } catch (error) {
        console.error('Task error:', error);
      }

      // Yield to event loop
      await new Promise(resolve => setTimeout(resolve, 0));
    }

    this.running = false;
  }
}

// Test
const scheduler = new TaskScheduler();

scheduler.addTask(async () => {
  console.log('Task 1 (priority 0)');
  await delay(100);
}, 0);

scheduler.addTask(async () => {
  console.log('Task 2 (priority 10)');
  await delay(100);
}, 10);

scheduler.addTask(async () => {
  console.log('Task 3 (priority 5)');
  await delay(100);
}, 5);

await scheduler.run();
// Output: Task 2, Task 3, Task 1
```

---

## Bonus Solution: requestIdleCallback Polyfill

```javascript
function requestIdleCallback(callback, options = {}) {
  const timeout = options.timeout || 1000;
  const start = Date.now();

  const timeoutId = setTimeout(() => {
    callback({
      didTimeout: true,
      timeRemaining() {
        return 0;
      }
    });
  }, timeout);

  const checkIdle = () => {
    const now = Date.now();
    const elapsed = now - start;

    if (elapsed < timeout) {
      // Simulate idle time check
      const deadline = {
        didTimeout: false,
        timeRemaining() {
          // Assume we have 16ms per frame, use remaining time
          return Math.max(0, 16 - (Date.now() - now));
        }
      };

      callback(deadline);
      clearTimeout(timeoutId);
    }
  };

  setTimeout(checkIdle, 0);
}

// Usage
requestIdleCallback((deadline) => {
  console.log('Idle time:', deadline.timeRemaining());

  while (deadline.timeRemaining() > 0 && tasksLeft()) {
    doWork();
  }
}, { timeout: 2000 });

function tasksLeft() {
  return Math.random() > 0.5;
}

function doWork() {
  console.log('Doing work...');
}
```

---

## Key Takeaways

1. **Microtasks** execute before macrotasks
2. **All microtasks** run before the next macrotask
3. **setTimeout(fn, 0)** doesn't execute immediately
4. **Promise callbacks** are microtasks
5. **Event loop** processes one macrotask at a time
6. **Yield to event loop** with `await delay(0)` for long operations
