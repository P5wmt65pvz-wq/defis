/* Hors connexion : l’appli, les polices, les persos et la cour sont gardés dès la première visite ; les cartes et les paquets, au fur et à mesure qu’on les voit.
   Changer un fichier ? Augmenter V. La liste est vérifiée par outils/tiens-bon/essais/donnees.cjs. */
const V = 'tiens-bon-17', P = ['panda', 'tortue', 'fennec', 'mouton', 'chat', 'cerbere'];
const BASE = ['./', 'index.html', 'style.css', 'ciel.js', 'contenu.js', 'pictos.js', 'cartes-liste.js', 'donnees.js', 'monde.js', 'gestes-vues.js', 'gestes.js', 'gestes/vignettes.webp', 'sons.js', 'sons.flac', 'outils.js', 'cour.js', 'compagnon.js', 'partage.js', 'rappel.js', 'sante.js', 'questions.js', 'regles.js', 'relief.js', 'paquet.js', 'cartes.js', 'amis.js', 'graphes.js', 'app.js', 'guide.js', 'pages.js', 'mentions.html', 'manifest.webmanifest', 'lib/lean-qr-nano.mjs',
  'polices/bagel.woff2', 'polices/rubik.woff2', 'polices/ecole.woff2', 'images/icone-192.png', 'images/dos.webp', 'persos/vif/eclats.webp', 'persos/poses/panda.webp',
  ...['rond', 'soleil', 'lune', 'morpion', 'coeur', 'batons', 'chat', 'fusee', 'etoile', 't-plein'].map(n => 'decor/' + n + '.webp'), ...P.flatMap(p => ['', '-joie', '-effort', '-compte'].map(h => 'persos/' + p + h + '.webp')), ...P.map(p => 'persos/vif/' + p + '-1.webp')];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('tiens-bon-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const image = /\.(webp|png|woff2|flac)$/.test(u.pathname), garde = r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)) } return r };
  /* les images ne changent pas : le cache d’abord. Le reste : le réseau d’abord, le cache s’il n’y a pas de réseau. */
  e.respondWith(image ? caches.match(e.request).then(r => r || fetch(e.request).then(garde)) : fetch(e.request).then(garde).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});

