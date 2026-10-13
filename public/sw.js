// SunuPost High-Performance Service Worker v3.2 (Network-First HTML to prevent stale chunk errors)
const CACHE_NAME = 'sunupost-pwa-v3.2';
const PRECACHE_ASSETS = [
  '/manifest.webmanifest',
  '/icon.svg',
  '/favicon-32x32.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
  '/og-image.png'
];

// Install: precache essential shell assets and activate immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate: immediately cleanup and purge ALL stale caches from previous builds
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => {
            console.info('[SW] Removing stale cache version:', cacheName);
            return caches.delete(cacheName);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Strategy:
// 1. Navigation (HTML pages) -> ALWAYS Network-First to guarantee latest chunk hashes & avoid blank screens
// 2. API (/api/*) -> Network-First with graceful offline fallback
// 3. Static Assets (/assets/*) -> Cache-First with network fallback
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Skip non-GET requests or unsupported schemes (chrome-extension, etc.)
  if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }

  // 1. HTML Navigation requests (user loading the website in any browser):
  // ALWAYS fetch fresh HTML from the server first so that current JS chunk hashes are always received.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(async () => {
          // If device is offline, fallback to cached page
          const cached = await caches.match(request);
          if (cached) return cached;
          const cachedIndex = await caches.match('/index.html');
          return cachedIndex || new Response('Application hors-ligne. Veuillez vous reconnecter.', {
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        })
    );
    return;
  }

  // 2. API calls: Network-First with graceful offline fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => networkResponse)
        .catch(async () => {
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;
          return new Response(
            JSON.stringify({ offline: true, message: 'Mode hors-ligne actif. Données locales préservées.' }),
            { headers: { 'Content-Type': 'application/json' } }
          );
        })
    );
    return;
  }

  // 3. Static Assets (/assets/*, fonts, images): Cache-first with network fallback
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return networkResponse;
      }).catch((err) => {
        console.warn('[SW] Asset fetch failed:', url.pathname, err);
        return new Response('', { status: 404, statusText: 'Not found' });
      });
    })
  );
});

// Notification Click: Focus existing client or open new window and route to weekly ideas
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  // If user clicked "Plus tard" action, close without focusing
  if (event.action === 'later') {
    return;
  }

  const targetUrl = event.notification.data?.url || '/#ideas';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) {
          client.focus();
          if ('postMessage' in client) {
            client.postMessage({ type: 'NAVIGATE_TAB', tab: 'ideas' });
          }
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// Push Event listener: Handles incoming server push notifications even when the app/browser tab is closed
self.addEventListener('push', (event) => {
  let data = {
    title: '🇸🇳 SunuPost : Nouvelles idées de la semaine !',
    body: 'Vos nouvelles publications calibrées pour le Sénégal sont prêtes. Touchez pour découvrir vos textes prêts à poster.',
    url: '/#ideas',
    tag: 'sunupost-weekly-ideas'
  };

  if (event.data) {
    try {
      data = Object.assign(data, event.data.json());
    } catch {
      data.body = event.data.text() || data.body;
    }
  }

  const options = {
    body: data.body,
    icon: '/pwa-192x192.png',
    badge: '/icon.svg',
    tag: data.tag || 'sunupost-weekly-ideas',
    renotify: true,
    requireInteraction: false,
    vibrate: [200, 100, 200, 100, 300],
    actions: [
      { action: 'explore', title: '👀 Voir les idées' },
      { action: 'later', title: 'Plus tard' }
    ],
    data: {
      url: data.url || '/#ideas',
      dateOfArrival: Date.now()
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Periodic Background Sync: Checks and notifies when browser wakes SW in background
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'sunupost-weekly-ideas' || event.tag === 'weekly-ideas-sync') {
    const checkWeeklyIdeas = async () => {
      try {
        const response = await fetch('/api/content/weekly', { cache: 'no-cache' });
        if (response.ok) {
          const json = await response.json();
          const count = Array.isArray(json.data) ? json.data.length : 7;
          await self.registration.showNotification('🇸🇳 Nouvelles idées de publications prêtes !', {
            body: `Vos ${count} nouvelles publications de la semaine sont prêtes sur SunuPost. Touchez pour planifier vos ventes sur WhatsApp.`,
            icon: '/pwa-192x192.png',
            badge: '/icon.svg',
            tag: `sunupost-periodic-weekly-${new Date().toISOString().slice(0, 10)}`,
            renotify: true,
            vibrate: [200, 100, 200, 100, 300],
            actions: [
              { action: 'explore', title: '👀 Voir les idées' },
              { action: 'later', title: 'Plus tard' }
            ],
            data: { url: '/#ideas' }
          });
        }
      } catch (err) {
        console.info('[SW] Background periodic sync check error:', err);
      }
    };
    event.waitUntil(checkWeeklyIdeas());
  }
});

// Message listener: Allows client web pages to trigger notifications directly through SW
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (event.data.type === 'SHOW_NOTIFICATION' && event.data.payload) {
    const p = event.data.payload;
    const options = {
      body: p.body || '',
      icon: p.icon || '/pwa-192x192.png',
      badge: '/icon.svg',
      tag: p.tag || 'sunupost-sw-message',
      renotify: true,
      vibrate: [200, 100, 200, 100, 300],
      actions: [
        { action: 'explore', title: '👀 Découvrir' },
        { action: 'later', title: 'Fermer' }
      ],
      data: {
        url: p.url || '/#ideas',
        dateOfArrival: Date.now()
      }
    };
    event.waitUntil(
      self.registration.showNotification(p.title || '🇸🇳 SunuPost', options)
    );
  }
});
