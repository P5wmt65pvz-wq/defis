/* Défis entre amis : fonctionne hors connexion (fichiers du site seulement) et sonne en arrière-plan quand le téléphone l'autorise.
   À chaque mise en ligne : node tests/version.cjs (le même numéro ici et dans index.html, pour ne jamais mélanger deux versions). */
const V = 'pompes-v22', N = '?v=' + V.split('-v')[1];
const FICHIERS = ['./', 'index.html', 'mentions-legales.html', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png',
  ...['ciel.js', 'persos.js', 'billes.js', 'musique.js', 'pantin.js', 'peints.js', 'betes.js', 'eclats.js', 'peint.js', 'mascotte.js', 'app.js', 'cour.js', 'mots.js', 'gestes.js', 'seances.js','sorties.js','carte.js','aide.js','jeux.js', 'style.css'].map(f => f + N),
  'lib/lean-qr-nano.mjs', ...['bagel', 'rubik', 'ecole'].map(f => `polices/${f}.woff2`),
  ...['batons', 'but', 'case', 'cercle', 'chat', 'coeur', 'couronne', 'etoile', 'fleche', 'fleur', 'fusee', 'lignes', 'lune', 'marelle', 'morpion', 'rature', 'rond', 'soleil', 'trait', 't-accepte', 't-encouragements', 't-fait', 't-felicitations', 't-gagne', 't-mieux', 't-plein', 't-rate', 't-refuse'].map(f => `decor/${f}.webp`),
  ...['panda', 'tortue', 'fennec', 'mouton', 'chat', 'cerbere'].flatMap(p => [`persos/vif/${p}-1.webp`, ...['', '-c1', '-c2', '-c3'].flatMap(c => ['', '-joie', '-effort', '-compte'].map(h => `persos/${p}${c}${h}.webp`))]), 'persos/vif/panda-1d.webp', 'persos/vif/eclats.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^pompes-v\d+$/.test(n) && n !== V).map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return; // rien d'extérieur n'est mis en réserve
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
async function rappel() {
  const r = await (await caches.open('pompes-etat')).match('etat.json'); if (!r) return;
  const e = await r.json(), auj = iso(new Date()), n = Math.round((new Date(auj + 'T12:00') - new Date(e.debut + 'T12:00')) / 864e5) + 1, m = n - (e.jours[auj] || 0);
  const [h, mn] = (e.heure || '18:30').split(':').map(Number), now = new Date(), sonne = texte => self.registration.showNotification('Dring !', { body: texte, icon: 'icone-192.png', tag: 'rappel-' + auj });
  if ((e.pouces || []).includes(auj) || now.getHours() * 60 + now.getMinutes() < h * 60 + mn) return;
  if (e.sp) { // sans le défi pompes : on parle de la promesse de la semaine, et seulement si elle attend encore
    const l = new Date(auj + 'T12:00'); l.setDate(l.getDate() - (l.getDay() + 6) % 7); const S = e.seances || [], k = (e.but || 0) - S.filter(d => d >= iso(l)).length;
    return k > 0 && !S.includes(auj) ? sonne(k > 1 ? `Encore ${k} séances promises cette semaine. On en fait une ?` : 'Encore une séance, et ta promesse est tenue.') : undefined;
  }
  if (n < 1 || m <= 0) return;
  return sonne(m > 1 ? `Il te reste ${m} pompes à faire aujourd’hui.` : 'Il te reste une pompe à faire aujourd’hui.');
}
self.addEventListener('periodicsync', e => { if (e.tag === 'rappel') e.waitUntil(rappel()); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./'))); });
