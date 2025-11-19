# JavaScript Animation Libraries

## 🎯 What You'll Learn

- GSAP (GreenSock) fundamentals and advanced techniques
- Timeline-based animation orchestration
- Framer Motion for React
- SVG animations (SMIL, CSS, JS-driven)
- Physics-based animations (spring, easing)
- When to use CSS vs JavaScript animations

---

## 1. GSAP (GreenSock Animation Platform)

### Basic GSAP

```javascript
import gsap from 'gsap';

// Simple tween
gsap.to('.box', {
  x: 300,
  duration: 1,
  ease: 'power2.out'
});

// From
gsap.from('.element', {
  opacity: 0,
  y: 50,
  duration: 0.8
});

// FromTo
gsap.fromTo('.item',
  { opacity: 0, scale: 0.5 },
  { opacity: 1, scale: 1, duration: 0.6 }
);

// Set (instant)
gsap.set('.element', { x: 100, opacity: 0.5 });
```

### Timeline Animations

```javascript
// Create timeline
const tl = gsap.timeline({
  defaults: { duration: 0.5, ease: 'power2.out' },
  repeat: -1, // Infinite
  yoyo: true
});

// Add animations sequentially
tl.to('.box1', { x: 300 })
  .to('.box2', { y: 200 })
  .to('.box3', { rotation: 360 });

// Position parameter
tl.to('.box1', { x: 300 })
  .to('.box2', { y: 200 }, '<') // Start with previous
  .to('.box3', { rotation: 360 }, '<0.2') // 0.2s after previous starts
  .to('.box4', { scale: 1.5 }, '>') // After previous ends
  .to('.box5', { opacity: 0 }, '+=0.5'); // 0.5s after previous ends

// Absolute positioning
tl.to('.box1', { x: 300 })
  .to('.box2', { y: 200 }, 0.5) // At 0.5s
  .to('.box3', { rotation: 360 }, 1.5); // At 1.5s

// Labels
tl.add('start')
  .to('.box1', { x: 300 })
  .add('middle')
  .to('.box2', { y: 200 })
  .add('end')
  .to('.box3', { rotation: 360 }, 'middle+=0.5');
```

### Advanced GSAP Features

```javascript
// Stagger
gsap.to('.item', {
  y: -20,
  duration: 0.5,
  stagger: 0.1 // Delay between each
});

// Complex stagger
gsap.to('.item', {
  opacity: 1,
  y: 0,
  duration: 0.6,
  stagger: {
    each: 0.1,
    from: 'center', // 'start', 'end', 'edges', 'random', 'center'
    grid: [4, 10], // For grid layouts
    ease: 'power2.out'
  }
});

// Callbacks
gsap.to('.box', {
  x: 300,
  duration: 1,
  onStart: () => console.log('Started'),
  onUpdate: () => console.log('Updating'),
  onComplete: () => console.log('Completed'),
  onRepeat: () => console.log('Repeated'),
  onReverseComplete: () => console.log('Reverse complete')
});

// Timeline control
const tl = gsap.timeline();
tl.play();
tl.pause();
tl.restart();
tl.reverse();
tl.seek(1.5); // Jump to 1.5s
tl.progress(0.5); // Jump to 50%
tl.timeScale(2); // Double speed
```

### ScrollTrigger Plugin

```javascript
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

// Basic scroll trigger
gsap.to('.box', {
  x: 500,
  scrollTrigger: {
    trigger: '.box',
    start: 'top center', // When top of .box hits center of viewport
    end: 'bottom center',
    scrub: true, // Link to scrollbar
    markers: true // Debug markers
  }
});

// Advanced ScrollTrigger
ScrollTrigger.create({
  trigger: '.section',
  start: 'top top',
  end: 'bottom bottom',
  pin: true, // Pin element
  pinSpacing: false,
  scrub: 1, // Smooth scrubbing
  snap: {
    snapTo: 'labels',
    duration: 0.5,
    ease: 'power1.inOut'
  },
  onEnter: () => console.log('Entered'),
  onLeave: () => console.log('Left'),
  onEnterBack: () => console.log('Entered back'),
  onLeaveBack: () => console.log('Left back'),
  onUpdate: (self) => {
    console.log('Progress:', self.progress);
  }
});

// Timeline with ScrollTrigger
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '.container',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    pin: true
  }
});

tl.from('.heading', { y: 100, opacity: 0 })
  .from('.subheading', { y: 50, opacity: 0 })
  .from('.content', { y: 30, opacity: 0 });

// Parallax effect
gsap.to('.parallax-bg', {
  y: (i, target) => -ScrollTrigger.maxScroll(window) * target.dataset.speed,
  ease: 'none',
  scrollTrigger: {
    start: 0,
    end: 'max',
    invalidateOnRefresh: true,
    scrub: 0
  }
});
```

