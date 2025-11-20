# Authentication & Database Integration

## Modern Authentication Strategies

### NextAuth.js (Auth.js v5)

#### Basic Setup

```javascript
// auth.config.js
import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
    Google({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
    }),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const user = await db.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user || !await bcrypt.compare(credentials.password, user.password)) {
          return null;
        }

        return { id: user.id, email: user.email, name: user.name };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    }
  }
});
```

#### Route Handlers

```javascript
// app/api/auth/[...nextauth]/route.js
import { handlers } from '@/auth';

export const { GET, POST } = handlers;
```

#### Protected Routes

```jsx
// app/dashboard/page.js
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function Dashboard() {
  const session = await auth();

  if (!session) {
    redirect('/login');
  }

  return (
    <div>
      <h1>Welcome, {session.user.name}!</h1>
    </div>
  );
}
```

#### Middleware Protection

```javascript
// middleware.js
import { auth } from './auth';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isProtectedRoute = req.nextUrl.pathname.startsWith('/dashboard');

  if (isProtectedRoute && !isLoggedIn) {
    return Response.redirect(new URL('/login', req.nextUrl));
  }
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

#### Client-Side Session

```jsx
'use client';

import { useSession, signIn, signOut } from 'next-auth/react';

export function UserButton() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (session) {
    return (
      <div>
        <p>Signed in as {session.user.email}</p>
        <button onClick={() => signOut()}>Sign out</button>
      </div>
    );
  }

  return <button onClick={() => signIn()}>Sign in</button>;
}
```

---

### Clerk (Modern Auth Platform)

```jsx
// app/layout.js
import { ClerkProvider } from '@clerk/nextjs';

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}

// app/dashboard/page.js
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function Dashboard() {
  const user = await currentUser();

  if (!user) {
    redirect('/sign-in');
  }

  return <h1>Welcome {user.firstName}!</h1>;
}

// Client component
'use client';

import { useUser, SignInButton, UserButton } from '@clerk/nextjs';

export function Header() {
  const { isSignedIn, user } = useUser();

  return (
    <header>
      {isSignedIn ? (
        <UserButton afterSignOutUrl="/" />
      ) : (
        <SignInButton mode="modal" />
      )}
    </header>
  );
}
```

---

### Supabase Auth

```javascript
// lib/supabase.js
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Sign up
async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  return { data, error };
}

// Sign in
async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return { data, error };
}

// Sign out
async function signOut() {
  await supabase.auth.signOut();
}

// Get session
async function getSession() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

// Listen to auth changes
supabase.auth.onAuthStateChange((event, session) => {
  console.log(event, session);
});
```

---

## Database ORMs

### Prisma

#### Schema Definition

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  password  String
  posts     Post[]
  profile   Profile?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        String   @id @default(cuid())
  title     String
  content   String?
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  String
  tags      Tag[]
  createdAt DateTime @default(now())
}

model Profile {
  id     String @id @default(cuid())
  bio    String?
  avatar String?
  user   User   @relation(fields: [userId], references: [id])
  userId String @unique
}

model Tag {
  id    String @id @default(cuid())
  name  String @unique
  posts Post[]
}
```

#### CRUD Operations

```javascript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Create
const user = await prisma.user.create({
  data: {
    email: 'alice@example.com',
    name: 'Alice',
    password: hashedPassword,
    profile: {
      create: {
        bio: 'Software Engineer'
      }
    }
  },
  include: {
    profile: true
  }
});

// Read
const users = await prisma.user.findMany({
  where: {
    posts: {
      some: {
        published: true
      }
    }
  },
  include: {
    posts: true,
    profile: true
  },
  orderBy: {
    createdAt: 'desc'
  },
  take: 10
});

// Update
const updatedUser = await prisma.user.update({
  where: { id: userId },
  data: {
    name: 'Alice Smith',
    profile: {
      update: {
        bio: 'Senior Software Engineer'
      }
    }
  }
});

// Delete
await prisma.user.delete({
  where: { id: userId }
});

// Transactions
const [deletedPosts, updatedUser] = await prisma.$transaction([
  prisma.post.deleteMany({
    where: { authorId: userId }
  }),
  prisma.user.update({
    where: { id: userId },
    data: { name: 'Updated Name' }
  })
]);
```

#### Relations & Joins

