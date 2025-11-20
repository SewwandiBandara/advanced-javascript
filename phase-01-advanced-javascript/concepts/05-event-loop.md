# Event Loop Deep Dive

## Overview

The Event Loop is the heart of JavaScript's asynchronous execution model. Understanding it is crucial for writing efficient, non-blocking code and debugging timing-related issues.

---

## Table of Contents

1. [JavaScript Runtime Architecture](#javascript-runtime-architecture)
2. [The Call Stack](#the-call-stack)
3. [Task Queues](#task-queues)
4. [Event Loop Mechanism](#event-loop-mechanism)
5. [Microtasks vs Macrotasks](#microtasks-vs-macrotasks)
6. [Common Patterns and Pitfalls](#common-patterns-and-pitfalls)
7. [Browser vs Node.js Event Loop](#browser-vs-nodejs-event-loop)

---

## JavaScript Runtime Architecture

### Core Components

```
┌───────────────────────────┐
│     JavaScript Engine     │
│  ┌─────────────────────┐  │
│  │    Call Stack       │  │
│  └─────────────────────┘  │
│  ┌─────────────────────┐  │
│  │       Heap          │  │
│  └─────────────────────┘  │
└───────────────────────────┘
           │
           ▼
┌───────────────────────────┐
│      Web APIs / C++       │
│  - setTimeout             │
│  - fetch                  │
│  - DOM APIs               │
└───────────────────────────┘
           │
           ▼
┌───────────────────────────┐
│     Callback Queues       │
│  ┌─────────────────────┐  │
│  │  Microtask Queue    │  │
│  └─────────────────────┘  │
│  ┌─────────────────────┐  │
│  │  Macrotask Queue    │  │
│  └─────────────────────┘  │
└───────────────────────────┘
           │
           ▼
     ┌─────────────┐
     │ Event Loop  │
     └─────────────┘
```

---

## The Call Stack

### How the Call Stack Works

The call stack is a LIFO (Last In, First Out) data structure that tracks function execution.

```javascript
function first() {
  console.log('First function');
  second();
  console.log('First function again');
}

function second() {
  console.log('Second function');
  third();
  console.log('Second function again');
}

function third() {
  console.log('Third function');
}

first();

/*
Call Stack Visualization:

1. first() pushed
   [first]

2. console.log('First function') executed
   [first]

3. second() pushed
   [second, first]

4. console.log('Second function') executed
   [second, first]

5. third() pushed
   [third, second, first]

6. console.log('Third function') executed
   [third, second, first]

7. third() popped
   [second, first]

8. console.log('Second function again') executed
   [second, first]

9. second() popped
   [first]

10. console.log('First function again') executed
    [first]

11. first() popped
    []
*/
```

### Stack Overflow

```javascript
// Infinite recursion causes stack overflow
function recursiveFunction() {
  recursiveFunction();
}

// recursiveFunction(); // ❌ RangeError: Maximum call stack size exceeded

// Safe recursion with base case
function safeRecursion(n) {
  if (n <= 0) return; // Base case
  console.log(n);
  safeRecursion(n - 1);
}

safeRecursion(5); // ✅ Prints 5, 4, 3, 2, 1
```

---

## Task Queues

### Microtask Queue

**Microtasks** are executed BEFORE the next macrotask:

- Promise callbacks (`.then`, `.catch`, `.finally`)
- `queueMicrotask()`
- `MutationObserver` callbacks
- `process.nextTick()` in Node.js

```javascript
console.log('Script start');

Promise.resolve()
  .then(() => console.log('Promise 1'))
  .then(() => console.log('Promise 2'));

queueMicrotask(() => console.log('Microtask'));

console.log('Script end');

/*
Output:
Script start
Script end
Promise 1
Microtask
Promise 2

Explanation:
1. Synchronous code runs first (Script start, Script end)
2. All microtasks run before next macrotask
3. Promises and queueMicrotask are in microtask queue
*/
```

### Macrotask Queue (Task Queue)

**Macrotasks** run one at a time, with microtasks in between:

- `setTimeout` / `setInterval`
- `setImmediate` (Node.js)
- I/O operations
- UI rendering
- `requestAnimationFrame` (browser)

```javascript
console.log('Start');

setTimeout(() => console.log('Timeout 1'), 0);
setTimeout(() => console.log('Timeout 2'), 0);

Promise.resolve().then(() => console.log('Promise'));

console.log('End');

/*
Output:
Start
End
Promise
Timeout 1
Timeout 2

Explanation:
1. Synchronous code first (Start, End)
2. Microtasks next (Promise)
3. Macrotasks last (Timeouts)
*/
```

---

## Event Loop Mechanism

### Event Loop Algorithm

```
while (eventLoop.waitForTask()) {
  const task = eventLoop.getNextTask();
  execute(task);

  while (microtaskQueue.hasTasks()) {
    const microtask = microtaskQueue.getNextMicrotask();
    execute(microtask);
  }

  if (shouldRender()) {
    render();
  }
}
```

### Visual Example

```javascript
console.log('1: Sync');

setTimeout(() => {
  console.log('2: Timeout');

  Promise.resolve().then(() => {
    console.log('3: Promise in Timeout');
  });
}, 0);

Promise.resolve()
  .then(() => {
    console.log('4: Promise 1');
    setTimeout(() => console.log('5: Timeout in Promise'), 0);
  })
  .then(() => console.log('6: Promise 2'));

console.log('7: Sync End');

/*
Output Order:
1: Sync
7: Sync End
4: Promise 1
6: Promise 2
2: Timeout
3: Promise in Timeout
5: Timeout in Promise

Step-by-step:
1. Execute sync code: log "1: Sync"
2. Register setTimeout (macrotask queue)
3. Register Promise chain (microtask queue)
4. Execute sync code: log "7: Sync End"
5. Call stack empty → process microtasks
6. Execute Promise 1: log "4: Promise 1", register setTimeout
7. Execute Promise 2: log "6: Promise 2"
8. Microtask queue empty → process macrotask
9. Execute first setTimeout: log "2: Timeout", register Promise
10. New microtask → execute immediately: log "3: Promise in Timeout"
11. Process next macrotask: log "5: Timeout in Promise"
*/
```

---

## Microtasks vs Macrotasks

### Key Differences

| Feature | Microtasks | Macrotasks |
|---------|------------|------------|
| **Examples** | Promises, queueMicrotask | setTimeout, setInterval |
| **Execution** | All at once (queue drains) | One per loop iteration |
| **Priority** | Higher (before macrotasks) | Lower (after microtasks) |
| **Timing** | As soon as call stack is clear | Next iteration of event loop |

### Practical Example

```javascript
// Microtask Example: All promises execute before timeout
console.log('Start');

setTimeout(() => console.log('Timeout'), 0);

for (let i = 0; i < 3; i++) {
  Promise.resolve().then(() => console.log(`Promise ${i}`));
}

console.log('End');

/*
Output:
Start
End
Promise 0
Promise 1
Promise 2
Timeout

All promises (microtasks) execute before timeout (macrotask)
*/
```

### Microtask Queue Starvation

```javascript
// DANGER: Infinite microtasks block macrotasks
function recursiveMicrotask() {
  Promise.resolve().then(recursiveMicrotask);
}

// recursiveMicrotask(); // ❌ Blocks event loop forever!

// Safe alternative: Use setTimeout to allow other tasks
function safeRecursive(count = 0) {
  if (count >= 1000) return;

  setTimeout(() => safeRecursive(count + 1), 0);
}

safeRecursive(); // ✅ Allows event loop to process other tasks
```

### setTimeout(fn, 0) vs queueMicrotask

```javascript
console.log('1');

setTimeout(() => console.log('2: setTimeout'), 0);

queueMicrotask(() => console.log('3: queueMicrotask'));

Promise.resolve().then(() => console.log('4: Promise'));

console.log('5');

/*
Output:
1
5
3: queueMicrotask
4: Promise
2: setTimeout

Microtasks (queueMicrotask, Promise) execute before setTimeout
*/
```

---

## Common Patterns and Pitfalls

### Pattern 1: Async/Await and Event Loop

```javascript
async function fetchData() {
  console.log('1: Start fetching');

  const data = await fetch('/api/data'); // Microtask when resolved
  console.log('2: Data received');

  const json = await data.json(); // Another microtask
  console.log('3: JSON parsed');

  return json;
}

console.log('4: Before fetch');
fetchData().then(() => console.log('5: After fetch'));
console.log('6: After call');

/*
Output:
4: Before fetch
1: Start fetching
6: After call
2: Data received
3: JSON parsed
5: After fetch
*/
```

### Pattern 2: Promise Chain Order

```javascript
Promise.resolve()
  .then(() => {
    console.log('Promise 1');
    return Promise.resolve();
  })
  .then(() => console.log('Promise 2')); // Waits for inner promise

Promise.resolve()
  .then(() => {
    console.log('Promise 3');
    // No return
  })
  .then(() => console.log('Promise 4')); // Executes immediately

/*
Output:
Promise 1
Promise 3
Promise 4
Promise 2

Promise 2 waits because of returned promise
Promise 4 doesn't wait (no returned promise)
*/
```

### Pattern 3: Event Loop and Animation

```javascript
// BAD: Blocks rendering
function heavyComputation() {
  const start = Date.now();
  while (Date.now() - start < 1000) {
    // Blocks for 1 second
  }
  console.log('Done');
}

// GOOD: Break into chunks
function heavyComputationAsync(remainingWork, callback) {
  const workChunk = 10; // Process 10ms at a time

  const startTime = Date.now();
  while (Date.now() - startTime < workChunk && remainingWork > 0) {
    // Do work
    remainingWork--;
  }

  if (remainingWork > 0) {
    setTimeout(() => heavyComputationAsync(remainingWork, callback), 0);
  } else {
    callback();
  }
}

// Even better: Use Web Worker for heavy computation
```

### Pitfall 1: setTimeout Minimum Delay

```javascript
// setTimeout has a minimum delay (~4ms in browsers)
const start = Date.now();

setTimeout(() => {
  const delay = Date.now() - start;
  console.log(`Actual delay: ${delay}ms`); // ~4ms, not 0ms
}, 0);
```

### Pitfall 2: Nested Timeouts

```javascript
// Each nesting level adds ~4ms delay
setTimeout(() => {
  console.log('First');
  setTimeout(() => {
    console.log('Second');
    setTimeout(() => {
      console.log('Third');
    }, 0);
  }, 0);
}, 0);

// Better: Use Promises or async/await
async function sequential() {
  console.log('First');
  await delay(0);
  console.log('Second');
  await delay(0);
  console.log('Third');
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```

### Pitfall 3: Event Loop Blocking

```javascript
// BAD: Blocks UI
function processLargeArray(arr) {
  return arr.map(x => expensiveOperation(x));
}

// GOOD: Process in chunks
async function processLargeArrayAsync(arr) {
  const results = [];
  const chunkSize = 100;

  for (let i = 0; i < arr.length; i += chunkSize) {
    const chunk = arr.slice(i, i + chunkSize);
    results.push(...chunk.map(x => expensiveOperation(x)));

    // Yield to event loop
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  return results;
}
```

---

## Browser vs Node.js Event Loop

### Browser Event Loop

```javascript
// Browser-specific: requestAnimationFrame
console.log('Start');

setTimeout(() => console.log('Timeout'), 0);

requestAnimationFrame(() => console.log('RAF'));

Promise.resolve().then(() => console.log('Promise'));

console.log('End');

/*
Output (Browser):
Start
End
Promise
RAF (before next paint)
Timeout
*/
```

### Node.js Event Loop Phases

```
   ┌───────────────────────────┐
┌─>│           timers          │ (setTimeout, setInterval)
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │     pending callbacks     │ (I/O callbacks)
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │       idle, prepare       │ (internal)
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │           poll            │ (retrieve I/O events)
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │           check           │ (setImmediate)
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
└──┤      close callbacks      │
   └───────────────────────────┘
```

```javascript
// Node.js-specific: process.nextTick and setImmediate
console.log('Start');

setTimeout(() => console.log('Timeout'), 0);

setImmediate(() => console.log('Immediate'));

process.nextTick(() => console.log('NextTick'));

Promise.resolve().then(() => console.log('Promise'));

console.log('End');

/*
Output (Node.js):
Start
End
NextTick (highest priority)
Promise
Timeout
Immediate
*/
```

---

## Debugging Event Loop Issues

### Visualizing Execution Order

```javascript
function logWithStack(message) {
  console.log(`${message} - Stack: ${new Error().stack.split('\n')[2]}`);
}

logWithStack('Sync 1');

setTimeout(() => logWithStack('Timeout 1'), 0);

Promise.resolve()
  .then(() => logWithStack('Promise 1'))
  .then(() => logWithStack('Promise 2'));

queueMicrotask(() => logWithStack('Microtask 1'));

logWithStack('Sync 2');
```

### Using Performance API

```javascript
// Measure task duration
performance.mark('task-start');

setTimeout(() => {
  performance.mark('task-end');
  performance.measure('task-duration', 'task-start', 'task-end');

  const measure = performance.getEntriesByName('task-duration')[0];
  console.log(`Task took: ${measure.duration}ms`);
}, 100);
```

---

## Best Practices

1. **Prefer Microtasks for Priority Work**
   ```javascript
   // Use promises for high-priority callbacks
   queueMicrotask(() => criticalUpdate());
   ```

2. **Avoid Blocking the Event Loop**
   ```javascript
   // Break long tasks into chunks
   async function processData(data) {
     for (let i = 0; i < data.length; i += 100) {
       processChunk(data.slice(i, i + 100));
       await new Promise(resolve => setTimeout(resolve, 0));
     }
   }
   ```

3. **Use async/await for Readability**
   ```javascript
   // Clearer than promise chains
   async function fetchUserData(userId) {
     const user = await fetchUser(userId);
     const posts = await fetchPosts(user.id);
     return { user, posts };
   }
   ```

4. **Understand Execution Order**
   ```javascript
   // Know the difference between immediate and deferred execution
   Promise.resolve().then(() => console.log('Microtask'));
   setTimeout(() => console.log('Macrotask'), 0);
   ```

---

## Resources

- [Jake Archibald: Event Loop Explained](https://www.youtube.com/watch?v=cCOL7MC4Pl0)
- [MDN: Event Loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/EventLoop)
- [Node.js Event Loop](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)
- [Event Loop Visualizer](http://latentflip.com/loupe/)

---

**Next:** [Functional Programming Patterns](./06-functional-programming.md)
