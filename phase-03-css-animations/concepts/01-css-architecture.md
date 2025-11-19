# CSS Architecture & Advanced Techniques

## 🎯 What You'll Learn

- CSS methodologies (BEM, OOCSS, SMACSS, ITCSS)
- CSS custom properties advanced patterns
- CSS Modules and scoping strategies
- CSS-in-JS approaches and best practices
- Design tokens and theming systems
- Component-driven CSS architecture

---

## 1. CSS Methodologies

### BEM (Block Element Modifier)

```css
/* Block */
.card {
  padding: 1rem;
  border-radius: 8px;
}

/* Element */
.card__title {
  font-size: 1.5rem;
  font-weight: bold;
}

.card__content {
  margin-top: 0.5rem;
}

/* Modifier */
.card--featured {
  border: 2px solid gold;
}

.card--dark {
  background: #1a1a1a;
  color: white;
}

/* Usage in HTML */
/*
<div class="card card--featured">
  <h2 class="card__title">Title</h2>
  <p class="card__content">Content</p>
</div>
*/
```

**Advantages:**
- Clear naming convention
- No specificity wars
- Reusable components
- Easy to understand structure

**When to use:** Component libraries, design systems, large projects

### OOCSS (Object-Oriented CSS)

```css
/* Structural */
.media {
  display: flex;
  align-items: flex-start;
}

.media__image {
  margin-right: 1rem;
  flex-shrink: 0;
}

.media__body {
  flex: 1;
}

/* Skin */
.box {
  padding: 1rem;
  border-radius: 4px;
}

.box--primary {
  background: blue;
  color: white;
}

.box--secondary {
  background: gray;
  color: black;
}

/* Combine */
/*
<div class="media box box--primary">
  <img class="media__image" src="..." alt="...">
  <div class="media__body">Content</div>
</div>
*/
```

**Principles:**
1. Separate structure from skin
2. Separate container from content

### SMACSS (Scalable and Modular Architecture for CSS)

```css
/* 1. Base */
html {
  box-sizing: border-box;
}

*, *::before, *::after {
  box-sizing: inherit;
}

body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}

/* 2. Layout */
.l-header {
  position: sticky;
  top: 0;
}

.l-sidebar {
  width: 250px;
}

.l-main {
  flex: 1;
}

/* 3. Module */
.button {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

/* 4. State */
.is-active {
  background: blue;
  color: white;
}

.is-hidden {
  display: none;
}

.is-loading {
  opacity: 0.5;
  pointer-events: none;
}

/* 5. Theme */
.theme-dark {
  --bg-color: #1a1a1a;
  --text-color: #ffffff;
}

.theme-light {
  --bg-color: #ffffff;
  --text-color: #1a1a1a;
}
```

### ITCSS (Inverted Triangle CSS)

```css
/* Layer 1: Settings - Variables and config */
:root {
  --color-primary: #007bff;
  --color-secondary: #6c757d;
  --spacing-unit: 8px;
}

/* Layer 2: Tools - Mixins and functions */
@mixin respond-to($breakpoint) {
  @media (min-width: $breakpoint) {
    @content;
  }
}

/* Layer 3: Generic - Reset and normalize */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* Layer 4: Elements - Base styles */
h1, h2, h3 {
  font-family: 'Helvetica', sans-serif;
}

/* Layer 5: Objects - Layout patterns */
.o-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.o-grid {
  display: grid;
  gap: 1rem;
}

/* Layer 6: Components - UI components */
.c-button {
  padding: 0.5rem 1rem;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: 4px;
}

/* Layer 7: Utilities - Helpers */
.u-mt-1 { margin-top: calc(var(--spacing-unit) * 1); }
.u-mt-2 { margin-top: calc(var(--spacing-unit) * 2); }
.u-text-center { text-align: center; }
```

---

## 2. CSS Custom Properties (Variables)

### Advanced Patterns

