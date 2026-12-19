const CACHE_NAME = "kidsphone-azbuka-v9";
const SCOPE_URL = new URL(self.registration.scope);
const BASE_PATH = SCOPE_URL.pathname.endsWith("/")
  ? SCOPE_URL.pathname
  : `${SCOPE_URL.pathname}/`;
const PRECACHE_URLS = [
  BASE_PATH,
  `${BASE_PATH}index.html`,
  `${BASE_PATH}manifest.webmanifest`,
  `${BASE_PATH}icons/icon-192.png`,
  `${BASE_PATH}icons/icon-512.png`,
  `${BASE_PATH}icons/icon.svg`,
];

function toScopedPath(value) {
  return new URL(value, SCOPE_URL).pathname;
}

async function precacheMedia(cache) {
  let paths = [];
  try {
    const res = await fetch(`${BASE_PATH}sw-media.json`, { cache: "no-store" });
    if (res.ok) {
      paths = await res.json();
    }
  } catch (error) {
    paths = [];
  }
  for (const path of paths) {
    const url = `${BASE_PATH}${path}`;
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        await cache.put(url, res.clone());
      }
    } catch (error) {
    }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(PRECACHE_URLS);
      const response = await fetch(`${BASE_PATH}index.html`, { cache: "no-store" });
      const html = await response.text();
      const assetUrls = Array.from(
        html.matchAll(/(?:src|href)="([^"]+)"/g),
        (match) => toScopedPath(match[1]),
      ).filter((url) => url.startsWith(BASE_PATH));
      const missingUrls = [...new Set(assetUrls)].filter(
        (url) => !PRECACHE_URLS.includes(url),
      );
      await cache.addAll(missingUrls);
      await precacheMedia(cache);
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
          const fallback = await caches.match(`${BASE_PATH}index.html`);
          if (fallback) {
            return fallback;
          }
        }
        throw error;
      }
    })(),
  );
});
