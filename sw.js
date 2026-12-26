// Offline support. Network first, so updates show straight away, falling back
// to the stored copy when there's no connection.
// App files only: saved settings live in localStorage (js/store.js), never here.
const PREFIX = "morse-v";
const CACHE = PREFIX + "8"; // raise this number on every release

// Every file the app needs offline. Add new files here.
const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "js/audio.js",
  "js/config.js",
  "js/game.js",
  "js/keying.js",
  "js/main.js",
  "js/morse.js",
  "js/net.js",
  "js/playback.js",
  "js/scoring.js",
  "js/session.js",
  "js/state.js",
  "js/store.js",
  "js/tape.js",
  "js/tree.js",
  "js/ui.js",
  "js/words.js",
  "vendor/peerjs/peerjs.min.js",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  // "reload" skips the browser's own cache, so we never store an old copy.
  const files = SHELL.map((path) => new Request(path, { cache: "reload" }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(files)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  // Our other apps share this web address, so remove only THIS app's old caches.
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(respond(e, req));
});

async function respond(e, req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req, { cache: "no-cache" }); // always check for a newer copy
    if (res.status === 200) e.waitUntil(cache.put(req, res.clone()));
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true })
      || (req.mode === "navigate" && await cache.match("index.html"));
    if (hit) return hit;
    throw err;
  }
}
