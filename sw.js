// Küche Pro – Offline-Hülle (Audit Nr. 25)
// Immer zuerst das Netz: neue Versionen kommen sofort. Nur ohne Internet wird die zuletzt geladene Seite gezeigt.
const CACHE = 'kp-shell-v2';
const FILES = ['./', './index.html', './manifest.webmanifest?v=2', './icon-v2-192.png', './icon-v2-512.png', './apple-touch-icon-v2.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // Server-Daten (Supabase) nie zwischenspeichern
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
