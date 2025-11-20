# Monitoring & Analytics

## Application Performance Monitoring (APM)

### Sentry Performance Monitoring

```javascript
// sentry.client.config.js
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Performance Monitoring
  tracesSampleRate: 1.0, // 100% in dev, 0.1 (10%) in production

  // Session Replay
  replaysSessionSampleRate: 0.1, // 10% of sessions
  replaysOnErrorSampleRate: 1.0, // 100% of sessions with errors

  integrations: [
    new Sentry.BrowserTracing({
      tracePropagationTargets: ['localhost', 'https://myapp.com'],
    }),
    new Sentry.Replay({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
});

// Manual transaction tracking
const transaction = Sentry.startTransaction({
  name: 'fetchUserData',
  op: 'http.request',
});

try {
  const response = await fetch('/api/user');
  transaction.setStatus('ok');
} catch (error) {
  transaction.setStatus('error');
  Sentry.captureException(error);
} finally {
  transaction.finish();
}

// Span tracking (nested operations)
const span = transaction.startChild({
  op: 'db.query',
  description: 'SELECT * FROM users',
});

await db.query('SELECT * FROM users');

span.finish();
```

### Custom Error Boundaries

```jsx
'use client';

import * as Sentry from '@sentry/nextjs';
import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    Sentry.captureException(error, {
      contexts: {
        react: {
          componentStack: errorInfo.componentStack,
        },
      },
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Something went wrong</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

---

## Analytics Platforms

### Google Analytics 4 (GA4)

```javascript
// app/layout.js
import Script from 'next/script';

export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
          `}
        </Script>
      </head>
      <body>{children}</body>
    </html>
  );
}

// lib/analytics.js
export const pageview = (url) => {
  window.gtag('config', process.env.NEXT_PUBLIC_GA_ID, {
    page_path: url,
  });
};

export const event = ({ action, category, label, value }) => {
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Usage
import { event } from '@/lib/analytics';

function ProductCard({ product }) {
  const handleAddToCart = () => {
    event({
      action: 'add_to_cart',
      category: 'ecommerce',
      label: product.name,
      value: product.price,
    });

    addToCart(product);
  };

  return (
    <button onClick={handleAddToCart}>
      Add to Cart
    </button>
  );
}
```

### Vercel Analytics

```javascript
// app/layout.js
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

// Custom events
import { track } from '@vercel/analytics';

track('Purchase', {
  product: 'Premium Plan',
  price: 99,
});
```

### Plausible (Privacy-Friendly)

```javascript
// app/layout.js
import Script from 'next/script';

export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <Script
          defer
          data-domain="yourdomain.com"
          src="https://plausible.io/js/script.js"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

// Custom events
window.plausible?.('Purchase', {
  props: { plan: 'Premium', price: 99 },
});
```

---

## Real User Monitoring (RUM)

### Web Vitals Tracking

```javascript
// app/layout.js
export function reportWebVitals(metric) {
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(metric);
  }

  // Send to analytics
  switch (metric.name) {
    case 'FCP':
    case 'LCP':
    case 'CLS':
    case 'FID':
    case 'TTFB':
      // Send to GA4
      window.gtag?.('event', metric.name, {
        value: Math.round(metric.value),
        event_label: metric.id,
        non_interaction: true,
      });

      // Send to custom endpoint
      fetch('/api/analytics', {
        method: 'POST',
        body: JSON.stringify(metric),
        headers: { 'Content-Type': 'application/json' },
      });
      break;
  }
}

// app/api/analytics/route.js
export async function POST(request) {
  const metric = await request.json();

  // Store in database or send to analytics service
  await db.metrics.create({
    data: {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      timestamp: new Date(metric.startTime),
    },
  });

  return Response.json({ success: true });
}
```

### Custom Performance Marks

```javascript
// Mark start of operation
performance.mark('search-start');

// Perform operation
await searchDatabase(query);

// Mark end of operation
performance.mark('search-end');

// Measure duration
performance.measure('search-duration', 'search-start', 'search-end');

// Get measurement
const measure = performance.getEntriesByName('search-duration')[0];
console.log(`Search took ${measure.duration}ms`);

// Send to analytics
window.gtag?.('event', 'timing_complete', {
  name: 'search',
  value: Math.round(measure.duration),
});

// Clean up
performance.clearMarks();
performance.clearMeasures();
```

