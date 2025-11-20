# Vue 3 Composition API & Svelte

## Vue 3 Composition API

### Basic Setup

```vue
<template>
  <div>
    <h1>{{ title }}</h1>
    <p>Count: {{ count }}</p>
    <button @click="increment">+1</button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const title = ref('Hello Vue 3');
const count = ref(0);

const increment = () => {
  count.value++;
};

const doubleCount = computed(() => count.value * 2);
</script>
```

### Composition Functions (Composables)

```javascript
// useCounter.js
import { ref, computed } from 'vue';

export function useCounter(initialValue = 0) {
  const count = ref(initialValue);

  const increment = () => count.value++;
  const decrement = () => count.value--;
  const reset = () => count.value = initialValue;

  const double = computed(() => count.value * 2);

  return {
    count,
    increment,
    decrement,
    reset,
    double
  };
}

// Usage
<script setup>
import { useCounter } from './useCounter';

const { count, increment, double } = useCounter(10);
</script>
```

### Lifecycle Hooks

```vue
<script setup>
import { ref, onMounted, onUpdated, onUnmounted } from 'vue';

const data = ref(null);

onMounted(async () => {
  console.log('Component mounted');
  data.value = await fetchData();
});

onUpdated(() => {
  console.log('Component updated');
});

onUnmounted(() => {
  console.log('Component unmounted - cleanup here');
});
</script>
```

### Reactive State

```javascript
import { ref, reactive, toRefs } from 'vue';

// Ref for primitives
const count = ref(0);
count.value = 1;

// Reactive for objects
const state = reactive({
  user: { name: 'Alice', age: 25 },
  settings: { theme: 'dark' }
});

state.user.name = 'Bob'; // Reactive

// Convert reactive to refs
const { user, settings } = toRefs(state);
```

---

## Svelte

### Basic Component

```svelte
<script>
  let count = 0;

  function increment() {
    count += 1;
  }

  // Reactive declaration
  $: doubled = count * 2;

  // Reactive statement
  $: if (count > 10) {
    console.log('Count is greater than 10!');
  }
</script>

<h1>Count: {count}</h1>
<p>Doubled: {doubled}</p>
<button on:click={increment}>+1</button>
```

### Stores (State Management)

```javascript
// store.js
import { writable, derived } from 'svelte/store';

export const count = writable(0);

export const doubled = derived(count, $count => $count * 2);

export function increment() {
  count.update(n => n + 1);
}

// Component
<script>
  import { count, doubled, increment } from './store.js';
</script>

<p>Count: {$count}</p>
<p>Doubled: {$doubled}</p>
<button on:click={increment}>+1</button>
```

### Lifecycle

```svelte
<script>
  import { onMount, onDestroy } from 'svelte';

  let data;

  onMount(async () => {
    const response = await fetch('/api/data');
    data = await response.json();

    return () => {
      console.log('Cleanup');
    };
  });

  onDestroy(() => {
    console.log('Component destroyed');
  });
</script>
```

### Bindings

```svelte
<script>
  let name = '';
  let checked = false;
  let selected = 'a';
</script>

<!-- Two-way binding -->
<input bind:value={name} />
<input type="checkbox" bind:checked />

<select bind:value={selected}>
  <option value="a">Option A</option>
  <option value="b">Option B</option>
</select>

<p>Hello {name}!</p>
<p>Checked: {checked}</p>
<p>Selected: {selected}</p>
```

---

## Comparison: React vs Vue vs Svelte

### State Management

**React:**
```javascript
const [count, setCount] = useState(0);
setCount(count + 1);
```

**Vue:**
```javascript
const count = ref(0);
count.value++;
```

**Svelte:**
```javascript
let count = 0;
count++;
```

### Computed Values

**React:**
```javascript
const doubled = useMemo(() => count * 2, [count]);
```

**Vue:**
```javascript
const doubled = computed(() => count.value * 2);
```

**Svelte:**
```javascript
$: doubled = count * 2;
```

### Effects

**React:**
```javascript
useEffect(() => {
  console.log('Count changed');
}, [count]);
```

**Vue:**
```javascript
watch(count, () => {
  console.log('Count changed');
});
```

**Svelte:**
```javascript
$: if (count) {
  console.log('Count changed');
}
```

---

## Best Practices

### Vue 3
- Use `<script setup>` for cleaner code
- Extract reusable logic to composables
- Use `ref` for primitives, `reactive` for objects
- Prefer Composition API over Options API

### Svelte
- Keep components small and focused
- Use stores for global state
- Leverage reactivity (`$:`) for computed values
- Use `bind:` for two-way binding

---

**Next:** [State Management](./03-state-management.md)
