# Solutions: Prototypal Inheritance vs Classes

## Exercise 1 Solution: Vehicle Hierarchy

```javascript
// Constructor functions with prototypal inheritance
function Vehicle(make, model, year) {
  this.make = make;
  this.model = model;
  this.year = year;
}

Vehicle.prototype.getInfo = function() {
  return `${this.year} ${this.make} ${this.model}`;
};

function Car(make, model, year, numDoors) {
  Vehicle.call(this, make, model, year);
  this.numDoors = numDoors;
}

Car.prototype = Object.create(Vehicle.prototype);
Car.prototype.constructor = Car;

function Motorcycle(make, model, year, engineSize) {
  Vehicle.call(this, make, model, year);
  this.engineSize = engineSize;
}

Motorcycle.prototype = Object.create(Vehicle.prototype);
Motorcycle.prototype.constructor = Motorcycle;

// Test
const car = new Car('Toyota', 'Camry', 2023, 4);
console.log(car.getInfo()); // "2023 Toyota Camry"

const bike = new Motorcycle('Harley', 'Sportster', 2023, 883);
console.log(bike.getInfo()); // "2023 Harley Sportster"
```

---

## Exercise 2 Solution: ES6 Classes

```javascript
class Vehicle {
  constructor(make, model, year) {
    this.make = make;
    this.model = model;
    this.year = year;
  }

  getInfo() {
    return `${this.year} ${this.make} ${this.model}`;
  }

  get age() {
    return new Date().getFullYear() - this.year;
  }
}

class Car extends Vehicle {
  constructor(make, model, year, numDoors) {
    super(make, model, year);
    this.numDoors = numDoors;
  }
}

class Motorcycle extends Vehicle {
  constructor(make, model, year, engineSize) {
    super(make, model, year);
    this.engineSize = engineSize;
  }
}

// Test
const car = new Car('Toyota', 'Camry', 2020, 4);
console.log(car.age); // Current year - 2020
```

---

## Exercise 3 Solution: Shape Calculator

```javascript
class Shape {
  constructor(name) {
    this.name = name;
  }

  area() {
    throw new Error('area() must be implemented');
  }

  perimeter() {
    throw new Error('perimeter() must be implemented');
  }
}

class Rectangle extends Shape {
  constructor(name, width, height) {
    super(name);
    this.width = width;
    this.height = height;
  }

  area() {
    return this.width * this.height;
  }

  perimeter() {
    return 2 * (this.width + this.height);
  }
}

class Circle extends Shape {
  constructor(name, radius) {
    super(name);
    this.radius = radius;
  }

  area() {
    return Math.PI * this.radius ** 2;
  }

  perimeter() {
    return 2 * Math.PI * this.radius;
  }
}

class Triangle extends Shape {
  constructor(name, base, height, side1, side2, side3) {
    super(name);
    this.base = base;
    this.height = height;
    this.side1 = side1;
    this.side2 = side2;
    this.side3 = side3;
  }

  area() {
    return (this.base * this.height) / 2;
  }

  perimeter() {
    return this.side1 + this.side2 + this.side3;
  }
}

// Tests
const rect = new Rectangle('MyRectangle', 5, 10);
console.assert(rect.area() === 50);
console.assert(rect.perimeter() === 30);

const circle = new Circle('MyCircle', 5);
console.assert(Math.abs(circle.area() - 78.54) < 0.01);
```

---

## Exercise 4 Solution: Private Properties

```javascript
class BankAccount {
  #balance;
  #accountNumber;

  constructor(initialBalance) {
    this.#balance = initialBalance;
    this.#accountNumber = BankAccount.generateAccountNumber();
  }

  deposit(amount) {
    if (amount <= 0) {
      console.error('Deposit amount must be positive');
      return;
    }
    this.#balance += amount;
  }

  withdraw(amount) {
    if (amount <= 0) {
      console.error('Withdrawal amount must be positive');
      return;
    }
    if (amount > this.#balance) {
      console.error('Insufficient funds');
      return;
    }
    this.#balance -= amount;
  }

  getBalance() {
    return this.#balance;
  }

  static generateAccountNumber() {
    return Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
  }
}

// Test
const account = new BankAccount(1000);
account.deposit(500);
console.assert(account.getBalance() === 1500);

account.withdraw(2000); // Fails
console.assert(account.getBalance() === 1500);

account.withdraw(500); // Succeeds
console.assert(account.getBalance() === 1000);
```

---

## Exercise 5 Solution: Mixin Pattern

```javascript
const Flyable = {
  fly() {
    console.log(`${this.name} is flying!`);
  }
};

const Swimmable = {
  swim() {
    console.log(`${this.name} is swimming!`);
  }
};

function applyMixins(targetClass, ...mixins) {
  mixins.forEach(mixin => {
    Object.assign(targetClass.prototype, mixin);
  });
}

class Bird {
  constructor(name) {
    this.name = name;
  }
}

class Fish {
  constructor(name) {
    this.name = name;
  }
}

class Duck {
  constructor(name) {
    this.name = name;
  }
}

applyMixins(Bird, Flyable);
applyMixins(Fish, Swimmable);
applyMixins(Duck, Flyable, Swimmable);

// Test
const donald = new Duck('Donald');
donald.fly(); // "Donald is flying!"
donald.swim(); // "Donald is swimming!"
```

---

## Exercise 6 Solution: Prototype Manipulation

```javascript
function getPrototypeChain(obj) {
  const chain = [];
  let proto = Object.getPrototypeOf(obj);

  while (proto !== null) {
    chain.push(proto);
    proto = Object.getPrototypeOf(proto);
  }

  return chain;
}

function hasMethod(obj, methodName) {
  let proto = obj;

  while (proto !== null) {
    if (proto.hasOwnProperty(methodName)) {
      return true;
    }
    proto = Object.getPrototypeOf(proto);
  }

  return false;
}

function delegatesTo(obj, proto) {
  return getPrototypeChain(obj).includes(proto);
}

// Test
class Animal {}
class Dog extends Animal {}
const dog = new Dog();

const chain = getPrototypeChain(dog);
console.assert(chain.includes(Dog.prototype));
console.assert(chain.includes(Animal.prototype));
console.assert(chain.includes(Object.prototype));

console.assert(hasMethod(dog, 'toString') === true);
console.assert(hasMethod(dog, 'nonexistent') === false);

console.assert(delegatesTo(dog, Animal.prototype) === true);
console.assert(delegatesTo(dog, String.prototype) === false);
```

---

## Bonus Solution: Custom instanceof

```javascript
function myInstanceOf(obj, constructor) {
  if (obj === null || obj === undefined) return false;
  if (typeof constructor !== 'function') return false;

  let proto = Object.getPrototypeOf(obj);

  while (proto !== null) {
    if (proto === constructor.prototype) {
      return true;
    }
    proto = Object.getPrototypeOf(proto);
  }

  return false;
}

// Test
class Animal {}
class Dog extends Animal {}
const dog = new Dog();

console.assert(myInstanceOf(dog, Dog) === true);
console.assert(myInstanceOf(dog, Animal) === true);
console.assert(myInstanceOf(dog, Object) === true);
console.assert(myInstanceOf(dog, Array) === false);
console.assert(myInstanceOf(null, Dog) === false);
```
