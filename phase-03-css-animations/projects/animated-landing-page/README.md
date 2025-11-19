# Project 3: Award-Winning Animated Landing Page

## 🎯 Project Overview

Build a stunning, scroll-based storytelling landing page that demonstrates mastery of:

- ✅ CSS architecture and design systems
- ✅ Modern layout techniques (Grid, Flexbox, Container Queries)
- ✅ Advanced CSS animations
- ✅ GSAP for complex animations
- ✅ ScrollTrigger for scroll-based storytelling
- ✅ SVG animations
- ✅ Performance optimization
- ✅ Responsive design
- ✅ Accessibility

## 📋 Features

### Core Features
- [x] Hero section with parallax effects
- [x] Smooth scroll animations
- [x] Text reveal animations
- [x] Image sequence animations
- [x] SVG path animations
- [x] Interactive elements
- [x] Dark/light theme toggle
- [x] Mobile-responsive

### Animation Features
- [x] Scroll-triggered content reveals
- [x] Parallax scrolling
- [x] Text split and stagger animations
- [x] SVG drawing effects
- [x] Morphing shapes
- [x] Cursor-following elements
- [x] Smooth page transitions
- [x] Loading animations

### Performance Features
- [x] GPU-accelerated animations
- [x] Lazy loading images
- [x] Optimized scroll listeners
- [x] Reduced motion support
- [x] 60fps animations

## 🏗️ Project Structure

```
animated-landing-page/
├── public/
│   ├── index.html
│   └── favicon.svg
├── src/
│   ├── css/
│   │   ├── tokens.css          # Design tokens
│   │   ├── base.css            # Base styles
│   │   ├── layout.css          # Layout utilities
│   │   ├── components.css      # UI components
│   │   └── animations.css      # Animation classes
│   ├── js/
│   │   ├── main.js             # App initialization
│   │   ├── animations.js       # GSAP animations
│   │   ├── scroll.js           # Scroll effects
│   │   ├── theme.js            # Theme switcher
│   │   └── utils.js            # Utility functions
│   └── assets/
│       ├── images/
│       └── svg/
├── package.json
└── README.md
```

## 🎨 Design System

### Color Palette

```css
:root {
  /* Primary */
  --color-primary-h: 250;
  --color-primary-s: 100%;
  --color-primary-l: 60%;

  /* Derived colors */
  --color-primary: hsl(
    var(--color-primary-h),
    var(--color-primary-s),
    var(--color-primary-l)
  );

  --color-primary-light: hsl(
    var(--color-primary-h),
    var(--color-primary-s),
    calc(var(--color-primary-l) + 20%)
  );

  --color-primary-dark: hsl(
    var(--color-primary-h),
    var(--color-primary-s),
    calc(var(--color-primary-l) - 20%)
  );

  /* Neutrals */
  --color-bg: #ffffff;
  --color-text: #1a1a1a;
  --color-muted: #6b7280;
}

/* Dark theme */
[data-theme="dark"] {
  --color-bg: #0a0a0a;
  --color-text: #ffffff;
  --color-muted: #9ca3af;
}
```

### Typography Scale

```css
:root {
  --font-family-display: 'Inter', sans-serif;
  --font-family-body: 'Inter', sans-serif;

  --font-size-xs: clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem);
  --font-size-sm: clamp(0.875rem, 0.8rem + 0.375vw, 1rem);
  --font-size-base: clamp(1rem, 0.9rem + 0.5vw, 1.125rem);
  --font-size-lg: clamp(1.125rem, 1rem + 0.625vw, 1.5rem);
  --font-size-xl: clamp(1.5rem, 1.2rem + 1.5vw, 2.5rem);
  --font-size-2xl: clamp(2rem, 1.5rem + 2.5vw, 3.5rem);
  --font-size-3xl: clamp(2.5rem, 2rem + 2.5vw, 4.5rem);
}
```

## 💻 Key Implementations

### 1. Hero Section with Parallax

```javascript
// animations.js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function initHeroAnimations() {
  // Parallax background
  gsap.to('.hero__background', {
    yPercent: 50,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  // Hero content fade
  gsap.to('.hero__content', {
    opacity: 0,
    y: 100,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });
}
```

### 2. Text Reveal Animation

```javascript
function initTextReveal() {
  const reveals = gsap.utils.toArray('.text-reveal');

  reveals.forEach(text => {
    gsap.from(text, {
      y: 100,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: text,
        start: 'top 80%',
        end: 'top 50%',
        scrub: 1
      }
    });
  });
}
```

### 3. SVG Path Animation

```javascript
function initSVGAnimations() {
  const paths = document.querySelectorAll('.svg-path');

  paths.forEach(path => {
    const length = path.getTotalLength();

    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;

    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 2,
      ease: 'power2.inOut',
      scrollTrigger: {
        trigger: path,
        start: 'top 75%'
      }
    });
  });
}
```

### 4. Horizontal Scroll Section

