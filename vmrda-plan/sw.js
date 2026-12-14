/* Offline for the VMR Plan Reader.
 *
 * The reader's readers are on phones, often on a patchy connection, sometimes
 * standing on the land they are asking about. The page is one HTML file and a
 * pile of static assets, so it can work offline honestly: what you have looked
 * at once, you keep.
 *
 * Rules, in order of how much they matter:
 *   index.html     network first. A stale plan reader is worse than a slow one,
 *                  because the numbers and the wording are the product.
 *   tiles          cache first, capped. 8,134 tiles exist and nobody needs all
 *                  of them; you keep the ones you actually looked at.
 *   everything else stale while revalidate, so the sheet, the places and the
 *                  schedule open instantly and refresh behind you.
 *
 * Nothing here is written by the page and nothing leaves the device.
 */
const BUILD = "92afdf8455";
const SHELL_CACHE = "vmr-shell-" + BUILD;
const TILE_CACHE = "vmr-tiles-v1";
const ASSET_CACHE = "vmr-assets-" + BUILD;
const TILE_CAP = 1400;

/* Small, and needed before anything can be answered. The sheet images and the
 * traced polygons are deliberately not here: they are megabytes each, and the
 * runtime cache picks them up the moment they are actually used. */
const SHELL = ["./", "./index.html", "./places.json", "./rules.json",
               "./locality_layer.json", "./tanks_all.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL_CACHE)
    .then((c) => c.addAll(SHELL))
    .then(() => self.skipWaiting())
    .catch(() => self.skipWaiting()));     /* a failed precache must not block */
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((k) => k.startsWith("vmr-") && k !== SHELL_CACHE &&
                       k !== ASSET_CACHE && k !== TILE_CACHE)
        .map((k) => caches.delete(k))
  )).then(() => self.clients.claim()));
});

async function trim(cache, cap) {
  const keys = await cache.keys();
  if (keys.length <= cap) return;
  /* keys() is insertion ordered, so the front is the oldest thing kept. */
  for (let i = 0; i < keys.length - cap; i++) await cache.delete(keys[i]);
}

async function tileFirst(req) {
  const cache = await caches.open(TILE_CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) { await cache.put(req, res.clone()); trim(cache, TILE_CAP); }
  return res;
}

/* A directory URL can receive an empty 200 from an edge cache. Validate
 * navigation responses before caching, then try the explicit HTML file. */
async function validPage(res) {
  if (!res || !res.ok) return false;
  const text = await res.clone().text();
  return /<html[\s>]/i.test(text) && /id=["']cv["']/i.test(text);
}
async function freshFirst(req) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await fetch(req, { cache: "no-cache" });
    if (await validPage(res)) {
      await cache.put(req, res.clone()).catch(() => {});
      return res;
    }
  } catch (err) { /* Fall back to another response. */ }
  const url = new URL(req.url);
  if (url.pathname.endsWith("/")) {
    url.pathname += "index.html";
    try {
      const res = await fetch(url.href, { cache: "reload" });
      if (await validPage(res)) {
        await cache.put(req, res.clone()).catch(() => {});
        await cache.put("./index.html", res.clone()).catch(() => {});
        return res;
      }
    } catch (err) { /* Fall back to another response. */ }
  }
  for (const key of [req, "./index.html"]) {
    const hit = await cache.match(key);
    if (await validPage(hit)) return hit;
  }
  return new Response(
    '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width">' +
    '<title>VMR Plan Reader</title><body style="background:#10212b;color:#eff6f7;font:18px system-ui;padding:10vh 8vw">' +
    '<h1>VMR Plan Reader</h1><p>The reader could not be loaded. Please reconnect and try again.</p>' +
    '<p><a style="color:#a4ebd4" href="index.html">Open the reader</a></p></body></html>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

async function cacheThenUpdate(req) {
  const cache = await caches.open(ASSET_CACHE);
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => {
    if (res.ok) cache.put(req, res.clone());
    return res;
  }).catch(() => hit);
  return hit || net;
}

async function freshManifest(req) {
  const cache = await caches.open(ASSET_CACHE);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(req, { cache: "no-cache", signal: controller.signal });
    if (res.ok) {
      const data = await res.clone().json();
      if (data.name && Array.isArray(data.icons)) {
        await cache.put(req, res.clone()).catch(() => {});
        return res;
      }
    }
  } catch (error) { /* Use the previously working manifest offline. */ }
  finally { clearTimeout(timer); }
  return await cache.match(req) || new Response("Manifest unavailable", {status: 503});
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;          /* never touch anyone else's */
  if (url.pathname.endsWith("/release.json")) return;
  if (url.pathname.endsWith("/manifest.webmanifest")) {
    e.respondWith(freshManifest(req));
    return;
  }
  if (req.mode === "navigate" || url.pathname.endsWith("/index.html")) {
    e.respondWith(freshFirst(req));
  } else if (url.pathname.includes("/t/")) {
    e.respondWith(tileFirst(req));
  } else {
    e.respondWith(cacheThenUpdate(req));
  }
});
