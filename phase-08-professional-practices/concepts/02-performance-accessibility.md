# Performance & Accessibility

## Performance Optimization

### Core Web Vitals

The three key metrics Google uses to measure user experience:

#### 1. Largest Contentful Paint (LCP)
Measures loading performance. Should occur within **2.5 seconds**.

```javascript
// Measure LCP
new PerformanceObserver((list) => {
  const entries = list.getEntries();
  const lastEntry = entries[entries.length - 1];

  console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
}).observe({ entryTypes: ['largest-contentful-paint'] });

// Optimization strategies:
// 1. Use Next.js Image component
import Image from 'next/image';

<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority // Preload above-the-fold images
/>

// 2. Preload critical resources
<link rel="preload" as="image" href="/hero.jpg" />

// 3. Use CDN for static assets
// 4. Optimize images (WebP, AVIF)
```

#### 2. First Input Delay (FID)
Measures interactivity. Should be less than **100 milliseconds**.

```javascript
// Measure FID
new PerformanceObserver((list) => {
  list.getEntries().forEach((entry) => {
    console.log('FID:', entry.processingStart - entry.startTime);
  });
}).observe({ entryTypes: ['first-input'] });

// Optimization strategies:
// 1. Code splitting
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Skeleton />,
});

// 2. Reduce JavaScript execution time
// Use Web Workers for heavy computations
const worker = new Worker('/worker.js');
worker.postMessage({ task: 'heavy-computation', data });

// 3. Break up long tasks
async function processItems(items) {
  for (let i = 0; i < items.length; i++) {
    processItem(items[i]);

    // Yield to main thread every 50 items
    if (i % 50 === 0) {
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }
}
```

#### 3. Cumulative Layout Shift (CLS)
Measures visual stability. Should be less than **0.1**.

```jsx
// Prevent layout shifts
// 1. Always specify dimensions for images/videos
<img src="/photo.jpg" width="400" height="300" alt="Photo" />

// 2. Reserve space for dynamic content
<div style={{ minHeight: '200px' }}>
  {loading ? <Skeleton /> : <Content />}
</div>

// 3. Avoid inserting content above existing content
// 4. Use CSS transform instead of position changes
// ❌ Bad
element.style.top = '100px';

// ✅ Good
element.style.transform = 'translateY(100px)';
```

---

### Bundle Size Optimization

```javascript
// next.config.js
module.exports = {
  // Analyze bundle size
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          default: false,
          vendors: false,
          // Vendor chunk
          vendor: {
            name: 'vendor',
            chunks: 'all',
            test: /node_modules/,
          },
          // Common chunk
          common: {
            name: 'common',
            minChunks: 2,
            chunks: 'all',
            priority: 10,
            reuseExistingChunk: true,
            enforce: true,
          },
        },
      };
    }

    return config;
  },
};

// Install webpack-bundle-analyzer
npm install -D @next/bundle-analyzer

// Analyze bundle
ANALYZE=true npm run build
```

### Tree Shaking & Dead Code Elimination

```javascript
// ❌ Bad: Imports entire library
import _ from 'lodash';
const result = _.debounce(fn, 300);

// ✅ Good: Import only what you need
import debounce from 'lodash/debounce';
const result = debounce(fn, 300);

// Even better: Use native alternatives
const debounce = (fn, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};
```

---

### Lazy Loading

```jsx
import dynamic from 'next/dynamic';

// Lazy load components
const DynamicChart = dynamic(() => import('./Chart'), {
  loading: () => <div>Loading chart...</div>,
  ssr: false, // Disable SSR for this component
});

// Lazy load with named exports
const DynamicMap = dynamic(
  () => import('./Map').then((mod) => mod.Map),
  { ssr: false }
);

// Intersection Observer for lazy loading
function LazyImage({ src, alt }) {
  const [imageSrc, setImageSrc] = useState(null);
  const imgRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setImageSrc(src);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '50px' }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [src]);

  return <img ref={imgRef} src={imageSrc || '/placeholder.jpg'} alt={alt} />;
}
```

---

### Caching Strategies

```javascript
// HTTP caching headers
export async function GET(request) {
  return new Response(data, {
    headers: {
      'Cache-Control': 'public, max-age=31536000, immutable', // Static assets
      // or
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30', // Dynamic
    },
  });
}

// Service Worker caching
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Cache hit - return response
      if (response) {
        return response;
      }

      return fetch(event.request).then((response) => {
        // Check if valid response
        if (!response || response.status !== 200) {
          return response;
        }

        const responseToCache = response.clone();

        caches.open('v1').then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return response;
      });
    })
  );
});
```

---

## Accessibility (a11y)

### Semantic HTML

```jsx
// ❌ Bad: Non-semantic markup
<div onClick={handleClick}>Click me</div>

// ✅ Good: Semantic markup
<button onClick={handleClick}>Click me</button>

// ❌ Bad
<div className="header">
  <div className="nav">
    <span onClick={goHome}>Home</span>
  </div>
</div>

// ✅ Good
<header>
  <nav>
    <a href="/">Home</a>
  </nav>
</header>
```

### ARIA Attributes

