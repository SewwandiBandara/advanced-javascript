# Scroll Animations & Effects

## 🎯 What You'll Learn

- Intersection Observer API for scroll detection
- GSAP ScrollTrigger advanced patterns
- Parallax scrolling techniques
- Scroll-based storytelling
- Horizontal scroll sections
- Scroll progress indicators
- Performance optimization for scroll effects
- Accessibility considerations

---

## 1. Intersection Observer API

### Basic Intersection Observer

```javascript
// Simple scroll reveal
const observerOptions = {
  root: null, // viewport
  rootMargin: '0px',
  threshold: 0.1 // 10% visible
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Optionally unobserve to prevent re-triggering
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe elements
document.querySelectorAll('.fade-in').forEach(el => {
  observer.observe(el);
});
```

### Advanced Intersection Observer

```javascript
class ScrollReveal {
  constructor(options = {}) {
    this.options = {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px',
      once: true,
      delay: 0,
      ...options
    };

    this.observer = null;
    this.elements = [];
    this.init();
  }

  init() {
    this.observer = new IntersectionObserver(
      this.handleIntersection.bind(this),
      {
        threshold: this.options.threshold,
        rootMargin: this.options.rootMargin
      }
    );
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const element = entry.target;
        const delay = element.dataset.delay || this.options.delay;

        setTimeout(() => {
          element.classList.add('is-visible');

          // Trigger custom event
          element.dispatchEvent(new CustomEvent('revealed', {
            detail: { element }
          }));

          if (this.options.once) {
            this.observer.unobserve(element);
          }
        }, delay);
      } else if (!this.options.once) {
        entry.target.classList.remove('is-visible');
      }
    });
  }

  observe(selector) {
    const elements = typeof selector === 'string'
      ? document.querySelectorAll(selector)
      : [selector];

    elements.forEach(el => {
      this.elements.push(el);
      this.observer.observe(el);
    });
  }

  unobserve(element) {
    this.observer.unobserve(element);
  }

  destroy() {
    this.observer.disconnect();
    this.elements = [];
  }
}

// Usage
const reveal = new ScrollReveal({
  threshold: 0.15,
  once: true
});

reveal.observe('.card');
reveal.observe('.hero');
```

### Multiple Thresholds

```javascript
// Track visibility percentage
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      const ratio = entry.intersectionRatio;
      const element = entry.target;

      if (ratio > 0.9) {
        element.classList.add('fully-visible');
      } else if (ratio > 0.5) {
        element.classList.add('mostly-visible');
      } else if (ratio > 0.1) {
        element.classList.add('partially-visible');
      } else {
        element.classList.remove('fully-visible', 'mostly-visible', 'partially-visible');
      }
    });
  },
  {
    threshold: [0, 0.1, 0.5, 0.9, 1.0]
  }
);
```

---

## 2. GSAP ScrollTrigger

### Basic ScrollTrigger

```javascript
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Simple reveal
gsap.from('.box', {
  opacity: 0,
  y: 100,
  duration: 1,
  scrollTrigger: {
    trigger: '.box',
    start: 'top 80%', // when top of trigger hits 80% of viewport
    end: 'top 20%',
    toggleActions: 'play none none reverse'
    // onEnter onLeave onEnterBack onLeaveBack
  }
});

// Scrub animation (tied to scroll position)
gsap.to('.box', {
  x: 500,
  rotation: 360,
  scrollTrigger: {
    trigger: '.box',
    start: 'top center',
    end: 'bottom center',
    scrub: true, // or number for smoothing (scrub: 1)
    markers: true // for debugging
  }
});
```

### Advanced ScrollTrigger Patterns

```javascript
// Pin element while scrolling
gsap.to('.sticky-section', {
  scrollTrigger: {
    trigger: '.sticky-section',
    start: 'top top',
    end: '+=500',
    pin: true,
    pinSpacing: true
  }
});

// Snap to sections
ScrollTrigger.create({
  trigger: '.container',
  start: 'top top',
  end: 'bottom bottom',
  snap: {
    snapTo: 1 / 4, // snap to 25% increments
    duration: 0.5,
    ease: 'power2.inOut'
  }
});

// Batch animations
ScrollTrigger.batch('.batch-item', {
  onEnter: (batch) => {
    gsap.from(batch, {
      opacity: 0,
      y: 50,
      stagger: 0.1,
      duration: 0.6
    });
  },
  start: 'top 80%',
  once: true
});

// Update animation based on scroll progress
gsap.to('.progress-box', {
  scrollTrigger: {
    trigger: '.progress-box',
    start: 'top 80%',
    end: 'top 20%',
    onUpdate: (self) => {
      console.log('Progress:', self.progress);
      // self.progress is 0-1
      document.querySelector('.progress-box').textContent =
        Math.round(self.progress * 100) + '%';
    }
  }
});
```

