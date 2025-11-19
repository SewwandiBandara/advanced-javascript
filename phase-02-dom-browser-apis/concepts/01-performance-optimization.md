# Performance Optimization

## 🎯 What You'll Learn

- Virtual DOM concepts and implementation
- RequestAnimationFrame for smooth animations
- Intersection Observer for lazy loading
- Performance profiling and optimization
- Memory leak detection and prevention
- Layout thrashing and reflow optimization
- Debouncing and throttling strategies

---

## 1. The Rendering Pipeline

### How Browsers Render

Understanding the browser rendering pipeline is crucial for optimization:

```
JavaScript → Style → Layout → Paint → Composite
```

1. **JavaScript**: Executes code that modifies DOM/CSSOM
2. **Style**: Calculate styles for each element
3. **Layout** (Reflow): Calculate positions and sizes
4. **Paint**: Fill in pixels (text, colors, images, shadows)
5. **Composite**: Draw layers in correct order

### Critical Rendering Path

```javascript
// ❌ Triggers layout thrashing
function badPerformance() {
  for (let i = 0; i < 100; i++) {
    const width = element.offsetWidth; // Read (triggers layout)
    element.style.width = width + 10 + 'px'; // Write (invalidates layout)
  }
}

// ✅ Batch reads and writes
function goodPerformance() {
  const width = element.offsetWidth; // Read once
  for (let i = 0; i < 100; i++) {
    element.style.width = (width + i * 10) + 'px'; // Write only
  }
}

// ✅ Even better: Use transforms (no layout)
function bestPerformance() {
  element.style.transform = `scaleX(${scale})`;
}
```

### Properties That Trigger Layout

```javascript
// Properties that trigger LAYOUT (expensive)
element.offsetWidth, element.offsetHeight
element.offsetTop, element.offsetLeft
element.clientWidth, element.clientHeight
element.scrollTop, element.scrollWidth
element.getBoundingClientRect()
window.getComputedStyle()

// Properties that trigger PAINT only (less expensive)
background, color, box-shadow, border-radius

// Properties that trigger COMPOSITE only (cheap)
transform, opacity
```

---

## 2. RequestAnimationFrame

### Why RAF?

`requestAnimationFrame` syncs with the browser's repaint cycle (~60fps).

```javascript
// ❌ Bad: setTimeout/setInterval not synced with screen refresh
function animate() {
  element.style.left = position + 'px';
  position += 5;
  setTimeout(animate, 16); // Approximate, can drift
}

// ✅ Good: RAF syncs with screen refresh
function animate(timestamp) {
  element.style.left = position + 'px';
  position += 5;
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
```

### Advanced RAF Patterns

```javascript
// Animation with delta time for consistent speed
let lastTime = 0;

function animate(currentTime) {
  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;

  // Move at consistent speed regardless of frame rate
  position += velocity * deltaTime / 1000;
  element.style.transform = `translateX(${position}px)`;

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// Cancellable animation
let animationId;

function startAnimation() {
  function step(timestamp) {
    // Animation logic
    animationId = requestAnimationFrame(step);
  }
  animationId = requestAnimationFrame(step);
}

function stopAnimation() {
  cancelAnimationFrame(animationId);
}

// FPS counter
class FPSCounter {
  constructor() {
    this.frames = [];
    this.lastFrameTime = performance.now();
  }

  measure() {
    const now = performance.now();
    const delta = now - this.lastFrameTime;
    this.lastFrameTime = now;

    this.frames.push(delta);
    if (this.frames.length > 60) {
      this.frames.shift();
    }

    const average = this.frames.reduce((a, b) => a + b, 0) / this.frames.length;
    return Math.round(1000 / average);
  }

  start(callback) {
    const tick = () => {
      const fps = this.measure();
      callback(fps);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// Usage
const fpsCounter = new FPSCounter();
fpsCounter.start(fps => {
  console.log(`FPS: ${fps}`);
});
```

---

## 3. Virtual DOM Concepts

### What is Virtual DOM?

A lightweight JavaScript representation of the real DOM that allows efficient updates.

