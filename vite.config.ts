import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { localApi } from './server/dev.js';

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  define: { __BUILT__: String(command === 'build' ? Math.floor(Date.now() / 1000) : 0) },
  plugins: [
    react(),
    localApi(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'olive-32.png', 'olive-180.png', 'apple-touch-icon.png', 'robots.txt'],
      manifest: {
        name: 'Zaytoun',
        short_name: 'Zaytoun',
        description:
          'Recipes, a weekly meal plan and a training schedule in one place.',
        theme_color: '#13110F',
        background_color: '#FFFFFF',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/olive-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/olive-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/olive-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Install only the app itself. Photos and recipe texts are kept as they
        // are opened, so a first visit does not download the whole site.
        globPatterns: ['index.html', 'assets/**/*.{js,css,woff2}'],
        // Only needed by people who download a file; kept once they do.
        globIgnores: ['**/make-*.js', '**/jspdf*.js', '**/html2canvas-*.js', '**/purify*.js'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Always try the network for navigations first so users see the
        // latest deploy. Fall back to the cached index.html only when
        // they're offline.
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/, /\.(?:json|js|css|png|jpg|svg|woff2?)$/],
        clientsClaim: true,
        skipWaiting: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }: { url: URL; sameOrigin: boolean }) => sameOrigin && /^\/assets\/.*\.(?:js|ttf|woff)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'file-tools', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 60 } },
          },
          {
            // HTML pages: always fetch fresh, fall back to cache.
            // Signing in passes through /api, which must never be kept.
            urlPattern: ({ request, url }: { request: Request; url: URL }) => request.mode === 'navigate' && !url.pathname.startsWith('/api/'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'html-pages',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
          {
            urlPattern: /^https:\/\/www\.themealdb\.com\/images\/.*$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'mealdb-images',
              expiration: { maxEntries: 700, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
          {
            urlPattern: ({ url, sameOrigin }: { url: URL; sameOrigin: boolean }) => sameOrigin && url.pathname.startsWith('/meals/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'recipe-texts',
              expiration: { maxEntries: 700, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
          {
            urlPattern: ({ url, sameOrigin }: { url: URL; sameOrigin: boolean }) => sameOrigin && /\.(?:webp|jpg|png)$/.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'site-photos',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
          {
            urlPattern: /^https:\/\/images\.unsplash\.com\/.*$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'unsplash',
              expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            urlPattern: /^https:\/\/img\.youtube\.com\/.*$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'youtube-thumbnails',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            urlPattern: /^https:\/\/archive\.org\/services\/img\/.*$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'archive-covers',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
        ],
      },
    }),
  ],
}));
