/* global self, caches, fetch, URL, Response */
const dictionaryCache = "nico-immersion-v1";

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

// Only store public build assets and the versioned dictionary. AI, backups and user data bypass this worker.
self.addEventListener("fetch", event => {
  const request = event.request;
  const scope = self.registration.scope;
  if (request.method !== "GET" || !request.url.startsWith(scope)) return;
  const path = new URL(request.url).pathname.slice(new URL(scope).pathname.length);
  const navigation = request.mode === "navigate" && (path === "" || path === "index.html");
  const immutable = /^(assets\/[\w.-]+\.(?:js|css|woff2)|immersion\/[a-z-]+\.v1\.json)$/.test(path);
  if (!navigation && !immutable) return;
  event.respondWith((async () => {
    const cache = await caches.open(dictionaryCache);
    const key = navigation ? new URL("index.html", scope).href : request;
    const cached = await cache.match(key);
    if (!navigation && cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        try { await cache.put(key, response.clone()); } catch { /* browsing remains available */ }
      }
      return response;
    } catch {
      return cached ?? new Response("Offline. Open Nico online once before reading offline.", { status: 503 });
    }
  })());
});
