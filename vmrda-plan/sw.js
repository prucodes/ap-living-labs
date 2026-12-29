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
 *   3D modules     exact release URL, fetched once and kept for offline use.
 *   everything else stale while revalidate, so the sheet, the places and the
 *                  schedule open instantly and refresh behind you.
 *
 * Nothing here is written by the page and nothing leaves the device.
 */
const BUILD = "1c1c5611b1";
const SHELL_CACHE = "vmr-shell-" + BUILD;
const TILE_CACHE = "vmr-tiles-v1";
const ASSET_CACHE = "vmr-assets-" + BUILD;
const TILE_CAP = 1400;

const SHELL = ["./places.json", "./rules.json", "./locality_layer.json", "./tanks_all.json"];
const openCache = name => caches.open(name).catch(() => null);
const match = (cache, req) => cache?.match(req).catch(() => null);

/* Registration happens after the first map has loaded. Seed only images that
 * are already in the HTTP cache, without downloading the other plan. */
async function keepFirstMap() {
  const cache = await openCache(ASSET_CACHE);
  if (!cache) return;
  await Promise.allSettled(["final-overview.jpg", "draft-overview.jpg",
                             "final_plan.jpg", "final_zones.png", "plan.jpg",
                             "zones.png", "basemap.jpg"].map(async file => {
    const res = await fetch(file, {mode: "same-origin", cache: "only-if-cached"});
    if (res.ok && res.headers.get("Content-Type")?.startsWith("image/")) {
      await cache.put(file, res);
    }
  }));
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await openCache(SHELL_CACHE);
    if (cache) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const [page] = await Promise.allSettled([
        freshFirst(new Request(new URL("./index.html", location.href))),
        keepFirstMap(),
        ...SHELL.map(file => cache.add(new Request(new URL(file, location.href),
          {signal: controller.signal})))
      ]);
      clearTimeout(timer);
      // A disconnected upgrade must not evict a working offline reader.
      if (self.registration.active && !page.value?.ok) throw Error("Reader update unavailable");
    }
    await self.skipWaiting();
  })());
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

async function tileFirst(e) {
  const req = e.request;
  const cache = await openCache(TILE_CACHE);
  const hit = await match(cache, req);
  if (hit) return hit;
  const res = await fetch(req);
  if (cache && res.ok) e.waitUntil(cache.put(req, res.clone())
    .then(() => trim(cache, TILE_CAP)).catch(() => {}));
  return res;
}

/* A directory URL can receive an empty 200 from an edge cache. Validate
 * navigation responses before caching, then try the explicit HTML file. */
async function validPage(res, progress) {
  if (!res || !res.ok) return false;
  const reader = res.clone().body?.getReader();
  if (!reader) return false;
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    progress?.();
    text += decoder.decode(value, {stream: true});
  }
  text += decoder.decode();
  return /<html[\s>]/i.test(text) && /id=["']cv["']/i.test(text) && /<\/html>\s*$/i.test(text);
}

/* Include response-body validation in the deadline. A slow download that is
 * making progress gets more time than an edge that has gone silent. */
async function networkPage(req, cacheMode, idleMs = 6000) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const limit = setTimeout(abort, 45000);
  let idle;
  const progress = () => {clearTimeout(idle); idle = setTimeout(abort, idleMs)};
  progress();
  try {
    const res = await fetch(req, {cache: cacheMode, signal: controller.signal});
    if (await validPage(res, progress)) return res;
  } catch (err) { /* Try the cached page or the explicit file. */ }
  finally {clearTimeout(idle); clearTimeout(limit)}
}
async function freshFirst(req) {
  const cache = await openCache(SHELL_CACHE);
  const url = new URL(req.url);
  const directory = url.pathname.endsWith("/");
  let res = await networkPage(req, "no-cache");
  if (!res && directory) {
    url.pathname += "index.html";
    res = await networkPage(url.href, "reload", 3500);
  }
  if (res) {
    if (cache) await cache.put("./index.html", res.clone()).catch(() => {});
    return res;
  }
  const hit = await match(cache, "./index.html");
  if (hit && await validPage(hit).catch(() => false)) return hit;
  return new Response(
    '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width">' +
    '<title>VMR Plan Reader</title><body style="background:#10212b;color:#eff6f7;font:18px system-ui;padding:10vh 8vw">' +
    '<h1>VMR Plan Reader</h1><p>The reader could not be loaded. Please reconnect and try again.</p>' +
    '<p><a style="color:#a4ebd4" href="index.html">Open the reader</a></p></body></html>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

async function cacheThenUpdate(e, url) {
  const req = e.request;
  const cache = await openCache(ASSET_CACHE);
  let hit = await match(cache, req);
  if (!hit && SHELL.some(file => url.href === new URL(file, location.href).href)) {
    hit = await match(await openCache(SHELL_CACHE), req);
  }
  /* Module URLs include the release, including dynamic imports. Never match
   * another release. Revalidate legacy unversioned URLs on a cache miss. */
  const module = url.pathname.endsWith(".js") && url.pathname.includes("/works/");
  if (hit && module && url.searchParams.has("v")) return hit;
  const net = fetch(req, module ? {cache: "no-cache"} : {});
  if (cache) e.waitUntil(net.then(res => {
    if (!res.ok || res.headers.get("Content-Length") === "0") return;
    if (module && !/javascript/i.test(res.headers.get("Content-Type") || "")) return;
    return cache.put(req, res.clone());
  }).catch(() => {}));
  if (module && hit) return net.then(res => res.ok ? res : hit, () => hit);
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
    e.respondWith(tileFirst(e));
  } else {
    e.respondWith(cacheThenUpdate(e, url));
  }
});
