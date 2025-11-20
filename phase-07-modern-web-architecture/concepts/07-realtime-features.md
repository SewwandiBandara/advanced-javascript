# Real-Time Features

## WebSockets

### Native WebSocket API

```javascript
// Client-side
const ws = new WebSocket('ws://localhost:8080');

// Connection opened
ws.addEventListener('open', (event) => {
  console.log('Connected to server');
  ws.send(JSON.stringify({ type: 'greeting', message: 'Hello Server!' }));
});

// Listen for messages
ws.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  console.log('Message from server:', data);
});

// Connection closed
ws.addEventListener('close', (event) => {
  console.log('Disconnected from server');
});

// Error handling
ws.addEventListener('error', (error) => {
  console.error('WebSocket error:', error);
});

// Send message
function sendMessage(message) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}
```

### WebSocket Server (Node.js with ws)

```javascript
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  console.log('New client connected');

  // Send welcome message
  ws.send(JSON.stringify({ type: 'welcome', message: 'Welcome to the server!' }));

  // Handle messages
  ws.on('message', (data) => {
    const message = JSON.parse(data);
    console.log('Received:', message);

    // Broadcast to all clients
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({
          type: 'broadcast',
          message: message.message,
          timestamp: Date.now()
        }));
      }
    });
  });

  // Handle disconnect
  ws.on('close', () => {
    console.log('Client disconnected');
  });

  // Handle errors
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

console.log('WebSocket server running on ws://localhost:8080');
```

---

## Socket.IO (Enhanced WebSockets)

### Server Setup

```javascript
// server.js
import { createServer } from 'http';
import { Server } from 'socket.io';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join a room
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', socket.id);
  });

  // Handle chat messages
  socket.on('send-message', (data) => {
    const { roomId, message } = data;
    io.to(roomId).emit('receive-message', {
      id: socket.id,
      message,
      timestamp: Date.now()
    });
  });

  // Typing indicator
  socket.on('typing', (roomId) => {
    socket.to(roomId).emit('user-typing', socket.id);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

httpServer.listen(3001, () => {
  console.log('Socket.IO server running on port 3001');
});
```

### Client Integration (React)

```jsx
'use client';

import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001');

export default function Chat({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    // Join room
    socket.emit('join-room', roomId);

    // Listen for messages
    socket.on('receive-message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    // Listen for typing
    socket.on('user-typing', (userId) => {
      setTyping(true);
      setTimeout(() => setTyping(false), 2000);
    });

    return () => {
      socket.off('receive-message');
      socket.off('user-typing');
    };
  }, [roomId]);

  const sendMessage = () => {
    socket.emit('send-message', {
      roomId,
      message: input
    });
    setInput('');
  };

  const handleTyping = () => {
    socket.emit('typing', roomId);
  };

  return (
    <div>
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i}>
            <strong>{msg.id}:</strong> {msg.message}
          </div>
        ))}
        {typing && <em>Someone is typing...</em>}
      </div>

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={handleTyping}
        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}
```

---

## Server-Sent Events (SSE)

Server-Sent Events allow the server to push data to the client over HTTP.

### SSE Server (Next.js Route Handler)

```javascript
// app/api/events/route.js
export async function GET(request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Send initial message
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`)
      );

      // Send updates every 2 seconds
      const interval = setInterval(() => {
        const data = {
          type: 'update',
          timestamp: Date.now(),
          value: Math.random()
        };

        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
        );
      }, 2000);

      // Cleanup on close
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
```

### SSE Client

```jsx
'use client';

import { useEffect, useState } from 'react';

export default function RealtimeUpdates() {
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    const eventSource = new EventSource('/api/events');

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setUpdates((prev) => [...prev, data]);
    };

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div>
      <h2>Real-time Updates</h2>
      {updates.map((update, i) => (
        <div key={i}>
          {update.type}: {update.value?.toFixed(2)}
        </div>
      ))}
    </div>
  );
}
```

---

## Supabase Realtime

### Realtime Subscriptions

```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Subscribe to all changes in a table
const channel = supabase
  .channel('public:posts')
  .on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'posts' },
    (payload) => {
      console.log('Change received!', payload);
    }
  )
  .subscribe();

// Specific events
supabase
  .channel('posts')
  .on(
    'postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'posts' },
    (payload) => console.log('New post:', payload.new)
  )
  .on(
    'postgres_changes',
    { event: 'UPDATE', schema: 'public', table: 'posts' },
    (payload) => console.log('Post updated:', payload.new)
  )
  .on(
    'postgres_changes',
    { event: 'DELETE', schema: 'public', table: 'posts' },
    (payload) => console.log('Post deleted:', payload.old)
  )
  .subscribe();

