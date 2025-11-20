# Solutions: Functional Programming Patterns

## Exercise 1 Solution: Pure Functions

```javascript
// IMPURE → PURE: Counter
// Before
let count = 0;
function increment() {
  return ++count;
}

// After
function increment(count) {
  return count + 1;
}

// Usage
let myCount = 0;
myCount = increment(myCount);

// IMPURE → PURE: Cart
// Before
const cart = [];
function addToCart(item) {
  cart.push(item);
  return cart;
}

// After
function addToCart(cart, item) {
  return [...cart, item];
}

// Usage
let myCart = [];
myCart = addToCart(myCart, { id: 1, name: 'Product' });

// IMPURE → PURE: Random User
// Before
function getRandomUser(users) {
  const index = Math.floor(Math.random() * users.length);
  return users[index];
}

// After
function getUserAtIndex(users, index) {
  return users[index];
}

// Usage (caller provides randomness)
const users = [/*...*/];
const index = Math.floor(Math.random() * users.length);
const user = getUserAtIndex(users, index);
```

---

## Exercise 2 Solution: Immutable Updates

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
const newState1 = {
  ...state,
  user: {
    ...state.user,
    address: {
      ...state.user.address,
      city: 'LA'
    }
  }
};

// Task 2: Add new order
const newState2 = {
  ...state,
  user: {
    ...state.user,
    orders: [...state.user.orders, { id: 3, total: 150 }]
  }
};

// Task 3: Update order 1 total to 120
const newState3 = {
  ...state,
  user: {
    ...state.user,
    orders: state.user.orders.map(order =>
      order.id === 1 ? { ...order, total: 120 } : order
    )
  }
};

// Verify immutability
console.assert(state.user.address.city === 'NYC');
console.assert(newState1.user.address.city === 'LA');
```

---

## Exercise 3 Solution: Function Composition

```javascript
const compose = (...fns) =>
  x => fns.reduceRight((acc, fn) => fn(acc), x);

const pipe = (...fns) =>
  x => fns.reduce((acc, fn) => fn(acc), x);

// Test functions
const add1 = x => x + 1;
const multiply2 = x => x * 2;
const square = x => x * x;

const calculate1 = compose(square, multiply2, add1);
console.assert(calculate1(5) === 144); // ((5 + 1) * 2)² = 12² = 144

const calculate2 = pipe(add1, multiply2, square);
console.assert(calculate2(5) === 144);

// Real-world example
const trim = str => str.trim();
const toLowerCase = str => str.toLowerCase();
const capitalize = str => str.charAt(0).toUpperCase() + str.slice(1);

const formatName = pipe(trim, toLowerCase, capitalize);

console.log(formatName('  ALICE  ')); // "Alice"
```

---

## Exercise 4 Solution: Currying

```javascript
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

// Another example
const filter = curry((fn, arr) => arr.filter(fn));
const map = curry((fn, arr) => arr.map(fn));

const filterEven = filter(x => x % 2 === 0);
const doubleAll = map(x => x * 2);

const numbers = [1, 2, 3, 4, 5];
console.log(filterEven(numbers)); // [2, 4]
console.log(doubleAll(numbers)); // [2, 4, 6, 8, 10]
```

---

## Exercise 5 Solution: Higher-Order Functions

```javascript
// 1. once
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
  console.log('Initialized');
  return { initialized: true };
});

initialize(); // Logs "Initialized"
initialize(); // Does nothing

// 2. after
function after(n, fn) {
  let count = 0;

  return function(...args) {
    count++;
    if (count >= n) {
      return fn.apply(this, args);
    }
  };
}

const logAfter3 = after(3, () => console.log('Called 3 times!'));
logAfter3(); // Nothing
logAfter3(); // Nothing
logAfter3(); // Logs "Called 3 times!"

// 3. memoize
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

const slowFn = memoize((n) => {
  console.log('Computing...');
  return n * n;
});

slowFn(5); // Logs "Computing...", returns 25
slowFn(5); // Returns 25 (cached, no log)
```

---

## Exercise 6 Solution: Maybe Monad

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

  flatMap(fn) {
    return this.isNothing() ? this : fn(this.value);
  }

  getOrElse(defaultValue) {
    return this.isNothing() ? defaultValue : this.value;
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

// Real-world example
const getNestedValue = (obj, path) =>
  path.reduce(
    (maybe, key) => maybe.flatMap(val => Maybe.of(val[key])),
    Maybe.of(obj)
  );

const result = getNestedValue(user, ['address', 'city']).getOrElse('N/A');
console.log(result); // "NYC"
```

