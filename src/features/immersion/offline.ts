const base = import.meta.env.BASE_URL;

export function enableImmersionOffline() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.register(base + "immersion-sw.js").then(async () => {
    await navigator.serviceWorker.ready;
    // Prime a first visit as well as later controlled visits. Only cache public, same-origin shell files.
    if (!("caches" in window)) return;
    const scope = new URL(base, document.baseURI);
    const cache = await caches.open("nico-immersion-v2");
    const shell = new URL("index.html", scope);
    const brand = new URL("art/nico-academy-mark-final.svg", scope);
    const files = [shell.href, brand.href, ...Array.from(document.querySelectorAll<HTMLLinkElement | HTMLScriptElement>('script[type="module"][src], link[rel="stylesheet"], link[rel="modulepreload"]'), node => node instanceof HTMLScriptElement ? node.src : node.href)]
      .filter(url => url.startsWith(scope.href));
    await Promise.all(files.map(async url => {
      if (await cache.match(url)) return;
      const response = await fetch(url, { credentials: "same-origin" });
      if (response.ok && response.type === "basic") await cache.put(url, response);
    }));
  }).catch(() => undefined);
}
