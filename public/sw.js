/* Murray's Game - offline support.
 *
 * After one visit the whole app is on the device, so a pass-one-phone game
 * works with no connection at all (a cabin, a campsite, a flight).
 *
 * - Page loads go to the network first, so a new release shows up straight
 *   away; the cached copy is only the fallback when offline.
 * - Everything else of ours is content-hashed or versioned by this cache's
 *   name, so it is served from the cache.
 * - The two placeholders below are filled in by the build (vite.config.js).
 */
const VERSION = "__VERSION__";
const FILES = __PRECACHE__;
const CACHE = "mrysg-" + VERSION, FONTS = "mrysg-fonts";
const FONT_CSS = "https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;600;800&family=Space+Mono:wght@400;700&display=swap";
const isFont = (url) => url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";

// Best effort: fetch the font stylesheet and the latin font files it names.
async function cacheFonts() {
  try {
    const cache = await caches.open(FONTS);
    const res = await fetch(FONT_CSS);
    if (!res.ok) return;
    await cache.put(FONT_CSS, res.clone());
    const css = await res.text();
    const urls = [];
    for (const block of css.split("/*").slice(1)) {
      if (!/^\s*latin(-ext)?\s*\*\//.test(block)) continue;
      const m = block.match(/url\((https:[^)]+)\)/);
      if (m) urls.push(m[1]);
    }
    await Promise.all(urls.map((u) => cache.match(u).then((hit) => hit || fetch(u).then((r) => r.ok && cache.put(u, r)))));
  } catch {}
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((f) => new URL(f, self.registration.scope).href));
    cacheFonts(); // not awaited: fonts must never block the install
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("mrysg-") && k !== CACHE && k !== FONTS) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const ours = url.origin === self.location.origin && url.href.startsWith(self.registration.scope);
  if (!ours && !isFont(url)) return; // everything else (the broker, TURN) is untouched

  if (req.mode === "navigate") {
    // Network first; offline, fall back to the cached page (room links included).
    e.respondWith(fetch(req).catch(async () => (await caches.match(self.registration.scope)) || Response.error()));
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok || res.type === "opaque") {
      const cache = await caches.open(isFont(url) ? FONTS : CACHE);
      cache.put(req, res.clone()).catch(() => {});
    }
    return res;
  })());
});
