/* ===========================
   Fortify - Service Worker
   Cache-first strategy
=========================== */

const CACHE_NAME = 'fortify-v2.1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/app.js',
  './js/storage.js',
  './js/qr.js',
  './js/vault-crypto.js',
  './data/presets.js',
  './js/ciphers/zero-width.js',
  './js/ciphers/symbolic.js',
  './js/ciphers/homoglyph.js',
  './js/ciphers/aes-stego.js',
  './js/ciphers/fusion.js',
  './js/pages/home.js',
  './js/pages/encrypt.js',
  './js/pages/decrypt.js',
  './js/pages/passgen.js',
  './js/pages/vault.js',
  './js/pages/method.js',
  './js/pages/history.js',
  './js/pages/settings.js',
  './js/pages/about.js',
  './js/pages/scan.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon.svg',
  'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=Inter:wght@400;600;800&display=swap',
  'https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'
];

// Install: cache app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(err => {
        console.warn('Some assets failed to cache:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      );
    })
  );
  self.clients.claim();
});

// Fetch: cache-first with network fallback
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        // Cache the new response (only for valid responses)
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, clone).catch(() => {});
          });
        }
        return response;
      }).catch(() => {
        // Offline fallback
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
