# Service Workers & Progressive Web Apps (PWAs)

Service Workers are scripts that run in the background, separate from web pages, enabling features like offline functionality, push notifications, and background sync.

## Service Worker Lifecycle

```javascript
// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered:', registration);
      })
      .catch(error => {
        console.error('SW registration failed:', error);
      });
  });
}
```

### Service Worker States

1. **Installing** - Downloading and caching assets
2. **Installed/Waiting** - Ready but waiting to activate
3. **Activating** - Cleaning up old caches
4. **Activated** - Controlling pages
5. **Redundant** - Replaced by newer version

---

## Basic Service Worker

```javascript
// sw.js
const CACHE_NAME = 'my-app-v1';
const urlsToCache = [
  '/',
  '/styles/main.css',
  '/scripts/app.js',
  '/images/logo.png'
];

// Install event - cache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );

  // Force waiting SW to become active
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );

  // Take control of all clients immediately
  return self.clients.claim();
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone request (can only be consumed once)
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(response => {
          // Check if valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone response (can only be consumed once)
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });

          return response;
        });
      })
  );
});
```

---

## Caching Strategies

### 1. Cache First (Offline First)

```javascript
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
```

**Use case**: Static assets (images, CSS, JS)

### 2. Network First

```javascript
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});
```

**Use case**: Dynamic content that should be fresh

### 3. Stale While Revalidate

```javascript
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return cache.match(event.request).then(response => {
        const fetchPromise = fetch(event.request).then(networkResponse => {
          cache.put(event.request, networkResponse.clone());
          return networkResponse;
        });

        return response || fetchPromise;
      });
    })
  );
});
```

**Use case**: Avatars, non-critical images

### 4. Network Only

```javascript
self.addEventListener('fetch', event => {
  event.respondWith(fetch(event.request));
});
```

**Use case**: Analytics, non-GET requests

### 5. Cache Only

```javascript
self.addEventListener('fetch', event => {
  event.respondWith(caches.match(event.request));
});
```

**Use case**: App shell

---

## Advanced Patterns

### Workbox (Google's SW Library)

```javascript
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate, CacheFirst } from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';

// Cache page navigations (HTML) with a Network First strategy
registerRoute(
  ({ request }) => request.mode === 'navigate',
  new NetworkFirst({
    cacheName: 'pages',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [200],
      }),
    ],
  })
);

// Cache CSS, JS, and Web Worker requests with a Stale While Revalidate strategy
registerRoute(
  ({ request }) =>
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'worker',
  new StaleWhileRevalidate({
    cacheName: 'assets',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [200],
      }),
    ],
  })
);

// Cache images with a Cache First strategy
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: 'images',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [200],
      }),
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Days
      }),
    ],
  })
);
```

---

## Push Notifications

```javascript
// Request permission
Notification.requestPermission().then(permission => {
  if (permission === 'granted') {
    console.log('Notification permission granted');
  }
});

// Subscribe to push notifications
navigator.serviceWorker.ready.then(registration => {
  registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicVapidKey)
  })
  .then(subscription => {
    // Send subscription to server
    fetch('/subscribe', {
      method: 'POST',
      body: JSON.stringify(subscription),
      headers: {
        'Content-Type': 'application/json'
      }
    });
  });
});

// Service Worker - handle push event
self.addEventListener('push', event => {
  const data = event.data.json();

  const options = {
    body: data.body,
    icon: '/images/icon.png',
    badge: '/images/badge.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle notification click
self.addEventListener('notificationclick', event => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});
```

---

## Background Sync

```javascript
// Register sync in page
navigator.serviceWorker.ready.then(registration => {
  registration.sync.register('sync-messages');
});

// Service Worker - handle sync event
self.addEventListener('sync', event => {
  if (event.tag === 'sync-messages') {
    event.waitUntil(
      getOutboxMessages().then(messages => {
        return Promise.all(
          messages.map(message => {
            return fetch('/api/send-message', {
              method: 'POST',
              body: JSON.stringify(message)
            })
            .then(() => removeFromOutbox(message.id));
          })
        );
      })
    );
  }
});
```

