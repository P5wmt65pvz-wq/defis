/* Hors connexion : la page s'ouvre toujours. Le compteur (lourd) est gardé la première fois qu'on filme. Changer un fichier ? Augmenter V. */
const V = 'pompes365-1', BASE = ['./', 'index.html', 'style.css', 'calculs.js', 'duo.js', 'camera.js', 'app.js', 'manifest.webmanifest', 'police/archivo.woff2', 'icone.svg', 'icone-192.png'], LOURD = 'pompes365-compteur-1';
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('pompes365-') && k !== V && k !== LOURD).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return; const lib = u.pathname.includes('/lib/'), garde = r => { if (r.ok && r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(lib ? LOURD : V).then(k => k.put(e.request, c)).catch(() => { })) } return r };
  e.respondWith(lib ? caches.match(e.request).then(r => r || fetch(e.request).then(garde)) : fetch(e.request).then(garde).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
