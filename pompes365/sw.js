/* Hors connexion : la page s'ouvre toujours. Le compteur (lourd) est gardé la première fois qu'on filme. Changer un fichier ? Augmenter V. */
const V = 'pompes365-3', BASE = ['./', 'index.html', 'style.css', 'calculs.js', 'duo.js', 'camera.js', 'rappel.js', 'app.js', 'manifest.webmanifest', 'police/archivo.woff2', 'icone.svg', 'icone-192.png'], LOURD = 'pompes365-compteur-1';
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('pompes365-') && k !== V && k !== LOURD).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return; const lib = u.pathname.includes('/lib/'), garde = r => { if (r.ok && r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(lib ? LOURD : V).then(k => k.put(e.request, c)).catch(() => { })) } return r };
  e.respondWith(lib ? caches.match(e.request).then(r => r || fetch(e.request).then(garde)) : fetch(e.request).then(garde).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
/* le rappel : le signal arrive vide, le message s'écrit ici. Jour n, n pompes. */
const auj = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
self.addEventListener('push', e => e.waitUntil((async () => {
  let x = null; try { x = await (await (await caches.open('rappel365')).match('/rappel-etat')).json() } catch { } const j = auj(), n = x ? Math.round((Date.parse(j) - Date.parse(x.debut)) / 864e5) + 1 : 0, r = x ? n - (x.jour === j ? x.fait : 0) : 0, p = k => k + ' pompe' + (k > 1 ? 's' : '');
  return self.registration.showNotification(n >= 1 && n <= 365 ? r > 0 ? `Jour ${n} : ${p(r)} à faire` : `Jour ${n} : c’est fait` : '365 pompes', { body: r > 0 && n >= 1 ? x.ami ? `Filme-toi, ${x.ami} attend ta vidéo.` : 'Filme-toi avant ce soir.' : 'Ouvre le site pour voir le registre.', icon: 'icone-192.png', badge: 'icone-192.png', tag: 'rappel', renotify: true, lang: 'fr' });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : clients.openWindow('./'))) });
