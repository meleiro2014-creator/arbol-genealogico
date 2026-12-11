// Service worker: red primero, caché solo como respaldo sin conexión.
// Revisado en la fase 4 (11/12/2026): sigue sin precaché; nucleo.js se guarda en la primera carga.
// Al cambiar el nombre de la caché se borran las copias antiguas (iconos viejos incluidos).
const CACHE = 'arbol-v2';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      // Sin conexión: primero la copia exacta; si no la hay, cualquier copia del mismo archivo
      // aunque lleve otro ?v= (nucleo.js, guias.js, novedades.js se piden con la versión en la URL).
      .catch(() => caches.match(req).then((r) => r || caches.match(req, { ignoreSearch: true })))
  );
});
