# Closures, Lexical Scope & Execution Context

## 🎯 What You'll Learn

- Understanding lexical scope and scope chains
- How closures work under the hood
- Execution contexts and the call stack
- Practical applications of closures
- Common pitfalls and how to avoid them
- Performance considerations

---

## 1. Lexical Scope

**Lexical scope** means that the accessibility of variables is determined by the physical location of the code (where functions are written), not where they are called.

### The Scope Chain

JavaScript uses a hierarchical scope chain to resolve variable references:

```javascript
const global = 'I am global';

function outer() {
  const outerVar = 'I am from outer';

  function inner() {
    const innerVar = 'I am from inner';

    console.log(innerVar);   // ✅ Access own scope
    console.log(outerVar);   // ✅ Access parent scope
    console.log(global);     // ✅ Access global scope
  }

  inner();
  // console.log(innerVar); // ❌ Error: innerVar is not defined
}

outer();
```

**Key Concept**: JavaScript searches for variables starting from the innermost scope and moves outward until it finds the variable or reaches the global scope.

### Scope Types in JavaScript

1. **Global Scope** - Accessible everywhere
2. **Function Scope** - Created by functions
3. **Block Scope** - Created by `{}` with `let` and `const` (ES6+)
4. **Module Scope** - Each module has its own scope (ES6 modules)

```javascript
// Global Scope
var globalVar = 'global';

function demo() {
  // Function Scope
  var functionVar = 'function';

  if (true) {
    // Block Scope
    let blockVar = 'block';
    const blockConst = 'constant';
    var functionScoped = 'hoisted to function';

    console.log(blockVar); // ✅ Works
  }

  // console.log(blockVar); // ❌ Error
  console.log(functionScoped); // ✅ Works (var is function-scoped)
}
```

---

## 2. Execution Context

Every time JavaScript code runs, it creates an **execution context** that contains:

1. **Variable Environment** - Variables, functions, arguments
2. **Scope Chain** - References to outer scopes
3. **`this` binding** - The value of `this`

### Types of Execution Contexts

1. **Global Execution Context** - Created when script first runs
2. **Function Execution Context** - Created when a function is called
3. **Eval Execution Context** - Created by `eval()` (avoid using)

### Execution Context Lifecycle

```javascript
// 1. Creation Phase
function example(a) {
  var b = 2;

  function inner() {
    return b;
  }

  return inner;
}

// During Creation Phase:
// - Variables are hoisted (initialized as undefined)
// - Functions are hoisted (fully available)
// - Scope chain is established
// - 'this' is determined

// 2. Execution Phase
const result = example(1);
// - Variables are assigned actual values
// - Code is executed line by line
```

### The Call Stack

The call stack tracks execution contexts in a LIFO (Last In, First Out) manner:

```javascript
function first() {
  console.log('First function');
  second();
  console.log('First function again');
}

function second() {
  console.log('Second function');
  third();
  console.log('Second function again');
}

function third() {
  console.log('Third function');
}

first();

// Call Stack Visualization:
// 1. [global]
// 2. [global, first]
// 3. [global, first, second]
// 4. [global, first, second, third]
// 5. [global, first, second]
// 6. [global, first]
// 7. [global]
```

---

## 3. Closures: The Core Concept

A **closure** is a function that has access to variables from its outer (enclosing) scope, even after the outer function has finished executing.

### How Closures Work

```javascript
function createCounter() {
  let count = 0; // This variable is "closed over"

  return function() {
    count++;
    return count;
  };
}

const counter = createCounter();
console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3

// The inner function maintains access to 'count'
// even though createCounter() has finished executing!
```

**Why does this work?**

1. When `createCounter()` executes, it creates an execution context
2. The returned function "remembers" its lexical environment
3. The `count` variable is kept alive in memory
4. Each call to `counter()` accesses the same `count` variable

### Multiple Closures Sharing State

```javascript
function createWallet() {
  let balance = 0;

  return {
    deposit(amount) {
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (amount > balance) {
        return 'Insufficient funds';
      }
      balance -= amount;
      return balance;
    },
    getBalance() {
      return balance;
    }
  };
}

const myWallet = createWallet();
myWallet.deposit(100);   // 100
myWallet.withdraw(30);   // 70
myWallet.getBalance();   // 70

// All three methods share access to the same 'balance' variable
```

---

## 4. Practical Applications of Closures

### 4.1 Data Privacy (Encapsulation)

