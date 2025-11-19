# Exercises: Closures and Lexical Scope

These exercises progress from basic to advanced. Try to solve them before checking the solutions!

---

## Level 1: Fundamentals

### Exercise 1.1: Basic Counter
Create a function `createCounter()` that returns an object with three methods:
- `increment()` - increases the counter by 1
- `decrement()` - decreases the counter by 1
- `getCount()` - returns the current count

The counter should start at 0 and the count variable should be private.

```javascript
const counter = createCounter();
counter.increment();
counter.increment();
console.log(counter.getCount()); // 2
counter.decrement();
console.log(counter.getCount()); // 1
```

### Exercise 1.2: Private Variables
Create a function `createSecret(secret)` that returns an object with:
- `getHint()` - returns the first 3 characters of the secret
- `guess(attempt)` - returns true if the attempt matches the secret, false otherwise
- The secret should not be directly accessible

```javascript
const secretKeeper = createSecret('password123');
console.log(secretKeeper.getHint()); // 'pas'
console.log(secretKeeper.guess('wrong')); // false
console.log(secretKeeper.guess('password123')); // true
```

### Exercise 1.3: Once Function
Create a function `once(fn)` that returns a function that can only be called once. Subsequent calls should return the result of the first call.

```javascript
const expensiveOperation = once(() => {
  console.log('Computing...');
  return 42;
});

console.log(expensiveOperation()); // Logs 'Computing...' and returns 42
console.log(expensiveOperation()); // Returns 42 (no log)
console.log(expensiveOperation()); // Returns 42 (no log)
```

---

## Level 2: Intermediate

### Exercise 2.1: Function Factory
Create a function `createCalculator(operator)` that returns a function performing the specified operation.

```javascript
const add = createCalculator('+');
const multiply = createCalculator('*');
const subtract = createCalculator('-');

console.log(add(5, 3));      // 8
console.log(multiply(4, 2)); // 8
console.log(subtract(10, 3)); // 7
```

### Exercise 2.2: Debounce Function
Implement a `debounce(fn, delay)` function that delays the execution of `fn` until after `delay` milliseconds have passed since the last time it was called.

```javascript
const logMessage = debounce((msg) => {
  console.log(msg);
}, 1000);

logMessage('Hello'); // Won't log immediately
logMessage('World'); // Cancels previous, won't log immediately
// After 1 second: logs 'World'
```

### Exercise 2.3: Array Filter Builder
Create a function `createFilter(filterType)` that returns a filter function for arrays:
- `'even'` - filters even numbers
- `'odd'` - filters odd numbers
- `'positive'` - filters positive numbers
- `'negative'` - filters negative numbers

```javascript
const filterEven = createFilter('even');
const filterOdd = createFilter('odd');

console.log([1, 2, 3, 4, 5].filter(filterEven)); // [2, 4]
console.log([1, 2, 3, 4, 5].filter(filterOdd));  // [1, 3, 5]
```

### Exercise 2.4: Module Pattern
Create a `TodoList` module using the module pattern with private state and these public methods:
- `add(task)` - adds a task
- `remove(index)` - removes a task by index
- `getAll()` - returns all tasks (as a copy)
- `complete(index)` - marks a task as completed
- `getCompleted()` - returns only completed tasks

```javascript
TodoList.add('Learn closures');
TodoList.add('Build a project');
TodoList.complete(0);
console.log(TodoList.getCompleted()); // ['Learn closures']
```

---

## Level 3: Advanced

### Exercise 3.1: Memoization with TTL
Create a `memoizeWithTTL(fn, ttl)` function that caches results but expires them after `ttl` milliseconds.

```javascript
const expensive = (n) => {
  console.log('Computing...');
  return n * 2;
};

const memoized = memoizeWithTTL(expensive, 2000);

console.log(memoized(5)); // Logs 'Computing...' returns 10
console.log(memoized(5)); // Returns 10 (cached)
// Wait 3 seconds
setTimeout(() => {
  console.log(memoized(5)); // Logs 'Computing...' again (cache expired)
}, 3000);
```

### Exercise 3.2: Curry Function
Implement a `curry` function that converts a multi-argument function into a sequence of functions that each take a single argument.

```javascript
function add(a, b, c) {
  return a + b + c;
}

const curriedAdd = curry(add);
console.log(curriedAdd(1)(2)(3)); // 6
console.log(curriedAdd(1, 2)(3)); // 6
console.log(curriedAdd(1)(2, 3)); // 6
```

### Exercise 3.3: Function Composition
Create a `compose(...fns)` function that composes multiple functions from right to left.

```javascript
const add5 = x => x + 5;
const multiply3 = x => x * 3;
const subtract2 = x => x - 2;

const compute = compose(subtract2, multiply3, add5);
console.log(compute(10)); // ((10 + 5) * 3) - 2 = 43
```

### Exercise 3.4: Event Emitter
Create an `EventEmitter` class using closures for private event storage with these methods:
- `on(event, handler)` - registers an event handler
- `off(event, handler)` - removes an event handler
- `emit(event, data)` - triggers all handlers for an event
- `once(event, handler)` - registers a handler that runs only once

```javascript
const emitter = new EventEmitter();

function handler(data) {
  console.log('Received:', data);
}

emitter.on('message', handler);
emitter.emit('message', 'Hello'); // Logs: 'Received: Hello'
emitter.emit('message', 'World'); // Logs: 'Received: World'
emitter.off('message', handler);
emitter.emit('message', 'Test');  // Nothing logged
```

