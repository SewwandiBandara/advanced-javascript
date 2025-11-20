# Functional Programming Patterns

## Overview

Functional Programming (FP) is a programming paradigm that treats computation as the evaluation of mathematical functions and avoids changing state and mutable data. This guide covers essential FP concepts and patterns in JavaScript.

---

## Table of Contents

1. [Core Principles](#core-principles)
2. [Pure Functions](#pure-functions)
3. [Immutability](#immutability)
4. [First-Class and Higher-Order Functions](#first-class-and-higher-order-functions)
5. [Function Composition](#function-composition)
6. [Currying and Partial Application](#currying-and-partial-application)
7. [Functors and Monads](#functors-and-monads)
8. [Practical Patterns](#practical-patterns)

---

## Core Principles

### The Three Pillars of FP

1. **Pure Functions** - No side effects, same input → same output
2. **Immutability** - Data doesn't change after creation
3. **Composition** - Build complex functions from simple ones

```javascript
// Imperative (how to do it)
function doubleAndSum(numbers) {
  let sum = 0;
  for (let i = 0; i < numbers.length; i++) {
    sum += numbers[i] * 2;
  }
  return sum;
}

// Functional (what to do)
const doubleAndSum = numbers =>
  numbers
    .map(x => x * 2)
    .reduce((sum, x) => sum + x, 0);

console.log(doubleAndSum([1, 2, 3, 4])); // 20
```

---

## Pure Functions

### Definition

A **pure function** is a function that:
1. Always returns the same output for the same input
2. Has no side effects (doesn't modify external state)

```javascript
// ❌ IMPURE: Depends on external state
let counter = 0;
function increment() {
  return ++counter; // Modifies external state
}

// ❌ IMPURE: Same input, different output
function impureRandom(max) {
  return Math.random() * max; // Non-deterministic
}

// ✅ PURE: Same input → same output, no side effects
function add(a, b) {
  return a + b;
}

// ✅ PURE: Returns new array without modifying original
function append(arr, item) {
  return [...arr, item];
}
```

### Benefits of Pure Functions

```javascript
// Easy to test
function multiply(a, b) {
  return a * b;
}

console.assert(multiply(2, 3) === 6);
console.assert(multiply(0, 100) === 0);

// Easy to reason about
function calculateDiscount(price, discountPercent) {
  return price * (1 - discountPercent / 100);
}

// Easy to compose
const applyTax = price => price * 1.08;
const applyDiscount = price => price * 0.9;

const finalPrice = price =>
  applyTax(applyDiscount(price));

console.log(finalPrice(100)); // 97.2
```

### Converting Impure to Pure

```javascript
// ❌ IMPURE: Modifies global state
let items = [];
function addItem(item) {
  items.push(item);
  return items;
}

// ✅ PURE: Returns new state
function addItem(items, item) {
  return [...items, item];
}

// Usage
let myItems = [];
myItems = addItem(myItems, 'apple');
myItems = addItem(myItems, 'banana');
```

---

## Immutability

### Avoiding Mutations

```javascript
// ❌ MUTATION: Modifies original
const numbers = [1, 2, 3];
numbers.push(4); // Mutates array
numbers[0] = 10; // Mutates array

// ✅ IMMUTABLE: Creates new array
const numbers = [1, 2, 3];
const withFour = [...numbers, 4];
const withNewFirst = [10, ...numbers.slice(1)];
```

### Immutable Object Updates

```javascript
// ❌ MUTATION
const user = { name: 'Alice', age: 25 };
user.age = 26; // Mutates object

// ✅ IMMUTABLE: Spread operator
const user = { name: 'Alice', age: 25 };
const olderUser = { ...user, age: 26 };

// Nested updates
const state = {
  user: {
    name: 'Alice',
    address: {
      city: 'NYC',
      zip: '10001'
    }
  }
};

// ✅ IMMUTABLE: Nested spread
const newState = {
  ...state,
  user: {
    ...state.user,
    address: {
      ...state.user.address,
      city: 'LA'
    }
  }
};
```

### Immutable Array Operations

```javascript
const numbers = [1, 2, 3, 4, 5];

// Adding elements
const withSix = [...numbers, 6];
const withZero = [0, ...numbers];
const withMiddle = [...numbers.slice(0, 2), 99, ...numbers.slice(2)];

// Removing elements
const withoutFirst = numbers.slice(1);
const withoutLast = numbers.slice(0, -1);
const withoutThird = [...numbers.slice(0, 2), ...numbers.slice(3)];

// Updating elements
const doubled = numbers.map(x => x * 2);
const withUpdatedSecond = numbers.map((x, i) => i === 1 ? 99 : x);

// Filtering
const evens = numbers.filter(x => x % 2 === 0);
```

### Using Libraries for Deep Immutability

```javascript
// Immer library for easier immutable updates
import produce from 'immer';

const state = {
  users: [
    { id: 1, name: 'Alice', posts: [] },
    { id: 2, name: 'Bob', posts: [] }
  ]
};

// With Immer (looks like mutation but creates new object)
const newState = produce(state, draft => {
  draft.users[0].posts.push({ id: 1, title: 'Hello' });
});

// Without Immer (verbose)
const newState2 = {
  ...state,
  users: state.users.map((user, i) =>
    i === 0
      ? { ...user, posts: [...user.posts, { id: 1, title: 'Hello' }] }
      : user
  )
};
```

---

## First-Class and Higher-Order Functions

### First-Class Functions

Functions are values that can be:
- Assigned to variables
- Passed as arguments
- Returned from other functions

```javascript
// Assign to variable
const greet = function(name) {
  return `Hello, ${name}!`;
};

// Pass as argument
const names = ['Alice', 'Bob', 'Charlie'];
const greetings = names.map(greet);

// Return from function
function createMultiplier(factor) {
  return function(number) {
    return number * factor;
  };
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

console.log(double(5)); // 10
console.log(triple(5)); // 15
```

### Higher-Order Functions

Functions that take functions as arguments or return functions.

```javascript
// Common higher-order functions
const numbers = [1, 2, 3, 4, 5];

// map: Transform each element
const doubled = numbers.map(x => x * 2);

// filter: Select elements
const evens = numbers.filter(x => x % 2 === 0);

// reduce: Combine elements
const sum = numbers.reduce((acc, x) => acc + x, 0);

// Custom higher-order function
function repeat(n, action) {
  for (let i = 0; i < n; i++) {
    action(i);
  }
}

repeat(3, i => console.log(`Iteration ${i}`));
```

### Practical Higher-Order Functions

```javascript
// once: Execute function only once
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

const initialize = once(() => {
  console.log('Initializing...');
  return { initialized: true };
});

initialize(); // Logs "Initializing..."
initialize(); // Does nothing, returns cached result

// memoize: Cache results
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

const fibonacci = memoize(function(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
});

console.log(fibonacci(40)); // Fast with memoization
```

---

## Function Composition

### Basic Composition

Combining simple functions to create complex ones.

```javascript
// Manual composition
const add1 = x => x + 1;
const multiply2 = x => x * 2;
const square = x => x * x;

const result = square(multiply2(add1(5)));
console.log(result); // 144: ((5 + 1) * 2)² = 12² = 144

// compose: Right-to-left composition
const compose = (...fns) =>
  x => fns.reduceRight((acc, fn) => fn(acc), x);

const calculate = compose(square, multiply2, add1);
console.log(calculate(5)); // 144

// pipe: Left-to-right composition (more readable)
const pipe = (...fns) =>
  x => fns.reduce((acc, fn) => fn(acc), x);

const calculate2 = pipe(add1, multiply2, square);
console.log(calculate2(5)); // 144
```

### Real-World Example

```javascript
// Data transformation pipeline
const users = [
  { name: 'Alice', age: 25, active: true },
  { name: 'Bob', age: 30, active: false },
  { name: 'Charlie', age: 35, active: true }
];

// Individual functions
const filterActive = users => users.filter(u => u.active);
const getNames = users => users.map(u => u.name);
const toUpperCase = names => names.map(n => n.toUpperCase());
const joinWithComma = arr => arr.join(', ');

// Compose pipeline
const getActiveUserNames = pipe(
  filterActive,
  getNames,
  toUpperCase,
  joinWithComma
);

console.log(getActiveUserNames(users)); // "ALICE, CHARLIE"
```

### Point-Free Style

Writing functions without mentioning arguments.

```javascript
// Not point-free
const double = numbers => numbers.map(x => x * 2);

// Point-free (no explicit arguments)
const double = map(x => x * 2);

// Helper functions for point-free style
const map = fn => arr => arr.map(fn);
const filter = fn => arr => arr.filter(fn);
const reduce = (fn, init) => arr => arr.reduce(fn, init);

// Point-free pipeline
const processNumbers = pipe(
  filter(x => x > 0),
  map(x => x * 2),
  reduce((sum, x) => sum + x, 0)
);

console.log(processNumbers([1, -2, 3, -4, 5])); // 18
```

---

## Currying and Partial Application

### Currying

Converting a function with multiple arguments into a sequence of functions with single arguments.

```javascript
// Regular function
function add(a, b, c) {
  return a + b + c;
}

// Curried function
function addCurried(a) {
  return function(b) {
    return function(c) {
      return a + b + c;
    };
  };
}

// Arrow function syntax
const addCurried = a => b => c => a + b + c;

console.log(addCurried(1)(2)(3)); // 6

// Partial application
const add1 = addCurried(1);
const add1and2 = add1(2);
console.log(add1and2(3)); // 6

// Auto-curry utility
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    } else {
      return function(...moreArgs) {
        return curried.apply(this, args.concat(moreArgs));
      };
    }
  };
}

const add3 = curry((a, b, c) => a + b + c);
console.log(add3(1)(2)(3)); // 6
console.log(add3(1, 2)(3)); // 6
console.log(add3(1)(2, 3)); // 6
```

### Practical Currying Examples

```javascript
// Configurable logger
const log = level => message => {
  console.log(`[${level}] ${message}`);
};

const logError = log('ERROR');
const logInfo = log('INFO');

logError('Something went wrong'); // [ERROR] Something went wrong
logInfo('Process completed'); // [INFO] Process completed

// Flexible filtering
const filter = predicate => arr => arr.filter(predicate);

const filterEvens = filter(x => x % 2 === 0);
const filterPositive = filter(x => x > 0);

console.log(filterEvens([1, 2, 3, 4])); // [2, 4]
console.log(filterPositive([-1, 2, -3, 4])); // [2, 4]

// API request builder
const request = method => url => data =>
  fetch(url, { method, body: JSON.stringify(data) });

const post = request('POST');
const put = request('PUT');

const createUser = post('/api/users');
const updateUser = put('/api/users');

createUser({ name: 'Alice' });
updateUser({ id: 1, name: 'Alice Updated' });
```

### Partial Application

```javascript
// Partial application utility
function partial(fn, ...fixedArgs) {
  return function(...remainingArgs) {
    return fn(...fixedArgs, ...remainingArgs);
  };
}

// Example
function greet(greeting, name) {
  return `${greeting}, ${name}!`;
}

const sayHello = partial(greet, 'Hello');
const sayGoodbye = partial(greet, 'Goodbye');

console.log(sayHello('Alice')); // Hello, Alice!
console.log(sayGoodbye('Bob')); // Goodbye, Bob!
```

---

## Functors and Monads

### Functors

A functor is a container that can be mapped over.

```javascript
// Array is a functor
[1, 2, 3].map(x => x * 2); // [2, 4, 6]

// Custom functor: Box
class Box {
  constructor(value) {
    this.value = value;
  }

  map(fn) {
    return new Box(fn(this.value));
  }

  fold(fn) {
    return fn(this.value);
  }
}

const result = Box(5)
  .map(x => x + 1)
  .map(x => x * 2)
  .fold(x => x); // Extract value

console.log(result); // 12
```

### Maybe Monad (Handling null/undefined)

```javascript
class Maybe {
  constructor(value) {
    this.value = value;
  }

  static of(value) {
    return new Maybe(value);
  }

  isNothing() {
    return this.value === null || this.value === undefined;
  }

  map(fn) {
    return this.isNothing() ? this : Maybe.of(fn(this.value));
  }

  getOrElse(defaultValue) {
    return this.isNothing() ? defaultValue : this.value;
  }
}

// Usage
const user = { name: 'Alice', address: { city: 'NYC' } };

const getCity = user =>
  Maybe.of(user)
    .map(u => u.address)
    .map(a => a.city)
    .getOrElse('Unknown');

console.log(getCity(user)); // NYC
console.log(getCity({})); // Unknown
```

### Either Monad (Error Handling)

```javascript
class Either {
  constructor(value) {
    this.value = value;
  }

  static left(value) {
    const either = new Either(value);
    either.isLeft = true;
    return either;
  }

  static right(value) {
    const either = new Either(value);
    either.isLeft = false;
    return either;
  }

  map(fn) {
    return this.isLeft ? this : Either.right(fn(this.value));
  }

  fold(leftFn, rightFn) {
    return this.isLeft ? leftFn(this.value) : rightFn(this.value);
  }
}

// Usage
const parseJSON = str => {
  try {
    return Either.right(JSON.parse(str));
  } catch (e) {
    return Either.left(e.message);
  }
};

const result1 = parseJSON('{"name":"Alice"}')
  .map(obj => obj.name)
  .fold(
    error => `Error: ${error}`,
    value => `Success: ${value}`
  );

console.log(result1); // Success: Alice

const result2 = parseJSON('invalid json')
  .fold(
    error => `Error: ${error}`,
    value => `Success: ${value}`
  );

console.log(result2); // Error: Unexpected token...
```

---

## Practical Patterns

### 1. Declarative Data Transformation

```javascript
const orders = [
  { id: 1, total: 100, status: 'completed' },
  { id: 2, total: 200, status: 'pending' },
  { id: 3, total: 150, status: 'completed' }
];

// Calculate total of completed orders
const completedTotal = orders
  .filter(order => order.status === 'completed')
  .map(order => order.total)
  .reduce((sum, total) => sum + total, 0);

console.log(completedTotal); // 250
```

### 2. Function Factories

```javascript
// Create specialized validators
function createValidator(rules) {
  return function(value) {
    return rules.every(rule => rule(value));
  };
}

const isValidEmail = createValidator([
  email => email.includes('@'),
  email => email.length > 5,
  email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
]);

console.log(isValidEmail('user@example.com')); // true
console.log(isValidEmail('invalid')); // false
```

### 3. Transducers

```javascript
// Compose map and filter into single pass
const transduce = (transformFn, reducerFn, initial, arr) => {
  return arr.reduce(transformFn(reducerFn), initial);
};

const mapTransducer = fn => reducer => (acc, value) =>
  reducer(acc, fn(value));

const filterTransducer = predicate => reducer => (acc, value) =>
  predicate(value) ? reducer(acc, value) : acc;

const compose = (...fns) => x => fns.reduceRight((acc, fn) => fn(acc), x);

// Single-pass transformation
const transform = compose(
  mapTransducer(x => x * 2),
  filterTransducer(x => x > 5)
);

const result = transduce(
  transform,
  (acc, x) => acc + x,
  0,
  [1, 2, 3, 4, 5]
);

console.log(result); // 18 (6 + 8 + 10)
```

---

## Best Practices

1. **Favor Pure Functions**
   - Easier to test and reason about
   - Can be memoized for performance

2. **Avoid Mutations**
   - Use spread operators and array methods
   - Consider using Immer for complex updates

3. **Compose Small Functions**
   - Build complex logic from simple pieces
   - Easier to reuse and maintain

4. **Use Descriptive Names**
   - Functions should describe what they do
   - Avoid generic names like `process` or `handle`

5. **Embrace Declarative Style**
   - Say what you want, not how to get it
   - Use map/filter/reduce over loops

---

## Resources

- [Functional Programming in JavaScript (Book)](https://mostly-adequate.gitbook.io/mostly-adequate-guide/)
- [Ramda.js](https://ramdajs.com/) - Functional programming library
- [Folktale](https://folktale.origamitower.com/) - FP utilities
- [fp-ts](https://gcanti.github.io/fp-ts/) - TypeScript FP library

---

**Next:** [Modern ES6+ Features](./07-modern-javascript.md)
