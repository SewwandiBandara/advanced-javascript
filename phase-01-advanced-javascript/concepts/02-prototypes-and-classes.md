# Prototypal Inheritance vs Class-Based Patterns

## 🎯 What You'll Learn

- How JavaScript's prototypal inheritance works
- The prototype chain and property lookup
- Constructor functions vs ES6 classes
- When to use prototypes vs classes
- Advanced inheritance patterns
- Common pitfalls and best practices
- Performance considerations

---

## 1. Understanding Prototypes

### What is a Prototype?

Every JavaScript object has an internal link to another object called its **prototype**. This creates a chain of objects linked together, known as the **prototype chain**.

```javascript
const obj = {};

console.log(Object.getPrototypeOf(obj)); // {}
console.log(obj.__proto__); // {} (same as above, but deprecated)
console.log(obj.__proto__ === Object.prototype); // true
```

### The Prototype Chain

When you access a property on an object, JavaScript:
1. Looks for the property on the object itself
2. If not found, looks on the object's prototype
3. Continues up the chain until it reaches `null`

```javascript
const animal = {
  eats: true,
  walk() {
    console.log('Animal walks');
  }
};

const rabbit = {
  jumps: true,
  __proto__: animal // Set animal as prototype
};

console.log(rabbit.eats);  // true (from prototype)
console.log(rabbit.jumps); // true (own property)
rabbit.walk();             // 'Animal walks'

// Property lookup chain:
// rabbit -> animal -> Object.prototype -> null
```

### Creating Objects with Prototypes

```javascript
// Method 1: Object.create()
const animal = {
  eats: true
};

const rabbit = Object.create(animal);
rabbit.jumps = true;

console.log(rabbit.eats);  // true (inherited)
console.log(rabbit.jumps); // true (own)

// Method 2: Constructor function
function Animal(name) {
  this.name = name;
}

Animal.prototype.eat = function() {
  console.log(`${this.name} is eating`);
};

const cat = new Animal('Fluffy');
cat.eat(); // 'Fluffy is eating'

// Method 3: Object.setPrototypeOf() (less performant)
const dog = { name: 'Buddy' };
Object.setPrototypeOf(dog, animal);
```

---

## 2. Constructor Functions (Pre-ES6)

### Basic Constructor Pattern

```javascript
function Person(name, age) {
  // Instance properties
  this.name = name;
  this.age = age;
}

// Shared methods on prototype
Person.prototype.greet = function() {
  console.log(`Hello, I'm ${this.name}`);
};

Person.prototype.birthday = function() {
  this.age++;
  console.log(`Happy birthday! Now ${this.age}`);
};

const alice = new Person('Alice', 30);
const bob = new Person('Bob', 25);

alice.greet();      // 'Hello, I'm Alice'
bob.birthday();     // 'Happy birthday! Now 26'

// All instances share the same prototype methods
console.log(alice.greet === bob.greet); // true
```

### What Happens with `new`?

```javascript
function Person(name) {
  // 1. New empty object is created
  // 2. this = new object
  // 3. new object's [[Prototype]] is set to Person.prototype
  this.name = name;
  // 4. Function returns this (unless you explicitly return an object)
}

// Manual simulation of 'new':
function createInstance(Constructor, ...args) {
  const obj = Object.create(Constructor.prototype);
  const result = Constructor.apply(obj, args);
  return typeof result === 'object' ? result : obj;
}

const person = createInstance(Person, 'Alice');
```

### Inheritance with Constructor Functions

```javascript
function Animal(name) {
  this.name = name;
}

Animal.prototype.eat = function() {
  console.log(`${this.name} is eating`);
};

function Dog(name, breed) {
  // Call parent constructor
  Animal.call(this, name);
  this.breed = breed;
}

// Set up prototype chain
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;

// Add Dog-specific methods
Dog.prototype.bark = function() {
  console.log(`${this.name} says woof!`);
};

const buddy = new Dog('Buddy', 'Golden Retriever');
buddy.eat();  // 'Buddy is eating' (inherited)
buddy.bark(); // 'Buddy says woof!' (own method)