### Exercise 3.5: Rate Limiter with Queue
Create a `createRateLimiter(maxCalls, timeWindow, queueSize)` that:
- Limits function calls to `maxCalls` per `timeWindow` milliseconds
- Queues excess calls up to `queueSize`
- Executes queued calls when the time window allows

```javascript
const limiter = createRateLimiter(2, 1000, 5);

function apiCall(id) {
  console.log(`API call ${id} at ${Date.now()}`);
}

// These should execute immediately
limiter.execute(() => apiCall(1));
limiter.execute(() => apiCall(2));

// These should be queued and executed after 1 second
limiter.execute(() => apiCall(3));
limiter.execute(() => apiCall(4));
```

---

## Level 4: Expert

### Exercise 4.1: Lazy Evaluation
Create a `lazy(fn)` function that delays computation until the result is actually needed.

```javascript
const lazyValue = lazy(() => {
  console.log('Computing expensive value...');
  return 42 * 2;
});

console.log('Lazy value created');
// Nothing computed yet

console.log('Value:', lazyValue.get()); // Now it computes
console.log('Value:', lazyValue.get()); // Uses cached result
```

### Exercise 4.2: Proxy Pattern with Closures
Create a `createProxy(target, handlers)` function that intercepts property access and modification:
- `get(prop)` - called when a property is accessed
- `set(prop, value)` - called when a property is set

```javascript
const proxy = createProxy(
  { name: 'Alice', age: 30 },
  {
    get(prop) {
      console.log(`Reading ${prop}`);
    },
    set(prop, value) {
      console.log(`Setting ${prop} to ${value}`);
    }
  }
);

console.log(proxy.get('name')); // Logs: 'Reading name', returns 'Alice'
proxy.set('age', 31);           // Logs: 'Setting age to 31'
```

### Exercise 4.3: Middleware Pipeline
Create a `createPipeline()` function that allows adding middleware functions that process data sequentially. Each middleware can:
- Transform the data
- Pass it to the next middleware
- Short-circuit the pipeline

```javascript
const pipeline = createPipeline();

pipeline.use((data, next) => {
  data.step1 = true;
  next(data);
});

pipeline.use((data, next) => {
  data.step2 = true;
  next(data);
});

pipeline.execute({ input: 'test' }, (result) => {
  console.log(result); // { input: 'test', step1: true, step2: true }
});
```

### Exercise 4.4: State Machine
Implement a finite state machine using closures with these features:
- Define states and valid transitions
- Transition between states
- Execute callbacks on state entry/exit
- Prevent invalid transitions

```javascript
const machine = createStateMachine({
  initial: 'idle',
  states: {
    idle: {
      on: { START: 'running' },
      onEnter: () => console.log('Entering idle'),
      onExit: () => console.log('Exiting idle')
    },
    running: {
      on: { STOP: 'idle', PAUSE: 'paused' }
    },
    paused: {
      on: { RESUME: 'running', STOP: 'idle' }
    }
  }
});

console.log(machine.getState()); // 'idle'
machine.transition('START');      // Logs: 'Exiting idle', state changes to 'running'
machine.transition('PAUSE');      // state changes to 'paused'
machine.transition('STOP');       // Invalid! (no STOP from paused to idle)
```

### Exercise 4.5: Observable Pattern
Create an `Observable` class that implements the observer pattern with these features:
- Subscribe to value changes
- Unsubscribe from updates
- Transform values with operators (map, filter)
- Chain operators

```javascript
const observable = new Observable(42);

const subscription = observable
  .map(x => x * 2)
  .filter(x => x > 50)
  .subscribe(value => {
    console.log('Received:', value);
  });

observable.next(30); // Nothing (30 * 2 = 60, but initial was 42)
observable.next(10); // Nothing (10 * 2 = 20, less than 50)
observable.next(50); // Logs: 'Received: 100'

subscription.unsubscribe();
observable.next(100); // Nothing logged
```

---

## Bonus Challenges

### Challenge 1: Private Methods
Extend the counter example to include private methods that can only be called by the public methods.

### Challenge 2: Closure Performance
Create two versions of a function (one using closures, one without) and benchmark their performance with 100,000 iterations.

### Challenge 3: Closure Debugging
Write a function that can inspect and log all variables in a closure's scope (without using debugger).

---

## Testing Your Solutions

Create test files to verify your implementations:

```javascript
// test-exercises.js
function test(description, fn) {
  try {
    fn();
    console.log('✅', description);
  } catch (error) {
    console.log('❌', description);
    console.error(error.message);
  }
}

// Example test
test('Counter increments correctly', () => {
  const counter = createCounter();
  counter.increment();
  counter.increment();
  if (counter.getCount() !== 2) {
    throw new Error('Expected count to be 2');
  }
});
```

---

## Solutions

Solutions are available in [solutions/01-closures-and-scope.md](../solutions/01-closures-and-scope.md)

Try to solve the exercises yourself before checking the solutions!

---

## Tips for Success

1. **Start Simple**: Begin with Level 1 exercises
2. **Test Thoroughly**: Write tests for edge cases
3. **Understand, Don't Memorize**: Focus on understanding the concepts
4. **Experiment**: Modify the exercises to explore different scenarios
5. **Use Debugger**: Step through your code to see closures in action
6. **Review Examples**: Refer back to the example code when stuck

---

Good luck! 🚀
