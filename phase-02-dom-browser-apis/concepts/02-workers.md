# Web Workers & Service Workers

## Overview

Web Workers allow you to run JavaScript in background threads, preventing UI blocking. Service Workers enable offline functionality and PWA features.

---

## Web Workers

### Basic Web Worker

**main.js:**
```javascript
// Create worker
const worker = new Worker('worker.js');

// Send message to worker
worker.postMessage({ data: [1, 2, 3, 4, 5], operation: 'sum' });

// Receive message from worker
worker.addEventListener('message', (e) => {
  console.log('Result from worker:', e.data);
});

// Handle errors
worker.addEventListener('error', (e) => {
  console.error('Worker error:', e.message);
});

// Terminate worker when done
// worker.terminate();
```

**worker.js:**
```javascript
// Listen for messages from main thread
self.addEventListener('message', (e) => {
  const { data, operation } = e.data;

  let result;
  if (operation === 'sum') {
    result = data.reduce((a, b) => a + b, 0);
  }

  // Send result back
  self.postMessage(result);
});
```

### Shared Workers

**main.js:**
```javascript
const sharedWorker = new SharedWorker('shared-worker.js');

sharedWorker.port.start();
sharedWorker.port.postMessage('Hello from tab');

sharedWorker.port.addEventListener('message', (e) => {
  console.log(e.data);
});
```

**shared-worker.js:**
```javascript
const connections = [];

self.addEventListener('connect', (e) => {
  const port = e.ports[0];
  connections.push(port);

  port.addEventListener('message', (e) => {
    // Broadcast to all connections
    connections.forEach(p => p.postMessage(e.data));
  });

  port.start();
});
```

---

## Service Workers

### Registration

```javascript
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(registration => {
      console.log('SW registered:', registration.scope);
    })
    .catch(error => {
      console.error('SW registration failed:', error);
    });
}
```

### Service Worker Lifecycle

**sw.js:**
```javascript
const CACHE_NAME = 'my-app-v1';
const urlsToCache = [
  '/',
  '/styles/main.css',
  '/scripts/main.js'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
  self.skipWaiting(); // Activate immediately
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => caches.delete(name))
      );
    })
  );
  self.clients.claim(); // Take control immediately
});

// Fetch event - serve from cache
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
```

### Caching Strategies

#### Cache First
```javascript
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request))
  );
});
```

#### Network First
```javascript
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});
```

#### Stale While Revalidate
```javascript
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return cache.match(event.request).then(cached => {
        const fetchPromise = fetch(event.request).then(response => {
          cache.put(event.request, response.clone());
          return response;
        });
        return cached || fetchPromise;
      });
    })
  );
});
```

---

## Progressive Web Apps (PWA)

### Web App Manifest

**manifest.json:**
```json
{
  "name": "My PWA",
  "short_name": "PWA",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Install Prompt

```javascript
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;

  // Show install button
  document.getElementById('installBtn').style.display = 'block';
});

document.getElementById('installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;

  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;

  console.log(`User ${outcome === 'accepted' ? 'accepted' : 'dismissed'} the install prompt`);
  deferredPrompt = null;
});
```

---

## Background Sync

```javascript
// Register sync
navigator.serviceWorker.ready.then(registration => {
  return registration.sync.register('sync-tag');
});

// In service worker
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-tag') {
    event.waitUntil(syncData());
  }
});

async function syncData() {
  const data = await getDataFromIndexedDB();
  await fetch('/api/sync', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}
```

---

## Push Notifications

```javascript
// Request permission
const permission = await Notification.requestPermission();

if (permission === 'granted') {
  // Subscribe to push
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicVapidKey)
  });

  // Send subscription to server
  await fetch('/subscribe', {
    method: 'POST',
    body: JSON.stringify(subscription),
    headers: { 'Content-Type': 'application/json' }
  });
}

// In service worker
self.addEventListener('push', (event) => {
  const data = event.data.json();

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon.png',
      badge: '/badge.png'
    })
  );
});
```

---

## Best Practices

1. **Use Workers for CPU-Intensive Tasks**
   - Image processing
   - Data parsing
   - Cryptography

2. **Keep Service Workers Small**
   - Cache only essential resources
   - Clean up old caches

3. **Test Offline Functionality**
   - Use Chrome DevTools offline mode
   - Test different network conditions

4. **Update Strategy**
   - Version your cache names
   - Notify users of updates

5. **Error Handling**
   - Always handle fetch errors
   - Provide fallback content

---

**Next:** [Canvas API Deep Dive](./03-canvas-api.md)
