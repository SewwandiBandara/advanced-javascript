# Solutions: Closures and Lexical Scope

Detailed solutions with explanations for all exercises.

---

## Level 1: Fundamentals

### Solution 1.1: Basic Counter

```javascript
function createCounter() {
  // Private variable
  let count = 0;

  // Return public interface
  return {
    increment() {
      count++;
    },
    decrement() {
      count--;
    },
    getCount() {
      return count;
    }
  };
}

// Test
const counter = createCounter();
counter.increment();
counter.increment();
console.log(counter.getCount()); // 2
counter.decrement();
console.log(counter.getCount()); // 1
console.log(counter.count); // undefined (private!)
```

**Explanation:**
- The `count` variable is in the closure scope of all three methods
- It's not accessible from outside
- Each method has access to the same `count` variable

---

### Solution 1.2: Private Variables

```javascript
function createSecret(secret) {
  // Private variable captured in closure
  return {
    getHint() {
      return secret.substring(0, 3);
    },
    guess(attempt) {
      return attempt === secret;
    }
  };
}

// Test
const secretKeeper = createSecret('password123');
console.log(secretKeeper.getHint()); // 'pas'
console.log(secretKeeper.guess('wrong')); // false
console.log(secretKeeper.guess('password123')); // true
console.log(secretKeeper.secret); // undefined
```

**Explanation:**
- The `secret` parameter is captured in the closure
- Both methods have access to it, but it's not exposed publicly
- This is a common pattern for data privacy in JavaScript

---

### Solution 1.3: Once Function

```javascript
function once(fn) {
  let called = false;
  let result;

  return function(...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

// Test
const expensiveOperation = once(() => {
  console.log('Computing...');
  return 42;
});

console.log(expensiveOperation()); // Logs 'Computing...' and returns 42
console.log(expensiveOperation()); // Returns 42 (no log)
console.log(expensiveOperation()); // Returns 42 (no log)
```

**Explanation:**
- The `called` flag and `result` variable are captured in closure
- After the first call, `called` is true and we return the cached `result`
- We use `apply` to preserve the `this` context

**Alternative with better argument handling:**

```javascript
function once(fn) {
  let hasBeenCalled = false;
  let cachedResult;

  return function(...args) {
    if (hasBeenCalled) {
      return cachedResult;
    }

    hasBeenCalled = true;
    cachedResult = fn.apply(this, args);
    fn = null; // Allow garbage collection
    return cachedResult;
  };
}
```

---

## Level 2: Intermediate

### Solution 2.1: Function Factory

```javascript
function createCalculator(operator) {
  const operations = {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '*': (a, b) => a * b,
    '/': (a, b) => a / b,
    '%': (a, b) => a % b,
    '**': (a, b) => a ** b
  };

  const operation = operations[operator];

  if (!operation) {
    throw new Error(`Unknown operator: ${operator}`);
  }

  return function(a, b) {
    return operation(a, b);
  };
}

// Test
const add = createCalculator('+');
const multiply = createCalculator('*');
const subtract = createCalculator('-');
const power = createCalculator('**');

console.log(add(5, 3));      // 8
console.log(multiply(4, 2)); // 8
console.log(subtract(10, 3)); // 7
console.log(power(2, 3));    // 8
```

**Explanation:**
- Each returned function closes over the `operation` it needs
- The `operations` object maps operators to functions
- This pattern is useful for creating specialized functions

---

### Solution 2.2: Debounce Function

```javascript
function debounce(fn, delay) {
  let timeoutId;

  return function(...args) {
    // Clear previous timeout
    clearTimeout(timeoutId);

    // Set new timeout
    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// Test
const logMessage = debounce((msg) => {
  console.log(msg, 'at', Date.now());
}, 1000);

logMessage('Hello');
logMessage('World');
logMessage('JavaScript');
// Only logs 'JavaScript' after 1 second
```

