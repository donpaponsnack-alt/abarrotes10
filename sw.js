/* AppInc Abarrotes - Service Worker
   Sube el número de VERSION cada vez que edites index.html,
   así el equipo descarga la versión nueva al abrir la app. */
const VERSION = 'appinc-v8.0.0';

const ARCHIVOS = [
  './',
  './index.html',
  './manifest.json',
  './icons/appicon.png',
  './icons/appicon-72.png',
  './icons/appicon-96.png',
  './icons/appicon-128.png',
  './icons/appicon-144.png',
  './icons/appicon-152.png',
  './icons/appicon-192.png',
  './icons/appicon-384.png',
  './icons/appicon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png',
  './icons/favicon.png',
  './libs/qrcode.min.js'
];

self.addEventListener('install', evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // addAll falla completo si un archivo no existe: guardamos uno por uno.
    await Promise.all(ARCHIVOS.map(url =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
    ));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const llaves = await caches.keys();
    await Promise.all(llaves.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', evento => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegación: primero red, si no hay internet se usa la copia guardada.
  if (req.mode === 'navigate') {
    evento.respondWith((async () => {
      try {
        const red = await fetch(req);
        const cache = await caches.open(VERSION);
        cache.put('./index.html', red.clone());
        return red;
      } catch (e) {
        return (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  // Resto: primero caché (rápido y offline), y se actualiza en segundo plano.
  evento.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const guardado = await cache.match(req);
    const red = fetch(req).then(resp => {
      if (resp && resp.status === 200) cache.put(req, resp.clone());
      return resp;
    }).catch(() => null);
    return guardado || (await red) || Response.error();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'actualizar') self.skipWaiting();
});