```javascript
// Nested writes
const post = await prisma.post.create({
  data: {
    title: 'Hello World',
    author: {
      connect: { id: userId }
    },
    tags: {
      connectOrCreate: [
        {
          where: { name: 'javascript' },
          create: { name: 'javascript' }
        }
      ]
    }
  }
});

// Deep filtering
const users = await prisma.user.findMany({
  where: {
    posts: {
      some: {
        tags: {
          some: {
            name: 'javascript'
          }
        }
      }
    }
  },
  include: {
    posts: {
      where: { published: true },
      include: {
        tags: true
      }
    }
  }
});
```

---

### Drizzle ORM

#### Schema Definition

```typescript
// db/schema.ts
import { pgTable, serial, text, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: text('name'),
  password: text('password').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  content: text('content'),
  published: boolean('published').default(false),
  authorId: serial('author_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
}));

export const postsRelations = relations(posts, ({ one }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
}));
```

#### Queries

```typescript
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq, and, or, like, desc } from 'drizzle-orm';
import { users, posts } from './schema';

const db = drizzle(pool);

// Select
const allUsers = await db.select().from(users);

const user = await db
  .select()
  .from(users)
  .where(eq(users.email, 'alice@example.com'))
  .limit(1);

// Insert
const newUser = await db
  .insert(users)
  .values({
    email: 'bob@example.com',
    name: 'Bob',
    password: hashedPassword,
  })
  .returning();

// Update
await db
  .update(users)
  .set({ name: 'Alice Smith' })
  .where(eq(users.id, userId));

// Delete
await db
  .delete(users)
  .where(eq(users.id, userId));

// Joins
const usersWithPosts = await db
  .select()
  .from(users)
  .leftJoin(posts, eq(users.id, posts.authorId))
  .where(eq(posts.published, true));

// Relational queries
const usersWithPosts = await db.query.users.findMany({
  with: {
    posts: {
      where: eq(posts.published, true),
    },
  },
});
```

---

## Row-Level Security (RLS) with Supabase

```sql
-- Enable RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Users can only read their own posts
CREATE POLICY "Users can read own posts"
  ON posts FOR SELECT
  USING (auth.uid() = author_id);

-- Users can insert their own posts
CREATE POLICY "Users can insert own posts"
  ON posts FOR INSERT
  WITH CHECK (auth.uid() = author_id);

-- Users can update their own posts
CREATE POLICY "Users can update own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = author_id);

-- Everyone can read published posts
CREATE POLICY "Anyone can read published posts"
  ON posts FOR SELECT
  USING (published = true);
```

```javascript
// Client-side (RLS automatically applied)
const { data: posts } = await supabase
  .from('posts')
  .select('*')
  .eq('published', true);

// Only returns posts the user has access to
```

---

## Best Practices

### 1. Hash Passwords Properly

```javascript
import bcrypt from 'bcryptjs';

// Registration
const saltRounds = 10;
const hashedPassword = await bcrypt.hash(password, saltRounds);

await db.user.create({
  data: { email, password: hashedPassword }
});

// Login
const user = await db.user.findUnique({ where: { email } });
const valid = await bcrypt.compare(password, user.password);
```

### 2. Use Environment Variables

```bash
# .env
DATABASE_URL="postgresql://user:pass@localhost:5432/mydb"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
GITHUB_ID="your-github-oauth-id"
GITHUB_SECRET="your-github-oauth-secret"
```

### 3. Validate Input

```javascript
import { z } from 'zod';

const userSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(50),
});

// Validate
const result = userSchema.safeParse(formData);

if (!result.success) {
  return { error: result.error.flatten() };
}

// Use validated data
const { email, password, name } = result.data;
```

### 4. Connection Pooling

```javascript
// lib/db.js
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global;

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: ['query', 'error', 'warn'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

### 5. Use Transactions for Consistency

```javascript
// Prisma transaction
await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({ data: { email, password } });
  await tx.profile.create({ data: { userId: user.id } });
  await tx.notification.create({ data: { userId: user.id, message: 'Welcome!' } });
});

// Drizzle transaction
await db.transaction(async (tx) => {
  const [user] = await tx.insert(users).values({ email, password }).returning();
  await tx.insert(profiles).values({ userId: user.id });
});
```

---

**Next:** [Real-Time Features](./07-realtime-features.md)
