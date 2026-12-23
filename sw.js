const CACHE_NAME = 'smart-worker-pro-v172';
const CORE_ASSETS = [
  './',
  './index.html',
  './index.html?source=pwa',
  './style.css?v=172',
  './core.js?v=172',
  './pdf_calc.js?v=172',
  './aluminium.js?v=172',
  './upvc.js?v=172',
  './ss_railing.js?v=172',
  './studio2d.js?v=172',
  './optimizers.js?v=172',
  './billing.js?v=172',
  './manifest.json',
  './logo.png?v=34',
  './logo.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js'
];

self.addEventListener('install', function(event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(CORE_ASSETS).catch(function() {});
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.map(function(key) {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(event) {
  if (event.request.method !== 'GET') return;
  const reqUrl = event.request.url;
  if (
    reqUrl.includes('firestore.googleapis.com') ||
    reqUrl.includes('firebaseio.com') ||
    reqUrl.includes('script.google.com') ||
    reqUrl.includes('admin.html')
  ) {
    return;
  }
  event.respondWith(
    fetch(event.request).then(function(netResp) {
      if (netResp && netResp.status === 200) {
        const respClone = netResp.clone();
        caches.open(CACHE_NAME).then(function(cache) {
          cache.put(event.request, respClone);
        });
      }
      return netResp;
    }).catch(function() {
      return caches.match(event.request, { ignoreSearch: true }).then(function(cached) {
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html', { ignoreSearch: true }) || caches.match('./');
        }
        return Response.error();
      });
    })
  );
});
