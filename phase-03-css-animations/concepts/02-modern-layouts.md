# Modern Layout Systems

## 🎯 What You'll Learn

- CSS Grid advanced patterns
- Flexbox mastery
- Container Queries for component-based responsive design
- Logical properties and writing modes
- Subgrid and nested grids
- Modern responsive design techniques
- Intrinsic web design principles

---

## 1. CSS Grid Mastery

### Grid Fundamentals

```css
.grid {
  display: grid;

  /* Define columns */
  grid-template-columns: 200px 1fr 200px; /* Fixed, flexible, fixed */
  grid-template-columns: repeat(3, 1fr); /* 3 equal columns */
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); /* Responsive */

  /* Define rows */
  grid-template-rows: auto 1fr auto; /* Header, content, footer */

  /* Gaps */
  gap: 1rem; /* row-gap and column-gap */
  row-gap: 2rem;
  column-gap: 1rem;
}
```

### Advanced Grid Patterns

**Holy Grail Layout:**
```css
.holy-grail {
  display: grid;
  grid-template-areas:
    "header header header"
    "nav main aside"
    "footer footer footer";
  grid-template-columns: 200px 1fr 200px;
  grid-template-rows: auto 1fr auto;
  min-height: 100vh;
  gap: 1rem;
}

.header { grid-area: header; }
.nav    { grid-area: nav; }
.main   { grid-area: main; }
.aside  { grid-area: aside; }
.footer { grid-area: footer; }

/* Responsive */
@media (max-width: 768px) {
  .holy-grail {
    grid-template-areas:
      "header"
      "nav"
      "main"
      "aside"
      "footer";
    grid-template-columns: 1fr;
  }
}
```

**Responsive Card Grid:**
```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  padding: 2rem;
}

/* Auto-fit vs Auto-fill */
.auto-fill {
  /* Creates columns even if empty */
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
}

.auto-fit {
  /* Collapses empty columns */
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}
```

**Masonry Layout (CSS Grid Level 3):**
```css
.masonry {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  grid-template-rows: masonry; /* Future CSS */
  gap: 1rem;
}

/* Current workaround with JavaScript or column-count */
.masonry-fallback {
  column-count: 3;
  column-gap: 1rem;
}

.masonry-fallback > * {
  break-inside: avoid;
  margin-bottom: 1rem;
}
```

### Subgrid

```css
.parent-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.child-grid {
  display: grid;
  grid-column: span 2;

  /* Inherit parent's column tracks */
  grid-template-columns: subgrid;

  /* Or for rows */
  grid-template-rows: subgrid;
}

/* Practical example: Aligned card content */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.card {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: span 3; /* Image, title, description */
}

.card__image { grid-row: 1; }
.card__title { grid-row: 2; }
.card__description { grid-row: 3; }

/* All cards' content aligns perfectly */
```

### Grid Item Placement

```css
.item {
  /* Line-based placement */
  grid-column: 1 / 3; /* Start at line 1, end at line 3 */
  grid-row: 2 / 4;

  /* Span */
  grid-column: span 2; /* Span 2 columns */
  grid-row: span 3; /* Span 3 rows */

  /* Named lines */
  grid-column: main-start / main-end;

  /* Area */
  grid-area: header; /* From grid-template-areas */

  /* Shorthand */
  grid-area: 1 / 1 / 3 / 3; /* row-start / col-start / row-end / col-end */
}

/* Overlapping items */
.overlap-container {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  grid-template-rows: repeat(4, 1fr);
}

.background {
  grid-area: 1 / 1 / 5 / 7;
  z-index: 1;
}

.foreground {
  grid-area: 2 / 2 / 4 / 6;
  z-index: 2;
}
```

---

## 2. Flexbox Mastery

### Flexbox Fundamentals

```css
.flex-container {
  display: flex;

  /* Direction */
  flex-direction: row; /* row, row-reverse, column, column-reverse */

  /* Wrapping */
  flex-wrap: wrap; /* nowrap, wrap, wrap-reverse */

  /* Shorthand */
  flex-flow: row wrap; /* direction wrap */

  /* Alignment */
  justify-content: center; /* Main axis: flex-start, flex-end, center, space-between, space-around, space-evenly */
  align-items: center; /* Cross axis: flex-start, flex-end, center, baseline, stretch */
  align-content: center; /* Multi-line cross axis */

  /* Gap */
  gap: 1rem; /* Modern way */
}
```

### Flex Items

```css
.flex-item {
  /* Growth */
  flex-grow: 1; /* How much to grow relative to siblings */

  /* Shrink */
  flex-shrink: 1; /* How much to shrink relative to siblings */

  /* Basis */
  flex-basis: 200px; /* Initial size before growing/shrinking */

  /* Shorthand */
  flex: 1 1 200px; /* grow shrink basis */
  flex: 1; /* grow: 1, shrink: 1, basis: 0 */

  /* Self alignment */
  align-self: flex-end; /* Override container's align-items */

  /* Order */
  order: 2; /* Default is 0, can be negative */
}
```

