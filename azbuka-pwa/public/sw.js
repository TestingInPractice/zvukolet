const CACHE_NAME = "kidsphone-azbuka-v2";
const PRECACHE_URLS = ["/", "/index.html", "/manifest.webmanifest", "/icons/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(PRECACHE_URLS);
      const response = await fetch("/index.html", { cache: "no-store" });
      const html = await response.text();
      const assetUrls = Array.from(
        html.matchAll(/(?:src|href)="(\/[^"]+)"/g),
        (match) => match[1],
      );
      await cache.addAll(assetUrls.filter((url) => !PRECACHE_URLS.includes(url)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) {
        return cached;
      }
      try {
        const response = request.headers.has("range")
          ? await fetch(request.url, { cache: "no-store" })
          : await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request.url, response.clone());
        }
        return response;
      } catch (error) {
        if (request.mode === "navigate") {
          const fallback = await caches.match("/index.html");
          if (fallback) {
            return fallback;
          }
        }
        throw error;
      }
    })(),
  );
});
