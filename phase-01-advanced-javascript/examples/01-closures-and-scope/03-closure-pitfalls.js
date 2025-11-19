/**
 * Common Closure Pitfalls and Solutions
 *
 * Demonstrates common mistakes and how to fix them
 */

console.log('=== Closures in Loops - The Classic Problem ===\n');

// Problem: Using var in loops
console.log('❌ Problem with var:');
for (var i = 0; i < 3; i++) {
  setTimeout(function() {
    console.log('var i:', i); // All print 3!
  }, 100);
}

setTimeout(() => {
  console.log('\n✅ Solution 1: Use let (block scope)');
  for (let i = 0; i < 3; i++) {
    setTimeout(function() {
      console.log('let i:', i); // Prints 0, 1, 2
    }, 100);
  }
}, 200);

setTimeout(() => {
  console.log('\n✅ Solution 2: IIFE (Immediately Invoked Function Expression)');
  for (var i = 0; i < 3; i++) {
    (function(j) {
      setTimeout(function() {
        console.log('IIFE j:', j); // Prints 0, 1, 2
      }, 100);
    })(i);
  }
}, 400);

setTimeout(() => {
  console.log('\n✅ Solution 3: Function Factory');
  function createLogger(index) {
    return function() {
      console.log('Factory index:', index);
    };
  }

  for (var i = 0; i < 3; i++) {
    setTimeout(createLogger(i), 100);
  }
}, 600);

// Memory Leak Examples
setTimeout(() => {
  console.log('\n=== Memory Leaks with Closures ===\n');

  // Problem: Closing over large objects
  console.log('❌ Memory Leak Example:');
  function createLeakyFunction() {
    const hugeArray = new Array(1000000).fill('data');
    const hugeObject = { data: hugeArray, metadata: 'lots of data' };

    // Even though we don't use the huge data, it stays in memory!
    return function() {
      return 'I keep the huge data alive unnecessarily';
    };
  }

  console.log('Created leaky function (holds 1M items in memory)');

  // Solution: Only close over what you need
  console.log('\n✅ Optimized Version:');
  function createOptimizedFunction() {
    const hugeArray = new Array(1000000).fill('data');
    const importantValue = hugeArray.length; // Extract only what we need
    const metadata = 'lots of data';

    // Now the huge array can be garbage collected
    return function() {
      return `Only keeping important value: ${importantValue}`;
    };
  }

  const optimized = createOptimizedFunction();
  console.log(optimized());
}, 800);

// Accidental Globals
setTimeout(() => {
  console.log('\n=== Accidental Global Variables ===\n');

  console.log('❌ Without strict mode:');
  function problematic() {
    // Forgot 'var', 'let', or 'const'
    accidentalGlobal = 'I leaked to global scope!';
  }

  problematic();
  console.log('accidentalGlobal:', accidentalGlobal); // Works but shouldn't!

  console.log('\n✅ With strict mode:');
  (function() {
    'use strict';
    try {
      function safe() {
        strictVariable = 'This will throw an error';
      }
      safe();
    } catch (error) {
      console.log('Error caught:', error.message);
    }
  })();
}, 1000);

// Closure over loop variable in event handlers
setTimeout(() => {
  console.log('\n=== Event Handlers with Closures ===\n');

  // Simulating DOM elements
  const buttons = [];

  console.log('❌ Problem: All buttons get the same value');
  for (var i = 0; i < 3; i++) {
    buttons.push({
      id: i,
      click: function() {
        console.log('Button clicked, i =', i); // All will be 3
      }
    });
  }

  buttons.forEach(btn => btn.click());

  console.log('\n✅ Solution: Capture value in closure');
  const fixedButtons = [];

  for (var i = 0; i < 3; i++) {
    fixedButtons.push(
      (function(index) {
        return {
          id: index,
          click: function() {
            console.log('Button clicked, index =', index);
          }
        };
      })(i)
    );
  }

  fixedButtons.forEach(btn => btn.click());
}, 1200);

// This-binding Issues
setTimeout(() => {
  console.log('\n=== This-binding with Closures ===\n');

  const obj = {
    name: 'MyObject',
    value: 42,

    // Problem: Regular function loses 'this' context
    problemMethod: function() {
      setTimeout(function() {
        // 'this' is undefined in strict mode or window in non-strict
        console.log('❌ this.name:', this?.name); // undefined
      }, 100);
    },

    // Solution 1: Arrow function (lexical this)
    arrowMethod: function() {
      setTimeout(() => {
        console.log('✅ Arrow - this.name:', this.name);
      }, 100);
    },

    // Solution 2: Store this in a variable
    selfMethod: function() {
      const self = this;
      setTimeout(function() {
        console.log('✅ Self - self.name:', self.name);
      }, 100);
    },

    // Solution 3: Use bind
    bindMethod: function() {
      setTimeout(
        function() {
          console.log('✅ Bind - this.name:', this.name);
        }.bind(this),
        100
      );
    }
  };

  obj.problemMethod();
  obj.arrowMethod();
  obj.selfMethod();
  obj.bindMethod();
}, 1400);

// Performance: Creating too many closures
setTimeout(() => {
  console.log('\n=== Performance Considerations ===\n');

  console.log('❌ Inefficient: Creating closure in constructor');

  class InefficientCounter {
    constructor() {
      this.count = 0;
      // New function created for each instance
      this.increment = () => {
        this.count++;
      };
    }
  }

  console.log('✅ Efficient: Using prototype methods');

  class EfficientCounter {
    constructor() {
      this.count = 0;
    }
    // Shared method on prototype
    increment() {
      this.count++;
    }
  }

  const start1 = Date.now();
  const inefficientCounters = Array.from({ length: 10000 }, () => new InefficientCounter());
  const time1 = Date.now() - start1;

  const start2 = Date.now();
  const efficientCounters = Array.from({ length: 10000 }, () => new EfficientCounter());
  const time2 = Date.now() - start2;

  console.log(`Created 10,000 inefficient instances in ${time1}ms`);
  console.log(`Created 10,000 efficient instances in ${time2}ms`);
  console.log(`Efficiency gain: ${((time1 - time2) / time1 * 100).toFixed(1)}%`);
}, 1800);

// Debugging closures
setTimeout(() => {
  console.log('\n=== Debugging Closures ===\n');

  function createDebugExample() {
    const secret = 'hidden value';
    let counter = 0;

    function innerFunction() {
      counter++;
      // Use console.dir to see [[Scopes]]
      console.log(`Counter: ${counter}, Secret: ${secret}`);
    }

    return innerFunction;
  }

  const debugFn = createDebugExample();
  console.log('Function created. Use console.dir(debugFn) in browser to see [[Scopes]]');
  console.dir(debugFn);

  debugFn();
  debugFn();
}, 2200);

console.log('\nExamples will execute with delays to show output clearly...\n');