### ScrollTrigger Timeline

```javascript
// Create timeline with ScrollTrigger
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '.sequence',
    start: 'top top',
    end: '+=3000',
    pin: true,
    scrub: 1,
    anticipatePin: 1
  }
});

tl.from('.sequence__step-1', { opacity: 0, scale: 0.5 })
  .to('.sequence__step-1', { y: -100 })
  .from('.sequence__step-2', { opacity: 0, x: 100 }, '<')
  .to('.sequence__step-2', { rotation: 360 })
  .from('.sequence__step-3', { opacity: 0, scale: 2 });
```

### Horizontal Scroll

```javascript
// Horizontal scrolling section
const sections = gsap.utils.toArray('.horizontal-section');
const totalWidth = sections.length * 100;

gsap.to(sections, {
  xPercent: -100 * (sections.length - 1),
  ease: 'none',
  scrollTrigger: {
    trigger: '.horizontal-container',
    pin: true,
    scrub: 1,
    snap: 1 / (sections.length - 1),
    end: () => `+=${document.querySelector('.horizontal-container').offsetWidth}`
  }
});

// With smooth scrollbar
import Scrollbar from 'smooth-scrollbar';

const bodyScrollBar = Scrollbar.init(document.body, {
  damping: 0.1,
  delegateTo: document
});

ScrollTrigger.scrollerProxy(document.body, {
  scrollTop(value) {
    if (arguments.length) {
      bodyScrollBar.scrollTop = value;
    }
    return bodyScrollBar.scrollTop;
  }
});

bodyScrollBar.addListener(ScrollTrigger.update);
```

---

## 3. Parallax Effects

### CSS-Only Parallax

```css
.parallax-container {
  height: 100vh;
  overflow-x: hidden;
  overflow-y: auto;
  perspective: 1px;
}

.parallax-layer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.parallax-layer--back {
  transform: translateZ(-1px) scale(2);
}

.parallax-layer--base {
  transform: translateZ(0);
}

.parallax-layer--front {
  transform: translateZ(0.5px) scale(0.5);
}
```

### JavaScript Parallax

```javascript
class ParallaxEffect {
  constructor(selector, options = {}) {
    this.elements = document.querySelectorAll(selector);
    this.options = {
      speed: 0.5,
      direction: 'vertical', // or 'horizontal'
      smooth: true,
      ...options
    };

    this.scrollY = 0;
    this.targetScrollY = 0;
    this.init();
  }

  init() {
    this.elements.forEach(el => {
      const speed = parseFloat(el.dataset.speed) || this.options.speed;
      el.dataset.parallaxSpeed = speed;
    });

    if (this.options.smooth) {
      this.animate();
    } else {
      window.addEventListener('scroll', () => this.update());
    }
  }

  animate() {
    this.targetScrollY = window.pageYOffset;
    this.scrollY += (this.targetScrollY - this.scrollY) * 0.1;

    this.update();
    requestAnimationFrame(() => this.animate());
  }

  update() {
    const scrollY = this.options.smooth ? this.scrollY : window.pageYOffset;

    this.elements.forEach(el => {
      const speed = parseFloat(el.dataset.parallaxSpeed);
      const rect = el.getBoundingClientRect();
      const elementTop = rect.top + scrollY;
      const elementCenter = elementTop + rect.height / 2;
      const viewportCenter = scrollY + window.innerHeight / 2;

      const distance = elementCenter - viewportCenter;
      const offset = distance * speed;

      if (this.options.direction === 'vertical') {
        el.style.transform = `translateY(${offset}px)`;
      } else {
        el.style.transform = `translateX(${offset}px)`;
      }
    });
  }
}

// Usage
const parallax = new ParallaxEffect('.parallax-element', {
  speed: 0.3,
  smooth: true
});
```

### Multi-Layer Parallax

