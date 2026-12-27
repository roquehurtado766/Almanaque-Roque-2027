const CACHE_NAME = "almanaque-roque-2027-v1";

const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./fondo-01-enero.jpg",
  "./fondo-02-febrero.jpg",
  "./fondo-03-marzo.jpg",
  "./fondo-04-abril.jpg",
  "./fondo-05-mayo.jpg",
  "./fondo-06-junio.jpg",
  "./fondo-07-julio.jpg",
  "./fondo-08-agosto.jpg",
  "./fondo-09-septiembre.jpg",
  "./fondo-10-octubre.jpg",
  "./fondo-11-noviembre.jpg",
  "./fondo-12-diciembre.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request).then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
    )
  );
});