```css
:root {
  /* Color system */
  --color-primary-h: 210;
  --color-primary-s: 100%;
  --color-primary-l: 50%;
  --color-primary: hsl(
    var(--color-primary-h),
    var(--color-primary-s),
    var(--color-primary-l)
  );

  /* Derived colors */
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

  /* Spacing scale */
  --space-unit: 1rem;
  --space-xs: calc(var(--space-unit) * 0.25);
  --space-sm: calc(var(--space-unit) * 0.5);
  --space-md: var(--space-unit);
  --space-lg: calc(var(--space-unit) * 2);
  --space-xl: calc(var(--space-unit) * 4);

  /* Typography scale */
  --font-size-base: 16px;
  --font-size-ratio: 1.25;
  --font-size-sm: calc(var(--font-size-base) / var(--font-size-ratio));
  --font-size-lg: calc(var(--font-size-base) * var(--font-size-ratio));
  --font-size-xl: calc(var(--font-size-lg) * var(--font-size-ratio));

  /* Animation durations */
  --duration-fast: 150ms;
  --duration-base: 250ms;
  --duration-slow: 400ms;

  /* Easing functions */
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
}

/* Component with custom properties */
.card {
  --card-padding: var(--space-md);
  --card-radius: 8px;
  --card-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  padding: var(--card-padding);
  border-radius: var(--card-radius);
  box-shadow: var(--card-shadow);
  background: var(--color-surface);
  transition: all var(--duration-base) var(--ease-out);
}

.card:hover {
  --card-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

/* Responsive custom properties */
@media (min-width: 768px) {
  :root {
    --space-unit: 1.25rem;
    --font-size-base: 18px;
  }

  .card {
    --card-padding: var(--space-lg);
  }
}
```

### Theming with Custom Properties

```css
/* Light theme (default) */
:root {
  --color-bg: #ffffff;
  --color-text: #1a1a1a;
  --color-surface: #f5f5f5;
  --color-border: #e0e0e0;
}

/* Dark theme */
[data-theme="dark"] {
  --color-bg: #1a1a1a;
  --color-text: #ffffff;
  --color-surface: #2a2a2a;
  --color-border: #404040;
}

/* Component uses theme variables */
body {
  background: var(--color-bg);
  color: var(--color-text);
}

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}

/* JavaScript theme switcher */
/*
function toggleTheme() {
  const current = document.documentElement.dataset.theme;
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
}
*/
```

### Dynamic Custom Properties

```css
/* Contextual values */
.button {
  --button-bg: var(--color-primary);
  --button-text: white;

  background: var(--button-bg);
  color: var(--button-text);
}

.button--secondary {
  --button-bg: var(--color-secondary);
}

.button--outline {
  --button-bg: transparent;
  --button-text: var(--color-primary);
  border: 2px solid var(--color-primary);
}

/* Size variants */
.button--small {
  --button-padding: var(--space-sm) var(--space-md);
  --button-font-size: var(--font-size-sm);
}

.button--large {
  --button-padding: var(--space-md) var(--space-lg);
  --button-font-size: var(--font-size-lg);
}

.button {
  padding: var(--button-padding, var(--space-md));
  font-size: var(--button-font-size, var(--font-size-base));
}
```

---

## 3. CSS-in-JS

### Styled Components

```javascript
import styled from 'styled-components';

// Basic styled component
const Button = styled.button`
  padding: ${props => props.theme.space.md};
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all ${props => props.theme.duration.base};

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;

// Props-based styling
const StyledButton = styled.button`
  padding: ${props => props.size === 'large' ? '1rem 2rem' : '0.5rem 1rem'};
  background: ${props => props.variant === 'primary'
    ? props.theme.colors.primary
    : props.theme.colors.secondary};
  opacity: ${props => props.disabled ? 0.5 : 1};
  pointer-events: ${props => props.disabled ? 'none' : 'auto'};
`;