```javascript
function createUser(name) {
  // Private variables
  let _name = name;
  let _email = '';

  // Public interface
  return {
    getName() {
      return _name;
    },
    setEmail(email) {
      // Validation logic
      if (email.includes('@')) {
        _email = email;
        return true;
      }
      return false;
    },
    getEmail() {
      return _email;
    }
  };
}

const user = createUser('Alice');
console.log(user.getName()); // 'Alice'
// console.log(user._name);  // undefined (private!)
user.setEmail('alice@example.com');
console.log(user.getEmail()); // 'alice@example.com'
```

### 4.2 Function Factories

```javascript
function createMultiplier(multiplier) {
  return function(number) {
    return number * multiplier;
  };
}

const double = createMultiplier(2);
const triple = createMultiplier(3);
const quadruple = createMultiplier(4);

console.log(double(5));     // 10
console.log(triple(5));     // 15
console.log(quadruple(5));  // 20
```

### 4.3 Partial Application & Currying

```javascript
// Partial Application
function multiply(a, b) {
  return a * b;
}

function partial(fn, ...fixedArgs) {
  return function(...remainingArgs) {
    return fn(...fixedArgs, ...remainingArgs);
  };
}

const multiplyBy5 = partial(multiply, 5);
console.log(multiplyBy5(3)); // 15

// Currying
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

const curriedMultiply = curry((a, b, c) => a * b * c);
console.log(curriedMultiply(2)(3)(4));     // 24
console.log(curriedMultiply(2, 3)(4));     // 24
console.log(curriedMultiply(2)(3, 4));     // 24
```

### 4.4 Memoization

```javascript
function memoize(fn) {
  const cache = {};

  return function(...args) {
    const key = JSON.stringify(args);

    if (key in cache) {
      console.log('Fetching from cache:', key);
      return cache[key];
    }

    console.log('Calculating result');
    const result = fn.apply(this, args);
    cache[key] = result;
    return result;
  };
}

function expensiveOperation(n) {
  // Simulate expensive calculation
  let sum = 0;
  for (let i = 0; i < n * 1000000; i++) {
    sum += i;
  }
  return sum;
}

const memoizedOp = memoize(expensiveOperation);
memoizedOp(100); // Calculating result (slow)
memoizedOp(100); // Fetching from cache (instant!)
```

### 4.5 Event Handlers with Private State

```javascript
function createButton(label) {
  let clickCount = 0;

  return {
    render() {
      const button = document.createElement('button');
      button.textContent = label;

      button.addEventListener('click', () => {
        clickCount++;
        console.log(`${label} clicked ${clickCount} times`);
      });

      return button;
    },
    getClickCount() {
      return clickCount;
    }
  };
}

const loginButton = createButton('Login');
// Each button maintains its own click count
```

### 4.6 Module Pattern

```javascript
const Calculator = (function() {
  // Private variables and functions
  let history = [];

  function addToHistory(operation, result) {
    history.push({ operation, result, timestamp: Date.now() });
  }

  // Public API
  return {
    add(a, b) {
      const result = a + b;
      addToHistory(`${a} + ${b}`, result);
      return result;
    },
    subtract(a, b) {
      const result = a - b;
      addToHistory(`${a} - ${b}`, result);
      return result;
    },
    getHistory() {
      return [...history]; // Return copy to prevent mutation
    },
    clearHistory() {
      history = [];
    }
  };
})();

Calculator.add(5, 3);      // 8
Calculator.subtract(10, 4); // 6
console.log(Calculator.getHistory());
// Cannot access 'history' or 'addToHistory' directly
```

---

## 5. Common Pitfalls

### 5.1 Closures in Loops (Classic Issue)

**Problem:**
```javascript
// ❌ Common mistake
for (var i = 0; i < 3; i++) {
  setTimeout(function() {
    console.log(i); // Prints: 3, 3, 3
  }, 1000);
}
```

**Why?** All timeout callbacks share the same `i` variable, which is 3 after the loop completes.

**Solutions:**

```javascript
// ✅ Solution 1: Use let (block scope)
for (let i = 0; i < 3; i++) {
  setTimeout(function() {
    console.log(i); // Prints: 0, 1, 2
  }, 1000);
}

// ✅ Solution 2: IIFE (Immediately Invoked Function Expression)
for (var i = 0; i < 3; i++) {
  (function(j) {
    setTimeout(function() {
      console.log(j); // Prints: 0, 1, 2
    }, 1000);
  })(i);
}

// ✅ Solution 3: Function factory
function createLogger(index) {
  return function() {
    console.log(index);
  };
}

for (var i = 0; i < 3; i++) {
  setTimeout(createLogger(i), 1000);
}
```

