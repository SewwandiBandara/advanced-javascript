# Modern State Management

## Zustand (Lightweight React State)

### Basic Store

```javascript
import { create } from 'zustand';

const useStore = create((set) => ({
  count: 0,
  user: null,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  setUser: (user) => set({ user }),
}));

// Usage in component
function Counter() {
  const count = useStore((state) => state.count);
  const increment = useStore((state) => state.increment);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>+1</button>
    </div>
  );
}
```

### Async Actions

```javascript
const useStore = create((set, get) => ({
  todos: [],
  loading: false,
  error: null,

  fetchTodos: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/todos');
      const todos = await response.json();
      set({ todos, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  addTodo: async (text) => {
    const newTodo = { id: Date.now(), text, completed: false };
    set((state) => ({ todos: [...state.todos, newTodo] }));

    try {
      await fetch('/api/todos', {
        method: 'POST',
        body: JSON.stringify(newTodo),
      });
    } catch (error) {
      // Rollback on error
      set((state) => ({
        todos: state.todos.filter((t) => t.id !== newTodo.id),
      }));
    }
  },
}));
```

### Middleware (Persist, DevTools)

```javascript
import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';

const useStore = create(
  devtools(
    persist(
      (set) => ({
        theme: 'light',
        toggleTheme: () =>
          set((state) => ({
            theme: state.theme === 'light' ? 'dark' : 'light',
          })),
      }),
      {
        name: 'app-storage', // localStorage key
      }
    )
  )
);
```

---

## Jotai (Atomic State)

### Atoms

```javascript
import { atom, useAtom } from 'jotai';

// Primitive atom
const countAtom = atom(0);

// Derived atom
const doubleCountAtom = atom((get) => get(countAtom) * 2);

// Write-only atom
const incrementAtom = atom(
  null,
  (get, set) => set(countAtom, get(countAtom) + 1)
);

// Usage
function Counter() {
  const [count, setCount] = useAtom(countAtom);
  const [double] = useAtom(doubleCountAtom);

  return (
    <div>
      <p>Count: {count}</p>
      <p>Double: {double}</p>
      <button onClick={() => setCount((c) => c + 1)}>+1</button>
    </div>
  );
}
```

### Async Atoms

```javascript
import { atom } from 'jotai';

const userIdAtom = atom(1);

const userAtom = atom(async (get) => {
  const userId = get(userIdAtom);
  const response = await fetch(`/api/users/${userId}`);
  return response.json();
});

// Usage with Suspense
function UserProfile() {
  const [user] = useAtom(userAtom);
  return <div>{user.name}</div>;
}

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UserProfile />
    </Suspense>
  );
}
```

### Atom Families (Dynamic Atoms)

```javascript
import { atomFamily } from 'jotai/utils';

const todoAtomFamily = atomFamily((id) =>
  atom({
    id,
    text: '',
    completed: false,
  })
);

// Usage
function TodoItem({ id }) {
  const [todo, setTodo] = useAtom(todoAtomFamily(id));

  return (
    <div>
      <input
        value={todo.text}
        onChange={(e) => setTodo({ ...todo, text: e.target.value })}
      />
    </div>
  );
}
```

---

## Pinia (Vue State Management)

### Basic Store

```javascript
import { defineStore } from 'pinia';

export const useCounterStore = defineStore('counter', {
  state: () => ({
    count: 0,
    user: null,
  }),

  getters: {
    doubleCount: (state) => state.count * 2,
    isLoggedIn: (state) => state.user !== null,
  },

  actions: {
    increment() {
      this.count++;
    },

    async fetchUser(id) {
      const response = await fetch(`/api/users/${id}`);
      this.user = await response.json();
    },
  },
});

// Usage in component
<script setup>
import { useCounterStore } from './stores/counter';

const store = useCounterStore();
</script>

<template>
  <div>
    <p>Count: {{ store.count }}</p>
    <p>Double: {{ store.doubleCount }}</p>
    <button @click="store.increment">+1</button>
  </div>
</template>
```

### Composition API Style

```javascript
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0);
  const doubleCount = computed(() => count.value * 2);

  function increment() {
    count.value++;
  }

  return { count, doubleCount, increment };
});
```

### Store Plugins

```javascript
import { createPinia } from 'pinia';

function myPlugin({ store }) {
  // Log all mutations
  store.$subscribe((mutation, state) => {
    console.log('Mutation:', mutation.type);
    console.log('State:', state);
  });

  // Persist to localStorage
  const stored = localStorage.getItem(store.$id);
  if (stored) {
    store.$patch(JSON.parse(stored));
  }

  store.$subscribe((mutation, state) => {
    localStorage.setItem(store.$id, JSON.stringify(state));
  });
}

const pinia = createPinia();
pinia.use(myPlugin);
```

