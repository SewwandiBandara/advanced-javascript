# CSS Animations & Transitions

## 🎯 What You'll Learn

- CSS transitions deep dive
- CSS animations and keyframes
- Timing functions and custom easing
- Animation orchestration and choreography
- State-based animations
- Performance optimization (transform, opacity, will-change)
- CSS custom properties in animations

---

## 1. CSS Transitions

### Basic Transitions

```css
.button {
  background: blue;
  transform: scale(1);
  transition: all 0.3s ease;
}

.button:hover {
  background: darkblue;
  transform: scale(1.05);
}

/* Better: Specify properties */
.button-optimized {
  transition-property: background-color, transform;
  transition-duration: 0.3s;
  transition-timing-function: ease-out;
  transition-delay: 0s;

  /* Shorthand */
  transition: background-color 0.3s ease-out,
              transform 0.3s ease-out;
}
```

### Timing Functions

```css
.element {
  /* Named functions */
  transition-timing-function: linear;
  transition-timing-function: ease; /* Default */
  transition-timing-function: ease-in;
  transition-timing-function: ease-out;
  transition-timing-function: ease-in-out;

  /* Cubic bezier */
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);

  /* Steps */
  transition-timing-function: steps(4, end);
  transition-timing-function: step-start;
  transition-timing-function: step-end;
}

/* Custom easing */
:root {
  --ease-elastic: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  --ease-bounce: cubic-bezier(0.68, -0.6, 0.32, 1.6);
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
}

.bouncy {
  transition: transform 0.5s var(--ease-bounce);
}
```

### Advanced Transition Patterns

```css
/* Different timing for different states */
.card {
  transform: translateY(0);
  opacity: 1;
  transition: transform 0.3s ease-out,
              opacity 0.3s ease-out;
}

.card.hidden {
  transform: translateY(20px);
  opacity: 0;
  /* Faster when hiding */
  transition: transform 0.2s ease-in,
              opacity 0.2s ease-in;
}

/* Staggered delays */
.list-item:nth-child(1) { transition-delay: 0.05s; }
.list-item:nth-child(2) { transition-delay: 0.1s; }
.list-item:nth-child(3) { transition-delay: 0.15s; }

/* Or with calc */
.item {
  --index: 0;
  transition-delay: calc(var(--index) * 0.05s);
}
```

---

## 2. CSS Animations & Keyframes

### Basic Keyframes

```css
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideIn {
  0% {
    transform: translateX(-100%);
    opacity: 0;
  }
  100% {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

/* Usage */
.fade-in {
  animation: fadeIn 0.5s ease-out;
}

.slide-in {
  animation: slideIn 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.pulse {
  animation: pulse 2s ease-in-out infinite;
}
```

### Animation Properties

```css
.animated {
  animation-name: slideIn;
  animation-duration: 1s;
  animation-timing-function: ease-out;
  animation-delay: 0.5s;
  animation-iteration-count: infinite; /* or number */
  animation-direction: normal; /* reverse, alternate, alternate-reverse */
  animation-fill-mode: forwards; /* none, forwards, backwards, both */
  animation-play-state: running; /* paused */

  /* Shorthand */
  animation: slideIn 1s ease-out 0.5s infinite normal forwards running;
}

/* Multiple animations */
.multi-animation {
  animation:
    fadeIn 0.5s ease-out,
    slideIn 0.5s ease-out,
    pulse 2s ease-in-out 0.5s infinite;
}
```

### Complex Keyframe Animations

```css
@keyframes complexMove {
  0% {
    transform: translate(0, 0) rotate(0deg);
    opacity: 0;
  }
  25% {
    transform: translate(100px, 0) rotate(90deg);
    opacity: 0.5;
  }
  50% {
    transform: translate(100px, 100px) rotate(180deg);
    opacity: 1;
  }
  75% {
    transform: translate(0, 100px) rotate(270deg);
    opacity: 0.5;
  }
  100% {
    transform: translate(0, 0) rotate(360deg);
    opacity: 0;
  }
}

/* Loading spinner */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* Skeleton loader */
@keyframes shimmer {
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
}

.skeleton {
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 1000px 100%;
  animation: shimmer 2s infinite;
}
```

---

## 3. Animation Orchestration

### Sequential Animations

```css
/* Method 1: Delays */
.item-1 {
  animation: fadeIn 0.5s ease-out 0s;
}

.item-2 {
  animation: fadeIn 0.5s ease-out 0.5s;
}

.item-3 {
  animation: fadeIn 0.5s ease-out 1s;
}

/* Method 2: Single keyframe */
@keyframes sequence {
  0% {
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
  40% {
    opacity: 1;
    transform: translateX(0);
  }
  60% {
    transform: translateX(100px);
  }
  80% {
    transform: translateX(100px);
    transform: scale(1);
  }
  100% {
    transform: scale(1.2);
  }
}
```

### State Machine with Animations

```css
.modal {
  --state: hidden;

  opacity: 0;
  transform: scale(0.9);
  pointer-events: none;
  transition: opacity 0.3s, transform 0.3s;
}

.modal[data-state="entering"] {
  animation: modalEnter 0.3s forwards;
}

.modal[data-state="visible"] {
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
}

.modal[data-state="leaving"] {
  animation: modalExit 0.3s forwards;
}

@keyframes modalEnter {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes modalExit {
  from {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
  to {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
  }
}
```