/* ---------- le rappel : le serveur envoie un signal vide, le message s’écrit ici avec ce que l’appli a noté ---------- */
const jourDe = d => { const x = new Date(d.getTime() - 108e5); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0') };
const range = (u, o) => caches.open('rappel').then(k => k.put(u, new Response(JSON.stringify(o)))), relis = async u => { try { return await (await (await caches.open('rappel')).match(u)).json() } catch { return null } }, lis = () => relis('/rappel-etat');
const plus = (c, n) => { const [a, m, j] = c.split('-').map(Number); return new Date(Date.UTC(a, m - 1, j + n)).toISOString().slice(0, 10) }, lundi = c => plus(c, -((new Date(c + 'T12:00Z').getUTCDay() + 6) % 7)), ecart = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/* ce que dit la notification : [titre, texte, règles que « Tout est fait » peut valider]. x : ce que l’appli a noté ; F : les jours validés depuis une notification, que l’appli n’a pas encore vus */
function message(x, d, F = {}) {
  if (!x) return ['Stay Cold', 'Pense à valider tes règles du jour.', 0]; const j = jourDe(d), min = d.getHours() * 60 + d.getMinutes(), loin = hm => { if (!hm) return 9999; const [h, m] = hm.split(':').map(Number), e = (min - h * 60 - m + 1440) % 1440; return Math.min(e, 1440 - e) }, matin = !!x.m && loin(x.m) < loin(x.h), ici = x.c === j, fait = !!F[j] || (ici && x.tenu), n = fait ? 0 : ici ? x.n : (x.R || {})[j] ?? 0, dedans = !!x.depart && j >= x.depart && !(x.clos && j >= x.clos);
  if (x.essai && Date.now() - x.essai < 9e4) return ['Ton rappel est activé', 'Il arrivera chaque soir à ' + x.h.replace(':', ' h ') + ', sauf si ta journée est déjà réussie.', 0];
  if (x.depart && j === plus(x.depart, -1) && !(matin && n)) return ['Ton parcours commence demain', 'Prépare tes affaires ce soir, ce sera plus simple.', 0];
  if (x.clos && (j === x.clos ? matin || !x.m || !n : j > x.clos && !n)) return ['Ton parcours est terminé', 'Viens voir ton bilan et choisir la suite.', 0];
  /* le lundi : la semaine qui vient de finir, sans reproche */
  const l = plus(j, -7), w = j === lundi(j) && (x.W || {})[l], t = w ? Math.min(w[1], w[0] + Object.keys(F).filter(k => k >= l && k < j).length) : 0, loin3 = ecart([x.c, ...Object.keys(F)].sort().pop(), j) > 2, sem = !w ? '' : t === w[1] ? 'La semaine dernière, tu as réussi tous tes jours. Bravo !' : t && !loin3 ? 'La semaine dernière, tu as réussi ' + t + (t > 1 ? ' jours' : ' jour') + ' sur ' + w[1] + '.' : 'Une nouvelle semaine commence, avec un nouveau bocal.';
  /* le dimanche : ce qu’on avait promis de faire plusieurs fois par semaine, et qui n’y est pas encore */
  const h = n ? (x.H || {})[j] : 0, dim = h ? 'Dernier jour cette semaine pour ' + (h.length > 2 ? h.length + ' règles.' : h.map(r => '« ' + r + ' »').join(' et ') + '.') : '';
  if (matin) return ['Bonjour' + (x.p ? ' ' + x.p : ''), sem || dim || (x.M || {})[j] || 'Une nouvelle journée commence.', 0];
  if (!n) return [fait ? 'Journée réussie' : 'Rien à valider ce soir', 'Repose-toi bien, à demain.', 0];
  /* trois jours sans nouvelles : une seule règle, et rien n’est perdu */
  if (loin3 && dedans && n > 1) return ['Une règle ce soir ?', x.ok > 1 ? 'Choisis la plus facile. Tes ' + x.ok + ' jours réussis sont gardés.' : 'Choisis la plus facile pour commencer.', n];
  const L = x.T || [], q = L[Math.floor(d.getTime() / 864e5) % (L.length || 1)] || 'Pense à valider ta journée.', titre = !dedans ? x.autre : n > 1 ? 'Il te reste ' + n + ' règles' : 'Plus qu’une règle';
  return [titre, dim || (!x.m && t ? sem : '') || (x.serie > 2 && ici && d.getDate() % 2 ? 'Valide ta journée pour garder ta série de ' + x.serie + ' jours.' : dedans ? q : 'Valide ce que tu as fait aujourd’hui.'), n];
}
const affiche = (t, b, o) => self.registration.showNotification(t, { body: b, icon: 'images/icone-192.png', badge: 'images/icone-192.png', tag: 'rappel', lang: 'fr', ...o });
const previens = async (x, o = {}) => { const a = await self.registration.pushManager.getSubscription(); if (a && x) await fetch('/api/rappel', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ s: a.endpoint, h: x.h, m: x.m, tz: x.tz, fait: x.fait, debut: x.debut, fin: x.fin, ...o }) }) };
self.addEventListener('push', e => e.waitUntil(Promise.all([lis(), relis('/rappel-fait')]).then(([x, F]) => { const d = new Date(), [t, b, n] = message(x, d, F || {}); return affiche(t, b, { renotify: true, data: { j: jourDe(d), n }, ...(n ? { actions: [{ action: 'fait', title: n > 1 ? 'Tout est fait' : 'C’est fait' }] } : {}) }) })));
self.addEventListener('notificationclick', e => { const N = e.notification; N.close(); e.waitUntil(e.action === 'fait' && N.data ? toutFait(N.data.j, N.data.n) : clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => L.length ? L[0].focus() : clients.openWindow('./'))) });
/* « Tout est fait » : on note le jour, l’appli validera ses règles en s’ouvrant (rappel.js, « releve »). Le serveur l’apprend aussi : il sait que la personne est toujours là. */
async function toutFait(j, n) {
  const F = await relis('/rappel-fait') || {}, x = await lis(); F[j] = Date.now(); await range('/rappel-fait', F); await affiche('Journée réussie', (n > 1 ? 'Tes règles sont validées' : 'Ta règle est validée') + '. À demain.', { silent: true, data: { j, n: 0 } });
  if (self.navigator.clearAppBadge) self.navigator.clearAppBadge().catch(() => { }); for (const c of await clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage('fait'); await previens(x, x && x.fait >= j ? {} : { fait: j }).catch(() => { });
}
/* l’adresse d’envoi change parfois toute seule : on la remplace sans rien demander */
self.addEventListener('pushsubscriptionchange', e => e.waitUntil((async () => { const x = await lis(); if (!x || !x.cle) return; const k = Uint8Array.from(atob(x.cle.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); await previens(x) })()));
