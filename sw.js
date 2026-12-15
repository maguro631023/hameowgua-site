/* 哈喵呱 Service Worker — 版本 2.12 */
const VERSION = '2.12';
const CACHE = 'hameowgua-' + VERSION;
const CORE = ['./', 'index.html', 'propfirm.html', 'courses.html', 'contact.html', 'manifest.webmanifest',
  'assets/style.css?v=' + VERSION, 'assets/site.js?v=' + VERSION, 'config.js?v=' + VERSION, 'assets/preview.js?v=' + VERSION,
  'assets/propfirm.css?v=' + VERSION, 'assets/propfirm.js?v=' + VERSION,
  'assets/hero-photo.css?v=' + VERSION, 'assets/welcome-sign.css?v=' + VERSION,
  'assets/img/brand-1.png?v=' + VERSION, 'assets/img/qr.svg',
  ...['favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'maskable-512.png']
    .map(name => 'assets/icons/' + name + '?v=' + VERSION)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hameowgua-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;               // 外部資源（Botpress、Drive、字型）不攔截
  // Keep native Range requests and partial video responses out of the offline shell.
  if (req.headers.has('range') || req.destination === 'video' || url.pathname.endsWith('.mp4')) return;
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('.html');
  const isVersion = url.pathname.endsWith('version.json');
  if (isVersion) return;                                     // 版本檔一律走網路
  if (url.pathname.endsWith('/manifest.webmanifest')) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(req, { cache: 'no-cache' });
        if (response.ok) await cache.put(req, response.clone());
        return response;
      } catch (err) {
        const cached = await cache.match(req);
        if (cached) return cached;
        throw err;
      }
    })());
    return;
  }
  if (isPage) {                                              // 頁面：網路優先，離線時用快取
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {   // 靜態資源：快取優先
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  })));
});
