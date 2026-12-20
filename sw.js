/* Galaxy service worker — offline shell + icon cache */
const VERSION = 'galaxy-v36';
const SHELL = [
  './icons/apple-touch-180.png',
  './',
  './index.html',
  './manifest.webmanifest',
  './player.css',
  './player.js',
  './icons/galaxy-192.png',
  './icons/galaxy-512.png',
  './icons/galaxy-maskable-512.png',
  './icons/galaxy-180.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // APK downloads go straight to the network (never cached, never rewritten)
  if (/\.apk$/i.test(new URL(req.url).pathname)) return;

  // Never intercept API traffic (Supabase, iTunes, lyrics, radio)
  if (url.origin !== location.origin) return;

  // Network-first for the app shell so updates land immediately, cache as fallback
  if (req.mode === 'navigate' || url.pathname.endsWith('index.html')) {
    e.respondWith(
      fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })
        .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for static assets
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok && (url.pathname.match(/\.(png|jpg|jpeg|webp|svg|css|js|webmanifest)$/))) {
        const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy));
      }
      return r;
    }))
  );
});
