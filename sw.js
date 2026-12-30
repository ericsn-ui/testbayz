/* Service Worker: caches the Testbayz app shell for offline use */
const CACHE = 'testbayz-v19';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './fonts/michroma-400.woff2',
  './fonts/outfit-400.woff2',
  './fonts/outfit-500.woff2',
  './css/fonts.css',
  './css/base.css',
  './css/layout.css',
  './css/home.css',
  './css/tests.css',
  './css/keyboard.css',
  './css/report.css',
  './css/call-used.css',
  './css/content-footer.css',
  './js/main.js',
  './js/content.js',
  './js/tools.js',
  './js/state.js',
  './js/ui.js',
  './js/history.js',
  './js/evidence.js',
  './js/footer.js',
  './js/tests/index.js',
  './js/tests/keyboard.js',
  './js/tests/keyboard-sounds.js',
  './js/tests/mouse.js',
  './js/tests/mic.js',
  './js/tests/speaker.js',
  './js/tests/webcam.js',
  './js/tests/pixel.js',
  './js/tests/touch.js',
  './js/tests/gamepad.js',
  './js/tests/gamepad-svg.js',
  './js/tests/tone.js',
  './js/tests/screen.js',
  './js/tests/speed.js',
  './js/pages/home.js',
  './js/pages/tool-page.js',
  './js/pages/guided-report.js',
  './js/pages/call-check.js',
  './js/pages/used-check.js',
  './js/pages/info-pages.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* Never intercept external speed test requests */
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
