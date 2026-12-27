/* sw.js : le site marche aussi hors connexion. On demande d'abord le réseau, pour avoir la dernière version ; la copie gardée sert quand il manque.
   Changer VERSION à chaque mise en ligne. */
const NOM = 'pique-nique', VERSION = 1, CACHE = NOM + '-' + VERSION;
const FICHIERS = ['./', 'index.html', 'theme.css', 'style.css', 'propre.css', 'pictos.js', 'outils.js', 'contenu.js', 'dessin.js', 'app.js', 'icone.svg', 'icone-192.png', 'manifest.webmanifest', 'polices/gabarito.woff2', 'polices/figtree.woff2'];
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith(NOM + '-') && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request)
    .then(r => { if (r.ok) { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)) } return r })
    .catch(async () => await caches.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
