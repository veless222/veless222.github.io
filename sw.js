/* Nordicore vitrine — cache-first static SW (no runtime tracking). */
/* eslint-disable no-restricted-globals */
const CACHE = "nordicore-vitrine-v1";
const PRECACHE = [
  "./",
  "./index.html",
  "./styles.css",
  "./site-config.js",
  "./i18n.js",
  "./site-app.js",
  "./theme-boot.js",
  "./aurora-bg.js",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./404.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Don't cache Google Fonts / opaque cross-origin via this SW
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((resp) => {
        if (!resp || resp.status !== 200 || resp.type === "opaque") return resp;
        const copy = resp.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
        return resp;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
