import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.VITE_ERPNEXT_PROXY_TARGET || 'https://next.akuren.cloud';

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icons/akuren-icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
        manifest: {
          name: 'Akuren ERPNext Mobile',
          short_name: 'Akuren ERP',
          description: 'Mobile Inventory, Parts, Barcode & Warehouse PWA for Akuren Crane Manufacturing ERPNext',
          theme_color: '#9B2C2C',
          background_color: '#F4F5F6',
          display: 'standalone',
          orientation: 'portrait',
          scope: '/',
          start_url: '/',
          icons: [
            {
              src: '/icons/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: '/icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: '/icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/files\//, /^\/assets\//],
          runtimeCaching: [
            {
              urlPattern: /^\/files\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'erpnext-files-cache',
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 60 * 60 * 24 * 7,
                },
              },
            },
          ],
        },
      }),
    ],
    server: {
      port: 5173,
      strictPort: true,
      host: true,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          secure: true,
          cookieDomainRewrite: 'localhost',
        },
        '/files': {
          target: proxyTarget,
          changeOrigin: true,
          secure: true,
        },
        '/assets': {
          target: proxyTarget,
          changeOrigin: true,
          secure: true,
        },
      },
    },
    preview: {
      port: 5173,
      strictPort: true,
    },
  };
});