---

## Server Monitoring

### Uptime Monitoring

```javascript
// lib/uptime.js
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export async function reportDowntime(error) {
  await octokit.issues.create({
    owner: 'your-org',
    repo: 'alerts',
    title: `🚨 Service Down: ${error.message}`,
    body: `
## Error Details
- **Time:** ${new Date().toISOString()}
- **Message:** ${error.message}
- **Stack:** \`\`\`\n${error.stack}\n\`\`\`
    `,
    labels: ['incident', 'production'],
  });
}

// Health check endpoint
// app/api/health/route.js
import { reportDowntime } from '@/lib/uptime';

export async function GET() {
  try {
    // Check database
    await db.$queryRaw`SELECT 1`;

    // Check Redis
    await redis.ping();

    // Check external APIs
    const apiCheck = await fetch('https://api.example.com/health');
    if (!apiCheck.ok) throw new Error('External API down');

    return Response.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'ok',
        redis: 'ok',
        externalApi: 'ok',
      },
    });
  } catch (error) {
    await reportDowntime(error);

    return Response.json(
      {
        status: 'unhealthy',
        error: error.message,
      },
      { status: 503 }
    );
  }
}
```

### Resource Monitoring

```javascript
// lib/metrics.js
import os from 'os';

export function getSystemMetrics() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  return {
    memory: {
      total: totalMem,
      used: usedMem,
      free: freeMem,
      percentage: (usedMem / totalMem) * 100,
    },
    cpu: {
      count: os.cpus().length,
      model: os.cpus()[0].model,
      load: os.loadavg(),
    },
    uptime: process.uptime(),
  };
}

// app/api/metrics/route.js
import { getSystemMetrics } from '@/lib/metrics';

export async function GET() {
  const metrics = getSystemMetrics();

  // Alert if memory usage is high
  if (metrics.memory.percentage > 90) {
    console.error('High memory usage:', metrics.memory.percentage);
    // Send alert
  }

  return Response.json(metrics);
}
```

---

## Logging Best Practices

### Structured Logging

```javascript
// lib/logger.js
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => ({ level: label.toUpperCase() }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

// Usage
logger.info({ userId: 123, action: 'login' }, 'User logged in');

logger.error(
  { err: error, userId: 456, route: '/api/data' },
  'Failed to fetch data'
);

// Context logger
const childLogger = logger.child({ requestId: 'abc123' });
childLogger.info('Processing request');
```

### Log Aggregation

```javascript
// lib/log-aggregator.js
import { Client } from '@logtail/node';

const logtail = new Client(process.env.LOGTAIL_TOKEN);

export async function log(level, message, context = {}) {
  const logEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...context,
  };

  // Local logging
  console[level](logEntry);

  // Send to log aggregation service
  await logtail[level](message, context);
}

// Usage
await log('info', 'User action completed', {
  userId: 123,
  action: 'purchase',
  amount: 99.99,
});
```

---

## User Behavior Analytics

### Session Recording

```javascript
// lib/session-recording.js
import LogRocket from 'logrocket';

LogRocket.init('app-id', {
  console: {
    shouldAggregateConsoleErrors: true,
  },
  network: {
    requestSanitizer: (request) => {
      // Remove sensitive data
      if (request.headers['Authorization']) {
        request.headers['Authorization'] = '[REDACTED]';
      }
      return request;
    },
  },
});

// Identify user
LogRocket.identify('user-123', {
  name: 'Alice',
  email: 'alice@example.com',
  subscriptionType: 'premium',
});

// Track events
LogRocket.track('Feature Used', {
  feature: 'export-data',
  exportType: 'csv',
});
```

### Heatmaps & Click Tracking

```javascript
// lib/heatmap.js
export function trackClick(event) {
  const data = {
    x: event.clientX,
    y: event.clientY,
    target: event.target.tagName,
    path: window.location.pathname,
    timestamp: Date.now(),
  };

  // Send to analytics
  fetch('/api/heatmap', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  });
}

