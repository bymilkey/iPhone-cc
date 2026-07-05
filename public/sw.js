// Service worker Voltri: cache statyków + tryb offline dla nawigacji.
// Dane wywiadów żyją w localStorage/IndexedDB (warstwa danych), więc SW
// odpowiada tylko za powłokę aplikacji przy słabym zasięgu.

const CACHE = "voltri-shell-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Nawigacje: sieć → cache (ostatnia znana wersja strony)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const kopia = res.clone();
          caches.open(CACHE).then((c) => c.put(request, kopia));
          return res;
        })
        .catch(() => caches.match(request).then((r) => r ?? caches.match("/")))
    );
    return;
  }

  // Statyki (_next, ikony, fonty): cache → sieć
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ??
        fetch(request).then((res) => {
          if (res.ok) {
            const kopia = res.clone();
            caches.open(CACHE).then((c) => c.put(request, kopia));
          }
          return res;
        })
    )
  );
});
