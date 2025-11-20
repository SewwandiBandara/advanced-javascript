# Exercises: Modern JavaScript Features

## Exercise 1: Destructuring Mastery (Easy)

Use destructuring in various scenarios:

```javascript
// 1. Extract values with defaults
const config = { port: 3000, timeout: null };
// Extract port (default 8080), host (default 'localhost'), timeout (default 5000)

// 2. Swap variables without temp
let a = 1, b = 2;
// Swap using destructuring

// 3. Extract nested values
const user = {
  id: 1,
  profile: {
    name: 'Alice',
    address: {
      city: 'NYC',
      zip: '10001'
    }
  }
};
// Extract city and zip

// 4. Function parameters
function createUser(/* destructure with defaults */) {
  // name (required), age (default 18), role (default 'user')
}

createUser({ name: 'Bob', age: 25 });
```

---

## Exercise 2: Spread Operator Patterns (Easy)

Use spread operator for various operations:

```javascript
// 1. Merge objects with override
const defaults = { theme: 'dark', lang: 'en', fontSize: 14 };
const userPrefs = { lang: 'es', fontSize: 16 };
// Result: { theme: 'dark', lang: 'es', fontSize: 16 }

// 2. Add property conditionally
const includeExtra = true;
const obj = {
  name: 'Alice',
  ...(includeExtra && { extra: 'data' })
};

// 3. Remove property immutably
const { password, ...publicUser } = { id: 1, name: 'Alice', password: '123' };

// 4. Deep clone (with limitations)
const original = { a: 1, b: { c: 2 } };
// Clone properly
```

---

## Exercise 3: Template Literals Advanced (Medium)

Create tagged template functions:

```javascript
// 1. SQL query builder
function sql(strings, ...values) {
  // Build parameterized query
  // Return { text, values }
}

const userId = 42;
const query = sql`SELECT * FROM users WHERE id = ${userId}`;
// { text: 'SELECT * FROM users WHERE id = $1', values: [42] }

// 2. HTML escaper
function html(strings, ...values) {
  // Escape values to prevent XSS
}

const userInput = '<script>alert("xss")</script>';
const safe = html`<div>${userInput}</div>`;
// <div>&lt;script&gt;alert("xss")&lt;/script&gt;</div>

// 3. Styled component
function css(strings, ...values) {
  // Process CSS with variables
}

const primaryColor = '#007bff';
const styles = css`
  .button {
    background: ${primaryColor};
    padding: 10px;
  }
`;
```

---

## Exercise 4: Optional Chaining & Nullish Coalescing (Medium)

Use modern operators effectively:

```javascript
const data = {
  user: {
    profile: null,
    settings: {
      theme: 'dark',
      notifications: 0
    }
  }
};

// 1. Safe property access
// Get data.user.profile.name or 'Anonymous'

// 2. Preserve falsy values
// Get data.user.settings.notifications (0), not default

// 3. Safe method calls
// Call data.user.save?.() if exists

// 4. Nullish assignment
let config = null;
// Assign default if null/undefined: config ??= {}
```

---

## Exercise 5: Proxy for Validation (Medium)

Create a validation proxy:

```javascript
function createValidator(schema) {
  return new Proxy({}, {
    set(target, prop, value) {
      // Validate against schema[prop]
      // Throw error if invalid
    }
  });
}

const userSchema = {
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  age: v => typeof v === 'number' && v >= 0 && v <= 150,
  name: v => typeof v === 'string' && v.length > 0
};

const user = createValidator(userSchema);
user.email = 'test@example.com'; // ✓
user.age = 25; // ✓
user.age = -5; // ✗ Error
user.email = 'invalid'; // ✗ Error
```

---

## Exercise 6: Custom Iterators (Medium)

Make objects iterable:

```javascript
// 1. Range iterator
const range = {
  from: 1,
  to: 5,
  [Symbol.iterator]() {
    // Implement iterator
  }
};

console.assert([...range].join(',') === '1,2,3,4,5');

// 2. Fibonacci generator
function* fibonacci(max) {
  // Yield fibonacci numbers up to max
}

console.assert([...fibonacci(10)].join(',') === '0,1,1,2,3,5,8');

// 3. Async iterator for API pagination
class PaginatedAPI {
  async *[Symbol.asyncIterator]() {
    // Fetch pages automatically
  }
}

for await (const item of new PaginatedAPI('/api/items')) {
  console.log(item);
}
```

---

## Exercise 7: Symbols for Privacy (Medium)

Use symbols for private properties:

```javascript
const _private = Symbol('private');

class SecureClass {
  constructor(data) {
    this[_private] = data;
  }

  getData() {
    return this[_private];
  }
}

const obj = new SecureClass('secret');
console.log(obj.getData()); // 'secret'
console.log(obj[_private]); // undefined (symbol not exposed)
console.log(Object.keys(obj)); // [] (symbol hidden)
```

---

## Exercise 8: Advanced Proxy Patterns (Hard)

Implement advanced proxy patterns:

```javascript
// 1. Observable object
function createObservable(target, onChange) {
  // Proxy that calls onChange on any property change
}

const state = createObservable({ count: 0 }, (prop, newVal, oldVal) => {
  console.log(`${prop}: ${oldVal} → ${newVal}`);
});

state.count = 1; // Logs: "count: 0 → 1"

// 2. Negative array indices
function createSmartArray(arr) {
  // arr[-1] returns last element
  // arr[-2] returns second to last, etc.
}

const arr = createSmartArray([1, 2, 3, 4, 5]);
console.assert(arr[-1] === 5);
console.assert(arr[-2] === 4);

// 3. Default values
function createDefaultObject(defaults) {
  // Return proxy that provides default values for missing properties
}

const obj = createDefaultObject({ a: 1, b: 2 });
console.assert(obj.a === 1);
console.assert(obj.missing === undefined);
```

---

## Exercise 9: WeakMap for Metadata (Hard)

Use WeakMap for object metadata without memory leaks:

```javascript
const metadata = new WeakMap();

class ElementManager {
  register(element, data) {
    metadata.set(element, {
      created: Date.now(),
      ...data
    });
  }

  getData(element) {
    return metadata.get(element);
  }

  hasData(element) {
    return metadata.has(element);
  }
}

// Test
let div = document.createElement('div');
const manager = new ElementManager();

manager.register(div, { id: 'test', value: 42 });
console.assert(manager.hasData(div) === true);

div = null; // Metadata is automatically garbage collected
```

---

## Bonus Challenge: Module System

Create a simple module system:

```javascript
const modules = {};

function define(name, dependencies, factory) {
  // Register module with dependencies
}

function require(name) {
  // Load and return module
}

// Usage:
define('math', [], () => {
  return {
    add: (a, b) => a + b,
    multiply: (a, b) => a * b
  };
});

define('calculator', ['math'], (math) => {
  return {
    calculate: (a, b, op) => {
      if (op === '+') return math.add(a, b);
      if (op === '*') return math.multiply(a, b);
    }
  };
});

const calc = require('calculator');
console.assert(calc.calculate(2, 3, '+') === 5);
```

---

## Submission Guidelines

1. Create `modern-javascript-solutions.js`
2. Use modern ES6+ features
3. No transpilation needed (use latest JavaScript)
4. Include browser compatibility notes

**Time Estimate:** 3-4 hours
