import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  build: {
    target: 'esnext',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'three': ['three'],
          'game-engine': [
            './src/engine/Renderer.js',
            './src/engine/Scene.js',
            './src/engine/Camera.js'
          ],
          'ecs': [
            './src/ecs/Entity.js',
            './src/ecs/Component.js',
            './src/ecs/System.js',
            './src/ecs/World.js'
          ],
          'physics': [
            './src/physics/PhysicsWorld.js',
            './src/physics/Collision.js',
            './src/physics/RigidBody.js'
          ]
        }
      }
    }
  },
  server: {
    port: 3000,
    host: true,
    open: true
  },
  preview: {
    port: 4000,
    host: true
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'robots.txt', 'icons/*.png'],
      manifest: {
        name: 'Nebula Quest',
        short_name: 'Nebula Quest',
        description: '3D Space Combat Game',
        theme_color: '#0a0e27',
        background_color: '#0a0e27',
        display: 'fullscreen',
        orientation: 'landscape',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff2,mp3,ogg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cdn-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ],
  assetsInclude: ['**/*.glsl', '**/*.vert', '**/*.frag', '**/*.gltf', '**/*.glb'],
  optimizeDeps: {
    include: ['three']
  }
});
