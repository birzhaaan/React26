/* Dastarkhan service worker — hand written, no Workbox. */

const VERSION = "v3";
const SHELL_CACHE = `dastarkhan-shell-${VERSION}`;
const ASSET_CACHE = `dastarkhan-assets-${VERSION}`;
const DATA_CACHE = `dastarkhan-data-${VERSION}`;

/** Scope root, e.g. "/React26/Endterm/". Derived so it works at any base path. */
const ROOT = new URL("./", self.registration.scope).pathname;

const SHELL = [ROOT, `${ROOT}index.html`, `${ROOT}offline.html`, `${ROOT}manifest.webmanifest`];

/* ------------------------------------------------------------------ */
/* Install — pre-cache the application shell                           */
/* ------------------------------------------------------------------ */
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);

      // Added one by one: a single 404 in addAll would abort the whole install.
      await Promise.all(
        SHELL.map(async (url) => {
          try {
            await cache.add(new Request(url, { cache: "reload" }));
          } catch (error) {
            console.warn("[sw] could not pre-cache", url, error);
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

/* ------------------------------------------------------------------ */
/* Activate — drop caches from previous versions                       */
/* ------------------------------------------------------------------ */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL_CACHE, ASSET_CACHE, DATA_CACHE]);
      const names = await caches.keys();

      await Promise.all(names.filter((name) => !keep.has(name)).map((name) => caches.delete(name)));
      await self.clients.claim();
    })()
  );
});

/** Lets the page trigger an immediate update instead of waiting for a reload. */
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

/* ------------------------------------------------------------------ */
/* Fetch strategies                                                    */
/* ------------------------------------------------------------------ */

/** Cache-first: hashed build assets never change under the same URL. */
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;

  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

/** Network-first with cache fallback: fresh when online, usable when not. */
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);

  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const hit = await cache.match(request);
    if (hit) return hit;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never cache Firebase traffic — auth and Firestore do their own offline work.
  if (/firebase|googleapis|gstatic/.test(url.hostname)) return;

  // 1. Navigation: serve the cached shell, fall back to the offline page.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await networkFirst(request, SHELL_CACHE);
        } catch {
          const cache = await caches.open(SHELL_CACHE);
          return (
            (await cache.match(`${ROOT}index.html`)) ??
            (await cache.match(`${ROOT}offline.html`)) ??
            new Response("You are offline.", { status: 503, headers: { "Content-Type": "text/plain" } })
          );
        }
      })()
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // 2. Build output (/assets/*.js|css, fonts, images): cache-first.
  if (url.pathname.includes("/assets/") || /\.(js|css|woff2?|png|svg|webp|ico)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request, ASSET_CACHE));
    return;
  }

  // 3. Everything else same-origin (manifest, json data): network-first.
  event.respondWith(networkFirst(request, DATA_CACHE));
});
