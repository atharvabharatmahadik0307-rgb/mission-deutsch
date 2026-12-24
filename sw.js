/* Mission Deutsch – offline cache.
   Pages: always try the internet first (so updates show at once), use the saved copy only when offline.
   PDFs, icons and other files: saved copy first, refreshed in the background. */
const CACHE = 'mission-deutsch-v11';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png',
  './mission-deutsch/', './hoerwelt/', './wortschatz-a2/', './netzwerk-kursbuch/', './netzwerk-uebungsbuch/', './vokabel-master/', './podcast/', './satz-trainer/', './downloads/'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const page = req.mode === 'navigate' || /\.html?$|\/$/.test(url.pathname);
  if (page && url.origin === location.origin) {
    e.respondWith(caches.open(CACHE).then(c => fetch(req, { cache: 'no-cache' })
      .then(r => { if (r && r.ok) c.put(req, r.clone()); return r; })
      .catch(() => c.match(req, { ignoreSearch: true }).then(h => h || c.match('./')))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
