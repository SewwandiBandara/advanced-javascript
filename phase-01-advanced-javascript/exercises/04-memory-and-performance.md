# Exercises: Memory Management & Performance

## Exercise 1: Identify Memory Leaks (Easy)

Identify and fix memory leaks in the following code:

```javascript
// Leak 1: Event listeners
class Component {
  constructor() {
    this.data = new Array(1000000);
    document.addEventListener('click', () => {
      console.log(this.data.length);
    });
  }
}

// Leak 2: Timers
function startPolling() {
  setInterval(() => {
    fetch('/api/data');
  }, 1000);
}

// Leak 3: Global variables
function processData() {
  window.tempData = new Array(1000000).fill('data');
  // Process data...
}
```

**Task:** Fix each leak and explain why it occurs.

---

## Exercise 2: Object Pooling (Medium)

Implement an object pool for a particle system:

```javascript
class Particle {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.life = 1;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = Math.random() * 2 - 1;
    this.vy = Math.random() * 2 - 1;
    this.life = 1;
  }
}

class ParticlePool {
  // Implement object pooling
  // Methods: acquire(), release(particle)
}

// Test: Create 1000 particles, reuse them
const pool = new ParticlePool();
const particles = [];

for (let i = 0; i < 1000; i++) {
  particles.push(pool.acquire());
}

particles.forEach(p => pool.release(p));
console.assert(pool.available() === 1000);
```

---

## Exercise 3: Memoization Performance (Medium)

Compare performance with and without memoization:

```javascript
// Expensive function
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Task 1: Implement memoization
function memoize(fn) {
  // Your implementation
}

const memoFib = memoize(fibonacci);

// Task 2: Benchmark performance
console.time('Without memo');
fibonacci(35);
console.timeEnd('Without memo');

console.time('With memo');
memoFib(35);
memoFib(35); // Should be instant
console.timeEnd('With memo');
```

---

## Exercise 4: Debounce & Throttle (Medium)

Implement both debounce and throttle:

```javascript
function debounce(fn, delay) {
  // Execute after silence period
}

function throttle(fn, limit) {
  // Execute at most once per time period
}

// Test debounce
let debounceCount = 0;
const debouncedFn = debounce(() => debounceCount++, 100);

for (let i = 0; i < 10; i++) {
  debouncedFn();
}

setTimeout(() => {
  console.assert(debounceCount === 1); // Only called once
}, 200);

// Test throttle
let throttleCount = 0;
const throttledFn = throttle(() => throttleCount++, 100);

for (let i = 0; i < 10; i++) {
  throttledFn();
}

setTimeout(() => {
  console.assert(throttleCount >= 1 && throttleCount <= 2);
}, 200);
```

---

## Exercise 5: WeakMap for Private Data (Medium)

Use WeakMap to create truly private data:

```javascript
const privateData = new WeakMap();

class SecureUser {
  constructor(username, password) {
    // Store password in WeakMap
    // Make it impossible to access from outside
  }

  authenticate(password) {
    // Check against stored password
  }

  changePassword(oldPassword, newPassword) {
    // Verify old password and update
  }
}

// Test
const user = new SecureUser('alice', 'secret123');
console.assert(user.password === undefined); // No direct access
console.assert(user.authenticate('secret123') === true);
console.assert(user.authenticate('wrong') === false);
```

---

## Exercise 6: Performance Profiling (Hard)

Create a performance profiler:

```javascript
class Profiler {
  static start(label) {
    // Start timing
  }

  static end(label) {
    // End timing and log duration
  }

  static measure(label, fn) {
    // Measure function execution time
    // Return both result and duration
  }

  static report() {
    // Print summary of all measurements
  }
}

// Usage:
Profiler.start('operation1');
// ... code ...
Profiler.end('operation1');

const { result, duration } = await Profiler.measure('async-op', async () => {
  await fetch('/api/data');
});

Profiler.report();
// Output:
// operation1: 45.2ms
// async-op: 123.8ms
```

---

## Submission Guidelines

1. Create `memory-performance-solutions.js`
2. Fix all memory leaks
3. Implement performance optimizations
4. Add benchmarks to prove improvements

**Time Estimate:** 2-3 hours