**Enhanced version with immediate option:**

```javascript
function debounce(fn, delay, immediate = false) {
  let timeoutId;

  return function(...args) {
    const callNow = immediate && !timeoutId;

    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      timeoutId = null;
      if (!immediate) {
        fn.apply(this, args);
      }
    }, delay);

    if (callNow) {
      fn.apply(this, args);
    }
  };
}

// Test with immediate
const immediateLog = debounce((msg) => {
  console.log('Immediate:', msg);
}, 1000, true);

immediateLog('Fires immediately!');
immediateLog('But this is ignored');
```

**Explanation:**
- The `timeoutId` is captured in closure
- Each call clears the previous timeout and sets a new one
- Only the last call within the delay period actually executes

---

### Solution 2.3: Array Filter Builder

```javascript
function createFilter(filterType) {
  const filters = {
    even: n => n % 2 === 0,
    odd: n => n % 2 !== 0,
    positive: n => n > 0,
    negative: n => n < 0,
    prime: n => {
      if (n < 2) return false;
      for (let i = 2; i <= Math.sqrt(n); i++) {
        if (n % i === 0) return false;
      }
      return true;
    }
  };

  const filterFn = filters[filterType];

  if (!filterFn) {
    throw new Error(`Unknown filter type: ${filterType}`);
  }

  return filterFn;
}

// Test
const filterEven = createFilter('even');
const filterOdd = createFilter('odd');
const filterPositive = createFilter('positive');

console.log([1, 2, 3, 4, 5].filter(filterEven));     // [2, 4]
console.log([1, 2, 3, 4, 5].filter(filterOdd));      // [1, 3, 5]
console.log([-2, -1, 0, 1, 2].filter(filterPositive)); // [1, 2]
```

**Advanced version with custom predicates:**

```javascript
function createCustomFilter(predicate, errorMessage) {
  return function(value) {
    const result = predicate(value);
    if (errorMessage && !result) {
      console.warn(`Filter rejected: ${value} - ${errorMessage}`);
    }
    return result;
  };
}

// Usage
const filterAdults = createCustomFilter(
  person => person.age >= 18,
  'Must be 18 or older'
);

const people = [
  { name: 'Alice', age: 20 },
  { name: 'Bob', age: 16 }
];

const adults = people.filter(filterAdults);
```

---

### Solution 2.4: Module Pattern

```javascript
const TodoList = (function() {
  // Private state
  let tasks = [];
  let idCounter = 0;

  // Private helper
  function createTask(description) {
    return {
      id: idCounter++,
      description,
      completed: false,
      createdAt: new Date()
    };
  }

  // Public API
  return {
    add(description) {
      const task = createTask(description);
      tasks.push(task);
      return task.id;
    },

    remove(index) {
      if (index >= 0 && index < tasks.length) {
        return tasks.splice(index, 1)[0];
      }
      return null;
    },

    getAll() {
      // Return a copy to prevent external mutation
      return tasks.map(task => ({ ...task }));
    },

    complete(index) {
      if (index >= 0 && index < tasks.length) {
        tasks[index].completed = true;
        tasks[index].completedAt = new Date();
        return true;
      }
      return false;
    },

    getCompleted() {
      return tasks
        .filter(task => task.completed)
        .map(task => ({ ...task }));
    },

    getPending() {
      return tasks
        .filter(task => !task.completed)
        .map(task => ({ ...task }));
    },

    clear() {
      tasks = [];
      return true;
    }
  };
})();

// Test
TodoList.add('Learn closures');
TodoList.add('Build a project');
TodoList.add('Deploy to production');

TodoList.complete(0);
TodoList.complete(1);

console.log('All tasks:', TodoList.getAll());
console.log('Completed:', TodoList.getCompleted());
console.log('Pending:', TodoList.getPending());
```

**Explanation:**
- The IIFE creates a private scope
- `tasks` and `idCounter` are private
- All public methods share access to the private state
- Returns copies to prevent external mutation

