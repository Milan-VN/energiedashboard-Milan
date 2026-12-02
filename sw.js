// 1. Naam van de cache, MET versienummer
const CACHE_NAAM = 'energiedashboard-v5';

// 2. Lijst met alle bestanden van de app shell
const BESTANDEN = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './offline.html'
];

// 3. FETCH: eerst cache, anders netwerk, anders offline-pagina
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Enkel eigen bestanden (GET) behandelen.
  // API-calls (Supabase, ...) laten we gewoon door naar het netwerk.
  if (event.request.method !== 'GET' || url.origin !== location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request).catch(() => caches.match('./offline.html'))
      );
    })
  );
});


// 4. ACTIVATE: oude caches verwijderen
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAAM) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});


// 5. FETCH: eerst cache, dan netwerk, anders offline-pagina
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;                       // gevonden in de cache
        }
        return fetch(event.request)              // anders: van het netwerk
          .catch(() => {
            return caches.match('./offline.html'); // netwerk faalt: offline-pagina
          });
      })
  );
});