// Extending styles
const PrimaryButton = styled(Button)`
  background: blue;
`;

const DangerButton = styled(Button)`
  background: red;
`;

// Theme provider
const theme = {
  colors: {
    primary: '#007bff',
    primaryDark: '#0056b3',
    secondary: '#6c757d'
  },
  space: {
    sm: '0.5rem',
    md: '1rem',
    lg: '2rem'
  },
  duration: {
    base: '250ms'
  }
};

// Usage
/*
<ThemeProvider theme={theme}>
  <Button>Click me</Button>
  <StyledButton size="large" variant="primary">
    Large Primary
  </StyledButton>
</ThemeProvider>
*/
```

### Emotion

```javascript
import { css } from '@emotion/react';
import styled from '@emotion/styled';

// CSS prop
const styles = css`
  padding: 1rem;
  background: blue;
  color: white;

  &:hover {
    background: darkblue;
  }
`;

// Usage: <div css={styles}>Content</div>

// Dynamic styles with props
const dynamicStyle = props => css`
  color: ${props.primary ? 'blue' : 'gray'};
  font-size: ${props.size === 'large' ? '2rem' : '1rem'};
`;

// Composition
const baseStyles = css`
  padding: 1rem;
  border-radius: 4px;
`;

const primaryStyles = css`
  ${baseStyles};
  background: blue;
  color: white;
`;

// Styled components
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;

  ${props => props.fluid && css`
    max-width: none;
  `}
`;
```

### Vanilla Extract (Type-safe CSS)

```typescript
// styles.css.ts
import { style, createTheme } from '@vanilla-extract/css';

export const [themeClass, vars] = createTheme({
  color: {
    primary: '#007bff',
    secondary: '#6c757d',
    background: '#ffffff',
    text: '#1a1a1a'
  },
  space: {
    small: '0.5rem',
    medium: '1rem',
    large: '2rem'
  }
});

export const button = style({
  padding: vars.space.medium,
  background: vars.color.primary,
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',

  ':hover': {
    opacity: 0.9,
    transform: 'translateY(-2px)'
  }
});

export const buttonLarge = style([
  button,
  {
    padding: `${vars.space.medium} ${vars.space.large}`,
    fontSize: '1.25rem'
  }
]);

// Usage in component
import { button, buttonLarge, themeClass } from './styles.css';

function App() {
  return (
    <div className={themeClass}>
      <button className={button}>Normal</button>
      <button className={buttonLarge}>Large</button>
    </div>
  );
}
```

---

## 4. Design Tokens

### Token System

```css
/* tokens.css */
:root {
  /* Colors - Primitives */
  --color-blue-50: #e3f2fd;
  --color-blue-100: #bbdefb;
  --color-blue-500: #2196f3;
  --color-blue-700: #1976d2;
  --color-blue-900: #0d47a1;

  --color-gray-50: #fafafa;
  --color-gray-100: #f5f5f5;
  --color-gray-500: #9e9e9e;
  --color-gray-900: #212121;

  /* Colors - Semantic */
  --color-primary: var(--color-blue-500);
  --color-primary-hover: var(--color-blue-700);
  --color-text: var(--color-gray-900);
  --color-text-muted: var(--color-gray-500);
  --color-background: var(--color-gray-50);
  --color-surface: white;

  /* Spacing */
  --space-1: 0.25rem; /* 4px */
  --space-2: 0.5rem;  /* 8px */
  --space-3: 0.75rem; /* 12px */
  --space-4: 1rem;    /* 16px */
  --space-6: 1.5rem;  /* 24px */
  --space-8: 2rem;    /* 32px */

  /* Typography */
  --font-family-sans: system-ui, -apple-system, sans-serif;
  --font-family-mono: 'Monaco', 'Courier New', monospace;

  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 700;

  --font-size-xs: 0.75rem;   /* 12px */
  --font-size-sm: 0.875rem;  /* 14px */
  --font-size-base: 1rem;    /* 16px */
  --font-size-lg: 1.125rem;  /* 18px */
  --font-size-xl: 1.25rem;   /* 20px */
  --font-size-2xl: 1.5rem;   /* 24px */
  --font-size-3xl: 1.875rem; /* 30px */
  --font-size-4xl: 2.25rem;  /* 36px */

  --line-height-tight: 1.25;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.75;

  /* Borders */
  --border-width-thin: 1px;
  --border-width-medium: 2px;
  --border-width-thick: 4px;

  --border-radius-sm: 2px;
  --border-radius-md: 4px;
  --border-radius-lg: 8px;
  --border-radius-xl: 16px;
  --border-radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1);

  /* Animation */
  --duration-75: 75ms;
  --duration-100: 100ms;
  --duration-150: 150ms;
  --duration-200: 200ms;
  --duration-300: 300ms;
  --duration-500: 500ms;

  --ease-linear: linear;
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);

  /* Z-index scale */
  --z-index-dropdown: 1000;
  --z-index-sticky: 1020;
  --z-index-fixed: 1030;
  --z-index-modal-backdrop: 1040;
  --z-index-modal: 1050;
  --z-index-popover: 1060;
  --z-index-tooltip: 1070;
}
```

