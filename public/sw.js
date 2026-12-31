// Change the version to clear old caches after a release.
const CACHE = "ftlive-v1";
const SHELL = ["/offline", "/manifest.webmanifest", "/icons/192.png", "/icons/512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    const html = await (await cache.match("/offline")).text();
    const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+\.(?:css|js)/g) || [])];
    await cache.addAll(assets);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => {
  const { page, assets = [] } = e.data || {};
  if (!page) return;
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled([page, ...assets].map((u) => c.add(u)))));
});

async function save(request, response) {
  if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Never touch video: other sites, iframes and the test stream all go straight to the network.
  if (req.method !== "GET" || url.origin !== location.origin || req.destination === "iframe" || url.pathname.startsWith("/test-stream")) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((res) => save(url.pathname, res))
        .catch(async () => (await caches.match(url.pathname)) || caches.match("/offline")),
    );
  } else if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => save(req, res))));
  }
});