```javascript
class LayeredParallax {
  constructor(container) {
    this.container = document.querySelector(container);
    this.layers = this.container.querySelectorAll('[data-depth]');
    this.init();
  }

  init() {
    window.addEventListener('scroll', () => this.update());
    this.update();
  }

  update() {
    const scrollTop = window.pageYOffset;
    const containerTop = this.container.offsetTop;
    const containerBottom = containerTop + this.container.offsetHeight;

    // Only animate when container is in viewport
    if (scrollTop + window.innerHeight > containerTop &&
        scrollTop < containerBottom) {

      const relativeScroll = scrollTop - containerTop;

      this.layers.forEach(layer => {
        const depth = parseFloat(layer.dataset.depth);
        const movement = relativeScroll * depth;

        layer.style.transform = `translate3d(0, ${movement}px, 0)`;
      });
    }
  }
}

// Usage
const layered = new LayeredParallax('.hero-section');
```

---

## 4. Scroll-Based Storytelling

### Story Sequencer

```javascript
class StoryScroll {
  constructor(options = {}) {
    this.options = {
      container: '.story-container',
      scenes: '.story-scene',
      duration: 1000, // pixels per scene
      ...options
    };

    this.container = document.querySelector(this.options.container);
    this.scenes = Array.from(document.querySelectorAll(this.options.scenes));
    this.currentScene = 0;

    this.init();
  }

  init() {
    // Set container height based on scenes
    const totalHeight = this.scenes.length * this.options.duration;
    this.container.style.height = `${totalHeight}px`;

    // Pin first scene
    this.scenes.forEach((scene, index) => {
      scene.style.position = 'sticky';
      scene.style.top = '0';
      scene.style.height = '100vh';
    });

    window.addEventListener('scroll', () => this.update());
    this.update();
  }

  update() {
    const scrollTop = window.pageYOffset;
    const containerTop = this.container.offsetTop;
    const relativeScroll = scrollTop - containerTop;

    // Calculate current scene and progress
    const sceneIndex = Math.floor(relativeScroll / this.options.duration);
    const sceneProgress = (relativeScroll % this.options.duration) / this.options.duration;

    // Update scenes
    this.scenes.forEach((scene, index) => {
      if (index === sceneIndex) {
        scene.classList.add('active');
        scene.style.opacity = '1';
        this.animateScene(scene, sceneProgress);
      } else if (index < sceneIndex) {
        scene.classList.remove('active');
        scene.style.opacity = '0';
      } else {
        scene.classList.remove('active');
        scene.style.opacity = '0.5';
      }
    });

    // Fire scene change event
    if (sceneIndex !== this.currentScene) {
      this.onSceneChange(sceneIndex, this.currentScene);
      this.currentScene = sceneIndex;
    }
  }

  animateScene(scene, progress) {
    // Custom animation based on progress (0-1)
    const elements = scene.querySelectorAll('[data-animate]');

    elements.forEach(el => {
      const animationType = el.dataset.animate;

      switch (animationType) {
        case 'fade':
          el.style.opacity = progress;
          break;
        case 'slide-up':
          el.style.transform = `translateY(${(1 - progress) * 100}px)`;
          break;
        case 'scale':
          el.style.transform = `scale(${0.5 + progress * 0.5})`;
          break;
        case 'rotate':
          el.style.transform = `rotate(${progress * 360}deg)`;
          break;
      }
    });
  }

  onSceneChange(newScene, oldScene) {
    console.log(`Scene changed: ${oldScene} → ${newScene}`);

    // Trigger custom event
    this.container.dispatchEvent(new CustomEvent('scenechange', {
      detail: { newScene, oldScene }
    }));
  }
}

// Usage
const story = new StoryScroll({
  container: '.story-container',
  scenes: '.story-scene',
  duration: 800
});

story.container.addEventListener('scenechange', (e) => {
  console.log('New scene:', e.detail.newScene);
});
```

---

## 5. Scroll Progress Indicators

### Simple Progress Bar

```javascript
class ScrollProgress {
  constructor(selector = '.progress-bar') {
    this.bar = document.querySelector(selector);
    this.init();
  }

  init() {
    window.addEventListener('scroll', () => this.update());
    this.update();
  }

  update() {
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.pageYOffset;

    const progress = scrollTop / (documentHeight - windowHeight);
    const percentage = Math.min(progress * 100, 100);

    this.bar.style.width = `${percentage}%`;
  }
}

// Usage
const progress = new ScrollProgress('.progress-bar');
```

### Circular Progress

