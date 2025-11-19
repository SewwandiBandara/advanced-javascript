/**
 * Basic Closure Examples
 *
 * This file demonstrates fundamental closure concepts
 */

console.log('=== Basic Closure Example ===\n');

// Example 1: Simple Counter
function createCounter() {
  let count = 0;

  return function() {
    count++;
    return count;
  };
}

const counter1 = createCounter();
const counter2 = createCounter();

console.log('Counter 1:', counter1()); // 1
console.log('Counter 1:', counter1()); // 2
console.log('Counter 1:', counter1()); // 3

console.log('Counter 2:', counter2()); // 1
console.log('Counter 2:', counter2()); // 2

console.log('\nEach counter maintains its own state!\n');

// Example 2: Function with Private Variables
function createPerson(name) {
  // Private variable
  let _age = 0;

  return {
    getName() {
      return name;
    },
    getAge() {
      return _age;
    },
    birthday() {
      _age++;
      console.log(`Happy birthday ${name}! Now ${_age} years old.`);
    }
  };
}

console.log('=== Person with Private Data ===\n');
const person = createPerson('Alice');
console.log('Name:', person.getName());
console.log('Age:', person.getAge());
person.birthday();
person.birthday();
console.log('Final age:', person.getAge());
// person._age is not accessible!
console.log('Direct access to _age:', person._age); // undefined

// Example 3: Closure Scope Chain
function outerFunction() {
  const outerVar = 'I am from outer';

  function middleFunction() {
    const middleVar = 'I am from middle';

    function innerFunction() {
      const innerVar = 'I am from inner';

      console.log('\n=== Scope Chain ===');
      console.log(innerVar);   // Own scope
      console.log(middleVar);  // Parent scope
      console.log(outerVar);   // Grandparent scope
    }

    return innerFunction;
  }

  return middleFunction;
}

const middle = outerFunction();
const inner = middle();
inner();

// Example 4: Multiple Closures Sharing State
function createBankAccount(initialBalance) {
  let balance = initialBalance;
  const transactions = [];

  return {
    deposit(amount) {
      balance += amount;
      transactions.push({ type: 'deposit', amount, balance });
      return balance;
    },
    withdraw(amount) {
      if (amount > balance) {
        console.log('Insufficient funds!');
        return balance;
      }
      balance -= amount;
      transactions.push({ type: 'withdraw', amount, balance });
      return balance;
    },
    getBalance() {
      return balance;
    },
    getTransactions() {
      return [...transactions]; // Return copy
    }
  };
}

console.log('\n=== Bank Account ===\n');
const account = createBankAccount(100);
console.log('Initial balance:', account.getBalance());
console.log('After deposit 50:', account.deposit(50));
console.log('After withdraw 30:', account.withdraw(30));
account.withdraw(200); // Should fail
console.log('Final balance:', account.getBalance());
console.log('Transactions:', account.getTransactions());