---

## Level 3: Advanced

### Solution 3.1: Memoization with TTL

```javascript
function memoizeWithTTL(fn, ttl) {
  const cache = new Map();

  return function(...args) {
    const key = JSON.stringify(args);
    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < ttl) {
      console.log('Cache hit!');
      return cached.value;
    }

    console.log('Computing...');
    const value = fn.apply(this, args);

    cache.set(key, {
      value,
      timestamp: Date.now()
    });

    return value;
  };
}

// Test
const expensive = (n) => {
  let sum = 0;
  for (let i = 0; i < n * 1000000; i++) {
    sum += i;
  }
  return sum;
};

const memoized = memoizeWithTTL(expensive, 2000);

console.log(memoized(100)); // Computing...
console.log(memoized(100)); // Cache hit!

setTimeout(() => {
  console.log(memoized(100)); // Computing... (cache expired)
}, 3000);
```

**Enhanced version with cleanup:**

```javascript
function memoizeWithTTL(fn, ttl, maxSize = 100) {
  const cache = new Map();

  // Cleanup expired entries
  function cleanup() {
    const now = Date.now();
    for (const [key, data] of cache.entries()) {
      if (now - data.timestamp >= ttl) {
        cache.delete(key);
      }
    }
  }

  // Periodic cleanup
  const cleanupInterval = setInterval(cleanup, ttl);

  const memoized = function(...args) {
    const key = JSON.stringify(args);
    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.value;
    }

    const value = fn.apply(this, args);

    // Enforce max cache size (LRU)
    if (cache.size >= maxSize) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }

    cache.set(key, {
      value,
      timestamp: Date.now()
    });

    return value;
  };

  // Allow cleanup on demand
  memoized.clear = () => cache.clear();
  memoized.destroy = () => clearInterval(cleanupInterval);

  return memoized;
}
```

---

### Solution 3.2: Curry Function

```javascript
function curry(fn) {
  return function curried(...args) {
    // If we have all arguments, call the function
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }

    // Otherwise, return a function waiting for more arguments
    return function(...moreArgs) {
      return curried.apply(this, args.concat(moreArgs));
    };
  };
}

// Test
function add(a, b, c) {
  return a + b + c;
}

const curriedAdd = curry(add);

console.log(curriedAdd(1)(2)(3));    // 6
console.log(curriedAdd(1, 2)(3));    // 6
console.log(curriedAdd(1)(2, 3));    // 6
console.log(curriedAdd(1, 2, 3));    // 6

// Practical example
function multiply(a, b, c, d) {
  return a * b * c * d;
}

const curriedMultiply = curry(multiply);
const multiplyBy2 = curriedMultiply(2);
const multiplyBy2And3 = multiplyBy2(3);

console.log(multiplyBy2And3(4, 5));  // 2 * 3 * 4 * 5 = 120
```

**Explanation:**
- Recursively returns functions until all arguments are collected
- Checks if we have enough arguments with `args.length >= fn.length`
- Accumulates arguments using `concat`

---

### Solution 3.3: Function Composition

```javascript
function compose(...fns) {
  return function(initialValue) {
    return fns.reduceRight((acc, fn) => fn(acc), initialValue);
  };
}

// Test
const add5 = x => x + 5;
const multiply3 = x => x * 3;
const subtract2 = x => x - 2;

const compute = compose(subtract2, multiply3, add5);
console.log(compute(10)); // ((10 + 5) * 3) - 2 = 43

// Pipe (left to right)
function pipe(...fns) {
  return function(initialValue) {
    return fns.reduce((acc, fn) => fn(acc), initialValue);
  };
}

const computePipe = pipe(add5, multiply3, subtract2);
console.log(computePipe(10)); // ((10 + 5) * 3) - 2 = 43
```

**Advanced version with error handling:**

