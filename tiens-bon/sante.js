/* Apple Santé : un site n’a pas le droit de la lire. C’est donc l’app Raccourcis de l’iPhone qui dépose les pas, le sommeil et le sport à une adresse secrète, et Stay Cold les relève.
   Sans iPhone, on écrit ses chiffres à la main. Les règles concernées se valident toutes seules. */
const MESURES = { pas: { n: 'Pas', u: 'pas', p: 'footprints', c: '#9BE3A8', but: 10000, max: 200000, r: 'pas', apple: 'Pas' }, sommeil: { n: 'Sommeil', u: 'h', p: 'moon-stars', c: '#C9B8FF', but: 8, max: 24, r: 'dodo', apple: 'Analyse du sommeil' }, sport: { n: 'Sport', u: 'min', p: 'barbell', c: '#FF8F6E', but: 30, max: 1440, r: 'sport', apple: 'Minutes d’exercice' } };
/* un raccourci tout fait, partagé par lien iCloud : à remplir une fois créé sur un iPhone, l’installation tient alors en un geste */
const RACCOURCI = '';
const ditMesure = (k, v) => k === 'sommeil' ? Math.floor(v) + ' h' + (Math.round(v % 1 * 60) ? ' ' + String(Math.round(v % 1 * 60)).padStart(2, '0') : '') : nb(Math.round(v)) + ' ' + MESURES[k].u;
const SANTE = {
  /* range un chiffre ; s’il atteint l’objectif, la règle du jour est validée. Renvoie la règle validée, ou rien */
  met(c, k, v) {
    const S = E.sante = E.sante || { j: {} }, m = MESURES[k]; if (!m || !(v >= 0 && v <= m.max)) return null; (S.j[c] = S.j[c] || {})[k] = v;
    const r = enCours(c) && D.actives(E.saison, c).find(r => r.id === m.r), J = E.jours[c] = E.jours[c] || {}; if (!r || v < m.but || J[r.id] || (S.non || {})[c + r.id]) return null; J[r.id] = 1; quand(c, r.id); return r;
  },
  adresse: () => location.origin + '/api/sante?c=' + E.sante.code,
  async releve() {
    if (!E.sante || !E.sante.code || window.ESSAI) return; let x; try { const r = await fetch('/api/sante?ouvre=1&c=' + E.sante.code, { cache: 'no-store' }); if (!r.ok) return; x = await r.json() } catch { return }
    const c = D.auj(), ok = []; let neuf = 0; for (const j in x.j || {}) if (/^\d{4}-\d\d-\d\d$/.test(j) && j <= c) for (const k in x.j[j]) if (MESURES[k] && ((E.sante.j[j] || {})[k]) !== x.j[j][k]) { neuf = 1; const r = SANTE.met(j, k, +x.j[j][k]); if (r) ok.push(r.n) }
    if (!neuf) return; E.sante.vu = 1; garde(); if ($('#plein').hidden && !$('#feuille').open) { nav(); rend() } if (ok.length) dis('Validé grâce à Santé : ' + ok.join(', ') + '.', 3600)
  }
};
A.sante = () => {
  const S = E.sante, c = D.auj(), j = S && S.j[c] || {}; feuille('Santé', `<p>Note tes chiffres du jour. La règle se valide toute seule quand l’objectif est atteint.</p><div class="bloc lignes">${Object.entries(MESURES).map(([k, m]) => `<label class="ligne"><i class="sceau" style="--c:${m.c}">${P(m.p)}</i><span><b>${m.n}</b><small>Objectif : ${ditMesure(k, m.but)}</small></span><input class="champ court" inputmode="decimal" data-k="${k}" value="${j[k] ?? ''}" placeholder="${m.u}" aria-label="${m.n}, en ${m.u === 'h' ? 'heures' : m.u}"></label>`).join('')}</div>${IOS || window.ESSAI ? `<button type="button" class="lien centre" data-a="raccourci">${P('heartbeat')}Les récupérer depuis Santé</button>` : ''}`, '<button type="button" class="gros" id="ok">Enregistrer</button>', () => { nav(); rend() });
  $('#ok').onclick = () => { const ok = []; for (const i of $$('#feuille [data-k]')) { const v = parseFloat(i.value.replace(/\s/g, '').replace(',', '.')); if (v >= 0) { const r = SANTE.met(c, i.dataset.k, v); if (r) ok.push(r.n) } else if (!i.value.trim() && E.sante && E.sante.j[c]) delete E.sante.j[c][i.dataset.k] } garde(); fermeFeuille(); dis(ok.length ? 'Règle validée : ' + ok.join(', ') + '.' : 'C’est noté.') };
};
A.raccourci = () => {
  const S = E.sante = E.sante || { j: {} }; if (!S.code) S.code = AMIS.hasard(16); garde(); if (!window.ESSAI) fetch('/api/sante?ouvre=1&c=' + S.code).catch(() => { });
  const u = window.ESSAI ? 'https:' + '//ton-site/api/sante?c=' + S.code : SANTE.adresse(); feuille('Relier Santé', `<p>L’app Raccourcis de ton iPhone envoie tes pas à Stay Cold chaque soir. C’est à faire une seule fois.</p>${RACCOURCI ? `<ol class="etapes"><li>Touche « Ajouter le raccourci ».</li><li>Colle ton adresse quand il la demande.</li></ol>` : `<ol class="etapes"><li>Dans Raccourcis, crée un raccourci et ajoute l’action qui cherche des <b>échantillons de santé</b>. Choisis les pas d’aujourd’hui.</li><li>Ajoute l’action de <b>statistiques</b> et choisis la <b>somme</b>.</li><li>Ajoute l’action <b>URL</b> : colle ton adresse, puis place la somme à la fin.</li><li>Ajoute l’action qui obtient le <b>contenu de l’URL</b>.</li><li>Dans Automatisation, fais-le partir chaque soir, un peu avant ton rappel.</li></ol>`}<div class="adresse"><code>${esc(u)}&amp;pas=</code></div><p class="petites">Garde cette adresse pour toi. Seuls les chiffres de ces trois mesures sont envoyés, sans ton nom, et ils sont effacés au bout de neuf jours.${window.ESSAI ? ' Dans cette page d’essai, la liaison n’est pas active.' : ''}</p>`, `<button type="button" class="gros" id="co">${P('copy')}Copier mon adresse</button>${RACCOURCI ? `<a class="lien centre" href="${RACCOURCI}">Ajouter le raccourci</a>` : ''}`);
  $('#co').onclick = async () => dis(await copie(u + '&pas=') ? 'Adresse copiée.' : 'L’adresse n’a pas pu être copiée.');
};
addEventListener('visibilitychange', () => { if (!document.hidden) SANTE.releve() });
