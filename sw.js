/**
 * Modern Physics 2027 Service Worker
 * Offline Classroom Cache & Rapid Asset Loading
 */

const CACHE_NAME = 'mp-core-v2027.3';
const ASSETS_TO_CACHE = [
  'index.html',
  'core/css/theme.css',
  'core/engine/constants.js',
  'core/engine/sound-fx.js',
  'core/engine/telemetry-bridge.js',
  'core/engine/oscilloscope.js',
  'core/js/lab-shell.js',
  'core/js/command-palette.js',
  'core/js/ai-copilot.js',
  'assessment/worksheets.html',
  'assessment/quizzes.html',
  'assessment/gradebook.html',
  'data/catalog.json',
  'labs/xr/index.html'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => {
      return res || fetch(e.request);
    })
  );
});