```javascript
// Virtual DOM node structure
const vnode = {
  type: 'div',
  props: {
    className: 'container',
    id: 'main'
  },
  children: [
    {
      type: 'h1',
      props: {},
      children: ['Hello World']
    },
    {
      type: 'p',
      props: {},
      children: ['This is a paragraph']
    }
  ]
};
```

### Simple Virtual DOM Implementation

```javascript
// Create virtual node
function h(type, props, ...children) {
  return {
    type,
    props: props || {},
    children: children.flat()
  };
}

// Render virtual node to real DOM
function render(vnode) {
  if (typeof vnode === 'string') {
    return document.createTextNode(vnode);
  }

  const element = document.createElement(vnode.type);

  // Set props
  Object.entries(vnode.props || {}).forEach(([key, value]) => {
    if (key.startsWith('on')) {
      const eventName = key.slice(2).toLowerCase();
      element.addEventListener(eventName, value);
    } else if (key === 'className') {
      element.className = value;
    } else {
      element.setAttribute(key, value);
    }
  });

  // Render children
  vnode.children
    .map(render)
    .forEach(child => element.appendChild(child));

  return element;
}

// Diff and patch (simplified)
function updateElement(parent, newNode, oldNode, index = 0) {
  // Node was removed
  if (!newNode) {
    parent.removeChild(parent.childNodes[index]);
    return;
  }

  // Node was added
  if (!oldNode) {
    parent.appendChild(render(newNode));
    return;
  }

  // Node changed
  if (hasChanged(newNode, oldNode)) {
    parent.replaceChild(render(newNode), parent.childNodes[index]);
    return;
  }

  // Node is element, diff children
  if (newNode.type) {
    const newLength = newNode.children.length;
    const oldLength = oldNode.children.length;
    const maxLength = Math.max(newLength, oldLength);

    for (let i = 0; i < maxLength; i++) {
      updateElement(
        parent.childNodes[index],
        newNode.children[i],
        oldNode.children[i],
        i
      );
    }
  }
}

function hasChanged(node1, node2) {
  return (
    typeof node1 !== typeof node2 ||
    (typeof node1 === 'string' && node1 !== node2) ||
    node1.type !== node2.type
  );
}

// Usage
const vdom1 = h('div', { className: 'app' },
  h('h1', {}, 'Title'),
  h('p', {}, 'Content')
);

const vdom2 = h('div', { className: 'app' },
  h('h1', {}, 'New Title'),
  h('p', {}, 'Content'),
  h('button', { onClick: () => alert('Clicked') }, 'Click me')
);

const root = document.getElementById('root');
root.appendChild(render(vdom1));

// Later, update efficiently
updateElement(root, vdom2, vdom1, 0);
```

### Batching DOM Updates

```javascript
class DOMBatcher {
  constructor() {
    this.updates = [];
    this.scheduled = false;
  }

  update(fn) {
    this.updates.push(fn);

    if (!this.scheduled) {
      this.scheduled = true;
      requestAnimationFrame(() => this.flush());
    }
  }

  flush() {
    // Batch read operations
    const reads = this.updates.filter(u => u.type === 'read');
    reads.forEach(u => u.fn());

    // Batch write operations
    const writes = this.updates.filter(u => u.type === 'write');
    writes.forEach(u => u.fn());

    this.updates = [];
    this.scheduled = false;
  }
}

const batcher = new DOMBatcher();

// Queue updates
for (let i = 0; i < 100; i++) {
  batcher.update({
    type: 'write',
    fn: () => {
      const div = document.createElement('div');
      div.textContent = `Item ${i}`;
      container.appendChild(div);
    }
  });
}
```

---

## 4. Intersection Observer

### Lazy Loading Images

```javascript
// Basic lazy loading
const imageObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;
      img.classList.add('loaded');
      observer.unobserve(img);
    }
  });
});

// Observe all lazy images
document.querySelectorAll('img[data-src]').forEach(img => {
  imageObserver.observe(img);
});
```

### Infinite Scroll

