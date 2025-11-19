/**
 * Function Factories with Closures
 *
 * Demonstrates how closures enable function factories
 */

console.log('=== Function Factories ===\n');

// Example 1: Multiplier Factory
function createMultiplier(multiplier) {
  return function(number) {
    return number * multiplier;
  };
}

const double = createMultiplier(2);
const triple = createMultiplier(3);
const quintuple = createMultiplier(5);

console.log('Double 10:', double(10));       // 20
console.log('Triple 10:', triple(10));       // 30
console.log('Quintuple 10:', quintuple(10)); // 50

// Example 2: Greeting Factory
function createGreeter(greeting) {
  return function(name) {
    return `${greeting}, ${name}!`;
  };
}

const sayHello = createGreeter('Hello');
const sayHi = createGreeter('Hi');
const sayBonjour = createGreeter('Bonjour');

console.log('\n=== Greeters ===');
console.log(sayHello('Alice'));
console.log(sayHi('Bob'));
console.log(sayBonjour('Charlie'));

// Example 3: Validator Factory
function createValidator(pattern, errorMessage) {
  const regex = new RegExp(pattern);

  return function(value) {
    if (!regex.test(value)) {
      return { valid: false, error: errorMessage };
    }
    return { valid: true };
  };
}

const emailValidator = createValidator(
  '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
  'Invalid email format'
);

const phoneValidator = createValidator(
  '^\\d{3}-\\d{3}-\\d{4}$',
  'Phone must be in format: XXX-XXX-XXXX'
);

console.log('\n=== Validators ===');
console.log('Email test@example.com:', emailValidator('test@example.com'));
console.log('Email invalid:', emailValidator('invalid'));
console.log('Phone 123-456-7890:', phoneValidator('123-456-7890'));
console.log('Phone 12345:', phoneValidator('12345'));

// Example 4: Rate Limiter Factory
function createRateLimiter(maxCalls, timeWindow) {
  const calls = [];

  return function(fn) {
    return function(...args) {
      const now = Date.now();

      // Remove old calls outside time window
      while (calls.length > 0 && calls[0] < now - timeWindow) {
        calls.shift();
      }

      if (calls.length >= maxCalls) {
        console.log('⛔ Rate limit exceeded. Please try again later.');
        return null;
      }

      calls.push(now);
      return fn.apply(this, args);
    };
  };
}

const rateLimiter = createRateLimiter(3, 5000); // 3 calls per 5 seconds

const apiCall = rateLimiter(function(endpoint) {
  console.log(`✅ API call to ${endpoint} successful`);
  return { data: 'Response data' };
});

console.log('\n=== Rate Limiter (3 calls per 5 seconds) ===');
apiCall('/users');
apiCall('/posts');
apiCall('/comments');
apiCall('/extra'); // This should be rate limited

// Example 5: Logger Factory with Levels
function createLogger(prefix) {
  let logCount = 0;

  return {
    info(message) {
      logCount++;
      console.log(`[${prefix}] INFO: ${message}`);
    },
    warn(message) {
      logCount++;
      console.warn(`[${prefix}] WARN: ${message}`);
    },
    error(message) {
      logCount++;
      console.error(`[${prefix}] ERROR: ${message}`);
    },
    getLogCount() {
      return logCount;
    }
  };
}

console.log('\n=== Custom Logger ===');
const appLogger = createLogger('MyApp');
appLogger.info('Application started');
appLogger.warn('Low memory warning');
appLogger.error('Connection failed');
console.log('Total logs:', appLogger.getLogCount());

// Example 6: Memoized Function Factory
function createMemoized(fn) {
  const cache = new Map();

  return function(...args) {
    const key = JSON.stringify(args);

    if (cache.has(key)) {
      console.log(`📦 Cache hit for ${key}`);
      return cache.get(key);
    }

    console.log(`🔄 Computing result for ${key}`);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

function expensiveCalculation(n) {
  // Simulate expensive operation
  let result = 0;
  for (let i = 0; i < n; i++) {
    result += Math.sqrt(i);
  }
  return result;
}

const memoizedCalc = createMemoized(expensiveCalculation);

console.log('\n=== Memoization ===');
console.log('Result:', memoizedCalc(1000000));
console.log('Result:', memoizedCalc(1000000)); // Cached!
console.log('Result:', memoizedCalc(2000000));
console.log('Result:', memoizedCalc(1000000)); // Cached!

// Example 7: Configurable Timer Factory
function createTimer(interval) {
  let timerId = null;
  let ticks = 0;

  return {
    start(callback) {
      if (timerId) {
        console.log('Timer already running!');
        return;
      }

      timerId = setInterval(() => {
        ticks++;
        callback(ticks);
      }, interval);

      console.log(`⏰ Timer started (${interval}ms interval)`);
    },
    stop() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        console.log('⏹️  Timer stopped');
      }
    },
    reset() {
      ticks = 0;
      console.log('🔄 Timer reset');
    },
    getTicks() {
      return ticks;
    }
  };
}

console.log('\n=== Configurable Timer ===');
const timer = createTimer(1000);
timer.start((tick) => {
  console.log(`Tick ${tick}`);
  if (tick >= 3) {
    timer.stop();
  }
});
