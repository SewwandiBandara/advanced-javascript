# Exercises: Event Loop Deep Dive

## Exercise 1: Predict the Output (Easy)

Predict the output order of this code:

```javascript
console.log('1');

setTimeout(() => console.log('2'), 0);

Promise.resolve().then(() => console.log('3'));

console.log('4');
```

**Task:** Explain why this is the output order and which queue each callback goes to.

---

## Exercise 2: Microtasks vs Macrotasks (Easy)

Complete this code to understand task queues:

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
```

**Task:** Draw the execution timeline showing call stack, microtask queue, and macrotask queue.

---

## Exercise 3: Event Loop Visualization (Medium)

Create a function that visualizes event loop execution:

```javascript
function visualizeEventLoop(code) {
  // Track execution order
  const log = [];

  // Wrap console.log
  const originalLog = console.log;
  console.log = (...args) => {
    log.push({ time: Date.now(), message: args.join(' ') });
    originalLog(...args);
  };

  // Execute code
  eval(code);

  // Restore console.log
  console.log = originalLog;

  return log;
}

// Test
const code = `
  console.log('Sync 1');
  setTimeout(() => console.log('Macro 1'), 0);
  Promise.resolve().then(() => console.log('Micro 1'));
  console.log('Sync 2');
`;

const timeline = visualizeEventLoop(code);
console.table(timeline);
```

---

## Exercise 4: Task Queue Ordering (Medium)

Implement a function that demonstrates task queue behavior:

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

  await new Promise(resolve => setTimeout(resolve, 10));

  return events;
}

// Expected order: All microtasks before macrotasks
demonstrateQueues().then(events => {
  console.log(events);
  // ['queueMicrotask 1', 'queueMicrotask 2', 'Promise 1', 'Promise 2', 'setTimeout 1', 'setTimeout 2']
});
```

---

## Exercise 5: Avoid Blocking (Medium)

Refactor blocking code to non-blocking:

```javascript
// BLOCKING: Freezes UI for 3 seconds
function processLargeArray(arr) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    result.push(expensiveOperation(arr[i]));
  }
  return result;
}

// Task: Make it non-blocking
async function processLargeArrayNonBlocking(arr) {
  // Process in chunks, yielding to event loop between chunks
}

// Test
const largeArray = Array.from({ length: 10000 }, (_, i) => i);

const start = Date.now();
const result = await processLargeArrayNonBlocking(largeArray);
const duration = Date.now() - start;

console.log('Processed', result.length, 'items in', duration, 'ms');
// UI should remain responsive during processing
```

---

## Exercise 6: Custom Scheduler (Hard)

Implement a task scheduler that respects the event loop:

```javascript
class TaskScheduler {
  constructor() {
    this.queue = [];
    this.running = false;
  }

  addTask(fn, priority = 0) {
    // Add task to queue based on priority
    // Higher priority runs first
  }

  async run() {
    // Process tasks one at a time
    // Yield to event loop between tasks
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

## Bonus Challenge: requestIdleCallback Polyfill

Implement a simplified version of requestIdleCallback:

```javascript
function requestIdleCallback(callback, options = {}) {
  const timeout = options.timeout || 1000;
  const start = Date.now();

  function check() {
    // Check if there's idle time
    // Call callback with deadline object
  }

  // Your implementation
}

// Usage:
requestIdleCallback((deadline) => {
  while (deadline.timeRemaining() > 0 && tasksLeft()) {
    doWork();
  }
}, { timeout: 2000 });
```

---

## Submission Guidelines

1. Create `event-loop-solutions.js`
2. Include timeline diagrams for execution order
3. Add performance comparisons
4. Explain microtask vs macrotask behavior

**Time Estimate:** 2-3 hours
