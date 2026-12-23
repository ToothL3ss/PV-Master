/* PV Master service worker.
   Bump VERSION whenever you upload a new index.html so installed phones pick up the update. */
const VERSION = 'v1';
const SHELL = 'pv-master-shell-' + VERSION, VENDOR = 'pv-master-vendor-' + VERSION, TILES = 'pv-master-tiles-v1';
const PRECACHE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-192.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(PRECACHE))); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pv-master-') && ![SHELL, VENDOR, TILES].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

const ok = r => r && (r.ok || r.type === 'opaque');
async function networkFirst(req) {
  const cache = await caches.open(SHELL);
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
    const res = await fetch(req, { signal: ctl.signal }); clearTimeout(t);
    if (ok(res)) cache.put('./index.html', res.clone());
    return res;
  } catch (_) {
    return (await cache.match(req, { ignoreSearch: true })) || (await cache.match('./index.html')) || Response.error();
  }
}
async function staleWhileRevalidate(req, name) {
  const cache = await caches.open(name), hit = await cache.match(req);
  const net = fetch(req).then(res => { if (ok(res)) cache.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || Response.error();
}
async function cacheFirstTrim(req, name, max) {
  const cache = await caches.open(name), hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (ok(res)) { cache.put(req, res.clone()); cache.keys().then(ks => { if (ks.length > max) cache.delete(ks[0]); }); }
    return res;
  } catch (_) { return Response.error(); }
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' && url.origin === location.origin) return e.respondWith(networkFirst(req));
  if (url.origin === location.origin) return e.respondWith(staleWhileRevalidate(req, SHELL));
  if (url.hostname === 'unpkg.com') return e.respondWith(staleWhileRevalidate(req, VENDOR));          /* Leaflet map library */
  if (url.hostname.endsWith('tile.openstreetmap.org')) return e.respondWith(cacheFirstTrim(req, TILES, 300)); /* map tiles you have viewed */
  /* everything else (address search, location lookup) goes straight to the network */
});