---

## 4. Custom Properties in Animations

### Dynamic Animations

```css
:root {
  --duration: 0.3s;
  --easing: cubic-bezier(0.4, 0, 0.2, 1);
  --color-start: blue;
  --color-end: red;
}

@keyframes colorChange {
  from {
    background: var(--color-start);
  }
  to {
    background: var(--color-end);
  }
}

.animated {
  animation: colorChange var(--duration) var(--easing);
}

/* JavaScript control */
/*
element.style.setProperty('--duration', '0.5s');
element.style.setProperty('--color-end', 'green');
*/
```

### Interactive Animations

```css
.card {
  --mouse-x: 50%;
  --mouse-y: 50%;

  transform: rotateX(calc((var(--mouse-y) - 50) * 0.1deg))
             rotateY(calc((var(--mouse-x) - 50) * 0.1deg));
  transition: transform 0.1s;
}

/* JavaScript */
/*
card.addEventListener('mousemove', (e) => {
  const rect = card.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;

  card.style.setProperty('--mouse-x', x);
  card.style.setProperty('--mouse-y', y);
});
*/
```

---

## 5. Performance Optimization

### GPU-Accelerated Properties

```css
/* ✅ Fast - GPU accelerated */
.fast {
  transform: translateX(100px);
  opacity: 0.5;
  will-change: transform, opacity;
}

/* ❌ Slow - Triggers layout/paint */
.slow {
  left: 100px; /* Use transform instead */
  background: red; /* Can't optimize */
}

/* Composition-only animations */
@keyframes performant {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100px);
    opacity: 0;
  }
}
```

### Will-Change

```css
/* Use sparingly */
.will-animate {
  /* Before animation starts */
  will-change: transform;
}

.will-animate:hover {
  transform: scale(1.1);
}

/* Remove when done */
.will-animate.animation-complete {
  will-change: auto;
}

/* Don't use too many */
/* ❌ Bad */
* {
  will-change: transform, opacity;
}

/* ✅ Good */
.interactive-element {
  will-change: transform;
}
```

### Reduce Motion

```css
/* Respect user preferences */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Or disable specific animations */
@media (prefers-reduced-motion: reduce) {
  .auto-slider {
    animation: none;
  }

  .parallax {
    transform: none !important;
  }
}
```

---

## 6. Advanced Animation Patterns

### Text Animations

```css
/* Typewriter effect */
@keyframes typing {
  from {
    width: 0;
  }
  to {
    width: 100%;
  }
}

@keyframes blink {
  50% {
    border-color: transparent;
  }
}

.typewriter {
  overflow: hidden;
  border-right: 2px solid;
  white-space: nowrap;
  animation:
    typing 3.5s steps(40, end),
    blink 0.75s step-end infinite;
}

/* Text reveal */
@keyframes revealText {
  from {
    clip-path: polygon(0 0, 0 0, 0 100%, 0% 100%);
  }
  to {
    clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
  }
}

.reveal {
  animation: revealText 1s cubic-bezier(0.77, 0, 0.175, 1);
}
```

### SVG Path Animations

```css
.path {
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation: drawPath 2s ease-out forwards;
}

@keyframes drawPath {
  to {
    stroke-dashoffset: 0;
  }
}

/* Morph shapes */
@keyframes morph {
  0%, 100% {
    d: path("M0,0 L100,0 L100,100 L0,100 Z");
  }
  50% {
    d: path("M0,50 L50,0 L100,50 L50,100 Z");
  }
}

.morphing-path {
  animation: morph 3s ease-in-out infinite;
}
```

### Loading Animations

```css
/* Dots */
@keyframes dotPulse {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.loading-dots span {
  display: inline-block;
  width: 10px;
  height: 10px;
  background: blue;
  border-radius: 50%;
  animation: dotPulse 1.4s infinite ease-in-out;
}

.loading-dots span:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-dots span:nth-child(2) {
  animation-delay: -0.16s;
}

/* Progress bar */
@keyframes progress {
  0% {
    transform: scaleX(0);
    transform-origin: left;
  }
  50% {
    transform: scaleX(1);
    transform-origin: left;
  }
  50.1% {
    transform: scaleX(1);
    transform-origin: right;
  }
  100% {
    transform: scaleX(0);
    transform-origin: right;
  }
}

.progress-bar {
  height: 4px;
  background: blue;
  animation: progress 2s ease-in-out infinite;
}
```

---

## 🎯 Key Takeaways

1. **Use transitions** for simple state changes
2. **Use animations** for complex, multi-step effects
3. **Optimize** with transform and opacity only
4. **Will-change** sparingly, before animations
5. **Respect** prefers-reduced-motion
6. **Custom properties** for dynamic animations
7. **Test performance** - aim for 60fps
8. **Progressive enhancement** - works without JS

---

## 📚 Next Steps

- Complete [exercises](../exercises/03-css-animations.md)
- Build [animation examples](../examples/03-css-animations/)
- Study [advanced patterns](../examples/03-css-animations/advanced/)

---

## 🔗 Resources

- [MDN: CSS Animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations)
- [Animista](https://animista.net/) - Animation library
- [Cubic Bezier Generator](https://cubic-bezier.com/)
- [Easing Functions](https://easings.net/)