---

## Progressive Web App (PWA)

### Web App Manifest

```json
{
  "name": "My Progressive Web App",
  "short_name": "MyPWA",
  "description": "A Progressive Web Application",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2196F3",
  "icons": [
    {
      "src": "/images/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/images/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "orientation": "portrait-primary",
  "categories": ["productivity", "utilities"]
}
```

```html
<!-- Link manifest in HTML -->
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#2196F3">
```

### Install Prompt

```javascript
let deferredPrompt;

window.addEventListener('beforeinstallprompt', event => {
  // Prevent default install prompt
  event.preventDefault();

  // Store event for later use
  deferredPrompt = event;

  // Show custom install button
  document.getElementById('install-button').style.display = 'block';
});

document.getElementById('install-button').addEventListener('click', () => {
  if (deferredPrompt) {
    // Show install prompt
    deferredPrompt.prompt();

    // Wait for user choice
    deferredPrompt.userChoice.then(choiceResult => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      }
      deferredPrompt = null;
    });
  }
});

// Detect if app was installed
window.addEventListener('appinstalled', event => {
  console.log('PWA was installed');
});
```

---

## Debugging Service Workers

### Chrome DevTools

1. **Application tab** → Service Workers
   - View status, update, unregister
   - Simulate offline mode

2. **Network tab**
   - See which requests served from SW
   - Check cache hits

3. **Console**
   - View SW logs
   - Debug fetch events

### Common Issues

```javascript
// Clear all caches
caches.keys().then(names => {
  names.forEach(name => caches.delete(name));
});

// Unregister all service workers
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(registration => registration.unregister());
});

// Force update service worker
navigator.serviceWorker.getRegistration().then(registration => {
  if (registration) {
    registration.update();
  }
});
```

---

## Security Considerations

### HTTPS Required

Service Workers only work on HTTPS (except localhost for development).

```javascript
if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
  console.warn('Service Workers require HTTPS');
}
```

### Scope Limitations

```javascript
// Register with specific scope
navigator.serviceWorker.register('/sw.js', {
  scope: '/app/' // Only controls URLs starting with /app/
});
```

### Content Security Policy

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self'; worker-src 'self'">
```

---

## Best Practices

### 1. Version Your Cache

```javascript
const VERSION = 'v2';
const CACHE_NAME = `my-app-${VERSION}`;
```

### 2. Cache Selectively

```javascript
// Only cache successful responses
if (response.status === 200) {
  cache.put(request, response.clone());
}
```

### 3. Handle Failed Requests

```javascript
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .catch(() => {
        return caches.match(event.request)
          .then(response => response || caches.match('/offline.html'));
      })
  );
});
```

### 4. Skip Waiting Carefully

```javascript
// Only skip waiting when user confirms
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});
```

### 5. Clean Up Resources

```javascript
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name.startsWith('my-app-') && name !== CACHE_NAME)
          .map(name => caches.delete(name))
      );
    })
  );
});
```

---

## Testing

```javascript
// Test if SW is supported
if ('serviceWorker' in navigator) {
  console.log('Service Worker is supported');
}

// Monitor SW state changes
navigator.serviceWorker.register('/sw.js').then(registration => {
  registration.addEventListener('updatefound', () => {
    const newWorker = registration.installing;

    newWorker.addEventListener('statechange', () => {
      console.log('SW state:', newWorker.state);
    });
  });
});

// Check if page is controlled by SW
if (navigator.serviceWorker.controller) {
  console.log('Page is controlled by SW');
}
```

---

## Resources

- [MDN Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Workbox by Google](https://developers.google.com/web/tools/workbox)
- [PWA Checklist](https://web.dev/pwa-checklist/)
- [Service Worker Cookbook](https://serviceworke.rs/)
