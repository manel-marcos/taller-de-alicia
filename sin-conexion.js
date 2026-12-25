/* Permite abrir el juego sin conexión. Siempre prefiere la versión de la red; la copia solo se usa si falla. */
const CAJA = 'taller-alicia-3';
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('taller-alicia-') && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, h = new URL(q.url).hostname; if (q.method !== 'GET' || (h !== location.hostname && !/^fonts\.(googleapis|gstatic)\.com$/.test(h))) return;
  e.respondWith((async () => {
    const c = await caches.open(CAJA), g = await c.match(q, { ignoreSearch: h === location.hostname });
    const red = fetch(q).then(r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); e.waitUntil(c.put(q, k).catch(() => {})); } return r; });
    if (!g) return red;
    const r = await Promise.race([red.catch(() => null), new Promise(s => setTimeout(s, 3000))]);
    return r && (r.ok || r.type === 'opaque') ? r : g;
  })());
});