```jsx
// Labels
<button aria-label="Close modal" onClick={close}>
  <XIcon />
</button>

// Descriptions
<input
  type="password"
  aria-describedby="password-hint"
/>
<span id="password-hint">
  Must be at least 8 characters
</span>

// Live regions (for dynamic updates)
<div aria-live="polite" aria-atomic="true">
  {statusMessage}
</div>

// Dialog/Modal
<div
  role="dialog"
  aria-labelledby="modal-title"
  aria-describedby="modal-description"
  aria-modal="true"
>
  <h2 id="modal-title">Confirm Action</h2>
  <p id="modal-description">Are you sure?</p>
</div>

// Tab panel
<div role="tablist" aria-label="Navigation">
  <button
    role="tab"
    aria-selected={activeTab === 'home'}
    aria-controls="home-panel"
  >
    Home
  </button>
</div>
<div id="home-panel" role="tabpanel" aria-labelledby="home-tab">
  Content
</div>
```

### Keyboard Navigation

```jsx
function Dropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);

  const handleKeyDown = (e) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex((i) => Math.min(i + 1, items.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex((i) => Math.max(i - 1, 0));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        selectItem(items[focusedIndex]);
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  return (
    <div onKeyDown={handleKeyDown}>
      <button
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        Select an option
      </button>

      {isOpen && (
        <ul role="listbox">
          {items.map((item, i) => (
            <li
              key={item.id}
              role="option"
              aria-selected={i === focusedIndex}
              tabIndex={i === focusedIndex ? 0 : -1}
            >
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### Focus Management

```jsx
import { useRef, useEffect } from 'react';

function Modal({ isOpen, onClose }) {
  const modalRef = useRef();
  const previousFocusRef = useRef();

  useEffect(() => {
    if (isOpen) {
      // Store previously focused element
      previousFocusRef.current = document.activeElement;

      // Focus the modal
      modalRef.current?.focus();

      // Trap focus inside modal
      const handleTab = (e) => {
        const focusableElements = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.key === 'Tab') {
          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      };

      document.addEventListener('keydown', handleTab);

      return () => {
        document.removeEventListener('keydown', handleTab);
        // Restore focus when modal closes
        previousFocusRef.current?.focus();
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
    >
      <button onClick={onClose}>Close</button>
      {/* Modal content */}
    </div>
  );
}
```

### Color Contrast

```css
/* WCAG AA: 4.5:1 for normal text, 3:1 for large text */
/* WCAG AAA: 7:1 for normal text, 4.5:1 for large text */

/* ❌ Bad: Insufficient contrast */
.text {
  color: #888;
  background: #fff;
  /* Contrast ratio: 2.85:1 - FAILS */
}

/* ✅ Good: Sufficient contrast */
.text {
  color: #595959;
  background: #fff;
  /* Contrast ratio: 4.54:1 - PASSES AA */
}

/* Don't rely on color alone */
/* ❌ Bad */
.error { color: red; }

/* ✅ Good */
.error {
  color: red;
  font-weight: bold;
}
.error::before {
  content: '⚠ ';
}
```

### Screen Reader Support

```jsx
// Skip to main content
<a href="#main-content" className="skip-link">
  Skip to main content
</a>

<main id="main-content">
  {/* Content */}
</main>

// Hide decorative images from screen readers
<img src="/decoration.svg" alt="" aria-hidden="true" />

// Announce dynamic content
function Toast({ message }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {message}
    </div>
  );
}

// Loading states
<button disabled={loading} aria-busy={loading}>
  {loading ? 'Loading...' : 'Submit'}
</button>
```

---

## Testing Accessibility

### Automated Testing

```javascript
// Install axe-core
npm install -D @axe-core/react

// _app.js
if (process.env.NODE_ENV !== 'production') {
  import('@axe-core/react').then((axe) => {
    axe.default(React, ReactDOM, 1000);
  });
}

// Vitest + Testing Library
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('should have no accessibility violations', async () => {
  const { container } = render(<MyComponent />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### Manual Testing Checklist

```markdown
- [ ] Can navigate entire app with keyboard only
- [ ] Focus indicators are visible
- [ ] Form inputs have associated labels
- [ ] Images have alt text
- [ ] Color contrast meets WCAG AA (4.5:1)
- [ ] Page has meaningful title
- [ ] Headings are in logical order (h1 → h2 → h3)
- [ ] ARIA attributes are used correctly
- [ ] Screen reader announces dynamic content
- [ ] No keyboard traps
- [ ] Skip links work
- [ ] Error messages are clear and associated with inputs
```

---

## Performance Monitoring in Production

```javascript
// app/layout.js
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}

// Custom performance tracking
export function reportWebVitals(metric) {
  console.log(metric);

  // Send to analytics
  if (metric.label === 'web-vital') {
    // gtag, analytics, etc.
    window.gtag?.('event', metric.name, {
      value: Math.round(metric.value),
      event_label: metric.id,
      non_interaction: true,
    });
  }
}
```

---

## Best Practices Summary

### Performance
1. Optimize images (WebP, lazy loading, proper sizing)
2. Minimize JavaScript (code splitting, tree shaking)
3. Use caching strategically
4. Monitor Core Web Vitals
5. Avoid layout shifts

### Accessibility
1. Use semantic HTML
2. Ensure keyboard navigation
3. Provide ARIA labels where needed
4. Test with screen readers
5. Maintain sufficient color contrast
6. Never rely on color alone

---

**Next:** [CI/CD & DevOps](./03-cicd-devops.md)
