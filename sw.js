/* PhysCraft: multi-page offline application. Increment VERSION for app updates. */
const VERSION = 'v1.2';
const CACHE = 'physcraft-' + VERSION;
const SHELL = [
  './', 'index.html', 'solid-state.html', 'thermal.html',
  'materials-science.html', 'materials-characterisation.html',
  'assets/catalog.css', 'assets/common.css', 'assets/common.js',
  'assets/lab.css', 'assets/lab.js', 'assets/models.js',
  'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
  'icon-maskable-512.png', 'apple-touch-icon.png'
];
const EXPERIMENTS = [
  'hall_effect.html', 'e_k_silicon.html', 'four_probe_band_gap.html',
  'photoconductivity.html', 'stefan.html', 'dynamic_thermal.html',
  'blackbody.html', 'dsc.html', 'dielectric_curie_weiss.html', 'bh_curve.html',
  'quincke.html', 'dielectric_liquids.html', 'xrd.html',
  'williamson_hall.html', 'tauc.html', 'zeeman.html'
];
const absolute = file => new URL(file, self.registration.scope).href;
const freshRequest = file => new Request(absolute(file), { cache: 'reload' });
const allowed = new Set([...SHELL, ...EXPERIMENTS].map(absolute));

// A failed experiment download must not prevent installation of the shell.
async function saveExperiments(cache) {
  await Promise.all(EXPERIMENTS.map(async file => {
    if (!(await cache.match(absolute(file)))) {
      try { await cache.add(freshRequest(file)); } catch (_) { /* retry later */ }
    }
  }));
  const saved = await Promise.all(EXPERIMENTS.map(file => cache.match(absolute(file))));
  return saved.filter(Boolean).length;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(freshRequest));
    await saveExperiments(cache);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('physcraft-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// The page requests a retry and receives the actual number of saved experiments.
self.addEventListener('message', event => {
  if (!event.data || event.data.type !== 'cache-experiments') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const count = await saveExperiments(cache);
    if (event.ports[0]) event.ports[0].postMessage({ count, total: EXPERIMENTS.length });
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = ''; url.hash = '';
  if (!allowed.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Every experiment has its own HTML document. Never substitute the home page.
    const cached = await cache.match(url.href);
    if (cached) return cached;
    try {
      const response = await fetch(req);
      if (response.ok) {
        try { await cache.put(url.href, response.clone()); } catch (_) { /* quota or cache error */ }
      }
      return response;
    } catch (_) {
      if (req.mode === 'navigate') {
        return new Response('This page has not been saved for offline use. Reconnect and try again.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
      return Response.error();
    }
  })());
});
