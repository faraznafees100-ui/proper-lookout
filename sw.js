// Proper Look-out offline support. Pages: network first (so updates arrive), cached copy when offline.
const CACHE = 'plo-5337973d72dd';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
const PICS = ["./pics/fitz-1.webp","./pics/ever-1.webp","./pics/ever-2.webp","./pics/mccain-1.webp","./pics/solong-1.webp","./pics/doria-1.webp","./pics/ingstad-1.webp","./pics/ingstad-3.webp","./pics/florida-1.webp","./pics/busan-1.webp","./pics/bridge-lights.webp","./pics/bridge-identify.webp","./pics/bridge-sounds.webp","./pics/bridge-radar.webp","./pics/bridge-buoyage.webp","./pics/bridge-flags.webp","./pics/bridge-cbt.webp","./pics/bridge-bank.webp","./pics/bridge-cases.webp","./pics/bridge-ecdis.webp","./pics/bridge-logbook.webp","./pics/bridge-conn.webp","./pics/bridge-plan.webp","./pics/bridge-plot.webp","./pics/nav-home.webp","./pics/nav-rules.webp","./pics/nav-lights.webp","./pics/nav-identify.webp","./pics/nav-sounds.webp","./pics/nav-situations.webp","./pics/nav-buoyage.webp","./pics/nav-flags.webp","./pics/nav-cbt.webp","./pics/nav-bank.webp","./pics/nav-cases.webp","./pics/nav-games.webp","./pics/nav-track-sem.webp","./pics/nav-track-plc.webp","./pics/nav-track-o2.webp","./pics/nav-track-oc.webp","./pics/nav-track-om.webp","./pics/nav-review.webp","./pics/nav-ref.webp","./pics/nav-coach.webp","./pics/nav-licence.webp","./pics/nav-prefs.webp","./pics/nav-ships.webp","./pics/nav-listen.webp","./pics/nav-ask.webp","./pics/nav-sim2d.webp","./pics/nav-sim3d.webp","./pics/nav-plot.webp"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => Promise.all(PICS.map(u => c.add(u).catch(() => null))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('plo-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (/.mp4$/.test(u.pathname)) return;   // the opening film streams from the network (video needs range requests)
  if (r.mode === 'navigate') {
    const home = u.pathname.endsWith('/') || u.pathname.endsWith('/index.html');
    e.respondWith(fetch(r).then(res => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(home ? './index.html' : r, copy)); } return res; })
      .catch(() => (home ? Promise.resolve(null) : caches.match(r, {ignoreSearch: true})).then(m => m || caches.match('./index.html')).then(m => m || caches.match('./'))));
    return;
  }
  if (u.origin === location.origin || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; })));
  }
});