```javascript
function initHorizontalScroll() {
  const sections = gsap.utils.toArray('.horizontal-section');

  gsap.to(sections, {
    xPercent: -100 * (sections.length - 1),
    ease: 'none',
    scrollTrigger: {
      trigger: '.horizontal-wrapper',
      pin: true,
      scrub: 1,
      snap: 1 / (sections.length - 1),
      end: () => `+=${document.querySelector('.horizontal-wrapper').offsetWidth}`
    }
  });
}
```

### 5. Image Sequence

```javascript
function initImageSequence() {
  const canvas = document.getElementById('sequence-canvas');
  const context = canvas.getContext('2d');

  const frameCount = 150;
  const images = [];
  const imageSeq = { frame: 0 };

  // Preload images
  for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = `./assets/sequence/frame_${i.toString().padStart(4, '0')}.jpg`;
    images.push(img);
  }

  gsap.to(imageSeq, {
    frame: frameCount - 1,
    snap: 'frame',
    ease: 'none',
    scrollTrigger: {
      trigger: '.sequence-section',
      start: 'top top',
      end: 'bottom bottom',
      pin: true,
      scrub: 0.5
    },
    onUpdate: render
  });

  images[0].onload = render;

  function render() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(images[imageSeq.frame], 0, 0);
  }
}
```

### 6. Smooth Scroll

```javascript
import Lenis from '@studio-freight/lenis';

function initSmoothScroll() {
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }

  requestAnimationFrame(raf);

  // Connect to ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);
}
```

## 🎬 Sections

### 1. Hero Section
- Large headline with stagger animation
- Parallax background
- Floating elements
- CTA button with hover effect

### 2. About Section
- Text reveal on scroll
- Image with zoom effect
- Stats counter animation

### 3. Features Section
- Card grid with stagger
- Icon animations
- Hover interactions

### 4. Gallery Section
- Image sequence animation
- Smooth transitions
- Lazy loading

### 5. Testimonials Section
- Horizontal scroll
- Auto-play carousel
- Smooth transitions

### 6. Contact Section
- Form with validation
- Input focus animations
- Submit animation

## 📱 Responsive Design

```css
/* Mobile first */
.container {
  padding-inline: var(--space-md);
}

.grid {
  display: grid;
  gap: 2rem;
  grid-template-columns: 1fr;
}

/* Tablet */
@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    max-width: 1200px;
    margin-inline: auto;
  }

  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* Using container queries */
.card-wrapper {
  container-type: inline-size;
}

@container (min-width: 400px) {
  .card {
    display: grid;
    grid-template-columns: 1fr 2fr;
  }
}
```

## ⚡ Performance Optimizations

### Lazy Loading

```javascript
// Intersection Observer for lazy loading
const imageObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;
      img.classList.add('loaded');
      imageObserver.unobserve(img);
    }
  });
});

document.querySelectorAll('img[data-src]').forEach(img => {
  imageObserver.observe(img);
});
```

### Animation Performance

```css
/* Use GPU-accelerated properties */
.animated {
  transform: translateZ(0); /* Force GPU */
  will-change: transform, opacity; /* Hint browser */
}

/* Reduce motion */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }

  .parallax {
    transform: none !important;
  }
}
```

## ♿ Accessibility

```html
<!-- Skip to content -->
<a href="#main" class="skip-link">Skip to content</a>

<!-- ARIA labels -->
<button aria-label="Toggle theme">
  <svg aria-hidden="true">...</svg>
</button>

<!-- Reduced motion -->
<script>
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (prefersReducedMotion.matches) {
  gsap.globalTimeline.timeScale(100); // Speed up to appear instant
}
</script>
```

## 🧪 Testing

```bash
# Performance testing
npm run lighthouse

# Cross-browser testing
npm run test:browsers

# Accessibility testing
npm run test:a11y
```

## 📦 Dependencies

```json
{
  "dependencies": {
    "gsap": "^3.12.0",
    "@studio-freight/lenis": "^1.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  }
}
```

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🎯 Success Criteria

- [ ] All sections implemented
- [ ] Smooth 60fps animations
- [ ] Fully responsive
- [ ] Accessible (WCAG AA)
- [ ] Fast loading (< 3s)
- [ ] Works in all modern browsers
- [ ] Reduced motion support
- [ ] Well-documented code

## 💡 Enhancement Ideas

1. **3D Effects** - Add Three.js for 3D elements
2. **Cursor Effects** - Custom cursor with trailing effects
3. **Sound Design** - Add subtle audio feedback
4. **Easter Eggs** - Hidden interactive elements
5. **CMS Integration** - Connect to headless CMS
6. **i18n** - Multi-language support
7. **Analytics** - Track scroll depth and interactions

---

**Time Estimate**: 12-15 hours
**Difficulty**: Advanced
**Prerequisites**: Complete Phase 3 concepts

Ready to create something amazing? Let's build! 🚀