```javascript
class InfiniteScroll {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      threshold: 0.5,
      rootMargin: '100px',
      ...options
    };

    this.loading = false;
    this.page = 1;

    this.setupObserver();
  }

  setupObserver() {
    // Create sentinel element
    this.sentinel = document.createElement('div');
    this.sentinel.className = 'sentinel';
    this.container.appendChild(this.sentinel);

    this.observer = new IntersectionObserver(
      entries => this.handleIntersection(entries),
      {
        root: null,
        threshold: this.options.threshold,
        rootMargin: this.options.rootMargin
      }
    );

    this.observer.observe(this.sentinel);
  }

  async handleIntersection(entries) {
    const entry = entries[0];

    if (entry.isIntersecting && !this.loading) {
      this.loading = true;

      try {
        const items = await this.options.loadMore(this.page);
        this.renderItems(items);
        this.page++;
      } catch (error) {
        console.error('Failed to load more:', error);
      } finally {
        this.loading = false;
      }
    }
  }

  renderItems(items) {
    items.forEach(item => {
      const element = this.options.renderItem(item);
      this.container.insertBefore(element, this.sentinel);
    });
  }

  destroy() {
    this.observer.disconnect();
    this.sentinel.remove();
  }
}

// Usage
const scroll = new InfiniteScroll(
  document.getElementById('container'),
  {
    async loadMore(page) {
      const response = await fetch(`/api/items?page=${page}`);
      return response.json();
    },
    renderItem(item) {
      const div = document.createElement('div');
      div.textContent = item.title;
      return div;
    }
  }
);
```

### Visibility Tracking

```javascript
class VisibilityTracker {
  constructor(callback, options = {}) {
    this.callback = callback;
    this.options = {
      threshold: [0, 0.25, 0.5, 0.75, 1.0],
      ...options
    };

    this.elements = new Map();
    this.setupObserver();
  }

  setupObserver() {
    this.observer = new IntersectionObserver(
      entries => this.handleIntersection(entries),
      this.options
    );
  }

  observe(element, data = {}) {
    this.elements.set(element, {
      data,
      visibleTime: 0,
      lastVisible: null
    });
    this.observer.observe(element);
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      const elementData = this.elements.get(entry.target);

      if (entry.isIntersecting) {
        if (!elementData.lastVisible) {
          elementData.lastVisible = Date.now();
        }
      } else {
        if (elementData.lastVisible) {
          const duration = Date.now() - elementData.lastVisible;
          elementData.visibleTime += duration;
          elementData.lastVisible = null;

          this.callback({
            element: entry.target,
            visibleTime: elementData.visibleTime,
            ratio: entry.intersectionRatio,
            data: elementData.data
          });
        }
      }
    });
  }

  unobserve(element) {
    this.observer.unobserve(element);
    this.elements.delete(element);
  }

  destroy() {
    this.observer.disconnect();
    this.elements.clear();
  }
}

// Usage: Track ad impressions
const tracker = new VisibilityTracker(
  ({ element, visibleTime, data }) => {
    if (visibleTime > 1000) { // Visible for 1+ second
      console.log(`Ad ${data.id} viewed for ${visibleTime}ms`);
      // Track impression
    }
  },
  { threshold: 0.5 } // 50% visible
);

document.querySelectorAll('.ad').forEach(ad => {
  tracker.observe(ad, { id: ad.dataset.adId });
});
```

---

## 5. Memory Optimization

### Detecting Memory Leaks

```javascript
// Common memory leak: Event listeners
class LeakyComponent {
  constructor(element) {
    this.element = element;
    this.data = new Array(1000000).fill('leak');

    // ❌ Memory leak - no cleanup
    window.addEventListener('resize', () => {
      this.handleResize();
    });
  }

  handleResize() {
    console.log('Resizing', this.data.length);
  }
}

// ✅ Fixed: Clean up listeners
class CleanComponent {
  constructor(element) {
    this.element = element;
    this.data = new Array(1000000).fill('data');

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
  }

  handleResize() {
    console.log('Resizing', this.data.length);
  }

  destroy() {
    window.removeEventListener('resize', this.handleResize);
    this.data = null; // Help GC
  }
}

// Memory-efficient data structures
class MemoryEfficientList {
  constructor(maxSize = 1000) {
    this.items = [];
    this.maxSize = maxSize;
  }

  add(item) {
    this.items.push(item);

    // Prevent unbounded growth
    if (this.items.length > this.maxSize) {
      this.items.shift(); // Remove oldest
    }
  }

  clear() {
    this.items.length = 0; // Faster than this.items = []
  }
}

// Object pooling for frequently created/destroyed objects
class ObjectPool {
  constructor(createFn, resetFn, initialSize = 10) {
    this.createFn = createFn;
    this.resetFn = resetFn;
    this.pool = [];

    // Pre-allocate objects
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createFn());
    }
  }

  acquire() {
    return this.pool.length > 0
      ? this.pool.pop()
      : this.createFn();
  }

  release(obj) {
    this.resetFn(obj);
    this.pool.push(obj);
  }
}

// Usage: Particle system
const particlePool = new ObjectPool(
  () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 1 }),
  (p) => { p.x = 0; p.y = 0; p.vx = 0; p.vy = 0; p.life = 1; },
  1000
);

function createParticle(x, y) {
  const particle = particlePool.acquire();
  particle.x = x;
  particle.y = y;
  particle.vx = Math.random() * 2 - 1;
  particle.vy = Math.random() * 2 - 1;
  return particle;
}

function destroyParticle(particle) {
  particlePool.release(particle);
}
```