### Practical GSAP Examples

```javascript
// Reveal on scroll
gsap.utils.toArray('.reveal').forEach(el => {
  gsap.from(el, {
    y: 60,
    opacity: 0,
    duration: 0.8,
    scrollTrigger: {
      trigger: el,
      start: 'top 80%'
    }
  });
});

// Counter animation
function animateCounter(element, target) {
  gsap.to(element, {
    textContent: target,
    duration: 2,
    snap: { textContent: 1 },
    onUpdate: function() {
      element.textContent = Math.floor(element.textContent).toLocaleString();
    }
  });
}

// Morphing
gsap.to('.circle', {
  morphSVG: '.square',
  duration: 1,
  ease: 'power2.inOut'
});

// Text split animation
const text = new SplitText('.text', { type: 'chars' });
gsap.from(text.chars, {
  opacity: 0,
  y: 20,
  stagger: 0.05,
  duration: 0.6
});
```

---

## 2. Framer Motion (React)

### Basic Animations

```jsx
import { motion } from 'framer-motion';

// Simple animation
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>

// Hover and tap
<motion.button
  whileHover={{ scale: 1.1 }}
  whileTap={{ scale: 0.95 }}
  whileFocus={{ scale: 1.05 }}
>
  Click me
</motion.button>

// Multiple properties
<motion.div
  initial={{ opacity: 0, y: 50, scale: 0.9 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  exit={{ opacity: 0, y: -50, scale: 0.9 }}
  transition={{ duration: 0.6, ease: 'easeOut' }}
>
  Content
</motion.div>
```

### Variants

```jsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.3,
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

function List() {
  return (
    <motion.ul
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {items.map(item => (
        <motion.li key={item.id} variants={itemVariants}>
          {item.text}
        </motion.li>
      ))}
    </motion.ul>
  );
}
```

### AnimatePresence

```jsx
import { AnimatePresence } from 'framer-motion';

function Modal({ isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            Modal content
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// List animations
function TodoList({ todos }) {
  return (
    <AnimatePresence>
      {todos.map(todo => (
        <motion.div
          key={todo.id}
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 50 }}
          layout
        >
          {todo.text}
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
```

### Layout Animations

```jsx
// Automatic layout animations
<motion.div layout>
  {expanded && <Content />}
</motion.div>

// Shared layout animations
<AnimateSharedLayout>
  {items.map(item => (
    <motion.div
      key={item.id}
      layoutId={item.id}
      onClick={() => setSelected(item.id)}
    >
      {item.content}
    </motion.div>
  ))}

  <AnimatePresence>
    {selected && (
      <motion.div
        layoutId={selected}
        onClick={() => setSelected(null)}
      >
        <DetailedView />
      </motion.div>
    )}
  </AnimatePresence>
</AnimateSharedLayout>
```

### Gestures & Dragging

```jsx
// Drag
<motion.div
  drag
  dragConstraints={{ left: -100, right: 100, top: -100, bottom: 100 }}
  dragElastic={0.2}
  onDragStart={() => console.log('Started')}
  onDrag={() => console.log('Dragging')}
  onDragEnd={() => console.log('Ended')}
/>

// Drag to reorder
import { Reorder } from 'framer-motion';

function ReorderList({ items, setItems }) {
  return (
    <Reorder.Group values={items} onReorder={setItems}>
      {items.map(item => (
        <Reorder.Item key={item} value={item}>
          {item}
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
```

### Custom Transitions

