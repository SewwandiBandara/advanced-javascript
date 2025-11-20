# React Server Components (RSC)

## What are Server Components?

Server Components are React components that run **only on the server** and never ship JavaScript to the client. They enable:

- Direct database/API access without exposing credentials
- Reduced client-side JavaScript bundle
- Improved performance for data-heavy UIs
- Automatic code splitting

---

## Server vs Client Components

### Server Component (Default in Next.js App Router)

```jsx
// app/products/page.js (Server Component)
async function ProductsPage() {
  // This runs on the server!
  const products = await db.query('SELECT * FROM products');

  return (
    <div>
      <h1>Products</h1>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default ProductsPage;
```

**Characteristics:**
- Can be `async` functions
- Can access backend resources directly
- Cannot use hooks (`useState`, `useEffect`)
- Cannot use browser APIs
- Cannot add event listeners

### Client Component

```jsx
'use client'; // This directive marks it as a Client Component

import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}

export default Counter;
```

**Characteristics:**
- Must include `'use client'` at the top
- Can use hooks and state
- Can use browser APIs
- Can add event listeners
- Rendered on server (SSR) then hydrated on client

---

## Composition Patterns

### Nested Server & Client Components

```jsx
// app/page.js (Server Component)
import Counter from './Counter'; // Client Component
import { db } from '@/lib/db';

async function HomePage() {
  const stats = await db.getStats();

  return (
    <div>
      <h1>Welcome</h1>
      <p>Total users: {stats.users}</p>

      {/* Client component for interactivity */}
      <Counter initialCount={stats.clicks} />
    </div>
  );
}
```

### Passing Server Components as Children

```jsx
// Layout.js (Client Component)
'use client';

import { useState } from 'react';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setSidebarOpen(!sidebarOpen)}>
        Toggle Sidebar
      </button>
      <main>{children}</main> {/* Can be Server Component! */}
    </div>
  );
}

// Usage
<Layout>
  <ServerComponentContent /> {/* Stays as Server Component */}
</Layout>
```

---

## Data Fetching Patterns

### Parallel Data Fetching

```jsx
// app/dashboard/page.js
async function Dashboard() {
  // These run in parallel!
  const userPromise = fetch('/api/user').then(r => r.json());
  const statsPromise = fetch('/api/stats').then(r => r.json());

  const [user, stats] = await Promise.all([userPromise, statsPromise]);

  return (
    <div>
      <UserProfile user={user} />
      <Stats data={stats} />
    </div>
  );
}
```

### Streaming with Suspense

```jsx
// app/page.js
import { Suspense } from 'react';

async function SlowComponent() {
  const data = await slowAPICall(); // Takes 2 seconds
  return <div>{data}</div>;
}

export default function Page() {
  return (
    <div>
      <h1>Page Title</h1>

      <Suspense fallback={<div>Loading...</div>}>
        <SlowComponent />
      </Suspense>

      {/* Rest of page loads immediately */}
      <FastContent />
    </div>
  );
}
```

### Waterfall Prevention

```jsx
// ❌ Bad: Sequential waterfalls
async function BadComponent() {
  const user = await fetchUser();
  const posts = await fetchPosts(user.id); // Waits for user
  const comments = await fetchComments(posts[0].id); // Waits for posts

  return <div>...</div>;
}

// ✅ Good: Parallel fetching
async function GoodComponent() {
  const userPromise = fetchUser();
  const postsPromise = fetchPosts();

  const [user, posts] = await Promise.all([userPromise, postsPromise]);

  return <div>...</div>;
}
```

---

## Caching & Revalidation

### Static Rendering (Default)

```jsx
// This page is pre-rendered at build time
async function ProductPage({ params }) {
  const product = await db.products.findUnique({
    where: { id: params.id }
  });

  return <div>{product.name}</div>;
}
```

### Dynamic Rendering

```jsx
// Force dynamic rendering
export const dynamic = 'force-dynamic';

async function RealTimeDashboard() {
  const data = await fetch('/api/live-data', {
    cache: 'no-store' // Opt out of caching
  });

  return <div>{data.value}</div>;
}
```

### Incremental Static Regeneration (ISR)

```jsx
async function BlogPost({ params }) {
  const post = await fetch(`/api/posts/${params.id}`, {
    next: { revalidate: 60 } // Revalidate every 60 seconds
  });

  return <article>{post.content}</article>;
}
```

### On-Demand Revalidation

```js
// app/api/revalidate/route.js
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(request) {
  const { path, tag } = await request.json();

  if (path) {
    revalidatePath(path);
  }

  if (tag) {
    revalidateTag(tag);
  }

  return Response.json({ revalidated: true });
}

// Usage in Server Component
async function Posts() {
  const posts = await fetch('/api/posts', {
    next: { tags: ['posts'] }
  });

  return <div>...</div>;
}

// Trigger revalidation
fetch('/api/revalidate', {
  method: 'POST',
  body: JSON.stringify({ tag: 'posts' })
});
```

---

## Server Actions

Server Actions let you run server-side code from Client Components.

### Basic Server Action

