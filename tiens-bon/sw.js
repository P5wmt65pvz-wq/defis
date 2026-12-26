/* Hors connexion : l’appli, les polices, les persos et la cour sont gardés dès la première visite ; les cartes et les paquets, au fur et à mesure qu’on les voit.
   Changer un fichier ? Augmenter V. La liste est vérifiée par outils/tiens-bon/essais/donnees.cjs. */
const V = 'tiens-bon-3', P = ['panda', 'tortue', 'fennec', 'mouton', 'chat', 'cerbere'];
const BASE = ['./', 'index.html', 'style.css', 'ciel.js', 'contenu.js', 'pictos.js', 'cartes-liste.js', 'donnees.js', 'monde.js', 'outils.js', 'cour.js', 'compagnon.js', 'partage.js', 'rappel.js', 'sante.js', 'questions.js', 'cartes.js', 'amis.js', 'graphes.js', 'app.js', 'pages.js', 'mentions.html', 'manifest.webmanifest', 'lib/lean-qr-nano.mjs',
  'polices/bagel.woff2', 'polices/rubik.woff2', 'polices/ecole.woff2', 'images/icone-192.png', 'images/dos.webp', 'persos/vif/eclats.webp', 'persos/vif/panda-1d.webp',
  ...['rond', 'soleil', 'lune', 'morpion', 'coeur', 'batons', 'chat', 'fusee', 'etoile', 't-plein'].map(n => 'decor/' + n + '.webp'), ...P.flatMap(p => ['', '-joie', '-effort', '-compte'].map(h => 'persos/' + p + h + '.webp')), ...P.map(p => 'persos/vif/' + p + '-1.webp')];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('tiens-bon-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const image = /\.(webp|png|woff2)$/.test(u.pathname), garde = r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)) } return r };
  /* les images ne changent pas : le cache d’abord. Le reste : le réseau d’abord, le cache s’il n’y a pas de réseau. */
  e.respondWith(image ? caches.match(e.request).then(r => r || fetch(e.request).then(garde)) : fetch(e.request).then(garde).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});

/* ---------- le rappel : le serveur envoie un signal vide, le message s’écrit ici avec ce que l’appli a noté ---------- */
const jourDe = d => { const x = new Date(d.getTime() - 108e5); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0') };
const lis = async () => { try { return await (await (await caches.open('rappel')).match('/rappel-etat')).json() } catch { return null } };
function message(x, d) {
  if (!x) return ['Stay Cold', 'Pense à valider tes règles du jour.']; const j = jourDe(d), min = d.getHours() * 60 + d.getMinutes(), loin = hm => { if (!hm) return 9999; const [h, m] = hm.split(':').map(Number), e = (min - h * 60 - m + 1440) % 1440; return Math.min(e, 1440 - e) };
  if (x.essai && Date.now() - x.essai < 9e4) return ['Ton rappel est activé', 'Il arrivera chaque soir à ' + x.h.replace(':', ' h ') + ', sauf si ta journée est déjà réussie.'];
  if (x.m && loin(x.m) < loin(x.h)) return ['Bonjour' + (x.p ? ' ' + x.p : ''), (x.M || {})[j] || 'Une nouvelle journée commence.'];
  const ici = x.c === j; if (ici && x.tenu) return ['Journée réussie', 'Repose-toi bien, à demain.']; const n = ici ? x.n : x.regles, L = x.T || [], t = L[Math.floor(d.getTime() / 864e5) % (L.length || 1)] || 'Pense à valider ta journée.';
  return [n > 1 ? 'Il te reste ' + n + ' règles' : n === 1 ? 'Plus qu’une règle' : 'Ta journée t’attend', x.serie > 2 && ici && d.getDate() % 2 ? 'Valide ta journée pour garder ta série de ' + x.serie + ' jours.' : t];
}
self.addEventListener('push', e => e.waitUntil(lis().then(x => { const [t, b] = message(x, new Date()); return self.registration.showNotification(t, { body: b, icon: 'images/icone-192.png', badge: 'images/icone-192.png', tag: 'rappel', renotify: true, lang: 'fr', data: './' }) })));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => L.length ? L[0].focus() : clients.openWindow('./'))) });
/* l’adresse d’envoi change parfois toute seule : on la remplace sans rien demander */
self.addEventListener('pushsubscriptionchange', e => e.waitUntil((async () => { const x = await lis(); if (!x || !x.cle) return; const k = Uint8Array.from(atob(x.cle.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), a = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); await fetch('/api/rappel', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ s: a.endpoint, h: x.h, m: x.m, tz: x.tz }) }) })()));
