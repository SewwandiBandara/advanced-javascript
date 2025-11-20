# Memory Management & Performance Optimization

## Overview

Understanding memory management and performance optimization is crucial for building efficient JavaScript applications. This guide covers garbage collection, memory leaks, profiling techniques, and optimization strategies.

---

## Table of Contents

1. [JavaScript Memory Model](#javascript-memory-model)
2. [Garbage Collection](#garbage-collection)
3. [Memory Leaks](#memory-leaks)
4. [Performance Profiling](#performance-profiling)
5. [Optimization Techniques](#optimization-techniques)
6. [Best Practices](#best-practices)

---

## JavaScript Memory Model

### Memory Allocation

JavaScript uses two types of memory:

1. **Stack Memory** - Stores primitive values and references
2. **Heap Memory** - Stores objects and functions

```javascript
// Stack allocation (primitives)
let num = 42;           // Number on stack
let str = "hello";      // String on stack (in V8, small strings)
let bool = true;        // Boolean on stack

// Heap allocation (objects)
let obj = { x: 10 };    // Object on heap, reference on stack
let arr = [1, 2, 3];    // Array on heap, reference on stack
let fn = function() {}; // Function on heap, reference on stack
```

### Reference vs Value

```javascript
// Primitives are copied by value
let a = 5;
let b = a;  // b gets a copy of the value
a = 10;
console.log(b); // 5 (unchanged)

// Objects are copied by reference
let obj1 = { count: 5 };
let obj2 = obj1;  // obj2 references the same object
obj1.count = 10;
console.log(obj2.count); // 10 (same object)

// Deep copy to avoid shared references
let obj3 = { count: 5, nested: { value: 10 } };
let obj4 = JSON.parse(JSON.stringify(obj3)); // Deep copy
let obj5 = structuredClone(obj3); // Modern deep copy (ES2022)
```

---

## Garbage Collection

### How Garbage Collection Works

JavaScript uses **Mark-and-Sweep** garbage collection:

1. **Mark Phase** - Identifies reachable objects from roots
2. **Sweep Phase** - Removes unreachable objects

```javascript
// Example: Object becomes eligible for GC
function createObject() {
  let obj = { data: new Array(1000000) };
  return obj;
}

let myObj = createObject();
// myObj is reachable, won't be collected

myObj = null;
// Now the object is unreachable and eligible for GC
```

### Generational Garbage Collection

Modern engines use generational GC:

- **Young Generation** - New objects (frequent, fast collection)
- **Old Generation** - Long-lived objects (infrequent, slower collection)

```javascript
// Short-lived object (stays in young generation)
function processData() {
  let temp = { data: [1, 2, 3] };
  return temp.data.reduce((a, b) => a + b);
}

// Long-lived object (promoted to old generation)
const cache = new Map();
function memoize(fn) {
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    cache.set(key, result); // Lives for application lifetime
    return result;
  };
}
```

### WeakMap and WeakRef for Better GC

```javascript
// WeakMap - Keys don't prevent GC
const weakCache = new WeakMap();

function attachMetadata(obj, metadata) {
  weakCache.set(obj, metadata);
  // When obj is no longer referenced elsewhere, both obj and metadata can be GC'd
}

let element = document.getElementById('myElement');
attachMetadata(element, { created: Date.now() });
element = null; // metadata will be collected too

// WeakRef - Hold weak reference to object
class Cache {
  constructor() {
    this.items = new Map();
  }

  set(key, value) {
    this.items.set(key, new WeakRef(value));
  }

  get(key) {
    const ref = this.items.get(key);
    return ref?.deref(); // Returns undefined if GC'd
  }
}
```

---

## Memory Leaks

### Common Memory Leak Patterns

#### 1. Forgotten Timers

```javascript
// BAD: Timer never cleared
function startPolling() {
  setInterval(() => {
    fetch('/api/data').then(handleData);
  }, 1000);
}

// GOOD: Store reference and clear when done
class DataPoller {
  start() {
    this.intervalId = setInterval(() => {
      fetch('/api/data').then(this.handleData);
    }, 1000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
```

#### 2. Event Listeners Not Removed

```javascript
// BAD: Event listeners accumulate
function setupListener() {
  const button = document.getElementById('btn');
  button.addEventListener('click', handleClick);
  // If this runs multiple times, multiple listeners accumulate
}

// GOOD: Remove listeners when done
class Component {
  constructor() {
    this.button = document.getElementById('btn');
    this.handleClick = this.handleClick.bind(this);
  }

  mount() {
    this.button.addEventListener('click', this.handleClick);
  }

  unmount() {
    this.button.removeEventListener('click', this.handleClick);
  }

  handleClick() {
    console.log('Clicked');
  }
}
```

#### 3. Closures Holding References

```javascript
// BAD: Closure holds reference to large object
function createHandler() {
  const largeData = new Array(1000000).fill('data');

  return function() {
    console.log('Handler called');
    // largeData stays in memory even if not used
  };
}

// GOOD: Only capture what you need
function createHandler() {
  const largeData = new Array(1000000).fill('data');
  const summary = largeData.length; // Just capture the length

  return function() {
    console.log('Handler called', summary);
    // largeData can be garbage collected
  };
}
```

#### 4. Detached DOM Nodes

```javascript
// BAD: Removed from DOM but still referenced
let detachedNodes = [];

function removeElement(id) {
  const element = document.getElementById(id);
  detachedNodes.push(element); // Prevents GC
  element.remove();
}

// GOOD: Don't hold references to removed elements
function removeElement(id) {
  const element = document.getElementById(id);
  // Extract data you need before removal
  const data = element.dataset.value;
  element.remove();
  return data;
}
```

#### 5. Global Variables

```javascript
// BAD: Everything in global scope
var globalCache = {};
var globalData = [];

function processItem(item) {
  globalCache[item.id] = item;
  globalData.push(item);
}

// GOOD: Encapsulate in module with cleanup
const DataManager = (() => {
  let cache = {};
  let data = [];

  return {
    add(item) {
      cache[item.id] = item;
      data.push(item);
    },

    clear() {
      cache = {};
      data = [];
    }
  };
})();
```

---

## Performance Profiling

### Chrome DevTools Profiling

#### Memory Profiling

```javascript
// Take heap snapshots to find memory leaks
// 1. Open Chrome DevTools > Memory tab
// 2. Take snapshot before action
// 3. Perform action (e.g., create objects)
// 4. Take snapshot after action
// 5. Compare snapshots to find retained objects

// Example: Detect leak
class LeakyClass {
  constructor() {
    this.data = new Array(100000).fill('leak');
    this.timer = setInterval(() => {
      console.log('Running');
    }, 1000);
    // Missing cleanup method
  }
}

// Fixed version
class FixedClass {
  constructor() {
    this.data = new Array(100000).fill('data');
    this.timer = setInterval(() => {
      console.log('Running');
    }, 1000);
  }

  destroy() {
    clearInterval(this.timer);
    this.data = null;
  }
}
```

#### Performance Timeline

```javascript
// Use Performance API for precise timing
performance.mark('start-operation');

// Heavy operation
for (let i = 0; i < 1000000; i++) {
  // work
}

performance.mark('end-operation');
performance.measure('operation-duration', 'start-operation', 'end-operation');

const measures = performance.getEntriesByType('measure');
console.log(`Operation took: ${measures[0].duration}ms`);

// Clean up
performance.clearMarks();
performance.clearMeasures();
```

### Memory Usage Monitoring

```javascript
// Monitor memory usage (Chrome/Edge)
if (performance.memory) {
  console.log('Used JS Heap Size:', performance.memory.usedJSHeapSize);
  console.log('Total JS Heap Size:', performance.memory.totalJSHeapSize);
  console.log('JS Heap Size Limit:', performance.memory.jsHeapSizeLimit);
}

// Monitor over time
function monitorMemory() {
  const used = performance.memory.usedJSHeapSize / 1048576; // MB
  console.log(`Memory usage: ${used.toFixed(2)} MB`);
}

setInterval(monitorMemory, 5000);
```

---

## Optimization Techniques

### 1. Object Pooling

```javascript
// Reuse objects instead of creating new ones
class ObjectPool {
  constructor(createFn, resetFn, initialSize = 10) {
    this.createFn = createFn;
    this.resetFn = resetFn;
    this.pool = [];

    // Pre-allocate objects
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createFn());
    }
  }

  acquire() {
    if (this.pool.length > 0) {
      return this.pool.pop();
    }
    return this.createFn();
  }

  release(obj) {
    this.resetFn(obj);
    this.pool.push(obj);
  }
}

// Usage example
const particlePool = new ObjectPool(
  () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0 }),
  (p) => { p.x = 0; p.y = 0; p.vx = 0; p.vy = 0; p.life = 0; },
  100
);

function createParticle(x, y) {
  const particle = particlePool.acquire();
  particle.x = x;
  particle.y = y;
  particle.vx = Math.random() * 2 - 1;
  particle.vy = Math.random() * 2 - 1;
  particle.life = 1;
  return particle;
}

function destroyParticle(particle) {
  particlePool.release(particle);
}
```

### 2. Lazy Loading

```javascript
// Load resources only when needed
class LazyLoader {
  constructor() {
    this.cache = new Map();
  }

  async load(key, loaderFn) {
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }

    const data = await loaderFn();
    this.cache.set(key, data);
    return data;
  }
}

const loader = new LazyLoader();

// Load image only when needed
async function displayImage(imageName) {
  const img = await loader.load(imageName, async () => {
    const response = await fetch(`/images/${imageName}`);
    return await response.blob();
  });

  // Use image...
}
```

### 3. Debouncing and Throttling

```javascript
// Debounce - Execute after silence period
function debounce(fn, delay) {
  let timeoutId;

  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Usage
const searchInput = document.getElementById('search');
const debouncedSearch = debounce(async (query) => {
  const results = await fetch(`/api/search?q=${query}`);
  displayResults(results);
}, 300);

searchInput.addEventListener('input', (e) => {
  debouncedSearch(e.target.value);
});

// Throttle - Execute at most once per time period
function throttle(fn, limit) {
  let inThrottle;

  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Usage
const throttledScroll = throttle(() => {
  console.log('Scroll position:', window.scrollY);
}, 100);

window.addEventListener('scroll', throttledScroll);
```

### 4. Efficient Data Structures

```javascript
// Use Map/Set instead of objects for better performance
// BAD: Using object as map
const cache = {};
cache[key] = value;
delete cache[key];

// GOOD: Use Map
const cache = new Map();
cache.set(key, value);
cache.delete(key);

// Set for unique values
const uniqueIds = new Set();
uniqueIds.add(id1);
uniqueIds.add(id2);
uniqueIds.has(id1); // O(1) lookup

// Use typed arrays for numeric data
const numbers = new Float64Array(1000); // More efficient than regular array
const bytes = new Uint8Array(1000);
```

### 5. Avoid Memory-Intensive Operations

```javascript
// BAD: Creates intermediate arrays
const result = array
  .filter(x => x > 0)
  .map(x => x * 2)
  .reduce((sum, x) => sum + x, 0);

// GOOD: Single pass
const result = array.reduce((sum, x) => {
  if (x > 0) {
    return sum + (x * 2);
  }
  return sum;
}, 0);

// Use generators for large datasets
function* processLargeDataset(data) {
  for (const item of data) {
    yield processItem(item);
  }
}

// Process one at a time, not all at once
for (const processed of processLargeDataset(hugeArray)) {
  console.log(processed);
}
```

---

## Best Practices

### 1. Clean Up Resources

```javascript
class ResourceManager {
  constructor() {
    this.resources = [];
  }

  addResource(resource) {
    this.resources.push(resource);
  }

  cleanup() {
    this.resources.forEach(resource => {
      if (resource.dispose) resource.dispose();
      if (resource.close) resource.close();
      if (resource.removeEventListener) {
        // Remove all listeners
      }
    });
    this.resources = [];
  }
}
```

### 2. Use const and let

```javascript
// GOOD: Block-scoped variables are easier to garbage collect
function processData() {
  const data = fetchData();
  let result = 0;

  for (let i = 0; i < data.length; i++) {
    result += data[i];
  }

  return result;
  // data and result are eligible for GC when function exits
}
```

### 3. Avoid Global Variables

```javascript
// BAD
var globalData = [];

// GOOD: Use modules
const DataModule = (() => {
  let privateData = [];

  return {
    add(item) { privateData.push(item); },
    clear() { privateData = []; }
  };
})();
```

### 4. Profile Before Optimizing

```javascript
// Always measure performance impact
console.time('operation');

// Your code here

console.timeEnd('operation');

// Use Chrome DevTools Performance tab for detailed analysis
```

### 5. Memory-Conscious Caching

```javascript
class LRUCache {
  constructor(maxSize) {
    this.maxSize = maxSize;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return undefined;

    // Move to end (most recently used)
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  set(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    this.cache.set(key, value);

    // Remove oldest if over limit
    if (this.cache.size > this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
  }
}
```

---

## Performance Checklist

- [ ] Remove unused event listeners
- [ ] Clear intervals and timeouts
- [ ] Avoid global variables
- [ ] Use WeakMap/WeakSet for metadata
- [ ] Implement object pooling for frequently created objects
- [ ] Profile memory usage regularly
- [ ] Use efficient data structures (Map, Set, TypedArray)
- [ ] Debounce/throttle high-frequency events
- [ ] Lazy load resources
- [ ] Clean up when components unmount
- [ ] Avoid closures that capture large objects
- [ ] Use const and let instead of var
- [ ] Monitor memory in production (if possible)

---

## Resources

- [MDN: Memory Management](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_Management)
- [Chrome DevTools: Memory Profiling](https://developer.chrome.com/docs/devtools/memory-problems/)
- [V8 Garbage Collection](https://v8.dev/blog/trash-talk)
- [JavaScript Performance](https://web.dev/rail/)

---

**Next:** [Event Loop Deep Dive](./05-event-loop.md)