console.log(buddy instanceof Dog);    // true
console.log(buddy instanceof Animal); // true
```

---

## 3. ES6 Classes

### Basic Class Syntax

```javascript
class Person {
  // Constructor (called when creating instance)
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }

  // Methods (added to prototype automatically)
  greet() {
    console.log(`Hello, I'm ${this.name}`);
  }

  birthday() {
    this.age++;
    console.log(`Happy birthday! Now ${this.age}`);
  }

  // Getter
  get info() {
    return `${this.name}, ${this.age} years old`;
  }

  // Setter
  set nickname(value) {
    this._nickname = value;
  }

  get nickname() {
    return this._nickname || this.name;
  }
}

const alice = new Person('Alice', 30);
alice.greet();
console.log(alice.info);
alice.nickname = 'Ally';
```

### Class Inheritance

```javascript
class Animal {
  constructor(name) {
    this.name = name;
  }

  eat() {
    console.log(`${this.name} is eating`);
  }

  sleep() {
    console.log(`${this.name} is sleeping`);
  }
}

class Dog extends Animal {
  constructor(name, breed) {
    super(name); // Must call super() first!
    this.breed = breed;
  }

  bark() {
    console.log(`${this.name} says woof!`);
  }

  // Override parent method
  eat() {
    console.log(`${this.name} the ${this.breed} is eating dog food`);
  }

  // Call parent method
  superEat() {
    super.eat();
  }
}

const buddy = new Dog('Buddy', 'Golden Retriever');
buddy.eat();      // Overridden method
buddy.superEat(); // Parent method
buddy.bark();     // Own method
buddy.sleep();    // Inherited method
```

### Static Methods and Properties

```javascript
class MathUtils {
  // Static method (called on class, not instance)
  static add(a, b) {
    return a + b;
  }

  static multiply(a, b) {
    return a * b;
  }

  // Static property
  static PI = 3.14159;

  // Instance method
  calculate(a, b) {
    return MathUtils.add(a, b);
  }
}

console.log(MathUtils.add(5, 3));      // 8 (static)
console.log(MathUtils.PI);             // 3.14159

const utils = new MathUtils();
console.log(utils.calculate(5, 3));    // 8 (instance)
// console.log(utils.add(5, 3));       // Error! Not available on instance
```

### Private Fields (ES2022)

```javascript
class BankAccount {
  // Private field (must be declared)
  #balance = 0;
  #transactions = [];

  constructor(initialBalance) {
    this.#balance = initialBalance;
  }

  deposit(amount) {
    this.#balance += amount;
    this.#transactions.push({ type: 'deposit', amount });
  }

  withdraw(amount) {
    if (amount > this.#balance) {
      throw new Error('Insufficient funds');
    }
    this.#balance -= amount;
    this.#transactions.push({ type: 'withdraw', amount });
  }

  getBalance() {
    return this.#balance;
  }

  // Private method
  #audit() {
    console.log('Performing audit...');
    return this.#transactions;
  }

  getAuditReport() {
    return this.#audit();
  }
}

const account = new BankAccount(1000);
account.deposit(500);
console.log(account.getBalance()); // 1500
// console.log(account.#balance);  // SyntaxError: Private field
```

---

## 4. Prototypes vs Classes: When to Use Which

### Use Prototypes When:

1. **Creating simple object hierarchies**
```javascript
const animal = {
  eat() { console.log('eating'); }
};

const dog = Object.create(animal);
dog.bark = function() { console.log('woof'); };
```

2. **Dynamic prototype modification**
```javascript
function Person(name) {
  this.name = name;
}

// Can add methods later
Person.prototype.greet = function() {
  console.log(`Hi, I'm ${this.name}`);
};

// Even after instances are created!
const alice = new Person('Alice');
Person.prototype.wave = function() {
  console.log('👋');
};

alice.wave(); // Works!
```

3. **Maximum performance** (slightly faster, less memory)

### Use Classes When:

1. **Complex inheritance hierarchies**
```javascript
class Shape {
  constructor(color) {
    this.color = color;
  }
}

class Rectangle extends Shape {
  constructor(color, width, height) {
    super(color);
    this.width = width;
    this.height = height;
  }

  area() {
    return this.width * this.height;
  }
}

class Square extends Rectangle {
  constructor(color, size) {
    super(color, size, size);
  }
}
```

2. **Need private fields**
```javascript
class User {
  #password;

  constructor(username, password) {
    this.username = username;
    this.#password = password;
  }

