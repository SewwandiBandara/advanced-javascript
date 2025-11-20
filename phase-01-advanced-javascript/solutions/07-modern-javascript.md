# Solutions: Modern JavaScript Features

## Exercise 1 Solution: Destructuring Mastery

```javascript
// 1. Extract values with defaults
const config = { port: 3000, timeout: null };
const { port = 8080, host = 'localhost', timeout = 5000 } = config;

console.log(port); // 3000
console.log(host); // 'localhost'
console.log(timeout); // null (not undefined, so default not used)

// 2. Swap variables
let a = 1, b = 2;
[a, b] = [b, a];
console.assert(a === 2 && b === 1);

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

const { profile: { address: { city, zip } } } = user;
console.log(city, zip); // "NYC" "10001"

// 4. Function parameters
function createUser({ name, age = 18, role = 'user' }) {
  return { name, age, role };
}

console.log(createUser({ name: 'Bob', age: 25 }));
// { name: 'Bob', age: 25, role: 'user' }

console.log(createUser({ name: 'Alice' }));
// { name: 'Alice', age: 18, role: 'user' }
```

---

## Exercise 2 Solution: Spread Operator Patterns

```javascript
// 1. Merge objects with override
const defaults = { theme: 'dark', lang: 'en', fontSize: 14 };
const userPrefs = { lang: 'es', fontSize: 16 };
const merged = { ...defaults, ...userPrefs };

console.log(merged);
// { theme: 'dark', lang: 'es', fontSize: 16 }

// 2. Add property conditionally
const includeExtra = true;
const obj = {
  name: 'Alice',
  ...(includeExtra && { extra: 'data' })
};

console.log(obj); // { name: 'Alice', extra: 'data' }

// 3. Remove property immutably
const user = { id: 1, name: 'Alice', password: '123' };
const { password, ...publicUser } = user;

console.log(publicUser); // { id: 1, name: 'Alice' }
console.assert(!('password' in publicUser));

// 4. Deep clone (with limitations - shallow for nested objects)
const original = { a: 1, b: { c: 2 } };

// Shallow clone (nested object still referenced)
const shallow = { ...original };
shallow.b.c = 3; // Mutates original.b.c!

// Deep clone options
const deepClone1 = JSON.parse(JSON.stringify(original)); // Works for JSON-serializable
const deepClone2 = structuredClone(original); // ES2022, proper deep clone

console.assert(deepClone2.b !== original.b);
```

---

## Exercise 3 Solution: Tagged Templates

```javascript
// 1. SQL query builder
function sql(strings, ...values) {
  const text = strings.reduce((result, str, i) => {
    return result + str + (values[i] !== undefined ? `$${i + 1}` : '');
  }, '');

  return { text, values };
}

const userId = 42;
const query = sql`SELECT * FROM users WHERE id = ${userId}`;
console.log(query);
// { text: 'SELECT * FROM users WHERE id = $1', values: [42] }

// 2. HTML escaper
function html(strings, ...values) {
  const escape = str =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

  return strings.reduce((result, str, i) => {
    const value = values[i] !== undefined ? escape(values[i]) : '';
    return result + str + value;
  }, '');
}

const userInput = '<script>alert("xss")</script>';
const safe = html`<div>${userInput}</div>`;
console.log(safe);
// <div>&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</div>

// 3. Styled component
function css(strings, ...values) {
  return strings.reduce((result, str, i) => {
    return result + str + (values[i] || '');
  }, '');
}

const primaryColor = '#007bff';
const padding = '10px';

const styles = css`
  .button {
    background: ${primaryColor};
    padding: ${padding};
    border: none;
  }
`;

console.log(styles);
```

---

## Exercise 4 Solution: Optional Chaining & Nullish Coalescing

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
const name = data.user.profile?.name ?? 'Anonymous';
console.assert(name === 'Anonymous');

// 2. Preserve falsy values
const notifications = data.user.settings.notifications ?? 10;
console.assert(notifications === 0); // Not 10, because 0 is not null/undefined

// Without nullish coalescing (wrong):
const wrong = data.user.settings.notifications || 10;
console.assert(wrong === 10); // Wrong! Treats 0 as falsy

// 3. Safe method calls
const saveResult = data.user.save?.() ?? 'No save method';
console.assert(saveResult === 'No save method');

// 4. Nullish assignment
let config = null;
config ??= { default: true };
console.assert(config.default === true);

config.theme = 'dark';
config.theme ??= 'light'; // Doesn't assign, theme is already set
console.assert(config.theme === 'dark');

