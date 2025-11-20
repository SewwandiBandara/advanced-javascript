# Deployment Guide

This guide covers deploying Nebula Quest to various platforms.

## Prerequisites

- Node.js 18+ installed
- Project built (`npm run build`)
- Git repository initialized

## Quick Deploy

### 1. Build for Production

```bash
npm install
npm run build
```

This creates an optimized build in the `dist/` directory.

### 2. Test Production Build Locally

```bash
npm run preview
```

Opens preview server at `http://localhost:4000`

## Deploy to Netlify

### Option A: Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build project
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Option B: Netlify Dashboard

1. Push code to GitHub/GitLab/Bitbucket
2. Go to [app.netlify.com](https://app.netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect your repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
6. Click "Deploy site"

### Netlify Configuration

Create `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "no-referrer"
```

## Deploy to Vercel

### Option A: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Option B: Vercel Dashboard

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your repository
5. Vercel auto-detects Vite config
6. Click "Deploy"

## Deploy to GitHub Pages

### 1. Update `vite.config.js`

```javascript
export default defineConfig({
  base: '/nebula-quest/', // Replace with your repo name
  // ... rest of config
});
```

### 2. Add Deploy Script to `package.json`

```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

### 3. Install gh-pages

```bash
npm install --save-dev gh-pages
```

### 4. Deploy

```bash
npm run deploy
```

### 5. Enable GitHub Pages

1. Go to repository Settings
2. Navigate to Pages
3. Source: Deploy from a branch
4. Branch: `gh-pages` → `/ (root)`
5. Save

Your site will be at: `https://username.github.io/nebula-quest/`

## Deploy to Firebase Hosting

### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
firebase login
```

### 2. Initialize Firebase

```bash
firebase init hosting
```

Configure:
- **Public directory**: `dist`
- **Single-page app**: Yes
- **GitHub auto-deploy**: Optional

### 3. Deploy

```bash
npm run build
firebase deploy --only hosting
```

## Deploy to AWS S3 + CloudFront

### 1. Build Project

```bash
npm run build
```

### 2. Create S3 Bucket

```bash
aws s3 mb s3://nebula-quest
aws s3 sync dist/ s3://nebula-quest --delete
```

### 3. Enable Static Website Hosting

```bash
aws s3 website s3://nebula-quest \
  --index-document index.html \
  --error-document index.html
```

### 4. Create CloudFront Distribution

Use AWS Console or CLI to create distribution pointing to S3 bucket.

## Environment Variables

For production, set these in your deployment platform:

```env
VITE_API_URL=https://api.yourserver.com
VITE_ENABLE_ANALYTICS=true
VITE_SENTRY_DSN=your-sentry-dsn
```

Access in code:
```javascript
const apiUrl = import.meta.env.VITE_API_URL;
```

## Performance Optimization

### 1. Enable Compression

Most platforms (Netlify, Vercel) auto-enable gzip/brotli compression.

### 2. Set Cache Headers

Configure long-term caching for assets:

```
Cache-Control: public, max-age=31536000, immutable
```

### 3. Enable HTTP/2

Ensure your hosting platform supports HTTP/2 (most modern platforms do).

### 4. Use CDN

All recommended platforms use CDN by default.

## PWA Considerations

### 1. HTTPS Required

PWA features require HTTPS. All recommended platforms provide free SSL.

### 2. Service Worker

Already configured via `vite-plugin-pwa`. Ensure it's registered in production.

### 3. Manifest

`manifest.json` is already configured and will be served automatically.

## Monitoring

### Add Analytics

```javascript
// In src/main.js
if (import.meta.env.PROD) {
  // Add Google Analytics, Plausible, etc.
}
```

### Error Tracking

Consider adding Sentry:

```bash
npm install @sentry/browser
```

```javascript
import * as Sentry from '@sentry/browser';

if (import.meta.env.PROD) {
  Sentry.init({
    dsn: 'your-dsn',
    environment: 'production'
  });
}
```

## Troubleshooting

### Issue: White screen after deploy

**Solution**: Check base URL in `vite.config.js` matches deployment path.

### Issue: Service Worker not updating

**Solution**: Clear cache or use different SW strategy in production.

### Issue: Assets not loading

**Solution**: Ensure all asset paths are relative, not absolute.

### Issue: Large bundle size

**Solution**:
- Enable code splitting
- Lazy load routes/features
- Optimize assets (compress images, use glTF-draco)

## Custom Domain

### Netlify
1. Go to Site Settings → Domain Management
2. Add custom domain
3. Configure DNS (A record or CNAME)

### Vercel
1. Go to Project Settings → Domains
2. Add domain
3. Configure DNS

### GitHub Pages
1. Add `CNAME` file to `public/` directory
2. Configure DNS A records:
   ```
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
   ```

## Continuous Deployment

Most platforms support auto-deploy on git push:

1. Connect your git repository
2. Configure build settings
3. Every push to main/master triggers deploy

## Rollback

### Netlify
- Go to Deploys → Click on previous deploy → "Publish deploy"

### Vercel
- Go to Deployments → Click on previous deployment → "Promote to Production"

### GitHub Pages
```bash
git revert HEAD
git push
```

---

## Quick Reference

| Platform | Build Command | Output Dir | Auto-Deploy |
|----------|---------------|------------|-------------|
| Netlify | `npm run build` | `dist` | Yes |
| Vercel | `npm run build` | `dist` | Yes |
| GitHub Pages | `npm run build` | `dist` | Manual |
| Firebase | `npm run build` | `dist` | Manual |

---

**Need help?** Check platform-specific documentation:
- [Netlify Docs](https://docs.netlify.com/)
- [Vercel Docs](https://vercel.com/docs)
- [GitHub Pages Docs](https://docs.github.com/en/pages)
- [Firebase Hosting Docs](https://firebase.google.com/docs/hosting)