// Unsubscribe
channel.unsubscribe();
```

### React Integration

```jsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function RealtimePosts() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    // Fetch initial data
    const fetchPosts = async () => {
      const { data } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      setPosts(data);
    };

    fetchPosts();

    // Subscribe to changes
    const channel = supabase
      .channel('posts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        (payload) => {
          setPosts((prev) => [payload.new, ...prev]);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'posts' },
        (payload) => {
          setPosts((prev) =>
            prev.map((post) =>
              post.id === payload.new.id ? payload.new : post
            )
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'posts' },
        (payload) => {
          setPosts((prev) => prev.filter((post) => post.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  return (
    <div>
      {posts.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
        </article>
      ))}
    </div>
  );
}
```

---

## Presence (Online Users)

### Socket.IO Presence

```javascript
// Server
const users = new Map();

io.on('connection', (socket) => {
  socket.on('user-online', (userData) => {
    users.set(socket.id, userData);
    io.emit('users-update', Array.from(users.values()));
  });

  socket.on('disconnect', () => {
    users.delete(socket.id);
    io.emit('users-update', Array.from(users.values()));
  });
});

// Client
socket.emit('user-online', { id: userId, name: userName });

socket.on('users-update', (users) => {
  setOnlineUsers(users);
});
```

### Supabase Presence

```jsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function OnlineUsers({ roomId, userId, userName }) {
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const channel = supabase.channel(`room:${roomId}`, {
      config: {
        presence: {
          key: userId,
        },
      },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const users = Object.values(state).flat();
        setOnlineUsers(users);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            userId,
            userName,
            onlineAt: new Date().toISOString(),
          });
        }
      });

    return () => {
      channel.unsubscribe();
    };
  }, [roomId, userId, userName]);

  return (
    <div>
      <h3>Online Users ({onlineUsers.length})</h3>
      <ul>
        {onlineUsers.map((user) => (
          <li key={user.userId}>{user.userName}</li>
        ))}
      </ul>
    </div>
  );
}
```

---

## Optimistic Updates with Real-time

```jsx
'use client';

import { useState, useOptimistic } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function TodoList({ initialTodos }) {
  const [todos, setTodos] = useState(initialTodos);
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (state, newTodo) => [...state, { ...newTodo, pending: true }]
  );

  useEffect(() => {
    // Subscribe to real-time changes
    const channel = supabase
      .channel('todos')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'todos' },
        (payload) => {
          setTodos((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => channel.unsubscribe();
  }, []);

  async function addTodo(text) {
    const newTodo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
    };

    // Optimistic update
    addOptimisticTodo(newTodo);

    // Actual database insert
    const { error } = await supabase
      .from('todos')
      .insert({ text, completed: false });

    if (error) {
      console.error('Failed to add todo:', error);
      // Rollback optimistic update
      setTodos((prev) => prev.filter((t) => t.id !== newTodo.id));
    }
  }

  return (
    <div>
      {optimisticTodos.map((todo) => (
        <div
          key={todo.id}
          style={{ opacity: todo.pending ? 0.5 : 1 }}
        >
          {todo.text}
        </div>
      ))}
    </div>
  );
}
```

---

## Best Practices

### 1. Reconnection Logic

```javascript
let reconnectAttempts = 0;
const maxReconnectAttempts = 5;

function connect() {
  const ws = new WebSocket('ws://localhost:8080');

  ws.onclose = () => {
    if (reconnectAttempts < maxReconnectAttempts) {
      reconnectAttempts++;
      const delay = Math.min(1000 * 2 ** reconnectAttempts, 30000);

      console.log(`Reconnecting in ${delay}ms...`);
      setTimeout(connect, delay);
    }
  };

  ws.onopen = () => {
    reconnectAttempts = 0;
    console.log('Connected!');
  };
}
```

### 2. Heartbeat / Ping-Pong

```javascript
// Server
setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.isAlive) {
      ws.terminate();
      return;
    }

    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

wss.on('connection', (ws) => {
  ws.isAlive = true;

  ws.on('pong', () => {
    ws.isAlive = true;
  });
});
```

### 3. Rate Limiting

```javascript
const rateLimiter = new Map();

socket.on('message', (data) => {
  const userId = socket.userId;
  const now = Date.now();
  const userLimit = rateLimiter.get(userId) || { count: 0, resetAt: now + 60000 };

  if (now > userLimit.resetAt) {
    userLimit.count = 0;
    userLimit.resetAt = now + 60000;
  }

  if (userLimit.count >= 10) {
    socket.emit('error', 'Rate limit exceeded');
    return;
  }

  userLimit.count++;
  rateLimiter.set(userId, userLimit);

  // Process message
  handleMessage(data);
});
```

### 4. Choose the Right Technology

| Technology | Use Case | Pros | Cons |
|------------|----------|------|------|
| **WebSockets** | Bidirectional real-time | Full duplex, low latency | Complex to scale |
| **SSE** | Server→Client updates | Simple, HTTP-based | One-way only |
| **Socket.IO** | Chat, games, collaboration | Easy to use, fallbacks | Larger bundle |
| **Supabase Realtime** | Database subscriptions | Integrated with DB | Vendor lock-in |

---

**Next:** Continue to Phase 8 concepts and exercises
