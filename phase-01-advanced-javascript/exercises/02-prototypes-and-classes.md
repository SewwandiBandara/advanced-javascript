# Exercises: Prototypal Inheritance vs Classes

## Exercise 1: Create a Vehicle Hierarchy (Easy)

Create a vehicle hierarchy using prototypal inheritance:

1. Create a `Vehicle` constructor with properties: `make`, `model`, `year`
2. Add a `getInfo()` method to the prototype
3. Create a `Car` constructor that inherits from `Vehicle` and adds `numDoors`
4. Create a `Motorcycle` constructor that inherits from `Vehicle` and adds `engineSize`
5. Test with instances

**Expected Output:**
```javascript
const car = new Car('Toyota', 'Camry', 2023, 4);
car.getInfo(); // "2023 Toyota Camry"

const bike = new Motorcycle('Harley', 'Sportster', 2023, 883);
bike.getInfo(); // "2023 Harley Sportster"
```

---

## Exercise 2: Convert to ES6 Classes (Easy)

Convert your Exercise 1 solution to use ES6 class syntax.

Requirements:
- Use `class` keyword
- Use `extends` for inheritance
- Use `super()` in child constructors
- Add getters for `age` (current year - year)

---

## Exercise 3: Shape Calculator (Medium)

Create a shape calculator using classes:

1. Create a `Shape` base class with:
   - Constructor taking `name`
   - Method `area()` that throws error (must be overridden)
   - Method `perimeter()` that throws error

2. Create child classes:
   - `Rectangle` (width, height)
   - `Circle` (radius)
   - `Triangle` (base, height, side1, side2, side3)

3. Implement `area()` and `perimeter()` for each shape

**Test Cases:**
```javascript
const rect = new Rectangle('MyRectangle', 5, 10);
console.assert(rect.area() === 50);
console.assert(rect.perimeter() === 30);

const circle = new Circle('MyCircle', 5);
console.assert(Math.abs(circle.area() - 78.54) < 0.01);
console.assert(Math.abs(circle.perimeter() - 31.42) < 0.01);
```

---

## Exercise 4: Private Properties (Medium)

Implement a `BankAccount` class with private properties:

Requirements:
- Private field `#balance`
- Private field `#accountNumber`
- Public methods: `deposit(amount)`, `withdraw(amount)`, `getBalance()`
- Method `withdraw()` should not allow overdraft
- Add a static method `generateAccountNumber()` that returns a random 10-digit number

**Test Cases:**
```javascript
const account = new BankAccount(1000);
account.deposit(500);
console.assert(account.getBalance() === 1500);

account.withdraw(2000); // Should fail
console.assert(account.getBalance() === 1500); // Still 1500

account.withdraw(500); // Should succeed
console.assert(account.getBalance() === 1000);
```

---

## Exercise 5: Mixin Pattern (Hard)

Implement mixins to add functionality to classes:

1. Create mixins:
   - `Flyable` - adds `fly()` method
   - `Swimmable` - adds `swim()` method

2. Create classes:
   - `Bird` - uses Flyable mixin
   - `Fish` - uses Swimmable mixin
   - `Duck` - uses both mixins

**Starter Code:**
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
  // Your implementation here
}
```

**Expected Output:**
```javascript
class Duck {
  constructor(name) {
    this.name = name;
  }
}

applyMixins(Duck, Flyable, Swimmable);

const donald = new Duck('Donald');
donald.fly(); // "Donald is flying!"
donald.swim(); // "Donald is swimming!"
```

---

## Exercise 6: Prototype Manipulation (Hard)

Understand and manipulate the prototype chain:

1. Create a function `getPrototypeChain(obj)` that returns an array of all prototypes in the chain
2. Create a function `hasMethod(obj, methodName)` that checks if a method exists anywhere in the prototype chain
3. Create a function `delegatesTo(obj, proto)` that checks if `proto` is in `obj`'s prototype chain

**Test Cases:**
```javascript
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

## Bonus Challenge: Custom instanceof

Implement your own version of the `instanceof` operator:

```javascript
function myInstanceOf(obj, constructor) {
  // Your implementation here
}

class Animal {}
class Dog extends Animal {}
const dog = new Dog();

console.assert(myInstanceOf(dog, Dog) === true);
console.assert(myInstanceOf(dog, Animal) === true);
console.assert(myInstanceOf(dog, Object) === true);
console.assert(myInstanceOf(dog, Array) === false);
```

---

## Submission Guidelines

1. Create a file `prototypes-and-classes-solutions.js`
2. Implement all exercises
3. Include test cases to verify your solutions
4. Add comments explaining your approach
5. Ensure all assertions pass

**Time Estimate:** 2-3 hours