### Using Tokens

```css
.button {
  /* Use semantic tokens */
  padding: var(--space-2) var(--space-4);
  font-family: var(--font-family-sans);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  color: white;
  background: var(--color-primary);
  border: var(--border-width-thin) solid transparent;
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-sm);
  transition: all var(--duration-200) var(--ease-out);
}

.button:hover {
  background: var(--color-primary-hover);
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.button:active {
  transform: translateY(0);
  box-shadow: var(--shadow-sm);
}

.button--large {
  padding: var(--space-3) var(--space-6);
  font-size: var(--font-size-lg);
}

.button--small {
  padding: var(--space-1) var(--space-2);
  font-size: var(--font-size-sm);
}
```

---

## 5. Component-Driven Architecture

### Atomic Design Pattern

```css
/* Atoms - Basic building blocks */
.a-button {
  padding: var(--space-2) var(--space-4);
  border: none;
  border-radius: var(--border-radius-md);
  cursor: pointer;
}

.a-input {
  padding: var(--space-2);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--border-radius-md);
}

.a-label {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-muted);
}

/* Molecules - Simple component groups */
.m-form-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.m-search-box {
  display: flex;
  gap: var(--space-2);
}

/* Organisms - Complex components */
.o-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.o-card {
  padding: var(--space-6);
  background: var(--color-surface);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-md);
}

/* Templates - Page layouts */
.t-dashboard {
  display: grid;
  grid-template-columns: 250px 1fr;
  grid-template-rows: 60px 1fr;
  min-height: 100vh;
}

/* Pages - Specific instances */
.p-home {
  /* Page-specific styles */
}
```

---

## 🎯 Key Takeaways

1. **Choose the right methodology** - BEM for components, ITCSS for scale
2. **Use custom properties** - For theming, responsive design, and DRY code
3. **Design tokens** - Create a systematic design language
4. **CSS-in-JS** - Consider for component libraries and React apps
5. **Component architecture** - Think in reusable, composable pieces
6. **Naming conventions** - Be consistent and predictable
7. **Specificity control** - Avoid deep nesting and !important
8. **Progressive enhancement** - Build for all browsers

---

## 📚 Next Steps

- Complete [exercises](../exercises/01-css-architecture.md)
- Study [examples](../examples/01-css-architecture/)
- Build a component library
- Create a design system

---

## 🔗 Resources

- [BEM Methodology](http://getbem.com/)
- [ITCSS](https://www.xfive.co/blog/itcss-scalable-maintainable-css-architecture/)
- [CSS Custom Properties Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [Styled Components](https://styled-components.com/)
- [Design Tokens](https://www.designtokens.org/)
