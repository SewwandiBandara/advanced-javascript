// ES6 Class Syntax vs Prototypes

// ES6 Class
class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    console.log(`${this.name} makes a sound.`);
  }

  static info() {
    console.log('Animals are living organisms.');
  }
}

// Class inheritance
class Dog extends Animal {
  constructor(name, breed) {
    super(name); // Must call super() before using this
    this.breed = breed;
  }

  speak() {
    console.log(`${this.name} barks!`);
  }

  fetch() {
    console.log(`${this.name} fetches the ball!`);
  }

  // Getter
  get info() {
    return `${this.name} is a ${this.breed}`;
  }

  // Setter
  set nickname(value) {
    this._nickname = value;
  }

  get nickname() {
    return this._nickname || this.name;
  }
}

const dog = new Dog('Buddy', 'Golden Retriever');
dog.speak(); // Buddy barks!
dog.fetch(); // Buddy fetches the ball!
console.log(dog.info); // Buddy is a Golden Retriever

dog.nickname = 'Bud';
console.log(dog.nickname); // Bud

// Static methods
Animal.info(); // Animals are living organisms.

// Private fields (ES2022)
class BankAccount {
  #balance = 0; // Private field

  deposit(amount) {
    if (amount > 0) {
      this.#balance += amount;
    }
  }

  getBalance() {
    return this.#balance;
  }

  // Private method
  #validateAmount(amount) {
    return amount > 0 && amount < 10000;
  }
}

const account = new Bank Account();
account.deposit(100);
console.log(account.getBalance()); // 100
// console.log(account.#balance); // SyntaxError: Private field
