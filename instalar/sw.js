const CACHE_NAME = 'app-cache-v4';
const urlsToCache = [
  '/',
  '/index.html',
  '/carrera.html',
  '/css/styles.css',
  '/js/icons.js',
  '/js/catalogo.js',
  '/data/catalogo.json',
  '/instalar/pwa.js',
  '/instalar/icon-192.png',
  '/instalar/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache.map(url => new Request(url, { cache: 'reload' }))))
      .catch(err => console.error('[SW] Error al cachear:', err))
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkRes;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(cacheNames => Promise.all(
      cacheNames.map(cache => (cache !== CACHE_NAME ? caches.delete(cache) : null))
    ))
  );
});