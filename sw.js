/* ==========================================================================
   KADAVRAFLIX — PWA SERVICE WORKER (NETWORK-FIRST + OS NOTIFICATIONS)
   Zero stale-cache risk for GitHub Pages · Enables real PWA install & alerts
   ========================================================================== */

const SW_VERSION = 'kadavraflix-sw-2026w14';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== SW_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pure network-first passthrough so GitHub Pages updates are always instant
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url || '';
  if (!url.startsWith('http')) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Focus or open Kadavraflix tab when user taps an OS notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const action = data.action || '';
  const targetUrl = data.url || './index.html';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if (action) {
            try { client.postMessage({ type: 'KDF_NOTIF_CLICK', action }); } catch (e) {}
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