// Usage
useEffect(() => {
  document.addEventListener('click', trackClick);
  return () => document.removeEventListener('click', trackClick);
}, []);
```

---

## A/B Testing

### Simple A/B Test Implementation

```javascript
// lib/experiments.js
export function getVariant(experimentId, userId) {
  const hash = simpleHash(`${experimentId}-${userId}`);
  return hash % 2 === 0 ? 'A' : 'B';
}

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
  }
  return Math.abs(hash);
}

// Usage
'use client';

import { getVariant } from '@/lib/experiments';

function PricingPage({ userId }) {
  const variant = getVariant('pricing-test-1', userId);

  return (
    <div>
      <h1>Pricing</h1>
      {variant === 'A' ? (
        <button className="bg-blue-500">Subscribe for $9.99</button>
      ) : (
        <button className="bg-green-500">Subscribe for $7.99</button>
      )}
    </div>
  );
}
```

### Feature Flags

```javascript
// lib/feature-flags.js
const flags = {
  'new-dashboard': {
    enabled: true,
    rolloutPercentage: 50,
  },
  'beta-feature': {
    enabled: false,
    allowedUsers: ['user-123', 'user-456'],
  },
};

export function isFeatureEnabled(flagName, userId) {
  const flag = flags[flagName];

  if (!flag || !flag.enabled) return false;

  // Check allowed users
  if (flag.allowedUsers?.includes(userId)) return true;

  // Check rollout percentage
  if (flag.rolloutPercentage) {
    const hash = simpleHash(`${flagName}-${userId}`);
    return (hash % 100) < flag.rolloutPercentage;
  }

  return flag.enabled;
}

// Usage
function Dashboard({ userId }) {
  const showNewDashboard = isFeatureEnabled('new-dashboard', userId);

  return showNewDashboard ? <NewDashboard /> : <OldDashboard />;
}
```

---

## Alerting & Notifications

### Slack Notifications

```javascript
// lib/slack.js
export async function sendSlackAlert(message, level = 'info') {
  const emoji = {
    info: ':information_source:',
    warning: ':warning:',
    error: ':rotating_light:',
  };

  await fetch(process.env.SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `${emoji[level]} ${message}`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: message,
          },
        },
      ],
    }),
  });
}

// Usage
try {
  await processPayment(order);
} catch (error) {
  await sendSlackAlert(
    `Payment failed for order ${order.id}\nError: ${error.message}`,
    'error'
  );
}
```

### Email Alerts

```javascript
// lib/email.js
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendAlert(subject, message) {
  await transporter.sendMail({
    from: 'alerts@myapp.com',
    to: 'team@myapp.com',
    subject: `[ALERT] ${subject}`,
    text: message,
    html: `<pre>${message}</pre>`,
  });
}
```

---

## Dashboard & Visualization

### Custom Metrics Dashboard

```jsx
// app/admin/metrics/page.js
import { db } from '@/lib/db';

export default async function MetricsDashboard() {
  const metrics = await db.metrics.groupBy({
    by: ['name'],
    _avg: { value: true },
    _max: { value: true },
    where: {
      timestamp: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      },
    },
  });

  return (
    <div className="grid grid-cols-3 gap-4">
      {metrics.map((metric) => (
        <div key={metric.name} className="card">
          <h3>{metric.name}</h3>
          <p>Average: {metric._avg.value?.toFixed(2)}ms</p>
          <p>Max: {metric._max.value?.toFixed(2)}ms</p>
        </div>
      ))}
    </div>
  );
}
```

---

## Best Practices

### 1. Monitor What Matters
- Track Core Web Vitals
- Monitor error rates
- Track user engagement
- Monitor API response times

### 2. Set Up Alerts
- High error rate (> 1%)
- Slow response times (> 2s)
- High memory usage (> 90%)
- Failed health checks

### 3. Privacy Considerations
- Anonymize user data
- Respect Do Not Track
- Comply with GDPR/CCPA
- Sanitize sensitive information in logs

### 4. Regular Reviews
- Weekly metrics review
- Monthly performance analysis
- Quarterly goal setting
- Annual infrastructure audit

---

**Completion:** You've now covered all Professional Development Practices concepts!
