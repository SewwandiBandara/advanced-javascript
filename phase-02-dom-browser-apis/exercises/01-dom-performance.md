# DOM & Performance Optimization Exercises

## Exercise 1: Virtual Scrolling (Medium)

Implement a virtual scrolling component that renders only visible items from a large dataset (10,000+ items).

**Requirements:**
- Render only ~20 visible items at a time
- Smooth scrolling with proper positioning
- Calculate visible range based on scroll position
- Handle dynamic item heights

**Test Cases:**
```javascript
const items = Array.from({ length: 10000 }, (_, i) => `Item ${i}`);
const container = new VirtualList(items, { itemHeight: 50, containerHeight: 500 });
// Should only render ~10 items initially
// Should update on scroll
```

---

## Exercise 2: Debounce & Throttle (Easy)

Implement debounce and throttle functions for performance optimization.

**Requirements:**
- `debounce(fn, delay)` - Execute fn after delay of inactivity
- `throttle(fn, delay)` - Execute fn at most once per delay period
- Support immediate execution option
- Cancel pending executions

**Test Cases:**
```javascript
const debouncedSearch = debounce((query) => console.log('Search:', query), 300);
debouncedSearch('a'); // Not called yet
debouncedSearch('ab'); // Not called yet
debouncedSearch('abc'); // Called after 300ms with 'abc'

const throttledScroll = throttle(() => console.log('Scroll'), 100);
// Called immediately, then max once per 100ms
```

---

## Exercise 3: Intersection Observer Lazy Loading (Medium)

Create a lazy loading system for images using Intersection Observer.

**Requirements:**
- Load images when they enter viewport
- Support placeholder images
- Add loading class during fetch
- Handle errors with fallback images
- Support threshold configuration

**Test Cases:**
```html
<img data-src="image1.jpg" class="lazy" src="placeholder.jpg">
<img data-src="image2.jpg" class="lazy" src="placeholder.jpg">
```

```javascript
const lazyLoader = new LazyLoader('.lazy', {
  threshold: 0.1,
  rootMargin: '50px'
});
// Images load when scrolled into view
```

---

## Exercise 4: DOM Diffing Algorithm (Hard)

Implement a simple virtual DOM diffing algorithm.

**Requirements:**
- Compare two virtual DOM trees
- Generate minimal set of patches
- Support text nodes, elements, and attributes
- Apply patches to real DOM efficiently

**Test Cases:**
```javascript
const oldTree = h('div', { class: 'container' }, [
  h('p', {}, ['Hello'])
]);

const newTree = h('div', { class: 'container active' }, [
  h('p', {}, ['Hello World']),
  h('span', {}, ['New'])
]);

const patches = diff(oldTree, newTree);
// patches: [
//   { type: 'SET_ATTR', path: [0], attr: 'class', value: 'container active' },
//   { type: 'SET_TEXT', path: [0, 0, 0], value: 'Hello World' },
//   { type: 'INSERT', path: [0], node: h('span', {}, ['New']) }
// ]
```

---

## Exercise 5: Custom Elements with Shadow DOM (Medium)

Create a custom `<collapsible-panel>` web component.

**Requirements:**
- Use Shadow DOM for encapsulation
- Support expand/collapse animation
- Custom attributes: `open`, `title`
- Emit custom events on state change
- Style encapsulation with CSS

**Test Cases:**
```html
<collapsible-panel title="Click to expand">
  <p>Hidden content goes here</p>
</collapsible-panel>
```

```javascript
const panel = document.querySelector('collapsible-panel');
panel.addEventListener('toggle', (e) => {
  console.log('Open:', e.detail.open);
});
panel.setAttribute('open', 'true'); // Opens panel
```

---

## Exercise 6: Mutation Observer for Form Validation (Medium)

Implement real-time form validation using Mutation Observer.

**Requirements:**
- Watch for DOM changes in form
- Validate fields as they're added/modified
- Update error messages dynamically
- Handle dynamic field additions
- Track validation state

**Test Cases:**
```html
<form id="dynamic-form">
  <input name="email" type="email" required>
  <span class="error"></span>
</form>
```

```javascript
const validator = new FormValidator('#dynamic-form', {
  rules: {
    email: { pattern: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, message: 'Invalid email' }
  }
});

// Dynamically add field
const newField = document.createElement('input');
newField.name = 'phone';
newField.required = true;
form.appendChild(newField);
// Validation automatically applies to new field
```

---

## Bonus Exercise: Performance Monitoring Dashboard (Hard)

Create a real-time performance monitoring dashboard.

**Requirements:**
- Monitor FPS using `requestAnimationFrame`
- Track memory usage (if available)
- Measure paint timing with Performance API
- Detect long tasks
- Visual graphs of metrics

**Test Cases:**
```javascript
const monitor = new PerformanceMonitor({
  target: document.body,
  interval: 1000
});

monitor.on('fps', (fps) => console.log('FPS:', fps));
monitor.on('memory', (usage) => console.log('Memory:', usage));
monitor.on('longtask', (duration) => console.warn('Long task:', duration));
```

---

## Solutions

Solutions are available in `/solutions/01-dom-performance.md`
