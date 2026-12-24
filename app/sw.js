// שומר את האפליקציה בטלפון, אבל תמיד מעדיף את הגרסה החדשה מהרשת
const BOX = 'mmh-app-1', KEEP = [BOX, 'mmh-heads', 'mmh-fonts'], SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mmh-') && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    return e.respondWith(caches.open('mmh-fonts').then(async c => { const hit = await c.match(r); if (hit) return hit; const x = await fetch(r); if (x.ok || x.type === 'opaque') c.put(r, x.clone()); return x; }));
  }
  if (u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  if (r.mode === 'navigate') {
    return e.respondWith((async () => {
      const c = await caches.open(BOX), old = await c.match('./');
      const net = fetch(new Request('./', { cache: 'no-cache' })).then(x => { if (x.ok) c.put('./', x.clone()); return x.ok ? x : Promise.reject(x.status); });
      if (!old) return net;
      return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(ok, 3500, old))]);   // רשת איטית: פותחים את מה שיש
    })());
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
