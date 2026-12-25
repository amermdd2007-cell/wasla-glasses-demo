// Built by tools/build.py from tools/sw.js. Edit it there.
// Online: pages always come fresh from the network, so an update shows at once.
// Offline: the last complete set of files is used.
const BUILD = 'b30a364181';
const FILES = ["./", "index.html", "shop.html", "icon.svg", "manifest.webmanifest", "css/base.css?v=b30a364181", "css/mirror.css?v=b30a364181", "css/shop.css?v=b30a364181", "mirror.js?v=b30a364181", "shop.js?v=b30a364181", "frames/pack.js?v=b30a364181"];
const SITE = `site-${BUILD}`;
const FAR = 'far-1';          // face reader and fonts; their addresses carry a version
const HOSTS = ['cdn.jsdelivr.net', 'storage.googleapis.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(SITE);
  await Promise.all(FILES.map(async (f) => {
    const r = await fetch(f, { cache: 'reload' });
    if (!r.ok) throw new Error(f);
    // a half-published update must not be kept
    if (f.endsWith('.html') && !(await r.clone().text()).includes(BUILD)) throw new Error(`${f} is from another build`);
    await c.put(f, r);
  }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== SITE && k !== FAR) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.keep)) return;
  e.waitUntil((async () => {
    const c = await caches.open(FAR);
    await Promise.all(e.data.keep.map(async (u) => {
      if (!HOSTS.includes(new URL(u).hostname) || await c.match(u)) return;
      const r = await fetch(u);
      if (r.ok) await c.put(u, r);
    }).map((p) => p.catch(() => {})));
  })());
});

async function page(req) {
  const name = new URL(req.url).pathname.endsWith('/shop.html') ? 'shop.html' : 'index.html';
  const kept = () => caches.match(name, { cacheName: SITE });
  try {
    return await fetch(req.url, { cache: 'no-cache', signal: AbortSignal.timeout(5000) });
  } catch (err) {
    const r = await kept();
    if (r) return r;
    throw err;
  }
}

async function far(req) {
  const c = await caches.open(FAR);
  const hit = await c.match(req.url);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) c.put(req.url, r.clone()).catch(() => {});
  return r;
}

async function own(req) {
  const hit = await caches.match(req, { cacheName: SITE });
  if (hit && new URL(req.url).search) return hit;     // ?v= addresses never change
  try {
    return await fetch(req);
  } catch (err) {
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const { request: req } = e;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (HOSTS.includes(u.hostname)) e.respondWith(far(req));
  else if (u.origin === location.origin) e.respondWith(req.mode === 'navigate' ? page(req) : own(req));
});