```jsx
// app/actions.js
'use server';

export async function createTodo(formData) {
  const text = formData.get('text');

  await db.todos.create({
    data: { text, completed: false }
  });

  revalidatePath('/todos');
}

// app/todos/page.js
import { createTodo } from './actions';

export default function TodosPage() {
  return (
    <form action={createTodo}>
      <input name="text" required />
      <button type="submit">Add Todo</button>
    </form>
  );
}
```

### Progressive Enhancement

```jsx
'use server';

export async function submitForm(prevState, formData) {
  const name = formData.get('name');

  if (!name) {
    return { error: 'Name is required' };
  }

  await saveToDatabase(name);
  return { success: true };
}

// Client Component
'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { submitForm } from './actions';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit'}
    </button>
  );
}

export default function Form() {
  const [state, formAction] = useFormState(submitForm, null);

  return (
    <form action={formAction}>
      <input name="name" />
      {state?.error && <p>{state.error}</p>}
      <SubmitButton />
    </form>
  );
}
```

### Optimistic Updates with Server Actions

```jsx
'use client';

import { useOptimistic } from 'react';
import { addTodo } from './actions';

export default function TodoList({ todos }) {
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (state, newTodo) => [...state, { ...newTodo, pending: true }]
  );

  async function handleSubmit(formData) {
    const text = formData.get('text');
    addOptimisticTodo({ id: Date.now(), text });
    await addTodo(formData);
  }

  return (
    <div>
      {optimisticTodos.map((todo) => (
        <div key={todo.id} style={{ opacity: todo.pending ? 0.5 : 1 }}>
          {todo.text}
        </div>
      ))}

      <form action={handleSubmit}>
        <input name="text" />
        <button type="submit">Add</button>
      </form>
    </div>
  );
}
```

---

## Hydration

Hydration is the process of attaching event listeners to server-rendered HTML.

### Hydration Flow

```
1. Server renders HTML → <button>Click me</button>
2. HTML sent to browser → User sees button (no interactivity yet)
3. JavaScript loads → React hydrates the HTML
4. Event listeners attached → Button becomes interactive
```

### Hydration Mismatch

```jsx
// ❌ Bad: Causes hydration mismatch
function BadComponent() {
  return <div>{new Date().toISOString()}</div>;
  // Server renders one time, client renders different time!
}

// ✅ Good: Use useEffect for client-only values
'use client';

import { useState, useEffect } from 'react';

function GoodComponent() {
  const [time, setTime] = useState(null);

  useEffect(() => {
    setTime(new Date().toISOString());
  }, []);

  return <div>{time || 'Loading...'}</div>;
}
```

### suppressHydrationWarning

```jsx
function TimeDisplay() {
  return (
    <time suppressHydrationWarning>
      {new Date().toISOString()}
    </time>
  );
}
```

---

## Selective Hydration

React 18 introduces selective hydration for faster interactivity.

```jsx
import { Suspense } from 'react';

export default function Page() {
  return (
    <div>
      {/* This hydrates immediately */}
      <CriticalNav />

      {/* This hydrates when needed */}
      <Suspense fallback={<Spinner />}>
        <HeavyComponent />
      </Suspense>
    </div>
  );
}
```

**Benefits:**
- Heavy components don't block lighter ones
- User interactions prioritize hydration
- Improves Time to Interactive (TTI)

---

## Partial Prerendering (Experimental)

Combines static and dynamic rendering in the same page.

```jsx
// next.config.js
module.exports = {
  experimental: {
    ppr: true
  }
}

// app/page.js
export default function Page() {
  return (
    <div>
      {/* Static shell */}
      <nav>...</nav>

      {/* Dynamic hole */}
      <Suspense fallback={<Skeleton />}>
        <DynamicContent />
      </Suspense>

      {/* Static footer */}
      <footer>...</footer>
    </div>
  );
}
```

**Result:**
- Static parts served instantly from CDN
- Dynamic parts streamed in
- Best of both worlds: speed + freshness

---

## Best Practices

### 1. Use Server Components by Default
```jsx
// ✅ Start with Server Components
async function Page() {
  const data = await fetchData();
  return <div>...</div>;
}

// Only add 'use client' when needed
```

### 2. Keep Client Components Small
```jsx
// ❌ Don't make entire page a Client Component
'use client';

export default function Page() {
  const [open, setOpen] = useState(false);
  return <div>Entire page is now client-side!</div>;
}

// ✅ Extract interactive parts
export default function Page() {
  return (
    <div>
      <StaticContent />
      <InteractiveButton /> {/* Only this is client */}
    </div>
  );
}
```

### 3. Pass Serializable Props
```jsx
// ❌ Can't pass functions to Server Components
<ServerComponent onClick={() => {}} />

// ✅ Pass data only
<ServerComponent data={{ id: 1, name: 'Test' }} />
```

### 4. Use Streaming for Slow Data
```jsx
<Suspense fallback={<Skeleton />}>
  <SlowDataComponent />
</Suspense>
```

---

**Next:** [Full-Stack Next.js](./05-fullstack-nextjs.md)