```javascript
class CircularProgress {
  constructor(selector) {
    this.element = document.querySelector(selector);
    this.circle = this.element.querySelector('circle');

    // Get circle circumference
    const radius = this.circle.r.baseVal.value;
    this.circumference = radius * 2 * Math.PI;

    this.circle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
    this.circle.style.strokeDashoffset = this.circumference;

    this.init();
  }

  init() {
    window.addEventListener('scroll', () => this.update());
    this.update();
  }

  update() {
    const scrollTop = window.pageYOffset;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;

    const progress = scrollTop / (documentHeight - windowHeight);
    const offset = this.circumference - (progress * this.circumference);

    this.circle.style.strokeDashoffset = offset;
  }
}

// HTML:
// <svg class="progress-circle" width="100" height="100">
//   <circle cx="50" cy="50" r="40"
//           stroke="#333" stroke-width="4" fill="none"/>
// </svg>

const circleProgress = new CircularProgress('.progress-circle');
```

### Section Progress

```javascript
class SectionProgress {
  constructor(sections) {
    this.sections = Array.from(document.querySelectorAll(sections));
    this.indicators = [];

    this.createIndicators();
    this.init();
  }

  createIndicators() {
    const nav = document.createElement('nav');
    nav.className = 'section-progress';

    this.sections.forEach((section, index) => {
      const dot = document.createElement('button');
      dot.className = 'progress-dot';
      dot.dataset.index = index;
      dot.setAttribute('aria-label', `Go to section ${index + 1}`);

      dot.addEventListener('click', () => {
        section.scrollIntoView({ behavior: 'smooth' });
      });

      nav.appendChild(dot);
      this.indicators.push(dot);
    });

    document.body.appendChild(nav);
  }

  init() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const index = this.sections.indexOf(entry.target);
            this.setActive(index);
          }
        });
      },
      { threshold: 0.5 }
    );

    this.sections.forEach(section => observer.observe(section));
  }

  setActive(index) {
    this.indicators.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }
}

// Usage
const sectionProgress = new SectionProgress('.section');
```

---

## 6. Image Sequence Animations

### Canvas-Based Image Sequence

```javascript
class ImageSequence {
  constructor(options) {
    this.options = {
      canvas: null,
      images: [],
      scrollTrigger: {},
      ...options
    };

    this.canvas = this.options.canvas;
    this.ctx = this.canvas.getContext('2d');
    this.images = [];
    this.currentFrame = 0;

    this.init();
  }

  async init() {
    // Preload all images
    await this.loadImages();

    // Set canvas size
    const firstImage = this.images[0];
    this.canvas.width = firstImage.width;
    this.canvas.height = firstImage.height;

    // Draw first frame
    this.render(0);

    // Setup scroll animation
    this.setupScrollTrigger();
  }

  async loadImages() {
    const promises = this.options.images.map(src => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });
    });

    this.images = await Promise.all(promises);
    console.log(`Loaded ${this.images.length} frames`);
  }

  setupScrollTrigger() {
    gsap.to(this, {
      currentFrame: this.images.length - 1,
      snap: 'currentFrame',
      ease: 'none',
      scrollTrigger: {
        trigger: this.canvas,
        start: 'top top',
        end: '+=300%',
        pin: true,
        scrub: 0.5,
        onUpdate: (self) => {
          this.render(Math.floor(self.progress * (this.images.length - 1)));
        }
      }
    });
  }

  render(frameIndex) {
    if (frameIndex < 0 || frameIndex >= this.images.length) return;

    const image = this.images[frameIndex];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(image, 0, 0, this.canvas.width, this.canvas.height);

    this.currentFrame = frameIndex;
  }
}

// Usage
const imageFrames = [];
for (let i = 1; i <= 150; i++) {
  imageFrames.push(`/images/sequence/frame-${i.toString().padStart(4, '0')}.jpg`);
}

const sequence = new ImageSequence({
  canvas: document.querySelector('#sequence-canvas'),
  images: imageFrames
});
```

---

## 7. Performance Optimization

### Throttling and Debouncing

```javascript
// Throttle - limit execution frequency
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Debounce - delay execution until after calls have stopped
function debounce(func, delay) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

// Usage
window.addEventListener('scroll', throttle(() => {
  console.log('Scroll event (throttled)');
}, 100));

window.addEventListener('resize', debounce(() => {
  console.log('Resize event (debounced)');
}, 250));
```

### RequestAnimationFrame Pattern

