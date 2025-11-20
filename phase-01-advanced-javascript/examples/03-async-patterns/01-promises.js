// Promise Examples

// Creating a promise
const promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    const success = true;
    if (success) {
      resolve('Operation successful!');
    } else {
      reject('Operation failed!');
    }
  }, 1000);
});

// Consuming a promise
promise
  .then(result => console.log(result))
  .catch(error => console.error(error))
  .finally(() => console.log('Promise settled'));

// Promise chaining
fetch('https://api.example.com/user/1')
  .then(response => response.json())
  .then(user => fetch(`https://api.example.com/posts?userId=${user.id}`))
  .then(response => response.json())
  .then(posts => console.log(posts))
  .catch(error => console.error('Error:', error));

// Promise.all - Wait for all promises
const promise1 = Promise.resolve(3);
const promise2 = new Promise(resolve => setTimeout(() => resolve('foo'), 100));
const promise3 = fetch('https://api.example.com/data');

Promise.all([promise1, promise2, promise3])
  .then(([result1, result2, result3]) => {
    console.log(result1, result2, result3);
  })
  .catch(error => console.error('One of the promises failed:', error));

// Promise.race - First to settle wins
const timeout = new Promise((_, reject) =>
  setTimeout(() => reject('Timeout!'), 5000)
);

Promise.race([fetch('/api/data'), timeout])
  .then(response => console.log('Success:', response))
  .catch(error => console.error('Error or timeout:', error));

// Promise.allSettled - Wait for all, get all results
Promise.allSettled([
  Promise.resolve('Success 1'),
  Promise.reject('Error 1'),
  Promise.resolve('Success 2')
]).then(results => {
  results.forEach(result => {
    if (result.status === 'fulfilled') {
      console.log('✓', result.value);
    } else {
      console.log('✗', result.reason);
    }
  });
});

// Promise.any - First successful promise
Promise.any([
  Promise.reject('Error 1'),
  Promise.resolve('Success!'),
  Promise.resolve('Also success')
]).then(result => console.log(result)); // 'Success!'
