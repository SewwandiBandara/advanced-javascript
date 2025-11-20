# Project 9: Full-Stack Real-Time Application

Build a production-ready full-stack application with Next.js 14+, real-time features, authentication, and database integration.

---

## 🎯 Project Options

Choose one of these applications to build:

### Option A: Real-Time Chat Application ⭐ Recommended
- Multi-room chat with presence indicators
- Typing indicators and read receipts
- File uploads and image sharing
- User profiles and settings
- Message search and history

### Option B: Collaborative Workspace
- Real-time document editing
- Task management with drag-and-drop
- Team collaboration features
- Activity feeds and notifications
- File sharing and comments

### Option C: Social Platform
- User posts and interactions
- Real-time notifications
- Follow/unfollow system
- Direct messaging
- Image/video uploads

This guide focuses on **Option A: Real-Time Chat** but concepts apply to all.

---

## 🏗️ Tech Stack

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **UI**: Tailwind CSS + shadcn/ui
- **State**: Zustand or Jotai
- **Forms**: React Hook Form + Zod

### Backend
- **API**: Next.js API Routes + Server Actions
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: NextAuth.js v5 (Auth.js)
- **Real-time**: Socket.io or Pusher

### DevOps
- **Hosting**: Vercel
- **Database**: Supabase or Railway
- **Storage**: Uploadthing or Cloudinary
- **Monitoring**: Sentry

---

## 📁 Project Structure

```
fullstack-chat/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/
│   │   │   ├── chat/
│   │   │   ├── settings/
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── messages/
│   │   │   └── rooms/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/ (shadcn components)
│   │   ├── chat/
│   │   ├── auth/
│   │   └── shared/
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── db.ts
│   │   ├── socket.ts
│   │   └── utils.ts
│   ├── hooks/
│   ├── store/
│   └── types/
├── .env.local
├── next.config.js
├── tailwind.config.ts
└── package.json
```

---

## 💾 Database Schema

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts      Account[]
  sessions      Session[]
  messages      Message[]
  rooms         RoomMember[]
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Room {
  id          String       @id @default(cuid())
  name        String
  description String?
  isPrivate   Boolean      @default(false)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  members     RoomMember[]
  messages    Message[]
}

model RoomMember {
  id        String   @id @default(cuid())
  roomId    String
  userId    String
  role      String   @default("member") // admin, member
  joinedAt  DateTime @default(now())

  room Room @relation(fields: [roomId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([roomId, userId])
}

model Message {
  id        String   @id @default(cuid())
  content   String
  roomId    String
  userId    String
  fileUrl   String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  room Room @relation(fields: [roomId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([roomId])
  @@index([userId])
}
```

---

## 🔐 Authentication Setup

```typescript
// src/lib/auth.ts
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { db } from './db';
import bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: 'jwt' },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await db.user.findUnique({
          where: { email: credentials.email as string }
        });

        if (!user || !user.password) {
          return null;
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!passwordMatch) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
    signOut: '/logout',
    error: '/error'
  }
});
```

---

## 💬 Real-Time Implementation

### Socket.io Server

```typescript
// src/lib/socket.ts (Server)
import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

export function initializeSocket(server: HTTPServer) {
  const io = new SocketIOServer(server, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL,
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join room
    socket.on('join-room', (roomId: string) => {
      socket.join(roomId);
      socket.to(roomId).emit('user-joined', socket.id);
    });

    // Send message
    socket.on('send-message', async (data: {
      roomId: string;
      content: string;
      userId: string;
    }) => {
      const message = await db.message.create({
        data: {
          content: data.content,
          roomId: data.roomId,
          userId: data.userId
        },
        include: {
          user: {
            select: { id: true, name: true, image: true }
          }
        }
      });

      io.to(data.roomId).emit('new-message', message);
    });

    // Typing indicator
    socket.on('typing', (data: { roomId: string; userName: string }) => {
      socket.to(data.roomId).emit('user-typing', data.userName);
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}
```

### Socket.io Client Hook

```typescript
// src/hooks/useSocket.ts
import { useEffect, useState } from 'use';
import { io, Socket } from 'socket.io-client';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL!);

    socketInstance.on('connect', () => {
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return { socket, isConnected };
}

// Usage in component
export function ChatRoom({ roomId }: { roomId: string }) {
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!socket) return;

    socket.emit('join-room', roomId);

    socket.on('new-message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      socket.off('new-message');
    };
  }, [socket, roomId]);

  const sendMessage = (content: string) => {
    if (!socket) return;

    socket.emit('send-message', {
      roomId,
      content,
      userId: session.user.id
    });
  };

  return (
    <div>
      <MessageList messages={messages} />
      <MessageInput onSend={sendMessage} />
    </div>
  );
}
```

---

## 🎨 Key Components

### Chat Message Component

```typescript
// components/chat/Message.tsx
'use client';

import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface MessageProps {
  message: {
    id: string;
    content: string;
    createdAt: Date;
    user: {
      id: string;
      name: string;
      image: string | null;
    };
  };
  isOwn: boolean;
}

export function Message({ message, isOwn }: MessageProps) {
  return (
    <div className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
      <Avatar>
        <AvatarImage src={message.user.image || undefined} />
        <AvatarFallback>{message.user.name[0]}</AvatarFallback>
      </Avatar>

      <div className={`flex flex-col ${isOwn ? 'items-end' : ''}`}>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{message.user.name}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(message.createdAt, { addSuffix: true })}
          </span>
        </div>

        <div
          className={`mt-1 rounded-lg px-4 py-2 ${
            isOwn
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted'
          }`}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}
```

### Message Input Component

```typescript
// components/chat/MessageInput.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send } from 'lucide-react';

interface MessageInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) return;

    onSend(message);
    setMessage('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        disabled={disabled}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
          }
        }}
        rows={1}
        className="resize-none"
      />

      <Button type="submit" size="icon" disabled={disabled || !message.trim()}>
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
```

---

## 🎯 Success Criteria

### Core Features
- [ ] User authentication (email + OAuth)
- [ ] Multiple chat rooms
- [ ] Real-time messaging
- [ ] File uploads
- [ ] User profiles
- [ ] Responsive design
- [ ] Dark/light theme

### Advanced Features
- [ ] Typing indicators
- [ ] Read receipts
- [ ] Message search
- [ ] User presence
- [ ] Emoji reactions
- [ ] Message editing/deletion
- [ ] Notifications

### Performance & Quality
- [ ] Lighthouse score > 90
- [ ] TypeScript strict mode
- [ ] Error handling
- [ ] Loading states
- [ ] Optimistic updates
- [ ] Proper caching

### Production Ready
- [ ] Environment variables
- [ ] Database migrations
- [ ] Error monitoring
- [ ] Deployment
- [ ] CI/CD pipeline

---

## 🚀 Deployment

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret"

# OAuth Providers
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."

# Real-time
NEXT_PUBLIC_SOCKET_URL="http://localhost:3001"

# File Upload
UPLOADTHING_SECRET="..."
UPLOADTHING_APP_ID="..."
```

### Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Set environment variables in Vercel dashboard
```

---

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [NextAuth.js](https://next-auth.js.org/)
- [Socket.io Guide](https://socket.io/docs/)
- [shadcn/ui](https://ui.shadcn.com/)

---

**Good luck building your full-stack application!** 🚀✨
