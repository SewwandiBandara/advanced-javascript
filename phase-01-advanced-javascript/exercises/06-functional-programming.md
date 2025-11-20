# Exercises: Functional Programming Patterns

## Exercise 1: Pure Functions (Easy)

Convert impure functions to pure functions:

```javascript
// IMPURE
let count = 0;
function increment() {
  return ++count;
}

// IMPURE
const cart = [];
function addToCart(item) {
  cart.push(item);
  return cart;
}

// IMPURE
function getRandomUser(users) {
  const index = Math.floor(Math.random() * users.length);
  return users[index];
}

// Task: Rewrite as pure functions
```

---

## Exercise 2: Immutable Updates (Easy)

Perform immutable updates on nested data:

```javascript
const state = {
  user: {
    name: 'Alice',
    address: {
      city: 'NYC',
      zip: '10001'
    },
    orders: [
      { id: 1, total: 100 },
      { id: 2, total: 200 }
    ]
  }
};

// Task 1: Update city to 'LA'
// Task 2: Add new order { id: 3, total: 150 }
// Task 3: Update order 1 total to 120
// All without mutating original state
```

---

## Exercise 3: Function Composition (Medium)

Implement compose and pipe functions:

```javascript
const compose = (...fns) => /* Your implementation */;
const pipe = (...fns) => /* Your implementation */;

// Test functions
const add1 = x => x + 1;
const multiply2 = x => x * 2;
const square = x => x * x;

const calculate1 = compose(square, multiply2, add1);
console.assert(calculate1(5) === 144); // ((5 + 1) * 2)² = 144

const calculate2 = pipe(add1, multiply2, square);
console.assert(calculate2(5) === 144); // Same result, different order
```

---

## Exercise 4: Currying (Medium)

Implement auto-curry function:

```javascript
function curry(fn) {
  // Your implementation
}

// Test
const add = (a, b, c) => a + b + c;
const curriedAdd = curry(add);

console.assert(curriedAdd(1)(2)(3) === 6);
console.assert(curriedAdd(1, 2)(3) === 6);
console.assert(curriedAdd(1)(2, 3) === 6);
console.assert(curriedAdd(1, 2, 3) === 6);

// Practical example
const multiply = curry((a, b, c) => a * b * c);
const double = multiply(2);
const doubleAndTriple = double(3);

console.assert(doubleAndTriple(4) === 24); // 2 * 3 * 4
```

---

## Exercise 5: Higher-Order Functions (Medium)

Create useful higher-order functions:

```javascript
// 1. once - Execute function only once
function once(fn) {
  // Your implementation
}

const initialize = once(() => console.log('Initialized'));
initialize(); // Logs "Initialized"
initialize(); // Does nothing

// 2. after - Execute after N calls
function after(n, fn) {
  // Your implementation
}

const logAfter3 = after(3, () => console.log('Called 3 times!'));
logAfter3(); // Nothing
logAfter3(); // Nothing
logAfter3(); // Logs "Called 3 times!"

// 3. memoize - Cache results
function memoize(fn) {
  // Your implementation with cache
}

const slowFn = memoize((n) => {
  // Expensive operation
  return n * n;
});

slowFn(5); // Calculates
slowFn(5); // Returns cached result
```

---

## Exercise 6: Functors and Monads (Hard)

Implement Maybe monad:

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
    // Implement: apply fn if not nothing
  }

  flatMap(fn) {
    // Implement: apply fn and flatten
  }

  getOrElse(defaultValue) {
    // Implement: return value or default
  }
}

// Test
const user = { name: 'Alice', address: { city: 'NYC' } };

const city = Maybe.of(user)
  .map(u => u.address)
  .map(a => a.city)
  .getOrElse('Unknown');

console.assert(city === 'NYC');

const missing = Maybe.of(null)
  .map(u => u.address)
  .map(a => a.city)
  .getOrElse('Unknown');

console.assert(missing === 'Unknown');
```

---

## Exercise 7: Transducers (Hard)

Implement transducers for efficient data transformations:

```javascript
const map = fn => reducer => (acc, val) => reducer(acc, fn(val));
const filter = pred => reducer => (acc, val) => pred(val) ? reducer(acc, val) : acc;

const transduce = (xform, reducer, init, data) => {
  // Your implementation
};

// Test
const numbers = [1, 2, 3, 4, 5];

const result = transduce(
  compose(
    map(x => x * 2),
    filter(x => x > 5)
  ),
  (acc, x) => acc + x,
  0,
  numbers
);

console.assert(result === 18); // (6 + 8 + 10)
```

---

## Exercise 8: Point-Free Style (Hard)

Refactor to point-free style:

```javascript
// Before (not point-free)
const getActiveUsers = users => users.filter(u => u.active);
const getUserNames = users => users.map(u => u.name);
const toUpperCase = names => names.map(n => n.toUpperCase());

// Task: Refactor using point-free style
const map = fn => arr => arr.map(fn);
const filter = fn => arr => arr.filter(fn);
const prop = key => obj => obj[key];

const getActiveUserNames = pipe(
  // Your implementation
);

const users = [
  { name: 'Alice', active: true },
  { name: 'Bob', active: false },
  { name: 'Charlie', active: true }
];

const result = getActiveUserNames(users);
console.assert(result.join(',') === 'ALICE,CHARLIE');
```

---

## Bonus Challenge: Build a Functional Library

Create a mini functional programming library with:

- `map`, `filter`, `reduce`
- `compose`, `pipe`
- `curry`, `partial`
- `memoize`, `once`
- `Maybe`, `Either` monads

All functions should be pure and composable.

---

## Submission Guidelines

1. Create `functional-programming-solutions.js`
2. All functions must be pure
3. No mutations allowed
4. Use composition where possible
5. Include tests for all functions

**Time Estimate:** 3-4 hours
