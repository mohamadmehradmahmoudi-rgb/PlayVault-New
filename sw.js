/* PlayVault offline-first shell and same-origin static asset cache. Never cache authenticated API responses. */
const CACHE_NAME = "playvault-shell-20261229-gate2";
const APP_SHELL = ["./", "./index.html", "./king.html", "./manifest.webmanifest", "./icon.svg"];
const NEVER_CACHE = /\/(?:auth|rest|functions|storage)\/v1(?:\/|$)/i;
const STATIC_ASSET = /\.(?:css|js|mjs|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf|json|webmanifest)$/i;

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_SHELL.map(async path => {
      try { const response = await fetch(path, {cache:"reload"}); if (response.ok) await cache.put(path, response); } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("playvault-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || NEVER_CACHE.test(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
          if (url.pathname.endsWith("/index.html") || url.pathname.endsWith("/")) await cache.put("./index.html", response.clone());
        }
        return response;
      } catch (_) {
        return (await caches.match(request)) || (await caches.match("./index.html")) || (await caches.match("./")) || Response.error();
      }
    })());
    return;
  }

  if (STATIC_ASSET.test(url.pathname)) {
    const refresh = (async () => {
      try {
        const response = await fetch(request);
        if (response.ok && response.type !== "opaque") {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (_) { return null; }
    })();
    event.waitUntil(refresh.then(() => undefined));
    event.respondWith((async () => {
      const cached = await caches.match(request);
      return cached || (await refresh) || Response.error();
    })());
  }
});