```javascript
function compose(...fns) {
  if (fns.length === 0) {
    throw new Error('compose requires at least one function');
  }

  if (fns.some(fn => typeof fn !== 'function')) {
    throw new Error('All arguments must be functions');
  }

  return function(initialValue) {
    try {
      return fns.reduceRight((acc, fn) => {
        const result = fn(acc);
        if (result === undefined) {
          console.warn(`Function ${fn.name || 'anonymous'} returned undefined`);
        }
        return result;
      }, initialValue);
    } catch (error) {
      console.error('Error in composition:', error);
      throw error;
    }
  };
}
```

---

### Solution 3.4: Event Emitter

```javascript
class EventEmitter {
  constructor() {
    // Private event storage using closure
    const events = new Map();

    this.on = function(event, handler) {
      if (!events.has(event)) {
        events.set(event, []);
      }
      events.get(event).push(handler);
      return this; // Allow chaining
    };

    this.off = function(event, handler) {
      if (!events.has(event)) return this;

      const handlers = events.get(event);
      const index = handlers.indexOf(handler);

      if (index !== -1) {
        handlers.splice(index, 1);
      }

      if (handlers.length === 0) {
        events.delete(event);
      }

      return this;
    };

    this.emit = function(event, data) {
      if (!events.has(event)) return this;

      const handlers = events.get(event);
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in event handler for "${event}":`, error);
        }
      });

      return this;
    };

    this.once = function(event, handler) {
      const onceWrapper = (data) => {
        handler(data);
        this.off(event, onceWrapper);
      };

      return this.on(event, onceWrapper);
    };

    this.listenerCount = function(event) {
      return events.has(event) ? events.get(event).length : 0;
    };

    this.removeAllListeners = function(event) {
      if (event) {
        events.delete(event);
      } else {
        events.clear();
      }
      return this;
    };
  }
}

// Test
const emitter = new EventEmitter();

function handler1(data) {
  console.log('Handler 1:', data);
}

function handler2(data) {
  console.log('Handler 2:', data);
}

emitter.on('message', handler1);
emitter.on('message', handler2);

emitter.emit('message', 'Hello'); // Both handlers called
emitter.off('message', handler1);
emitter.emit('message', 'World'); // Only handler2 called

emitter.once('temp', (data) => {
  console.log('Once:', data);
});

emitter.emit('temp', 'First');  // Logs
emitter.emit('temp', 'Second'); // Doesn't log
```

---

### Solution 3.5: Rate Limiter with Queue

```javascript
function createRateLimiter(maxCalls, timeWindow, queueSize = Infinity) {
  const callTimes = [];
  const queue = [];

  function processQueue() {
    const now = Date.now();

    // Remove old call times
    while (callTimes.length > 0 && callTimes[0] < now - timeWindow) {
      callTimes.shift();
    }

    // Process queued calls if we have capacity
    while (queue.length > 0 && callTimes.length < maxCalls) {
      const fn = queue.shift();
      callTimes.push(Date.now());
      fn();
    }

    // Schedule next check if queue is not empty
    if (queue.length > 0) {
      const nextAvailable = callTimes[0] + timeWindow - now;
      setTimeout(processQueue, Math.max(0, nextAvailable));
    }
  }

  return {
    execute(fn) {
      const now = Date.now();

      // Remove old call times
      while (callTimes.length > 0 && callTimes[0] < now - timeWindow) {
        callTimes.shift();
      }

      // If we can execute immediately
      if (callTimes.length < maxCalls) {
        callTimes.push(now);
        fn();
      } else if (queue.length < queueSize) {
        // Add to queue
        queue.push(fn);
        // Start processing if not already running
        if (queue.length === 1) {
          const nextAvailable = callTimes[0] + timeWindow - now;
          setTimeout(processQueue, Math.max(0, nextAvailable));
        }
      } else {
        console.warn('Queue is full, call rejected');
      }
    },

    getQueueSize() {
      return queue.length;
    },

    getCallCount() {
      const now = Date.now();
      return callTimes.filter(time => time >= now - timeWindow).length;
    },

    clear() {
      queue.length = 0;
      callTimes.length = 0;
    }
  };
}