```jsx
// Spring physics
<motion.div
  animate={{ x: 100 }}
  transition={{
    type: 'spring',
    stiffness: 300,
    damping: 20
  }}
/>

// Tween
<motion.div
  animate={{ x: 100 }}
  transition={{
    duration: 1,
    ease: 'easeInOut'
  }}
/>

// Custom easing
<motion.div
  animate={{ x: 100 }}
  transition={{
    duration: 1,
    ease: [0.17, 0.67, 0.83, 0.67]
  }}
/>

// Different transitions for different properties
<motion.div
  animate={{ x: 100, opacity: 1 }}
  transition={{
    x: { type: 'spring', stiffness: 300 },
    opacity: { duration: 0.5 }
  }}
/>
```

---

## 3. SVG Animations

### CSS SVG Animations

```css
.svg-path {
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation: drawPath 2s ease-out forwards;
}

@keyframes drawPath {
  to {
    stroke-dashoffset: 0;
  }
}

/* Morphing with CSS */
@keyframes morph {
  0%, 100% {
    d: path("M10,10 L90,10 L90,90 L10,90 Z");
  }
  50% {
    d: path("M10,50 L50,10 L90,50 L50,90 Z");
  }
}

.morphing-path {
  animation: morph 3s ease-in-out infinite;
}
```

### GSAP SVG Animations

```javascript
// Path drawing
gsap.to('.path', {
  strokeDashoffset: 0,
  duration: 2,
  ease: 'power2.inOut'
});

// Morph SVG Plugin
gsap.to('.circle', {
  morphSVG: '.square',
  duration: 1,
  ease: 'power2.inOut'
});

// Draw SVG Plugin
gsap.from('.path', {
  drawSVG: '0%',
  duration: 2,
  ease: 'power2.inOut'
});

// Motion path
gsap.to('.object', {
  motionPath: {
    path: '.path',
    align: '.path',
    autoRotate: true,
    alignOrigin: [0.5, 0.5]
  },
  duration: 3,
  ease: 'power1.inOut'
});
```

### Interactive SVG

```html
<svg viewBox="0 0 200 200">
  <circle class="interactive-circle" cx="100" cy="100" r="50" />
</svg>

<script>
const circle = document.querySelector('.interactive-circle');

circle.addEventListener('mouseenter', () => {
  gsap.to(circle, {
    attr: { r: 70 },
    fill: '#ff0000',
    duration: 0.3
  });
});

circle.addEventListener('mouseleave', () => {
  gsap.to(circle, {
    attr: { r: 50 },
    fill: '#000000',
    duration: 0.3
  });
});
</script>
```

---

## 4. Physics-Based Animations

### Spring Animations

```javascript
// Framer Motion spring
<motion.div
  animate={{ x: 100 }}
  transition={{
    type: 'spring',
    stiffness: 100, // Strength of spring
    damping: 10,    // Resistance
    mass: 1         // Weight
  }}
/>

// GSAP with CustomEase or similar
gsap.to('.element', {
  x: 100,
  duration: 1,
  ease: 'elastic.out(1, 0.3)'
});
```

### Custom Physics

```javascript
class PhysicsAnimation {
  constructor(element) {
    this.element = element;
    this.position = 0;
    this.velocity = 0;
    this.target = 0;
    this.stiffness = 0.1;
    this.damping = 0.8;
  }

  update() {
    const force = (this.target - this.position) * this.stiffness;
    this.velocity += force;
    this.velocity *= this.damping;
    this.position += this.velocity;

    this.element.style.transform = `translateX(${this.position}px)`;

    if (Math.abs(this.velocity) > 0.01) {
      requestAnimationFrame(() => this.update());
    }
  }

  setTarget(target) {
    this.target = target;
    this.update();
  }
}
```

---

## 🎯 CSS vs JavaScript Animations

### Use CSS When:
- Simple state transitions
- Hover effects
- Loading indicators
- No complex sequencing needed
- Best performance for simple animations

### Use JavaScript When:
- Complex sequences
- Dynamic values
- Scroll-triggered animations
- Need precise control
- Pause/resume/reverse functionality
- Timeline orchestration

---

## 📚 Next Steps

- Complete [exercises](../exercises/04-js-animations.md)
- Build [GSAP examples](../examples/04-js-animations/gsap/)
- Create [Framer Motion components](../examples/04-js-animations/framer/)

---

## 🔗 Resources

- [GSAP Documentation](https://greensock.com/docs/)
- [Framer Motion](https://www.framer.com/motion/)
- [SVG Animation Guide](https://developer.mozilla.org/en-US/docs/Web/SVG/SVG_animation_with_SMIL)