---

## TanStack Query (Server State)

### Basic Query

```javascript
import { useQuery } from '@tanstack/react-query';

function TodoList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['todos'],
    queryFn: async () => {
      const response = await fetch('/api/todos');
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <ul>
      {data.map((todo) => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

### Mutations

```javascript
import { useMutation, useQueryClient } from '@tanstack/react-query';

function AddTodo() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (newTodo) => {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo),
      });
      return response.json();
    },

    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  return (
    <button
      onClick={() => mutation.mutate({ text: 'New Todo' })}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? 'Adding...' : 'Add Todo'}
    </button>
  );
}
```

### Optimistic Updates

```javascript
const mutation = useMutation({
  mutationFn: updateTodo,

  onMutate: async (newTodo) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ['todos'] });

    // Snapshot previous value
    const previousTodos = queryClient.getQueryData(['todos']);

    // Optimistically update
    queryClient.setQueryData(['todos'], (old) => [...old, newTodo]);

    return { previousTodos };
  },

  onError: (err, newTodo, context) => {
    // Rollback on error
    queryClient.setQueryData(['todos'], context.previousTodos);
  },

  onSettled: () => {
    // Always refetch after error or success
    queryClient.invalidateQueries({ queryKey: ['todos'] });
  },
});
```

### Infinite Queries (Pagination)

```javascript
import { useInfiniteQuery } from '@tanstack/react-query';

function TodoList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['todos'],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await fetch(`/api/todos?page=${pageParam}`);
      return response.json();
    },
    getNextPageParam: (lastPage, pages) => {
      return lastPage.hasMore ? pages.length + 1 : undefined;
    },
  });

  return (
    <div>
      {data.pages.map((page, i) => (
        <div key={i}>
          {page.items.map((todo) => (
            <div key={todo.id}>{todo.text}</div>
          ))}
        </div>
      ))}

      <button
        onClick={() => fetchNextPage()}
        disabled={!hasNextPage || isFetchingNextPage}
      >
        {isFetchingNextPage
          ? 'Loading more...'
          : hasNextPage
          ? 'Load More'
          : 'No more items'}
      </button>
    </div>
  );
}
```

### Query Caching & Stale Time

```javascript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Data fresh for 5 minutes
      cacheTime: 1000 * 60 * 10, // Keep in cache for 10 minutes
      retry: 3,
      refetchOnWindowFocus: true,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <YourApp />
    </QueryClientProvider>
  );
}
```

---

## Comparison Table

| Feature | Zustand | Jotai | Pinia | TanStack Query |
|---------|---------|-------|-------|----------------|
| **Type** | Global state | Atomic state | Global state (Vue) | Server state |
| **Learning Curve** | Low | Medium | Low | Medium |
| **Bundle Size** | 1kb | 3kb | 2kb | 12kb |
| **Framework** | React | React | Vue | React/Vue/Svelte |
| **Async Support** | Manual | Built-in | Built-in | Optimized |
| **DevTools** | Yes | Yes | Yes | Yes |
| **Persist** | Middleware | Utils | Plugin | Not needed |
| **Best For** | Simple global state | Granular updates | Vue apps | API data |

---

## When to Use What?

### Use Zustand when:
- You need simple global state in React
- You want minimal boilerplate
- You're replacing Redux for simpler use cases

### Use Jotai when:
- You need atomic, fine-grained reactivity
- You want to avoid re-renders
- You're building complex derived state

### Use Pinia when:
- You're using Vue 3
- You need a Vuex replacement
- You want TypeScript-first state management

### Use TanStack Query when:
- You're managing server/API state
- You need caching, refetching, and synchronization
- You want optimistic updates and background updates

---

## Best Practices

### Separate Concerns
```javascript
// ❌ Don't mix client and server state
const useStore = create((set) => ({
  theme: 'light', // Client state
  todos: [], // Server state - should use TanStack Query
}));

// ✅ Do separate them
const useAppStore = create((set) => ({
  theme: 'light',
  sidebarOpen: false,
}));

const { data: todos } = useQuery({ queryKey: ['todos'], queryFn: fetchTodos });
```

### Avoid Over-Engineering
```javascript
// ❌ Don't use global state for everything
const useStore = create((set) => ({
  modalOpen: false, // Local state!
  tooltipText: '', // Local state!
}));

// ✅ Use local state when appropriate
function Modal() {
  const [isOpen, setIsOpen] = useState(false);
  return <dialog open={isOpen}>...</dialog>;
}
```

### Optimize Selectors
```javascript
// ❌ Don't select entire state
const store = useStore();

// ✅ Select only what you need
const count = useStore((state) => state.count);
const increment = useStore((state) => state.increment);
```

---

**Next:** [Server Components](./04-server-components.md)