// Test
const limiter = createRateLimiter(2, 1000, 5);

function apiCall(id) {
  console.log(`API call ${id} at ${Date.now()}`);
}

console.log('Starting rate limiter test...');

limiter.execute(() => apiCall(1)); // Immediate
limiter.execute(() => apiCall(2)); // Immediate
limiter.execute(() => apiCall(3)); // Queued
limiter.execute(() => apiCall(4)); // Queued
limiter.execute(() => apiCall(5)); // Queued

setTimeout(() => {
  console.log('Queue size:', limiter.getQueueSize());
}, 100);
```

---

## Level 4: Expert

### Solution 4.1: Lazy Evaluation

```javascript
function lazy(fn) {
  let cached = false;
  let result;

  return {
    get() {
      if (!cached) {
        console.log('Computing value...');
        result = fn();
        cached = true;
        fn = null; // Allow GC
      }
      return result;
    },
    reset() {
      cached = false;
      result = undefined;
    },
    isCached() {
      return cached;
    }
  };
}

// Test
const lazyValue = lazy(() => {
  console.log('Expensive computation');
  return 42 * 2;
});

console.log('Lazy value created');
console.log('Is cached?', lazyValue.isCached());
console.log('Value:', lazyValue.get());
console.log('Is cached?', lazyValue.isCached());
console.log('Value again:', lazyValue.get());
```

**Advanced version with promises:**

```javascript
function lazyAsync(asyncFn) {
  let promise = null;

  return {
    async get() {
      if (!promise) {
        console.log('Starting async computation...');
        promise = asyncFn();
      }
      return promise;
    },
    reset() {
      promise = null;
    }
  };
}

// Usage
const lazyData = lazyAsync(async () => {
  console.log('Fetching data...');
  await new Promise(resolve => setTimeout(resolve, 1000));
  return { data: 'value' };
});

lazyData.get().then(data => console.log(data));
lazyData.get().then(data => console.log(data)); // Uses same promise
```

---

### Solution 4.2: Proxy Pattern with Closures

```javascript
function createProxy(target, handlers = {}) {
  const internalTarget = { ...target };

  return {
    get(prop) {
      if (handlers.get) {
        handlers.get(prop);
      }
      return internalTarget[prop];
    },

    set(prop, value) {
      if (handlers.set) {
        // Allow interceptor to prevent set
        const allowed = handlers.set(prop, value);
        if (allowed === false) {
          console.warn(`Setting ${prop} was prevented`);
          return false;
        }
      }
      internalTarget[prop] = value;
      return true;
    },

    has(prop) {
      if (handlers.has) {
        handlers.has(prop);
      }
      return prop in internalTarget;
    },

    delete(prop) {
      if (handlers.delete) {
        handlers.delete(prop);
      }
      return delete internalTarget[prop];
    },

    getTarget() {
      return { ...internalTarget }; // Return copy
    }
  };
}

// Test
const proxy = createProxy(
  { name: 'Alice', age: 30 },
  {
    get(prop) {
      console.log(`Reading ${prop}`);
    },
    set(prop, value) {
      console.log(`Setting ${prop} to ${value}`);
      // Validation example
      if (prop === 'age' && typeof value !== 'number') {
        return false; // Prevent set
      }
      return true;
    }
  }
);

console.log(proxy.get('name'));
proxy.set('age', 31);
proxy.set('age', 'invalid'); // Prevented
```

---

*Continue with solutions 4.3-4.5 and bonus challenges...*

These solutions demonstrate mastery of closures, lexical scope, and advanced JavaScript patterns. Each solution includes explanations and practical examples.