### Performance Monitoring

```javascript
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      fps: [],
      memory: [],
      longTasks: []
    };
  }

  startFPSMonitoring() {
    let lastTime = performance.now();
    let frames = 0;

    const measureFPS = (currentTime) => {
      frames++;

      if (currentTime >= lastTime + 1000) {
        const fps = Math.round((frames * 1000) / (currentTime - lastTime));
        this.metrics.fps.push({ time: Date.now(), fps });

        if (fps < 30) {
          console.warn('Low FPS detected:', fps);
        }

        frames = 0;
        lastTime = currentTime;
      }

      requestAnimationFrame(measureFPS);
    };

    requestAnimationFrame(measureFPS);
  }

  measureMemory() {
    if (performance.memory) {
      const memory = {
        time: Date.now(),
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize,
        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
      };

      this.metrics.memory.push(memory);

      // Warn if using > 90% of heap
      const usage = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
      if (usage > 0.9) {
        console.warn('High memory usage:', (usage * 100).toFixed(2) + '%');
      }
    }
  }

  observeLongTasks() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            this.metrics.longTasks.push({
              time: entry.startTime,
              duration: entry.duration
            });
            console.warn('Long task detected:', entry.duration + 'ms');
          }
        }
      });

      observer.observe({ entryTypes: ['longtask'] });
    }
  }

  getReport() {
    return {
      averageFPS: this.calculateAverage(this.metrics.fps.map(m => m.fps)),
      memoryTrend: this.metrics.memory,
      longTaskCount: this.metrics.longTasks.length,
      totalBlockingTime: this.metrics.longTasks.reduce(
        (sum, task) => sum + task.duration,
        0
      )
    };
  }

  calculateAverage(arr) {
    return arr.length > 0
      ? arr.reduce((a, b) => a + b, 0) / arr.length
      : 0;
  }
}

// Usage
const monitor = new PerformanceMonitor();
monitor.startFPSMonitoring();
monitor.observeLongTasks();
setInterval(() => monitor.measureMemory(), 5000);

// Get performance report
setTimeout(() => {
  console.log(monitor.getReport());
}, 60000);
```

---

## 🎯 Key Takeaways

1. **Understand the rendering pipeline** - Know what triggers layout, paint, and composite
2. **Use RAF for animations** - Sync with screen refresh for smooth 60fps
3. **Batch DOM operations** - Read then write to avoid layout thrashing
4. **Implement Virtual DOM** - For efficient updates in complex UIs
5. **Use Intersection Observer** - For lazy loading and visibility tracking
6. **Monitor performance** - Track FPS, memory, and long tasks
7. **Prevent memory leaks** - Clean up listeners, timers, and references
8. **Prefer transforms** - Use `transform` and `opacity` for animations
9. **Object pooling** - Reuse objects in performance-critical code
10. **Profile before optimizing** - Measure to identify real bottlenecks

---

## 📚 Next Steps

- Complete [exercises](../exercises/01-performance-optimization.md)
- Study [examples](../examples/01-performance-optimization/)
- Profile a real application
- Implement Virtual DOM from scratch

---

## 🔗 Resources

- [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/)
- [Web Vitals](https://web.dev/vitals/)
- [Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
- [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)