### 5.2 Accidental Global Variables

```javascript
function problematic() {
  // ❌ Forgot 'var', 'let', or 'const'
  leakedVariable = 'I am global now!';
}

problematic();
console.log(leakedVariable); // Works (but shouldn't!)

// ✅ Solution: Use strict mode
'use strict';
function safe() {
  strictVariable = 'This will throw an error';
}
```

### 5.3 Memory Leaks

```javascript
// ❌ Potential memory leak
function createHugeArray() {
  const hugeArray = new Array(1000000).fill('data');

  return function() {
    // Even if we don't use hugeArray, it stays in memory
    // because of the closure
    console.log('Function called');
  };
}

// ✅ Solution: Only close over what you need
function optimized() {
  const hugeArray = new Array(1000000).fill('data');
  const importantValue = hugeArray.length;

  return function() {
    // Only 'importantValue' is kept in memory
    console.log(importantValue);
  };
}
```

---

## 6. Performance Considerations

### Memory Usage

```javascript
// Less efficient: Creates new function each time
class Counter1 {
  constructor() {
    this.count = 0;
    this.increment = () => {
      this.count++;
    };
  }
}

// More efficient: Shared method on prototype
class Counter2 {
  constructor() {
    this.count = 0;
  }

  increment() {
    this.count++;
  }
}
```

### When to Use Closures

**Use closures when:**
- You need data privacy
- Creating function factories
- Implementing callbacks with state
- Creating modules
- Memoization and caching

**Avoid closures when:**
- Simple utility functions don't need them
- You can use class methods instead
- Performance is critical and you're creating thousands of instances

---

## 7. Advanced Closure Patterns

### 7.1 Revealing Module Pattern

```javascript
const myModule = (function() {
  // Private
  let privateVar = 0;

  function privateMethod() {
    return privateVar * 2;
  }

  // Public
  function publicMethod() {
    privateVar++;
    return privateMethod();
  }

  function getPrivateVar() {
    return privateVar;
  }

  // Reveal public interface
  return {
    doSomething: publicMethod,
    getValue: getPrivateVar
  };
})();
```

### 7.2 Singleton Pattern

```javascript
const Singleton = (function() {
  let instance;

  function createInstance() {
    const object = {
      name: 'Singleton',
      getValue() {
        return Math.random();
      }
    };
    return object;
  }

  return {
    getInstance() {
      if (!instance) {
        instance = createInstance();
      }
      return instance;
    }
  };
})();

const instance1 = Singleton.getInstance();
const instance2 = Singleton.getInstance();
console.log(instance1 === instance2); // true
```

### 7.3 Function Composition with Closures

```javascript
const compose = (...fns) => {
  return function(initialValue) {
    return fns.reduceRight((acc, fn) => fn(acc), initialValue);
  };
};

const add5 = x => x + 5;
const multiply3 = x => x * 3;
const subtract2 = x => x - 2;

const compute = compose(subtract2, multiply3, add5);
console.log(compute(10)); // (10 + 5) * 3 - 2 = 43
```

---

## 8. Debugging Closures

### Using Chrome DevTools

1. Set breakpoints in closure functions
2. Inspect the **Scope** panel to see closed-over variables
3. Use `console.dir(functionName)` to see `[[Scopes]]`

```javascript
function outer() {
  const secret = 'hidden value';

  function inner() {
    debugger; // Pause here
    console.log(secret);
  }

  return inner;
}

const fn = outer();
console.dir(fn); // See [[Scopes]] in console
fn(); // Debugger will pause
```

---

## 🎯 Key Takeaways

1. **Lexical scope** is determined by where code is written, not where it's called
2. **Closures** allow functions to access variables from their outer scope
3. Closures are created every time a function is created
4. Use closures for **data privacy**, **function factories**, and **maintaining state**
5. Be aware of **memory implications** when using closures
6. Understand the **call stack** and **execution contexts** to reason about scope

---

## 📚 Next Steps

- Complete the [exercises](../exercises/01-closures-and-scope.md)
- Study the [working examples](../examples/01-closures-and-scope/)
- Apply these concepts in the main project

---

## 🔗 Additional Resources

- [MDN: Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)
- [You Don't Know JS: Scope & Closures](https://github.com/getify/You-Dont-Know-JS/tree/2nd-ed/scope-closures)
- [JavaScript Visualizer](https://www.jsv9000.app/) - See execution context in action
