# Next.js 14+ Full-Stack Development

Master Next.js 14+ with App Router, Server Components, and full-stack features.

---

## 1. App Router Basics

```typescript
// app/layout.tsx - Root layout
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

// app/page.tsx - Home page (Server Component by default)
export default async function HomePage() {
  const data = await fetch('https://api.example.com/data');
  const posts = await data.json();

  return (
    <div>
      <h1>Posts</h1>
      {posts.map(post => (
        <article key={post.id}>{post.title}</article>
      ))}
    </div>
  );
}

// app/dashboard/page.tsx - Nested route
export default function DashboardPage() {
  return <h1>Dashboard</h1>;
}

// app/blog/[slug]/page.tsx - Dynamic route
export default function BlogPost({ params }: { params: { slug: string } }) {
  return <h1>Post: {params.slug}</h1>;
}
```

---

## 2. Server vs Client Components

```typescript
// Server Component (default)
// app/posts/page.tsx
export default async function PostsPage() {
  const posts = await db.post.findMany();

  return (
    <div>
      {posts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}

// Client Component (interactive)
// components/PostCard.tsx
'use client';

import { useState } from 'react';

export function PostCard({ post }) {
  const [likes, setLikes] = useState(post.likes);

  return (
    <div>
      <h2>{post.title}</h2>
      <button onClick={() => setLikes(likes + 1)}>
        Likes: {likes}
      </button>
    </div>
  );
}
```

---

## 3. API Routes

```typescript
// app/api/posts/route.ts - GET
export async function GET() {
  const posts = await db.post.findMany();
  return Response.json(posts);
}

// app/api/posts/route.ts - POST
export async function POST(request: Request) {
  const body = await request.json();
  const post = await db.post.create({ data: body });
  return Response.json(post, { status: 201 });
}

// app/api/posts/[id]/route.ts - Dynamic route
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const post = await db.post.findUnique({
    where: { id: params.id }
  });

  if (!post) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }

  return Response.json(post);
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  await db.post.delete({ where: { id: params.id } });
  return new Response(null, { status: 204 });
}
```

---

## 4. Server Actions

```typescript
// app/actions.ts
'use server';

import { revalidatePath } from 'next/cache';

export async function createPost(formData: FormData) {
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;

  const post = await db.post.create({
    data: { title, content }
  });

  revalidatePath('/posts');
  return post;
}

export async function deletePost(postId: string) {
  await db.post.delete({ where: { id: postId } });
  revalidatePath('/posts');
}

// app/posts/new/page.tsx
import { createPost } from '@/app/actions';

export default function NewPost() {
  return (
    <form action={createPost}>
      <input name="title" required />
      <textarea name="content" required />
      <button type="submit">Create Post</button>
    </form>
  );
}
```

---

## 5. Data Fetching & Caching

```typescript
// Cached by default (fetch with cache)
async function getPosts() {
  const res = await fetch('https://api.example.com/posts', {
    next: { revalidate: 3600 } // Revalidate every hour
  });
  return res.json();
}

// No caching
async function getRealtimeData() {
  const res = await fetch('https://api.example.com/live', {
    cache: 'no-store'
  });
  return res.json();
}

// Database queries
import { cache } from 'react';

const getUser = cache(async (id: string) => {
  return await db.user.findUnique({ where: { id } });
});
```

---

## 6. Middleware

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Check authentication
  const token = request.cookies.get('token');

  if (!token && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Add custom headers
  const response = NextResponse.next();
  response.headers.set('x-custom-header', 'value');

  return response;
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*']
};
```

---

## 7. Streaming & Suspense

```typescript
// app/dashboard/page.tsx
import { Suspense } from 'react';

export default function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>

      <Suspense fallback={<Skeleton />}>
        <RecentPosts />
      </Suspense>

      <Suspense fallback={<Skeleton />}>
        <Analytics />
      </Suspense>
    </div>
  );
}

// Components fetch their own data
async function RecentPosts() {
  const posts = await db.post.findMany({ take: 5 });

  return (
    <div>
      {posts.map(post => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  );
}
```

---

## 8. Metadata & SEO

```typescript
// Static metadata
export const metadata = {
  title: 'My App',
  description: 'An amazing app'
};

// Dynamic metadata
export async function generateMetadata({ params }) {
  const post = await db.post.findUnique({
    where: { id: params.id }
  });

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      images: [post.image]
    }
  };
}
```

---

## 🎯 Key Features

1. **App Router**: File-system based routing
2. **Server Components**: Fetch data on server by default
3. **Server Actions**: Mutations without API routes
4. **Streaming**: Progressive rendering with Suspense
5. **Middleware**: Request/response manipulation
6. **Caching**: Automatic optimization

---

## 📚 Resources

- [Next.js Docs](https://nextjs.org/docs)
- [App Router Guide](https://nextjs.org/docs/app)
- [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions)