### Advanced Flexbox Patterns

**Equal Height Columns:**
```css
.columns {
  display: flex;
  gap: 2rem;
}

.column {
  flex: 1; /* Equal width */
  display: flex;
  flex-direction: column;
}

.column__content {
  flex: 1; /* Fills available space */
}

.column__footer {
  margin-top: auto; /* Pushes to bottom */
}
```

**Centering:**
```css
/* Perfect centering */
.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

/* Or with margin auto */
.center-item {
  display: flex;
  margin: auto;
}
```

**Sticky Footer:**
```css
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.content {
  flex: 1; /* Takes available space */
}

.footer {
  /* Stays at bottom */
}
```

**Responsive Navigation:**
```css
.nav {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}

.nav__logo {
  margin-right: auto; /* Pushes rest to the right */
}

.nav__links {
  display: flex;
  gap: 2rem;
}

@media (max-width: 768px) {
  .nav {
    flex-direction: column;
  }

  .nav__logo {
    margin-right: 0;
  }

  .nav__links {
    flex-direction: column;
    width: 100%;
    text-align: center;
  }
}
```

---

## 3. Container Queries

### Basic Usage

```css
.card-container {
  container-type: inline-size; /* or size, normal */
  container-name: card; /* Optional name */
}

.card {
  padding: 1rem;
}

.card__title {
  font-size: 1.25rem;
}

/* Query the container, not viewport */
@container (min-width: 400px) {
  .card {
    padding: 2rem;
    display: grid;
    grid-template-columns: 200px 1fr;
  }

  .card__title {
    font-size: 1.5rem;
  }
}

@container (min-width: 600px) {
  .card {
    padding: 3rem;
  }

  .card__title {
    font-size: 2rem;
  }
}

/* Named container */
@container card (min-width: 500px) {
  /* Styles */
}
```

### Container Query Units

```css
.container {
  container-type: size;
}

.responsive-element {
  /* cqw - 1% of container's width */
  /* cqh - 1% of container's height */
  /* cqi - 1% of container's inline size */
  /* cqb - 1% of container's block size */
  /* cqmin - smaller of cqi or cqb */
  /* cqmax - larger of cqi or cqb */

  font-size: clamp(1rem, 3cqi, 3rem);
  padding: 2cqi;
}
```

### Responsive Component (Without Media Queries!)

```css
.component-wrapper {
  container-type: inline-size;
}

.component {
  /* Base styles */
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Component adapts to container width */
@container (min-width: 400px) {
  .component {
    flex-direction: row;
  }
}

@container (min-width: 600px) {
  .component {
    display: grid;
    grid-template-columns: 1fr 2fr;
  }
}

/* Works anywhere! */
/*
<div style="width: 300px;">
  <div class="component-wrapper">
    <div class="component">...</div>
  </div>
</div>

<div style="width: 800px;">
  <div class="component-wrapper">
    <div class="component">...</div>
  </div>
</div>
*/
```

---

## 4. Logical Properties

### Understanding Logical Properties

```css
/* Physical properties (direction-dependent) */
.physical {
  margin-left: 1rem;
  margin-right: 2rem;
  border-top: 1px solid black;
  padding-bottom: 1rem;
}

/* Logical properties (direction-independent) */
.logical {
  margin-inline-start: 1rem; /* left in LTR, right in RTL */
  margin-inline-end: 2rem;   /* right in LTR, left in RTL */
  border-block-start: 1px solid black; /* top */
  padding-block-end: 1rem;   /* bottom */
}

/* Shorthand */
.logical-shorthand {
  margin-inline: 1rem 2rem; /* start end */
  margin-block: 1rem 2rem;  /* start end */
  padding-inline: 1rem;
  padding-block: 2rem;
}

/* Works with RTL automatically */
html[dir="rtl"] .logical {
  /* No changes needed! */
}
```

### Complete Logical Property Reference

```css
.element {
  /* Dimensions */
  inline-size: 100%;  /* width */
  block-size: 100%;   /* height */
  min-inline-size: 0; /* min-width */
  max-block-size: none; /* max-height */

  /* Margins */
  margin-inline-start: 1rem;
  margin-inline-end: 1rem;
  margin-block-start: 1rem;
  margin-block-end: 1rem;

  /* Padding */
  padding-inline: 1rem;
  padding-block: 2rem;

  /* Borders */
  border-inline-start: 1px solid black;
  border-block-end: 2px solid blue;
  border-start-start-radius: 4px; /* top-left in LTR */
  border-end-end-radius: 4px;     /* bottom-right in LTR */

  /* Position */
  inset-inline-start: 0; /* left */
  inset-inline-end: 0;   /* right */
  inset-block-start: 0;  /* top */
  inset-block-end: 0;    /* bottom */

  /* Shorthand */
  inset: 0; /* top right bottom left */
  inset-inline: 0; /* left right */
  inset-block: 0;  /* top bottom */
}
```