```javascript
class SmoothScrollHandler {
  constructor() {
    this.scrollY = window.pageYOffset;
    this.targetScrollY = this.scrollY;
    this.isRunning = false;

    this.init();
  }

  init() {
    window.addEventListener('scroll', () => {
      this.targetScrollY = window.pageYOffset;

      if (!this.isRunning) {
        this.isRunning = true;
        this.update();
      }
    });
  }

  update() {
    // Smooth lerp
    this.scrollY += (this.targetScrollY - this.scrollY) * 0.1;

    // Apply animations using smoothed scroll value
    this.applyAnimations(this.scrollY);

    // Continue if not settled
    if (Math.abs(this.targetScrollY - this.scrollY) > 0.5) {
      requestAnimationFrame(() => this.update());
    } else {
      this.scrollY = this.targetScrollY;
      this.isRunning = false;
    }
  }

  applyAnimations(scrollY) {
    // Your animation logic here
    document.querySelectorAll('.parallax').forEach(el => {
      const speed = parseFloat(el.dataset.speed || 0.5);
      el.style.transform = `translateY(${scrollY * speed}px)`;
    });
  }
}

const smoothScroll = new SmoothScrollHandler();
```

### Viewport Culling

```javascript
class ViewportManager {
  constructor() {
    this.elements = new Map();
    this.visibleElements = new Set();

    this.observer = new IntersectionObserver(
      (entries) => this.handleIntersection(entries),
      {
        rootMargin: '50px' // Start animating slightly before visible
      }
    );
  }

  register(element, animationFn) {
    this.elements.set(element, animationFn);
    this.observer.observe(element);
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        this.visibleElements.add(entry.target);
      } else {
        this.visibleElements.delete(entry.target);
      }
    });
  }

  update() {
    // Only animate visible elements
    this.visibleElements.forEach(element => {
      const animationFn = this.elements.get(element);
      if (animationFn) {
        animationFn(element);
      }
    });

    requestAnimationFrame(() => this.update());
  }
}

// Usage
const viewport = new ViewportManager();

document.querySelectorAll('.animate-on-scroll').forEach(el => {
  viewport.register(el, (element) => {
    // Only runs when element is visible
    const scrollY = window.pageYOffset;
    // ... animation logic
  });
});

viewport.update();
```

---

## 8. Accessibility Considerations

### Respecting Reduced Motion

```javascript
// Check user preference
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

class AccessibleAnimations {
  constructor() {
    this.reducedMotion = prefersReducedMotion.matches;

    // Listen for changes
    prefersReducedMotion.addEventListener('change', (e) => {
      this.reducedMotion = e.matches;
      this.updateAnimations();
    });
  }

  animateElement(element, animation) {
    if (this.reducedMotion) {
      // Instant transition or simplified animation
      element.classList.add('instant');
      gsap.set(element, animation.to);
    } else {
      // Full animation
      gsap.to(element, animation);
    }
  }

  updateAnimations() {
    if (this.reducedMotion) {
      // Disable all scroll-triggered animations
      ScrollTrigger.getAll().forEach(st => st.disable());
    } else {
      // Re-enable animations
      ScrollTrigger.getAll().forEach(st => st.enable());
    }
  }
}

const animations = new AccessibleAnimations();
```

### Focus Management

```javascript
class ScrollNavigation {
  constructor(sections) {
    this.sections = Array.from(document.querySelectorAll(sections));
    this.setupKeyboardNav();
  }

  setupKeyboardNav() {
    document.addEventListener('keydown', (e) => {
      // Page Down / Space
      if (e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
        e.preventDefault();
        this.nextSection();
      }

      // Page Up / Shift+Space
      if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
        e.preventDefault();
        this.prevSection();
      }
    });
  }

  getCurrentSection() {
    const scrollY = window.pageYOffset + window.innerHeight / 2;

    for (let i = 0; i < this.sections.length; i++) {
      const section = this.sections[i];
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;

      if (scrollY >= top && scrollY < bottom) {
        return i;
      }
    }

    return 0;
  }

  nextSection() {
    const current = this.getCurrentSection();
    if (current < this.sections.length - 1) {
      this.scrollToSection(current + 1);
    }
  }

  prevSection() {
    const current = this.getCurrentSection();
    if (current > 0) {
      this.scrollToSection(current - 1);
    }
  }

  scrollToSection(index) {
    const section = this.sections[index];
    section.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });

    // Set focus for screen readers
    section.setAttribute('tabindex', '-1');
    section.focus();
  }
}

const scrollNav = new ScrollNavigation('.section');
```

---

## 9. Complete Scroll Animation System

