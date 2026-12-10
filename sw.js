/* 离线缓存：首次联网加载后，断网也能完整使用 */
var CACHE = 'yepai-v11';
var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/css/app.css',
  './assets/js/icons.js',
  './assets/js/data/cards.js',
  './assets/js/data/r-major.js',
  './assets/js/data/r-wands.js',
  './assets/js/data/r-cups.js',
  './assets/js/data/r-swords.js',
  './assets/js/data/r-pents.js',
  './assets/js/data/readings.js',
  './assets/js/faces.js',
  './assets/js/customfaces.js',
  './assets/js/store.js',
  './assets/js/spreads.js',
  './assets/js/draw.js',
  './assets/js/app.js',
  /* 韦特原版牌面 78 张（公版图片） */
  './assets/img/waite/a00.jpg','./assets/img/waite/a01.jpg','./assets/img/waite/a02.jpg','./assets/img/waite/a03.jpg','./assets/img/waite/a04.jpg','./assets/img/waite/a05.jpg','./assets/img/waite/a06.jpg','./assets/img/waite/a07.jpg','./assets/img/waite/a08.jpg','./assets/img/waite/a09.jpg','./assets/img/waite/a10.jpg','./assets/img/waite/a11.jpg','./assets/img/waite/a12.jpg','./assets/img/waite/a13.jpg','./assets/img/waite/a14.jpg','./assets/img/waite/a15.jpg','./assets/img/waite/a16.jpg','./assets/img/waite/a17.jpg','./assets/img/waite/a18.jpg','./assets/img/waite/a19.jpg','./assets/img/waite/a20.jpg','./assets/img/waite/a21.jpg',
  './assets/img/waite/w01.jpg','./assets/img/waite/w02.jpg','./assets/img/waite/w03.jpg','./assets/img/waite/w04.jpg','./assets/img/waite/w05.jpg','./assets/img/waite/w06.jpg','./assets/img/waite/w07.jpg','./assets/img/waite/w08.jpg','./assets/img/waite/w09.jpg','./assets/img/waite/w10.jpg','./assets/img/waite/w11.jpg','./assets/img/waite/w12.jpg','./assets/img/waite/w13.jpg','./assets/img/waite/w14.jpg',
  './assets/img/waite/c01.jpg','./assets/img/waite/c02.jpg','./assets/img/waite/c03.jpg','./assets/img/waite/c04.jpg','./assets/img/waite/c05.jpg','./assets/img/waite/c06.jpg','./assets/img/waite/c07.jpg','./assets/img/waite/c08.jpg','./assets/img/waite/c09.jpg','./assets/img/waite/c10.jpg','./assets/img/waite/c11.jpg','./assets/img/waite/c12.jpg','./assets/img/waite/c13.jpg','./assets/img/waite/c14.jpg',
  './assets/img/waite/s01.jpg','./assets/img/waite/s02.jpg','./assets/img/waite/s03.jpg','./assets/img/waite/s04.jpg','./assets/img/waite/s05.jpg','./assets/img/waite/s06.jpg','./assets/img/waite/s07.jpg','./assets/img/waite/s08.jpg','./assets/img/waite/s09.jpg','./assets/img/waite/s10.jpg','./assets/img/waite/s11.jpg','./assets/img/waite/s12.jpg','./assets/img/waite/s13.jpg','./assets/img/waite/s14.jpg',
  './assets/img/waite/p01.jpg','./assets/img/waite/p02.jpg','./assets/img/waite/p03.jpg','./assets/img/waite/p04.jpg','./assets/img/waite/p05.jpg','./assets/img/waite/p06.jpg','./assets/img/waite/p07.jpg','./assets/img/waite/p08.jpg','./assets/img/waite/p09.jpg','./assets/img/waite/p10.jpg','./assets/img/waite/p11.jpg','./assets/img/waite/p12.jpg','./assets/img/waite/p13.jpg','./assets/img/waite/p14.jpg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () {
        if (e.request.mode === 'navigate') return caches.match('./index.html');
      });
    })
  );
});