  verifyPassword(attempt) {
    return attempt === this.#password;
  }
}
```

3. **Better readability and maintainability**
4. **Working with modern frameworks** (React, Vue, etc.)

---

## 5. Advanced Patterns

### Mixin Pattern

```javascript
// Mixin: Add functionality to classes
const canSwim = {
  swim() {
    console.log(`${this.name} is swimming`);
  }
};

const canFly = {
  fly() {
    console.log(`${this.name} is flying`);
  }
};

class Animal {
  constructor(name) {
    this.name = name;
  }
}

class Duck extends Animal {}

// Add mixins
Object.assign(Duck.prototype, canSwim, canFly);

const duck = new Duck('Donald');
duck.swim(); // Works!
duck.fly();  // Works!
```

### Factory Pattern with Prototypes

```javascript
function createAnimal(type) {
  const prototypes = {
    dog: {
      sound: 'woof',
      makeSound() {
        console.log(this.sound);
      }
    },
    cat: {
      sound: 'meow',
      makeSound() {
        console.log(this.sound);
      }
    }
  };

  const animal = Object.create(prototypes[type]);
  animal.type = type;
  return animal;
}

const dog = createAnimal('dog');
const cat = createAnimal('cat');

dog.makeSound(); // 'woof'
cat.makeSound(); // 'meow'
```

### Abstract Classes (Simulation)

```javascript
class AbstractShape {
  constructor() {
    if (new.target === AbstractShape) {
      throw new Error('Cannot instantiate abstract class');
    }
  }

  area() {
    throw new Error('Method area() must be implemented');
  }

  perimeter() {
    throw new Error('Method perimeter() must be implemented');
  }
}

class Circle extends AbstractShape {
  constructor(radius) {
    super();
    this.radius = radius;
  }

  area() {
    return Math.PI * this.radius ** 2;
  }

  perimeter() {
    return 2 * Math.PI * this.radius;
  }
}

// const shape = new AbstractShape(); // Error!
const circle = new Circle(5);
console.log(circle.area()); // Works!
```

### Composition Over Inheritance

```javascript
// Instead of deep inheritance, compose behaviors
const canEat = (state) => ({
  eat(food) {
    console.log(`Eating ${food}`);
    state.energy += 10;
  }
});

const canSleep = (state) => ({
  sleep(hours) {
    console.log(`Sleeping ${hours} hours`);
    state.energy += hours * 5;
  }
});

const canPlay = (state) => ({
  play(game) {
    console.log(`Playing ${game}`);
    state.energy -= 15;
  }
});

function createDog(name) {
  const state = {
    name,
    energy: 50
  };

  return Object.assign(
    {},
    canEat(state),
    canSleep(state),
    canPlay(state),
    {
      get status() {
        return `${state.name} has ${state.energy} energy`;
      }
    }
  );
}

const buddy = createDog('Buddy');
buddy.eat('bone');
buddy.play('fetch');
console.log(buddy.status);
```

---

## 6. Common Pitfalls

### Pitfall 1: Forgetting `new`

```javascript
function Person(name) {
  this.name = name;
}

const alice = Person('Alice'); // Forgot 'new'!
console.log(alice);     // undefined
console.log(window.name); // 'Alice' (polluted global!)

// Solution 1: Check new.target
function SafePerson(name) {
  if (!new.target) {
    return new SafePerson(name);
  }
  this.name = name;
}

// Solution 2: Use classes (throws error without new)
class Person2 {
  constructor(name) {
    this.name = name;
  }
}
```

### Pitfall 2: Modifying `Object.prototype`

```javascript
// ❌ NEVER do this!
Object.prototype.customMethod = function() {
  return 'custom';
};

// Now EVERY object has this method
const obj = {};
for (let key in obj) {
  console.log(key); // 'customMethod' appears!
}

// ✅ Use Object.create(null) for dictionary objects
const dict = Object.create(null);
dict.key = 'value';
for (let key in dict) {
  console.log(key); // Only 'key'
}
```

### Pitfall 3: Prototype Property Mutation

```javascript
function Person(name) {
  this.name = name;
}

Person.prototype.hobbies = []; // Shared array!

const alice = new Person('Alice');
const bob = new Person('Bob');

alice.hobbies.push('reading');
console.log(bob.hobbies); // ['reading'] - Oops!

// ✅ Solution: Initialize in constructor
function PersonFixed(name) {
  this.name = name;
  this.hobbies = []; // Each instance gets own array
}
```

### Pitfall 4: Arrow Functions in Prototypes

```javascript
function Person(name) {
  this.name = name;
}

