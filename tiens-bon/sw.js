/* Hors connexion : l’appli, les polices, les persos et la cour sont gardés dès la première visite ; les cartes et les paquets, au fur et à mesure qu’on les voit.
   Changer un fichier ? Augmenter V. La liste est vérifiée par outils/tiens-bon/essais/donnees.cjs. */
const V = 'tiens-bon-2', P = ['panda', 'tortue', 'fennec', 'mouton', 'chat', 'cerbere'];
const BASE = ['./', 'index.html', 'style.css', 'ciel.js', 'contenu.js', 'pictos.js', 'cartes-liste.js', 'donnees.js', 'monde.js', 'outils.js', 'cour.js', 'compagnon.js', 'partage.js', 'questions.js', 'cartes.js', 'amis.js', 'app.js', 'pages.js', 'mentions.html', 'manifest.webmanifest', 'lib/lean-qr-nano.mjs',
  'polices/bagel.woff2', 'polices/rubik.woff2', 'polices/ecole.woff2', 'images/icone-192.png', 'images/dos.webp', 'persos/vif/eclats.webp', 'persos/vif/panda-1d.webp',
  ...['rond', 'soleil', 'lune', 'morpion', 'coeur', 'batons', 'chat', 'fusee', 'etoile', 't-plein'].map(n => 'decor/' + n + '.webp'), ...P.flatMap(p => ['', '-joie', '-effort', '-compte'].map(h => 'persos/' + p + h + '.webp')), ...P.map(p => 'persos/vif/' + p + '-1.webp')];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('tiens-bon-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const image = /\.(webp|png|woff2)$/.test(u.pathname), garde = r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)) } return r };
  /* les images ne changent pas : le cache d’abord. Le reste : le réseau d’abord, le cache s’il n’y a pas de réseau. */
  e.respondWith(image ? caches.match(e.request).then(r => r || fetch(e.request).then(garde)) : fetch(e.request).then(garde).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
