/**
 * Modern Physics 2027 Service Worker
 * Offline Classroom Cache & Rapid Asset Loading
 */

const CACHE_NAME = 'mp-core-v2027.5';
const ASSETS_TO_CACHE = [
  'index.html',
  'manifest.json',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/apple-touch-icon.png',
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
  'labs/xr/index.html',
  'labs/webar-book/index.html',
  'targets/ch01/target_ch01_fig01_michelson_morley.png',
  'targets/ch02/target_ch02_fig01_blackbody_curves.png',
  'targets/ch03/target_ch03_fig01_rutherford_scattering.png',
  'targets/ch04/target_ch04_fig01_quantum_tunneling.png',
  'targets/ch05/target_ch05_fig01_stern_gerlach.png',
  'targets/ch06/target_ch06_fig01_band_theory.png',
  'targets/ch07/target_ch07_fig01_binding_energy_curve.png',
  'targets/ch08/target_ch08_fig01_bloch_sphere.png'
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