// ❌ Arrow function doesn't bind 'this'
Person.prototype.greet = () => {
  console.log(`Hello, I'm ${this.name}`); // 'this' is wrong!
};

// ✅ Use regular function
Person.prototype.greet = function() {
  console.log(`Hello, I'm ${this.name}`);
};
```

---

## 7. Performance Considerations

### Memory Usage

```javascript
// Less efficient: Methods defined in constructor
class Person1 {
  constructor(name) {
    this.name = name;
    this.greet = function() { // New function per instance!
      console.log(this.name);
    };
  }
}

// More efficient: Methods on prototype
class Person2 {
  constructor(name) {
    this.name = name;
  }

  greet() { // Shared across all instances
    console.log(this.name);
  }
}

const people1 = Array.from({ length: 1000 }, (_, i) => new Person1(`Person ${i}`));
const people2 = Array.from({ length: 1000 }, (_, i) => new Person2(`Person ${i}`));

// Person2 uses significantly less memory
```

### Property Lookup Speed

```javascript
// Faster: Own property
const obj = { prop: 'value' };
console.log(obj.prop);

// Slower: Prototype chain lookup
const child = Object.create(obj);
console.log(child.prop); // Must traverse prototype chain

// Tip: Cache frequently accessed prototype properties
const cachedProp = child.prop;
```

---

## 8. Modern Patterns with Classes

### Builder Pattern

```javascript
class QueryBuilder {
  #query = {
    table: '',
    columns: ['*'],
    where: [],
    orderBy: null,
    limit: null
  };

  from(table) {
    this.#query.table = table;
    return this; // Allow chaining
  }

  select(...columns) {
    this.#query.columns = columns;
    return this;
  }

  where(condition) {
    this.#query.where.push(condition);
    return this;
  }

  orderBy(column) {
    this.#query.orderBy = column;
    return this;
  }

  limit(n) {
    this.#query.limit = n;
    return this;
  }

  build() {
    const { table, columns, where, orderBy, limit } = this.#query;
    let sql = `SELECT ${columns.join(', ')} FROM ${table}`;

    if (where.length) {
      sql += ` WHERE ${where.join(' AND ')}`;
    }

    if (orderBy) {
      sql += ` ORDER BY ${orderBy}`;
    }

    if (limit) {
      sql += ` LIMIT ${limit}`;
    }

    return sql;
  }
}

const query = new QueryBuilder()
  .from('users')
  .select('name', 'email')
  .where('age > 18')
  .where('active = true')
  .orderBy('name')
  .limit(10)
  .build();

console.log(query);
```

### Singleton Pattern

```javascript
class Database {
  static #instance = null;
  #connected = false;

  constructor() {
    if (Database.#instance) {
      return Database.#instance;
    }
    Database.#instance = this;
  }

  connect() {
    if (!this.#connected) {
      console.log('Connecting to database...');
      this.#connected = true;
    }
  }

  query(sql) {
    if (!this.#connected) {
      throw new Error('Not connected');
    }
    console.log('Executing:', sql);
  }

  static getInstance() {
    if (!Database.#instance) {
      Database.#instance = new Database();
    }
    return Database.#instance;
  }
}

const db1 = new Database();
const db2 = new Database();
console.log(db1 === db2); // true (same instance)
```

---

## 🎯 Key Takeaways

1. **Prototypes are the foundation** - Even classes use prototypes under the hood
2. **Classes are syntactic sugar** - But with useful features (private fields, super, etc.)
3. **Choose based on use case**:
   - Simple object hierarchies → Prototypes
   - Complex applications → Classes
4. **Composition often beats inheritance** - Don't create deep inheritance trees
5. **Understand the prototype chain** - Essential for debugging and optimization
6. **Use private fields for encapsulation** - Keep implementation details hidden
7. **Avoid common pitfalls** - Don't modify Object.prototype, initialize arrays in constructor

---

## 📚 Next Steps

- Complete the [exercises](../exercises/02-prototypes-and-classes.md)
- Study the [working examples](../examples/02-prototypes-and-classes/)
- Experiment with different patterns

---

## 🔗 Additional Resources

- [MDN: Inheritance and the prototype chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain)
- [MDN: Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
- [You Don't Know JS: this & Object Prototypes](https://github.com/getify/You-Dont-Know-JS/tree/2nd-ed/this-object-prototypes)
