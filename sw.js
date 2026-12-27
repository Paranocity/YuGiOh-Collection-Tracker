"use strict";
/* Pyros Collection service worker — offline shell + card art.
 *
 * Scope, honestly: after a first online load, the app shell, the
 * bundled banlist snapshot and card art you have already seen work
 * offline. Search, price refresh and banlist refresh still need the
 * network. Collection data itself lives in localStorage (never in
 * these caches); the JSON backup export is how it moves devices.
 *
 * All paths are relative so this works from the GitHub Pages
 * subpath (/YuGiOh-Collection-Tracker/) as well as a domain root.
 * Bump SW_VERSION whenever the precache list changes: old caches
 * are deleted on activate. (Shell files also refresh in the
 * background via stale-while-revalidate, so content updates land
 * on the next visit even without a version bump.) */
const SW_VERSION = "v2";
const SHELL_CACHE = `rev-shell-${SW_VERSION}`;
const ART_CACHE = `rev-art-${SW_VERSION}`;
const ART_CACHE_CAP = 300;   // card-art entries; oldest trimmed past this
const SHELL_FILES = [
  "./",
  "./index.html",
  "./style.css?v=20261227-collection-layout",
  "./app.js?v=20261227-collection-layout",
  "./manifest.webmanifest",
  "./icon.svg",
  "./banlist-snapshot.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((name) => name !== SHELL_CACHE && name !== ART_CACHE)
             .map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

/** Keep the art cache bounded: delete oldest entries past the cap.
 *  (Cache keys come back in insertion order, so this is FIFO.) */
async function trimArtCache(cache) {
  const keys = await cache.keys();
  await Promise.all(
    keys.slice(0, Math.max(0, keys.length - ART_CACHE_CAP))
        .map((key) => cache.delete(key)));
}

/** Card art (images.ygoprodeck.com): cache-first runtime cache, so
 *  art you have seen renders offline and repeat views are instant.
 *  <img> loads are cross-origin no-cors, so responses are usually
 *  opaque (status 0) — those are cached too; a broken image still
 *  fails the same way it would without the worker, and the app's
 *  placeholder tile takes over. */
async function artResponse(request) {
  const cache = await caches.open(ART_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    await cache.put(request, response.clone());
    await trimArtCache(cache);
  }
  return response;
}

/** Same-origin shell/navigation: stale-while-revalidate. The cached
 *  shell renders immediately (and is the offline fallback for
 *  navigations); the network copy refreshes the cache for next time. */
function shellResponse(event) {
  const { request } = event;
  let update = Promise.resolve();
  const response = (async () => {
    const cache = await caches.open(SHELL_CACHE);
    const cached = await cache.match(request, { ignoreSearch: true })
      || (request.mode === "navigate" ? await cache.match("./index.html") : null);
    update = fetch(request)
      .then((fresh) => {
        if (fresh.ok) return cache.put(request, fresh.clone()).then(() => fresh);
        return fresh;
      })
      .catch(() => null);
    if (cached) return cached;
    const fresh = await update;
    if (fresh) return fresh;
    if (request.mode === "navigate") {
      const shell = await cache.match("./index.html");
      if (shell) return shell;
    }
    throw new Error("Offline and not cached");
  })();
  // Keep the worker alive until the background refresh lands.
  event.waitUntil(response.then(() => update).catch(() => {}));
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // YGOPRODeck API: BYPASS the service worker entirely. Search,
  // prices and the live banlist must never be served past the app's
  // own TTL caches (ygo-api-cache-v1 / ygo-banlist-v1 in
  // localStorage), so these requests go straight to the network
  // and fail honestly when offline.
  if (url.hostname === "db.ygoprodeck.com") return;

  if (url.hostname === "images.ygoprodeck.com") {
    event.respondWith(artResponse(request));
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(shellResponse(event));
  }
  // Any other cross-origin request: not intercepted.
});
