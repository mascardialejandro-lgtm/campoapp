/* Trabajos de campo v21: la app se guarda en el celular y abre al instante, con o sin señal.
   Se actualiza sola en segundo plano: la versión nueva aparece la próxima vez que se abre.
   Los datos van siempre al servidor (la app los guarda en el celular y los envía cuando hay señal). */
const V = 'tc-v21b';
const ASSETS = ['./', 'index.html', 'manifest.json', 'icon-v2-192.png', 'icon-v2-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  // primero la copia guardada (abre al instante); en paralelo se baja la nueva para la próxima vez
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' ? await c.match('index.html') : null);
    const net = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Sin conexión', { status: 503 });
  }));
});