---

## Exercise 7 Solution: Transducers

```javascript
const map = fn => reducer => (acc, val) =>
  reducer(acc, fn(val));

const filter = pred => reducer => (acc, val) =>
  pred(val) ? reducer(acc, val) : acc;

const compose = (...fns) =>
  x => fns.reduceRight((acc, fn) => fn(acc), x);

const transduce = (xform, reducer, init, data) =>
  data.reduce(xform(reducer), init);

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

// Alternative: without transducers (less efficient, creates intermediate arrays)
const traditionalResult = numbers
  .map(x => x * 2)
  .filter(x => x > 5)
  .reduce((acc, x) => acc + x, 0);

console.assert(traditionalResult === 18);
```

---

## Exercise 8 Solution: Point-Free Style

```javascript
const map = fn => arr => arr.map(fn);
const filter = fn => arr => arr.filter(fn);
const prop = key => obj => obj[key];
const pipe = (...fns) => x => fns.reduce((acc, fn) => fn(acc), x);

const getActiveUserNames = pipe(
  filter(prop('active')),
  map(prop('name')),
  map(name => name.toUpperCase())
);

const users = [
  { name: 'Alice', active: true },
  { name: 'Bob', active: false },
  { name: 'Charlie', active: true }
];

const result = getActiveUserNames(users);
console.assert(result.join(',') === 'ALICE,CHARLIE');

// Alternative with more helpers
const toUpperCase = str => str.toUpperCase();
const join = sep => arr => arr.join(sep);

const getActiveUserNamesString = pipe(
  filter(prop('active')),
  map(prop('name')),
  map(toUpperCase),
  join(',')
);

console.assert(getActiveUserNamesString(users) === 'ALICE,CHARLIE');
```

---

## Bonus Solution: Functional Library

```javascript
const FP = {
  // Array operations
  map: fn => arr => arr.map(fn),
  filter: fn => arr => arr.filter(fn),
  reduce: (fn, init) => arr => arr.reduce(fn, init),

  // Composition
  compose: (...fns) => x => fns.reduceRight((acc, fn) => fn(acc), x),
  pipe: (...fns) => x => fns.reduce((acc, fn) => fn(acc), x),

  // Currying
  curry(fn) {
    return function curried(...args) {
      return args.length >= fn.length
        ? fn.apply(this, args)
        : (...moreArgs) => curried.apply(this, args.concat(moreArgs));
    };
  },

  partial(fn, ...fixedArgs) {
    return (...remainingArgs) => fn(...fixedArgs, ...remainingArgs);
  },

  // Memoization
  memoize(fn) {
    const cache = new Map();
    return (...args) => {
      const key = JSON.stringify(args);
      if (cache.has(key)) return cache.get(key);
      const result = fn(...args);
      cache.set(key, result);
      return result;
    };
  },

  once(fn) {
    let called = false;
    let result;
    return (...args) => {
      if (!called) {
        called = true;
        result = fn(...args);
      }
      return result;
    };
  },

  // Monads
  Maybe: class Maybe {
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

    flatMap(fn) {
      return this.isNothing() ? this : fn(this.value);
    }

    getOrElse(defaultValue) {
      return this.isNothing() ? defaultValue : this.value;
    }
  },

  Either: class Either {
    constructor(value, isLeft = false) {
      this.value = value;
      this.isLeft = isLeft;
    }

    static left(value) {
      return new Either(value, true);
    }

    static right(value) {
      return new Either(value, false);
    }

    map(fn) {
      return this.isLeft ? this : Either.right(fn(this.value));
    }

    fold(leftFn, rightFn) {
      return this.isLeft ? leftFn(this.value) : rightFn(this.value);
    }
  }
};

// Usage example
const { map, filter, pipe, curry, Maybe } = FP;

const processNumbers = pipe(
  filter(x => x > 0),
  map(x => x * 2)
);

console.log(processNumbers([1, -2, 3, -4, 5])); // [2, 6, 10]
```