---

## 5. Modern Responsive Patterns

### Fluid Typography

```css
:root {
  /* Responsive font sizes */
  --font-size-sm: clamp(0.875rem, 0.8rem + 0.375vw, 1rem);
  --font-size-base: clamp(1rem, 0.9rem + 0.5vw, 1.25rem);
  --font-size-lg: clamp(1.25rem, 1.1rem + 0.75vw, 1.75rem);
  --font-size-xl: clamp(1.5rem, 1.2rem + 1.5vw, 2.5rem);
  --font-size-2xl: clamp(2rem, 1.5rem + 2.5vw, 3.5rem);
}

body {
  font-size: var(--font-size-base);
}

h1 {
  font-size: var(--font-size-2xl);
}

h2 {
  font-size: var(--font-size-xl);
}
```

### Fluid Spacing

```css
:root {
  --space-xs: clamp(0.5rem, 0.4rem + 0.5vw, 0.75rem);
  --space-sm: clamp(0.75rem, 0.6rem + 0.75vw, 1.25rem);
  --space-md: clamp(1rem, 0.8rem + 1vw, 1.75rem);
  --space-lg: clamp(1.5rem, 1.2rem + 1.5vw, 2.5rem);
  --space-xl: clamp(2rem, 1.5rem + 2.5vw, 3.5rem);
}

.section {
  padding-block: var(--space-lg);
}

.container {
  padding-inline: var(--space-md);
}
```

### Intrinsic Layouts

```css
/* Auto-responsive grid */
.auto-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr));
  gap: 2rem;
}

/* Sidebar layout */
.sidebar-layout {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
}

.sidebar {
  flex-basis: 250px;
  flex-grow: 1;
}

.main {
  flex-basis: 0;
  flex-grow: 999;
  min-inline-size: 50%;
}

/* Switcher (stacks at threshold) */
.switcher {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.switcher > * {
  flex-grow: 1;
  flex-basis: calc((30rem - 100%) * 999);
}
```

### Responsive Without Media Queries

```css
/* Flex-based responsive cards */
.card-container {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
}

.card {
  flex: 1 1 300px; /* Grow, shrink, basis */
  max-width: 500px;
}

/* Grid-based responsive */
.grid-auto {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 2rem;
}

/* Aspect ratio */
.aspect-ratio {
  aspect-ratio: 16 / 9;
}

.square {
  aspect-ratio: 1;
}
```

---

## 6. Layout Composition

### Combining Grid and Flexbox

```css
.page {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
}

.main {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2rem;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.card {
  display: flex;
  flex-direction: column;
}

.card__footer {
  margin-top: auto; /* Flexbox */
}
```

### Responsive Dashboard

```css
.dashboard {
  display: grid;
  gap: 1rem;
  padding: 1rem;

  /* Mobile first */
  grid-template-areas:
    "header"
    "sidebar"
    "main"
    "footer";
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .dashboard {
    grid-template-areas:
      "header header"
      "sidebar main"
      "footer footer";
    grid-template-columns: 200px 1fr;
  }
}

@media (min-width: 1024px) {
  .dashboard {
    grid-template-areas:
      "header header header"
      "sidebar main aside"
      "footer footer footer";
    grid-template-columns: 200px 1fr 200px;
  }
}
```

---

## 🎯 Key Takeaways

1. **CSS Grid** - Best for 2D layouts, page structure
2. **Flexbox** - Best for 1D layouts, component alignment
3. **Container Queries** - Component-based responsive design
4. **Logical Properties** - Internationalization-ready
5. **Fluid Design** - Use clamp() for responsive sizing
6. **Intrinsic Layouts** - Let content determine layout
7. **Composition** - Combine techniques for powerful layouts
8. **Mobile First** - Start small, enhance progressively

---

## 📚 Next Steps

- Complete [exercises](../exercises/02-modern-layouts.md)
- Build [responsive layouts](../examples/02-modern-layouts/)
- Practice [grid patterns](../examples/02-modern-layouts/grid-patterns.html)

---

## 🔗 Resources

- [CSS Grid Garden](https://cssgridgarden.com/) - Learn Grid interactively
- [Flexbox Froggy](https://flexboxfroggy.com/) - Learn Flexbox interactively
- [Grid by Example](https://gridbyexample.com/)
- [1-Line Layouts](https://1linelayouts.glitch.me/)
- [Every Layout](https://every-layout.dev/)