```javascript
class ScrollAnimationSystem {
  constructor(options = {}) {
    this.options = {
      smoothScroll: true,
      smoothness: 0.1,
      reducedMotion: false,
      ...options
    };

    this.scrollY = 0;
    this.targetScrollY = 0;
    this.isScrolling = false;

    this.effects = new Map();
    this.checkReducedMotion();
    this.init();
  }

  checkReducedMotion() {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.options.reducedMotion = mediaQuery.matches;

    mediaQuery.addEventListener('change', (e) => {
      this.options.reducedMotion = e.matches;
    });
  }

  init() {
    if (this.options.smoothScroll && !this.options.reducedMotion) {
      this.setupSmoothScroll();
    } else {
      window.addEventListener('scroll', () => {
        this.scrollY = window.pageYOffset;
        this.applyEffects();
      });
    }
  }

  setupSmoothScroll() {
    window.addEventListener('scroll', () => {
      this.targetScrollY = window.pageYOffset;

      if (!this.isScrolling) {
        this.isScrolling = true;
        this.animate();
      }
    });
  }

  animate() {
    this.scrollY += (this.targetScrollY - this.scrollY) * this.options.smoothness;

    this.applyEffects();

    if (Math.abs(this.targetScrollY - this.scrollY) > 0.5) {
      requestAnimationFrame(() => this.animate());
    } else {
      this.scrollY = this.targetScrollY;
      this.isScrolling = false;
    }
  }

  applyEffects() {
    this.effects.forEach((effectFn, element) => {
      if (this.isInViewport(element)) {
        effectFn(element, this.scrollY);
      }
    });
  }

  isInViewport(element, margin = 100) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top < window.innerHeight + margin &&
      rect.bottom > -margin
    );
  }

  addEffect(selector, effectFn) {
    const elements = document.querySelectorAll(selector);
    elements.forEach(el => {
      this.effects.set(el, effectFn);
    });
  }

  removeEffect(element) {
    this.effects.delete(element);
  }

  // Built-in effects
  parallax(selector, speed = 0.5) {
    this.addEffect(selector, (element, scrollY) => {
      const rect = element.getBoundingClientRect();
      const elementTop = rect.top + scrollY;
      const offset = (scrollY - elementTop) * speed;

      element.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }

  fadeIn(selector) {
    this.addEffect(selector, (element, scrollY) => {
      const rect = element.getBoundingClientRect();
      const elementTop = rect.top;
      const windowHeight = window.innerHeight;

      const progress = 1 - (elementTop / windowHeight);
      const opacity = Math.max(0, Math.min(1, progress));

      element.style.opacity = opacity;
    });
  }

  scale(selector, maxScale = 1.2) {
    this.addEffect(selector, (element, scrollY) => {
      const rect = element.getBoundingClientRect();
      const elementTop = rect.top;
      const windowHeight = window.innerHeight;

      const progress = 1 - (elementTop / windowHeight);
      const scale = 1 + (Math.max(0, Math.min(1, progress)) * (maxScale - 1));

      element.style.transform = `scale(${scale})`;
    });
  }
}

// Usage
const scrollSystem = new ScrollAnimationSystem({
  smoothScroll: true,
  smoothness: 0.08
});

// Add built-in effects
scrollSystem.parallax('.hero-background', 0.5);
scrollSystem.fadeIn('.fade-in-element');
scrollSystem.scale('.scale-element', 1.3);

// Add custom effect
scrollSystem.addEffect('.custom-element', (element, scrollY) => {
  const rotation = scrollY * 0.1;
  element.style.transform = `rotate(${rotation}deg)`;
});
```

---

## 🎯 Key Takeaways

1. **Use Intersection Observer** for simple scroll reveals and viewport detection
2. **GSAP ScrollTrigger** for complex scroll-based animations
3. **Smooth scrolling** with RAF for better performance
4. **Throttle/debounce** scroll events to reduce overhead
5. **Viewport culling** to only animate visible elements
6. **Respect reduced motion** preferences
7. **Maintain 60fps** - test on lower-end devices
8. **Preload assets** for image sequences
9. **Use transform and opacity** for best performance
10. **Provide keyboard navigation** alternatives

---

## 📚 Next Steps

- Complete [exercises](../exercises/05-scroll-animations.md)
- Build [scroll animation examples](../examples/05-scroll-animations/)
- Study the [animated landing page project](../projects/animated-landing-page/)

---

## 🔗 Resources

- [Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
- [GSAP ScrollTrigger Docs](https://greensock.com/docs/v3/Plugins/ScrollTrigger)
- [Scroll-Driven Animations](https://scroll-driven-animations.style/)
- [Web.dev: Animations Guide](https://web.dev/animations/)
