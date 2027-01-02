// こどもゲーム Service Worker (cache-first)
const CACHE_NAME = 'kids-games-v34';
const PRECACHE = [
  './',
  './index.html',
  './pipe.html',
  './rail.html',
  './wash.html',
  './balloon.html',
  './hungry.html',
  './janken.html',
  './shape.html',
  './door.html',
  './math.html',
  './kana.html',
  './dino.html',
  './pet.html',
  './pinball.html',
  './drive.html',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const isPage = event.request.mode === 'navigate' || /\.html($|\?)/.test(event.request.url);
  if (isPage) {
    /* ページは常に最新を取りに行く（更新がすぐ届く）。オフライン時だけキャッシュ */
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' }).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      }).catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(event.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
