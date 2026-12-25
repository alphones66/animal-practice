const CACHE = 'animal-pages-v4';
const FILES = [
  './',
  'index.html',
  'animal-manifest.json',
  'music.js',
  'animal3d.js?v=1',
  'animal3d-zoo.js?v=1',
  'three-0.160.module.min.js',
  'animal-icon-180.png',
  'animal-icon-192.png',
  'animal-icon-512.png',
  'img/giraffe.svg',
  'img/monkey.svg',
  'img/mouse.svg',
  'img/owl.svg',
  'img/elephant.svg',
  'img/rabbit.svg',
  'img/turtle.svg',
  'img/hedgehog.svg',
  'img/peacock.svg',
  'img/zebra.svg',
  'img/penguin.svg',
  'img/panda.svg',
  'img/hippo.svg',
  'img/frog.svg',
  'img/crocodile.svg',
  'img/magpie.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith('animal-pages-') && key !== CACHE)
        .map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (/\/three-[\w.]+\.module\.min\.js$/.test(url.pathname)) { event.respondWith(bigFile(event.request)); return; }   // 3D 引擎很大又不會變：先用存好的

  event.respondWith(
    fetch(event.request, { cache: 'no-cache' }).then(response => {   // 每次都向伺服器確認有沒有新版，不用瀏覽器快取的舊檔
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
      }
      return response;
    }).catch(async () =>
      (await caches.match(event.request)) ||
      (await caches.match(event.request, { ignoreSearch: true })) ||
      Response.error()
    )
  );
});

async function bigFile(req) {
  const hit = await caches.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (!res.ok || res.redirected) return res;
  const body = await res.arrayBuffer(), init = { status: 200, headers: { 'Content-Type': 'text/javascript' } };   // 整份讀完再存，不會卡住
  try { await (await caches.open(CACHE)).put(req, new Response(body, init)); } catch (_) {}
  return new Response(body, init);
}
