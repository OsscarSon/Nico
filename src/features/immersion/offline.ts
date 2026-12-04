import { vocabularyRevision } from "../../content/immersion/vocabulary";

const base = import.meta.env.BASE_URL;
const cacheName = "nico-immersion-v" + vocabularyRevision;
const assetPath = /^assets\/[\w.-]+\.(?:js|css|woff2)$/;

async function primeOfflineShell(includeLoadedAssets: boolean) {
  if (!import.meta.env.PROD || !("caches" in window)) return;
  const scope = new URL(base, document.baseURI);
  const cache = await caches.open(cacheName);
  const files = new Set([
    new URL("index.html", scope).href,
    new URL("art/nico-academy-mark-final.svg", scope).href,
    ...Array.from(document.querySelectorAll<HTMLLinkElement | HTMLScriptElement>('script[type="module"][src], link[rel="stylesheet"], link[rel="modulepreload"]'),
      node => node instanceof HTMLScriptElement ? node.src : node.href),
  ]);
  if (includeLoadedAssets) {
    for (const resource of performance.getEntriesByType("resource")) {
      const url = new URL(resource.name);
      if (url.href.startsWith(scope.href) && assetPath.test(url.pathname.slice(scope.pathname.length))) files.add(url.href);
    }
  }
  await Promise.all([...files].filter(url => url.startsWith(scope.href)).map(async url => {
    if (await cache.match(url)) return;
    const response = await fetch(url, { credentials: "same-origin" });
    if (response.ok && response.type === "basic") await cache.put(url, response);
  }));
}

export function enableImmersionOffline() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.register(base + "immersion-sw.js").then(async () => {
    await navigator.serviceWorker.ready;
    await primeOfflineShell(false);
  }).catch(() => undefined);
}

export function keepVocabularyPageOffline() {
  // The route may have loaded its split JavaScript while the first worker was activating.
  void primeOfflineShell(true).catch(() => undefined);
}
