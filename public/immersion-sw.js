/* global self, caches, fetch, URL, Response */
const dictionaryCache = "nico-immersion-v4";
const maxEntries = 220;
const brandPath = "art/nico-academy-mark-final.svg";

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("nico-immersion-") && name !== dictionaryCache) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// AI, backups, and user data bypass this worker.
self.addEventListener("fetch", event => {
  const request = event.request;
  const scope = new URL(self.registration.scope);
  const target = new URL(request.url);
  if (request.method !== "GET" || target.origin !== scope.origin || !target.pathname.startsWith(scope.pathname) || target.search) return;
  const path = target.pathname.slice(scope.pathname.length);
  const navigation = request.mode === "navigate" && (path === "" || path === "index.html");
  const immutable = path === brandPath || /^(assets\/[\w.-]+\.(?:js|css|woff2)|immersion\/[a-z-]+\.v[1234]\.json)$/.test(path);
  if (!navigation && !immutable) return;
  event.respondWith((async () => {
    const cache = await caches.open(dictionaryCache).catch(() => null);
    const shell = new URL("index.html", scope).href;
    // These paths contain only same-origin public build resources. The response
    // bytes do not vary between a prefetch and a browser script or stylesheet load.
    const key = navigation ? shell : request.url;
    const cached = await cache?.match(key, { ignoreVary: true }).catch(() => null);
    if (!navigation && cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic" && cache) {
        try {
          await cache.put(key, response.clone());
          const files = await cache.keys();
          const brand = new URL(brandPath, scope).href;
          const assets = files.filter(item => !item.url.includes("/immersion/") && item.url !== shell && item.url !== brand);
          await Promise.all(assets.slice(0, Math.max(0, files.length - maxEntries)).map(item => cache.delete(item)));
        } catch { /* Browsing remains available without cache storage. */ }
      }
      return response;
    } catch {
      return cached ?? new Response("Offline. Open Nico online once before reading offline.", { status: 503 });
    }
  })());
});
