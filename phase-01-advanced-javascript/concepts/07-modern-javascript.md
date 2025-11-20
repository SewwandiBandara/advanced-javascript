# Modern JavaScript Features (ES6+)

## Overview

Modern JavaScript (ES6/ES2015 and beyond) introduced powerful features that make code more expressive, concise, and maintainable. This guide covers essential modern JavaScript features with practical examples.

---

## Table of Contents

1. [Destructuring](#destructuring)
2. [Spread and Rest Operators](#spread-and-rest-operators)
3. [Template Literals](#template-literals)
4. [Arrow Functions](#arrow-functions)
5. [Default Parameters](#default-parameters)
6. [Optional Chaining and Nullish Coalescing](#optional-chaining-and-nullish-coalescing)
7. [Modules](#modules)
8. [Proxy and Reflect API](#proxy-and-reflect-api)
9. [Symbols and Iterators](#symbols-and-iterators)
10. [WeakMap and WeakSet](#weakmap-and-weakset)
11. [Meta-programming Techniques](#meta-programming-techniques)

---

## Destructuring

### Array Destructuring

```javascript
// Basic array destructuring
const [first, second, third] = [1, 2, 3];
console.log(first, second, third); // 1 2 3

// Skip elements
const [a, , c] = [1, 2, 3];
console.log(a, c); // 1 3

// Rest pattern
const [head, ...tail] = [1, 2, 3, 4, 5];
console.log(head); // 1
console.log(tail); // [2, 3, 4, 5]

// Default values
const [x = 10, y = 20] = [5];
console.log(x, y); // 5 20

// Swapping variables
let num1 = 10, num2 = 20;
[num1, num2] = [num2, num1];
console.log(num1, num2); // 20 10

// Nested destructuring
const [p, [q, r]] = [1, [2, 3]];
console.log(p, q, r); // 1 2 3
```

### Object Destructuring

```javascript
// Basic object destructuring
const { name, age } = { name: 'Alice', age: 25, city: 'NYC' };
console.log(name, age); // Alice 25

// Rename variables
const { name: userName, age: userAge } = { name: 'Bob', age: 30 };
console.log(userName, userAge); // Bob 30

// Default values
const { x = 10, y = 20 } = { x: 5 };
console.log(x, y); // 5 20

// Rest properties
const { a, b, ...rest } = { a: 1, b: 2, c: 3, d: 4 };
console.log(a, b, rest); // 1 2 { c: 3, d: 4 }

// Nested destructuring
const user = {
  id: 1,
  name: 'Alice',
  address: {
    city: 'NYC',
    zip: '10001'
  }
};

const { name, address: { city, zip } } = user;
console.log(name, city, zip); // Alice NYC 10001

// Function parameters
function greet({ name, age = 18 }) {
  console.log(`Hello ${name}, you are ${age} years old`);
}

greet({ name: 'Alice', age: 25 }); // Hello Alice, you are 25 years old
greet({ name: 'Bob' }); // Hello Bob, you are 18 years old
```

### Practical Examples

```javascript
// Swap without temp variable
let a = 1, b = 2;
[a, b] = [b, a];

// Extract values from regex match
const [, year, month, day] = /(\d{4})-(\d{2})-(\d{2})/.exec('2024-01-15');
console.log(year, month, day); // 2024 01 15

// Config objects with defaults
function createServer({ port = 3000, host = 'localhost', debug = false } = {}) {
  console.log(`Server running on ${host}:${port}, debug: ${debug}`);
}

createServer({ port: 8080 }); // Server running on localhost:8080, debug: false
```

---

## Spread and Rest Operators

### Spread Operator (...)

```javascript
// Array spreading
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const combined = [...arr1, ...arr2];
console.log(combined); // [1, 2, 3, 4, 5, 6]

// Array cloning (shallow)
const original = [1, 2, 3];
const clone = [...original];

// Object spreading (ES2018)
const obj1 = { a: 1, b: 2 };
const obj2 = { c: 3, d: 4 };
const merged = { ...obj1, ...obj2 };
console.log(merged); // { a: 1, b: 2, c: 3, d: 4 }

// Overriding properties
const defaults = { theme: 'dark', lang: 'en' };
const userSettings = { lang: 'es' };
const settings = { ...defaults, ...userSettings };
console.log(settings); // { theme: 'dark', lang: 'es' }

// Function arguments
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

const nums = [1, 2, 3, 4];
console.log(sum(...nums)); // 10

// String to array
const chars = [..."hello"];
console.log(chars); // ['h', 'e', 'l', 'l', 'o']
```

### Rest Parameters

```javascript
// Collect remaining arguments
function multiply(multiplier, ...numbers) {
  return numbers.map(n => n * multiplier);
}

console.log(multiply(2, 1, 2, 3)); // [2, 4, 6]

// Must be last parameter
// function invalid(...args, last) {} // ❌ SyntaxError

// Replaces arguments object
function sum(...numbers) {
  // numbers is a real array, not array-like
  return numbers.reduce((a, b) => a + b, 0);
}
```

---

## Template Literals

### Basic Usage

```javascript
// String interpolation
const name = 'Alice';
const age = 25;
const message = `Hello, ${name}! You are ${age} years old.`;
console.log(message);

// Multi-line strings
const html = `
  <div class="card">
    <h2>${name}</h2>
    <p>Age: ${age}</p>
  </div>
`;

// Expression evaluation
const price = 100;
const tax = 0.08;
console.log(`Total: $${(price * (1 + tax)).toFixed(2)}`); // Total: $108.00
```

### Tagged Templates

```javascript
// Custom string processing
function highlight(strings, ...values) {
  return strings.reduce((result, str, i) => {
    const value = values[i] !== undefined
      ? `<mark>${values[i]}</mark>`
      : '';
    return result + str + value;
  }, '');
}

const name = 'Alice';
const skill = 'JavaScript';
const html = highlight`${name} is learning ${skill}`;
// <mark>Alice</mark> is learning <mark>JavaScript</mark>

// SQL query builder (caution: this is simplified, use parameterized queries in production)
function sql(strings, ...values) {
  return {
    text: strings.reduce((query, str, i) => {
      return query + str + (values[i] !== undefined ? `$${i + 1}` : '');
    }, ''),
    values: values
  };
}

const userId = 42;
const query = sql`SELECT * FROM users WHERE id = ${userId}`;
console.log(query);
// { text: 'SELECT * FROM users WHERE id = $1', values: [42] }

// Styled components pattern
function css(strings, ...values) {
  return strings.reduce((result, str, i) => {
    return result + str + (values[i] || '');
  }, '');
}

const primaryColor = '#007bff';
const styles = css`
  .button {
    background-color: ${primaryColor};
    padding: 10px 20px;
  }
`;
```

---

## Arrow Functions

### Syntax and Features

```javascript
// Regular function
function add(a, b) {
  return a + b;
}

// Arrow function
const add = (a, b) => a + b;

// Single parameter (parentheses optional)
const double = x => x * 2;

// No parameters
const getRandom = () => Math.random();

// Multi-line body (requires explicit return)
const complexOperation = (x, y) => {
  const result = x * y;
  return result + 10;
};

// Returning object literal (wrap in parentheses)
const createPerson = (name, age) => ({ name, age });
```

### Lexical `this` Binding

```javascript
// Problem with regular functions
const obj = {
  name: 'Alice',
  hobbies: ['reading', 'coding'],

  // Regular function
  printHobbies: function() {
    this.hobbies.forEach(function(hobby) {
      console.log(this.name + ' likes ' + hobby);
      // ❌ `this` is undefined (or global object)
    });
  }
};

// Solution 1: Arrow function (recommended)
const obj = {
  name: 'Alice',
  hobbies: ['reading', 'coding'],

  printHobbies() {
    this.hobbies.forEach(hobby => {
      console.log(`${this.name} likes ${hobby}`);
      // ✅ `this` refers to obj
    });
  }
};

// Solution 2: bind
printHobbies: function() {
  this.hobbies.forEach(function(hobby) {
    console.log(`${this.name} likes ${hobby}`);
  }.bind(this));
}

// Arrow functions in classes
class Timer {
  constructor() {
    this.seconds = 0;
  }

  start() {
    setInterval(() => {
      this.seconds++;
      console.log(this.seconds);
      // ✅ `this` refers to Timer instance
    }, 1000);
  }
}
```

### When NOT to Use Arrow Functions

```javascript
// ❌ Object methods (if you need `this`)
const person = {
  name: 'Alice',
  greet: () => {
    console.log(`Hello, ${this.name}`);
    // `this` doesn't refer to person
  }
};

// ✅ Use method shorthand instead
const person = {
  name: 'Alice',
  greet() {
    console.log(`Hello, ${this.name}`);
  }
};

// ❌ Constructor functions
const Person = (name) => {
  this.name = name; // ❌ Arrow functions can't be constructors
};

// ❌ When you need `arguments`
const sum = () => {
  console.log(arguments); // ❌ `arguments` not available
};

// ✅ Use rest parameters instead
const sum = (...args) => {
  return args.reduce((a, b) => a + b, 0);
};
```

---

## Default Parameters

```javascript
// Basic default parameters
function greet(name = 'Guest', greeting = 'Hello') {
  return `${greeting}, ${name}!`;
}

console.log(greet()); // Hello, Guest!
console.log(greet('Alice')); // Hello, Alice!
console.log(greet('Bob', 'Hi')); // Hi, Bob!

// Expressions as defaults
function createId(prefix = 'user', id = Date.now()) {
  return `${prefix}_${id}`;
}

// Parameters can reference earlier parameters
function calculateArea(width, height = width) {
  return width * height;
}

console.log(calculateArea(5)); // 25 (square)
console.log(calculateArea(5, 10)); // 50 (rectangle)

// undefined triggers default, null doesn't
function test(value = 'default') {
  console.log(value);
}

test(undefined); // 'default'
test(null); // null
test(0); // 0
test(''); // ''

// Destructuring with defaults
function createUser({
  name = 'Anonymous',
  age = 18,
  role = 'user'
} = {}) {
  return { name, age, role };
}

console.log(createUser()); // { name: 'Anonymous', age: 18, role: 'user' }
console.log(createUser({ name: 'Alice' })); // { name: 'Alice', age: 18, role: 'user' }
```

---

## Optional Chaining and Nullish Coalescing

### Optional Chaining (?.)

```javascript
// Without optional chaining
const user = {
  name: 'Alice',
  address: {
    city: 'NYC'
  }
};

// ❌ Verbose null checking
const city = user && user.address && user.address.city;

// ✅ Optional chaining (ES2020)
const city = user?.address?.city;
console.log(city); // 'NYC'

const zipCode = user?.address?.zipCode;
console.log(zipCode); // undefined (no error)

// Array access
const arr = [1, 2, 3];
console.log(arr?.[0]); // 1
console.log(arr?.[10]); // undefined

const missingArr = null;
console.log(missingArr?.[0]); // undefined (no error)

// Function calls
const obj = {
  method: () => 'Hello'
};

console.log(obj.method?.()); // 'Hello'
console.log(obj.missing?.()); // undefined (no error)

// Real-world example
const response = await fetch('/api/user');
const userName = response?.data?.user?.name ?? 'Unknown';
```

### Nullish Coalescing (??)

```javascript
// Problem with || operator
const count = 0;
const result1 = count || 10; // 10 (treats 0 as falsy)

// ✅ Nullish coalescing only checks null/undefined
const result2 = count ?? 10; // 0

const text = '';
console.log(text || 'default'); // 'default'
console.log(text ?? 'default'); // ''

const isValid = false;
console.log(isValid || true); // true
console.log(isValid ?? true); // false

// Combining with optional chaining
const config = {
  timeout: 0,
  retries: null
};

const timeout = config?.timeout ?? 5000; // 0 (respects 0)
const retries = config?.retries ?? 3; // 3 (null becomes default)

// Assignment operator (ES2021)
let value;
value ??= 100; // Assigns 100 if value is null/undefined
console.log(value); // 100

value = 50;
value ??= 100; // Doesn't assign (value is 50)
console.log(value); // 50
```

---

## Modules

### Export Syntax

```javascript
// Named exports
export const PI = 3.14159;

export function add(a, b) {
  return a + b;
}

export class Calculator {
  multiply(a, b) {
    return a * b;
  }
}

// Export list
const subtract = (a, b) => a - b;
const divide = (a, b) => a / b;

export { subtract, divide };

// Rename exports
export { subtract as minus, divide as div };

// Default export (one per module)
export default class User {
  constructor(name) {
    this.name = name;
  }
}

// Or
class User {
  constructor(name) {
    this.name = name;
  }
}

export default User;

// Mix default and named exports
export default function main() {}
export const helper = () => {};
```

### Import Syntax

```javascript
// Named imports
import { add, subtract } from './math.js';

// Rename imports
import { add as addition } from './math.js';

// Import all as namespace
import * as math from './math.js';
console.log(math.add(2, 3));

// Default import
import User from './User.js';

// Mix default and named
import User, { validateEmail } from './User.js';

// Import for side effects only
import './polyfills.js';

// Re-export
export { add, subtract } from './math.js';
export * from './utils.js';
```

### Dynamic Imports

```javascript
// Load module dynamically
async function loadModule() {
  const module = await import('./heavy-module.js');
  module.doSomething();
}

// Conditional loading
if (condition) {
  const { feature } = await import('./feature.js');
  feature();
}

// Lazy loading in React
const LazyComponent = lazy(() => import('./Component.js'));

// Error handling
try {
  const module = await import('./module.js');
} catch (error) {
  console.error('Failed to load module:', error);
}

// Loading multiple modules
const [moduleA, moduleB] = await Promise.all([
  import('./moduleA.js'),
  import('./moduleB.js')
]);
```

---

## Proxy and Reflect API

### Proxy Basics

```javascript
// Create a proxy
const target = {
  message: 'Hello'
};

const handler = {
  get(target, property) {
    console.log(`Getting ${property}`);
    return target[property];
  },

  set(target, property, value) {
    console.log(`Setting ${property} to ${value}`);
    target[property] = value;
    return true; // Indicates success
  }
};

const proxy = new Proxy(target, handler);

proxy.message; // Logs: "Getting message"
proxy.message = 'Hi'; // Logs: "Setting message to Hi"
```

### Practical Proxy Examples

```javascript
// Validation
function createValidator(schema) {
  return new Proxy({}, {
    set(target, property, value) {
      const validator = schema[property];

      if (validator && !validator(value)) {
        throw new Error(`Invalid value for ${property}`);
      }

      target[property] = value;
      return true;
    }
  });
}

const userSchema = {
  age: value => typeof value === 'number' && value > 0,
  name: value => typeof value === 'string' && value.length > 0
};

const user = createValidator(userSchema);
user.name = 'Alice'; // ✅
user.age = 25; // ✅
// user.age = -5; // ❌ Error: Invalid value for age

// Negative array indices
function createNegativeIndexArray(array) {
  return new Proxy(array, {
    get(target, property) {
      const index = Number(property);

      if (index < 0) {
        return target[target.length + index];
      }

      return target[property];
    }
  });
}

const arr = createNegativeIndexArray([1, 2, 3, 4, 5]);
console.log(arr[-1]); // 5
console.log(arr[-2]); // 4

// Observable object (reactive programming)
function createObservable(target, onChange) {
  return new Proxy(target, {
    set(target, property, value) {
      const oldValue = target[property];
      target[property] = value;
      onChange(property, value, oldValue);
      return true;
    }
  });
}

const state = createObservable({ count: 0 }, (prop, newVal, oldVal) => {
  console.log(`${prop} changed from ${oldVal} to ${newVal}`);
});

state.count = 1; // Logs: "count changed from 0 to 1"
```

### Reflect API

```javascript
// Reflect provides functional methods for proxy operations
const obj = { x: 1, y: 2 };

// Instead of: obj.x
Reflect.get(obj, 'x'); // 1

// Instead of: obj.x = 10
Reflect.set(obj, 'x', 10);

// Instead of: delete obj.x
Reflect.deleteProperty(obj, 'x');

// Check if property exists
Reflect.has(obj, 'y'); // true

// Get prototype
Reflect.getPrototypeOf(obj);

// Define property
Reflect.defineProperty(obj, 'z', {
  value: 3,
  writable: true
});

// Combine with Proxy
const handler = {
  get(target, property) {
    console.log(`Accessing ${property}`);
    return Reflect.get(target, property); // Forward to default behavior
  }
};
```

---

## Symbols and Iterators

### Symbols

```javascript
// Create unique identifiers
const id = Symbol('id');
const id2 = Symbol('id');

console.log(id === id2); // false (each Symbol is unique)

// Use as object keys
const user = {
  name: 'Alice',
  [id]: 123
};

console.log(user[id]); // 123
console.log(user.id); // undefined

// Symbols are hidden from enumeration
console.log(Object.keys(user)); // ['name']
console.log(Object.getOwnPropertySymbols(user)); // [Symbol(id)]

// Global symbol registry
const globalId = Symbol.for('app.id');
const sameId = Symbol.for('app.id');

console.log(globalId === sameId); // true

// Well-known symbols
Symbol.iterator
Symbol.toStringTag
Symbol.toPrimitive
```

### Custom Iterators

```javascript
// Make object iterable
const range = {
  from: 1,
  to: 5,

  [Symbol.iterator]() {
    let current = this.from;
    const last = this.to;

    return {
      next() {
        if (current <= last) {
          return { value: current++, done: false };
        } else {
          return { done: true };
        }
      }
    };
  }
};

for (let num of range) {
  console.log(num); // 1, 2, 3, 4, 5
}

// Spread with custom iterator
console.log([...range]); // [1, 2, 3, 4, 5]

// Generator function (simpler)
const range2 = {
  from: 1,
  to: 5,

  *[Symbol.iterator]() {
    for (let i = this.from; i <= this.to; i++) {
      yield i;
    }
  }
};

// Infinite iterator
function* fibonacci() {
  let [a, b] = [0, 1];

  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}

const fib = fibonacci();
console.log(fib.next().value); // 0
console.log(fib.next().value); // 1
console.log(fib.next().value); // 1
console.log(fib.next().value); // 2
```

---

## WeakMap and WeakSet

### WeakMap

```javascript
// Keys must be objects, values can be anything
const weakMap = new WeakMap();

let obj = { name: 'Alice' };
weakMap.set(obj, 'some metadata');

console.log(weakMap.get(obj)); // 'some metadata'

// When obj is no longer referenced, it can be garbage collected
obj = null; // weakMap entry is automatically removed

// Use case: Private data
const privateData = new WeakMap();

class User {
  constructor(name, email) {
    this.name = name;
    privateData.set(this, { email });
  }

  getEmail() {
    return privateData.get(this).email;
  }
}

const user = new User('Alice', 'alice@example.com');
console.log(user.name); // 'Alice'
console.log(user.email); // undefined
console.log(user.getEmail()); // 'alice@example.com'

// Use case: Caching
const cache = new WeakMap();

function process(obj) {
  if (cache.has(obj)) {
    return cache.get(obj);
  }

  const result = expensiveOperation(obj);
  cache.set(obj, result);
  return result;
}
```

### WeakSet

```javascript
// Store objects without preventing garbage collection
const visited = new WeakSet();

function traverse(node) {
  if (visited.has(node)) {
    return; // Avoid cycles
  }

  visited.add(node);

  // Process node...

  node.children.forEach(child => traverse(child));
}

// Use case: Tag objects
const disabledElements = new WeakSet();

function disableElement(element) {
  disabledElements.add(element);
  element.setAttribute('disabled', 'true');
}

function isDisabled(element) {
  return disabledElements.has(element);
}
```

---

## Meta-programming Techniques

### Reflect Metadata (Experimental)

```javascript
// Decorators (Stage 3 proposal)
function logged(target, key, descriptor) {
  const original = descriptor.value;

  descriptor.value = function(...args) {
    console.log(`Calling ${key} with`, args);
    const result = original.apply(this, args);
    console.log(`Result:`, result);
    return result;
  };

  return descriptor;
}

class Calculator {
  @logged
  add(a, b) {
    return a + b;
  }
}

const calc = new Calculator();
calc.add(2, 3);
// Logs: "Calling add with [2, 3]"
// Logs: "Result: 5"
```

### Property Descriptors

```javascript
// Define property with custom behavior
const obj = {};

Object.defineProperty(obj, 'readOnly', {
  value: 42,
  writable: false,
  enumerable: true,
  configurable: false
});

obj.readOnly = 100; // Fails silently (or throws in strict mode)
console.log(obj.readOnly); // 42

// Getter and setter
Object.defineProperty(obj, 'fullName', {
  get() {
    return `${this.firstName} ${this.lastName}`;
  },
  set(value) {
    [this.firstName, this.lastName] = value.split(' ');
  }
});

obj.fullName = 'Alice Johnson';
console.log(obj.firstName); // 'Alice'
console.log(obj.fullName); // 'Alice Johnson'
```

---

## Best Practices

1. **Use const and let, avoid var**
2. **Prefer arrow functions for callbacks**
3. **Use template literals for string concatenation**
4. **Destructure when extracting multiple properties**
5. **Use spread operator for immutable updates**
6. **Leverage optional chaining for safe property access**
7. **Use modules for code organization**
8. **Apply default parameters for flexibility**

---

## Resources

- [MDN JavaScript Reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [ES6 Features](http://es6-features.org/)
- [Can I Use](https://caniuse.com/) - Browser compatibility
- [TC39 Proposals](https://github.com/tc39/proposals) - Upcoming features

---

**Next:** [Main Project - Reactive State Library](../projects/reactive-state-library/)
