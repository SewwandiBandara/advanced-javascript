# Solutions: Memory Management & Performance

## Exercise 1 Solution: Memory Leak Fixes

```javascript
// LEAK 1 FIX: Event listeners
class Component {
  constructor() {
    this.data = new Array(1000000);
    this.handleClick = this.handleClick.bind(this);
  }

  mount() {
    document.addEventListener('click', this.handleClick);
  }

  unmount() {
    document.removeEventListener('click', this.handleClick);
    this.data = null; // Clear reference
  }

  handleClick() {
    console.log(this.data.length);
  }
}

// LEAK 2 FIX: Timers
function startPolling() {
  const intervalId = setInterval(() => {
    fetch('/api/data');
  }, 1000);

  // Return cleanup function
  return () => clearInterval(intervalId);
}

// Usage
const stopPolling = startPolling();
// Later: stopPolling();

// LEAK 3 FIX: Global variables
function processData() {
  const tempData = new Array(1000000).fill('data');
  // Process data...
  return processedData; // Don't store in global scope
}
```

**Explanation:**
- **Leak 1**: Event listeners weren't removed, holding reference to component
- **Leak 2**: Interval never cleared, continues fetching forever
- **Leak 3**: Global variable prevents garbage collection

---

## Exercise 2 Solution: Object Pooling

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
  constructor(initialSize = 100) {
    this.pool = [];
    this.active = [];

    // Pre-allocate particles
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(new Particle());
    }
  }

  acquire() {
    if (this.pool.length > 0) {
      const particle = this.pool.pop();
      this.active.push(particle);
      return particle;
    }

    // Create new if pool is empty
    const particle = new Particle();
    this.active.push(particle);
    return particle;
  }

  release(particle) {
    const index = this.active.indexOf(particle);
    if (index > -1) {
      this.active.splice(index, 1);
      particle.reset(0, 0);
      this.pool.push(particle);
    }
  }

  available() {
    return this.pool.length;
  }

  activeCount() {
    return this.active.length;
  }
}

// Test
const pool = new ParticlePool();
const particles = [];

for (let i = 0; i < 1000; i++) {
  particles.push(pool.acquire());
}

particles.forEach(p => pool.release(p));
console.assert(pool.available() === 1000);
console.assert(pool.activeCount() === 0);
```

---

## Exercise 3 Solution: Memoization

```javascript
function memoize(fn) {
  const cache = new Map();

  return function(...args) {
    const key = JSON.stringify(args);

    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

// Fibonacci without memo
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Fibonacci with memo
const memoFib = memoize(function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
});

// Benchmark
console.time('Without memo');
fibonacci(35);
console.timeEnd('Without memo'); // ~100ms

console.time('With memo (first)');
memoFib(35);
console.timeEnd('With memo (first)'); // ~50ms

console.time('With memo (cached)');
memoFib(35);
console.timeEnd('With memo (cached)'); // <1ms
```

---

## Exercise 4 Solution: Debounce & Throttle

```javascript
function debounce(fn, delay) {
  let timeoutId;

  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

function throttle(fn, limit) {
  let inThrottle;

  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

// Test debounce
let debounceCount = 0;
const debouncedFn = debounce(() => debounceCount++, 100);

for (let i = 0; i < 10; i++) {
  debouncedFn();
}

setTimeout(() => {
  console.assert(debounceCount === 1);
}, 200);

// Test throttle
let throttleCount = 0;
const throttledFn = throttle(() => throttleCount++, 100);

const interval = setInterval(() => {
  throttledFn();
}, 10);

setTimeout(() => {
  clearInterval(interval);
  console.assert(throttleCount >= 1 && throttleCount <= 3);
}, 250);
```

---

## Exercise 5 Solution: WeakMap for Private Data

```javascript
const privateData = new WeakMap();

class SecureUser {
  constructor(username, password) {
    this.username = username;
    privateData.set(this, { password });
  }

  authenticate(password) {
    const data = privateData.get(this);
    return data.password === password;
  }

  changePassword(oldPassword, newPassword) {
    if (!this.authenticate(oldPassword)) {
      throw new Error('Invalid old password');
    }

    const data = privateData.get(this);
    data.password = newPassword;
  }

  // No way to access password from outside
}

// Test
const user = new SecureUser('alice', 'secret123');
console.assert(user.password === undefined);
console.assert(user.authenticate('secret123') === true);
console.assert(user.authenticate('wrong') === false);

user.changePassword('secret123', 'newpass456');
console.assert(user.authenticate('newpass456') === true);
```

---

## Exercise 6 Solution: Performance Profiler

```javascript
class Profiler {
  static measurements = new Map();

  static start(label) {
    this.measurements.set(label, {
      startTime: performance.now(),
      endTime: null,
      duration: null
    });
  }

  static end(label) {
    const measurement = this.measurements.get(label);
    if (!measurement) {
      console.error(`No measurement found for: ${label}`);
      return;
    }

    measurement.endTime = performance.now();
    measurement.duration = measurement.endTime - measurement.startTime;

    console.log(`${label}: ${measurement.duration.toFixed(2)}ms`);
    return measurement.duration;
  }

  static async measure(label, fn) {
    const startTime = performance.now();

    try {
      const result = await fn();
      const duration = performance.now() - startTime;

      this.measurements.set(label, {
        startTime,
        endTime: performance.now(),
        duration
      });

      return { result, duration };
    } catch (error) {
      const duration = performance.now() - startTime;
      throw error;
    }
  }

  static report() {
    console.log('\n=== Performance Report ===');

    const sorted = Array.from(this.measurements.entries())
      .sort((a, b) => b[1].duration - a[1].duration);

    sorted.forEach(([label, data]) => {
      console.log(`${label}: ${data.duration.toFixed(2)}ms`);
    });

    const total = sorted.reduce((sum, [, data]) => sum + data.duration, 0);
    console.log(`\nTotal: ${total.toFixed(2)}ms`);
    console.log('========================\n');
  }

  static clear() {
    this.measurements.clear();
  }
}

// Usage
Profiler.start('operation1');
// ... code ...
Profiler.end('operation1');

const { result, duration } = await Profiler.measure('async-op', async () => {
  await fetch('/api/data');
  return 'done';
});

Profiler.report();
// Output:
// operation1: 45.20ms
// async-op: 123.80ms
//
// Total: 169.00ms
```

---

## Performance Tips

1. **Use Object Pooling** for frequently created/destroyed objects
2. **Implement Memoization** for expensive pure functions
3. **Debounce** high-frequency events (scroll, resize, input)
4. **Throttle** repeated actions (API calls, animations)
5. **Profile First** before optimizing
6. **Clean Up** event listeners, timers, and references
