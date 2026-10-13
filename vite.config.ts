import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, Plugin} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function suppressViteHmrLogs(): Plugin {
  return {
    name: 'suppress-vite-hmr-logs',
    transformIndexHtml: {
      order: 'pre',
      handler() {
        return [
          {
            tag: 'script',
            injectTo: 'head-prepend',
            children: `
              (function() {
                function isVite(a) {
                  if (!a) return false;
                  try {
                    if (typeof a === 'string') {
                      var s = a.toLowerCase();
                      return s.indexOf('[vite]') !== -1 || s.indexOf('vite:') !== -1 || s.indexOf('websocket') !== -1;
                    }
                    if (typeof a === 'object') {
                      if (a.message && isVite(a.message)) return true;
                      if (a.reason && isVite(a.reason)) return true;
                      var str = String(a);
                      return str.indexOf('[vite]') !== -1 || str.toLowerCase().indexOf('websocket') !== -1;
                    }
                  } catch(e) {}
                  return false;
                }
                if (typeof console !== 'undefined') {
                  ['debug', 'log', 'info', 'warn', 'error', 'trace'].forEach(function(m) {
                    var orig = console[m];
                    if (typeof orig === 'function') {
                      console[m] = function() {
                        for (var i = 0; i < arguments.length; i++) {
                          if (isVite(arguments[i])) return;
                        }
                        return orig.apply(console, arguments);
                      };
                    }
                  });
                }
                if (typeof window !== 'undefined') {
                  window.addEventListener('error', function(e) {
                    if (isVite(e) || isVite(e.message) || isVite(e.error)) {
                      e.preventDefault();
                      e.stopImmediatePropagation();
                      return true;
                    }
                  }, true);
                  window.addEventListener('unhandledrejection', function(e) {
                    if (isVite(e) || isVite(e.reason)) {
                      e.preventDefault();
                      e.stopImmediatePropagation();
                      return true;
                    }
                  }, true);
                  if (window.WebSocket) {
                    var NativeWS = window.WebSocket;
                    function SafeWS(url, protocols) {
                      var isViteWs = protocols === 'vite-hmr' || protocols === 'vite-ping' ||
                        (typeof url === 'string' && (url.indexOf('token=') !== -1 || url.indexOf('24678') !== -1 || url.indexOf('3000') !== -1 || url.indexOf('vite') !== -1));
                      if (isViteWs) {
                        var target = new EventTarget();
                        target.url = url;
                        target.readyState = 1;
                        target.protocol = typeof protocols === 'string' ? protocols : '';
                        target.extensions = '';
                        target.binaryType = 'blob';
                        target.bufferedAmount = 0;
                        target.OPEN = 1;
                        target.CLOSED = 3;
                        target.CLOSING = 2;
                        target.CONNECTING = 0;
                        target.send = function() {};
                        target.close = function() {};
                        target.onopen = null;
                        target.onmessage = null;
                        target.onerror = null;
                        target.onclose = null;
                        setTimeout(function() {
                          var ev = new Event('open');
                          if (typeof target.onopen === 'function') target.onopen(ev);
                          target.dispatchEvent(ev);
                        }, 0);
                        return target;
                      }
                      return new NativeWS(url, protocols);
                    }
                    SafeWS.prototype = NativeWS.prototype;
                    SafeWS.CONNECTING = NativeWS.CONNECTING;
                    SafeWS.OPEN = NativeWS.OPEN;
                    SafeWS.CLOSING = NativeWS.CLOSING;
                    SafeWS.CLOSED = NativeWS.CLOSED;
                    window.WebSocket = SafeWS;
                  }
                }
              })();
            `
          }
        ];
      }
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      suppressViteHmrLogs(),
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon-32x32.png', 'apple-touch-icon.png', 'icon.svg', 'og-image.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png', 'robots.txt', 'sitemap.xml'],
        manifest: {
          id: '/',
          name: 'SunuPost - Publications Ventes Sénégal',
          short_name: 'SunuPost',
          description: 'Assistant éditorial et commercial pour commerçants du Sénégal. Posts prêts à poster sur WhatsApp, Instagram et Facebook.',
          theme_color: '#047857',
          background_color: '#f8fafc',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2,json,webmanifest}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5MB limit to allow all media & chunks
          cleanupOutdatedCaches: true, // Automatically remove legacy caches to preserve mobile storage
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\/.*/, /^\/admin(?:\/.*)?$/, /^\/sitemap\.xml$/, /^\/robots\.txt$/],
          runtimeCaching: [
            // 1. Critical APIs: Fast NetworkTimeout with offline fallback (Ideal for low-bandwidth Senegal 3G/4G)
            {
              urlPattern: /^\/api\/(?:sectors|locations|plans|campaigns|content\/weekly|profile|subscriptions|health|notifications)/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'sunupost-api-cache',
                networkTimeoutSeconds: 3, // Fallback to cache after 3s if mobile network stalls in crowded areas
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 7 * 24 * 60 * 60, // 7 days of commercial scripts & assignments available offline
                  purgeOnQuotaError: true
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            // 2. Google Fonts Stylesheets
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'google-fonts-stylesheets',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 365 * 24 * 60 * 60 // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            // 3. Google Fonts Webfont Binaries (.woff2)
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-webfonts',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 365 * 24 * 60 * 60 // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            // 4. Static Images, Logos, & Brand Assets
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|webp|gif|ico)$/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'sunupost-images-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
                  purgeOnQuotaError: true
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            // 5. App Static Chunks (JS & CSS)
            {
              urlPattern: /\/assets\/.*\.(?:js|css)$/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'sunupost-static-assets',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
                  purgeOnQuotaError: true
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            }
          ]
        },
        devOptions: {
          enabled: false,
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify - file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