// Logical assignment operators (ES2021)
let x = 0;
x ||= 10; // x = 10 (0 is falsy)
x &&= 20; // x = 20 (10 is truthy)
x ??= 30; // x = 20 (not null/undefined)
```

---

## Exercise 5 Solution: Proxy for Validation

```javascript
function createValidator(schema) {
  return new Proxy({}, {
    set(target, prop, value) {
      const validator = schema[prop];

      if (!validator) {
        throw new Error(`No validator for property: ${prop}`);
      }

      if (!validator(value)) {
        throw new Error(`Invalid value for ${prop}: ${value}`);
      }

      target[prop] = value;
      return true;
    },

    get(target, prop) {
      return target[prop];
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
console.log(user.email, user.age);

try {
  user.age = -5; // ✗ Throws error
} catch (e) {
  console.log(e.message); // "Invalid value for age: -5"
}

try {
  user.email = 'invalid'; // ✗ Throws error
} catch (e) {
  console.log(e.message); // "Invalid value for email: invalid"
}
```

---

## Exercise 6 Solution: Custom Iterators

```javascript
// 1. Range iterator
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

console.assert([...range].join(',') === '1,2,3,4,5');

// 2. Fibonacci generator
function* fibonacci(max) {
  let [a, b] = [0, 1];

  while (a <= max) {
    yield a;
    [a, b] = [b, a + b];
  }
}

console.assert([...fibonacci(10)].join(',') === '0,1,1,2,3,5,8');

// 3. Async iterator for API pagination
class PaginatedAPI {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async *[Symbol.asyncIterator]() {
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      try {
        const response = await fetch(`${this.baseUrl}?page=${page}`);
        const data = await response.json();

        for (const item of data.items) {
          yield item;
        }

        hasMore = data.hasMore;
        page++;
      } catch (error) {
        console.error('Error fetching page:', error);
        break;
      }
    }
  }
}

// Usage
const api = new PaginatedAPI('/api/items');
for await (const item of api) {
  console.log(item);
}
```

---

## Exercise 7 Solution: Symbols for Privacy

```javascript
const _private = Symbol('private');
const _secret = Symbol('secret');

class SecureClass {
  constructor(data, secret) {
    this[_private] = data;
    this[_secret] = secret;
  }

  getData() {
    return this[_private];
  }

  getSecret() {
    // Only accessible through method
    return this[_secret];
  }
}

const obj = new SecureClass('public data', 'secret data');

console.log(obj.getData()); // 'public data'
console.log(obj.getSecret()); // 'secret data'

// Cannot access directly
console.log(obj[_private]); // undefined (symbol not exposed)
console.log(obj._private); // undefined

// Symbols hidden from iteration
console.log(Object.keys(obj)); // []
console.log(Object.getOwnPropertyNames(obj)); // []

// But can be discovered with getOwnPropertySymbols
console.log(Object.getOwnPropertySymbols(obj)); // [Symbol(private), Symbol(secret)]
```

---

## Exercise 8 Solution: Advanced Proxy Patterns

```javascript
// 1. Observable object
function createObservable(target, onChange) {
  return new Proxy(target, {
    set(obj, prop, value) {
      const oldValue = obj[prop];
      obj[prop] = value;

      if (oldValue !== value) {
        onChange(prop, value, oldValue);
      }

      return true;
    }
  });
}

const state = createObservable({ count: 0 }, (prop, newVal, oldVal) => {
  console.log(`${prop}: ${oldVal} → ${newVal}`);
});

state.count = 1; // Logs: "count: 0 → 1"
state.count = 2; // Logs: "count: 1 → 2"

// 2. Negative array indices
function createSmartArray(arr) {
  return new Proxy(arr, {
    get(target, prop) {
      const index = Number(prop);

      if (Number.isInteger(index) && index < 0) {
        return target[target.length + index];
      }

      return target[prop];
    }
  });
}

const arr = createSmartArray([1, 2, 3, 4, 5]);
console.assert(arr[-1] === 5);
console.assert(arr[-2] === 4);
console.assert(arr[0] === 1);

// 3. Default values
function createDefaultObject(defaults) {
  return new Proxy({}, {
    get(target, prop) {
      return prop in target ? target[prop] : defaults[prop];
    },

    set(target, prop, value) {
      target[prop] = value;
      return true;
    }
  });
}

const obj = createDefaultObject({ a: 1, b: 2, fallback: 'default' });
console.assert(obj.a === 1);
console.assert(obj.missing === undefined);
console.assert(obj.fallback === 'default');

obj.custom = 'value';
console.assert(obj.custom === 'value');
```

---

## Exercise 9 Solution: WeakMap for Metadata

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

  updateData(element, updates) {
    if (!metadata.has(element)) {
      throw new Error('Element not registered');
    }

    const current = metadata.get(element);
    metadata.set(element, { ...current, ...updates });
  }
}

// Test
let div = document.createElement('div');
const manager = new ElementManager();

manager.register(div, { id: 'test', value: 42 });
console.assert(manager.hasData(div) === true);

const data = manager.getData(div);
console.assert(data.value === 42);
console.assert(typeof data.created === 'number');

manager.updateData(div, { value: 100 });
console.assert(manager.getData(div).value === 100);

// When element is removed, metadata is automatically GC'd
div = null; // Metadata will be garbage collected
```

---

## Bonus Solution: Module System

```javascript
const modules = {};
const cache = {};

function define(name, dependencies, factory) {
  modules[name] = { dependencies, factory };
}

function require(name) {
  if (cache[name]) {
    return cache[name];
  }

  const module = modules[name];
  if (!module) {
    throw new Error(`Module not found: ${name}`);
  }

  const deps = module.dependencies.map(dep => require(dep));
  const exports = module.factory(...deps);

  cache[name] = exports;
  return exports;
}

// Usage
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
      throw new Error('Unknown operation');
    }
  };
});

const calc = require('calculator');
console.assert(calc.calculate(2, 3, '+') === 5);
console.assert(calc.calculate(2, 3, '*') === 6);

// Verify caching
console.assert(require('calculator') === calc); // Same reference
```
