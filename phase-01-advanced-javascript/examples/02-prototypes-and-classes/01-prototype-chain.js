// Prototypal Inheritance Example

// Constructor function
function Animal(name) {
  this.name = name;
}

// Add method to prototype
Animal.prototype.speak = function() {
  console.log(`${this.name} makes a sound.`);
};

Animal.prototype.eat = function(food) {
  console.log(`${this.name} eats ${food}.`);
};

// Create instances
const animal1 = new Animal('Generic Animal');
const animal2 = new Animal('Another Animal');

animal1.speak(); // Generic Animal makes a sound.
animal2.eat('food'); // Another Animal eats food.

// Check prototype chain
console.log(animal1.__proto__ === Animal.prototype); // true
console.log(Animal.prototype.__proto__ === Object.prototype); // true
console.log(Object.prototype.__proto__); // null (end of chain)

// Inheritance with prototypes
function Dog(name, breed) {
  Animal.call(this, name); // Call parent constructor
  this.breed = breed;
}

// Inherit from Animal
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;

// Override speak method
Dog.prototype.speak = function() {
  console.log(`${this.name} barks!`);
};

// Add dog-specific method
Dog.prototype.fetch = function() {
  console.log(`${this.name} fetches the ball!`);
};

const dog = new Dog('Buddy', 'Golden Retriever');
dog.speak(); // Buddy barks!
dog.eat('dog food'); // Buddy eats dog food. (inherited)
dog.fetch(); // Buddy fetches the ball!

console.log(dog instanceof Dog); // true
console.log(dog instanceof Animal); // true
console.log(dog instanceof Object); // true

// Prototype chain visualization
console.log('\n--- Prototype Chain ---');
console.log('dog.__proto__ === Dog.prototype:', dog.__proto__ === Dog.prototype);
console.log('Dog.prototype.__proto__ === Animal.prototype:', Dog.prototype.__proto__ === Animal.prototype);
console.log('Animal.prototype.__proto__ === Object.prototype:', Animal.prototype.__proto__ === Object.prototype);
