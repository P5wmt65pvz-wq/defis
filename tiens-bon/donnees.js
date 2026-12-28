/* Tout ce qui se calcule, sans écran : dates, journées, séries, pompes, cartes. Vérifié par outils/tiens-bon/essais/donnees.cjs. */
const D = (() => {
  const JR = 864e5, p2 = n => String(n).padStart(2, '0'), C = typeof module !== 'undefined' && typeof require !== 'undefined' ? require('./contenu.js') : { TECHNIQUES, MOTS, DESSINS, REGLES };
  const cle = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const date = c => { const [a, m, j] = c.split('-').map(Number); return new Date(a, m - 1, j, 12) }; /* midi : à l’abri des changements d’heure */
  const plus = (c, n) => { const d = date(c); d.setDate(d.getDate() + n); return cle(d) };
  const ecart = (a, b) => Math.round((date(b) - date(a)) / JR);
  const jds = c => (date(c).getDay() + 6) % 7; /* 0 = lundi */
  const lundi = c => plus(c, -jds(c));
  const FIN = 3; /* la journée se termine à 3 h du matin : qui coche à minuit dix n’a rien perdu */
  const maintenant = () => new Date(Date.now() + ((typeof window !== 'undefined' && window.DECALE) || 0));
  const auj = (d = maintenant()) => cle(new Date(d.getTime() - FIN * 36e5));
  const dit = (c, o = { day: 'numeric', month: 'long' }) => date(c).toLocaleDateString('fr-FR', o).replace(/^1 /, '1er ');

  /* ---------- la journée ---------- */
  const actives = (S, c) => S.regles.filter(r => r.d <= c && (!r.x || r.x > c));
  /* objectif de la semaine d’une règle « n fois par semaine », réduit si elle commence en cours de semaine */
  const but = (S, r, c) => { const l = lundi(c), d = r.d > S.debut ? r.d : S.debut, j = d > l ? 7 - jds(d) : 7; return Math.min(r.f, Math.ceil(r.f * j / 7)) };
  const faitSem = (J, r, c, fin) => { let n = 0, k = lundi(c); for (let i = 0; i < 7 && k <= fin; i++, k = plus(k, 1)) if ((J[k] || {})[r.id]) n++; return n };
  /* une règle hebdomadaire n’est due que quand on ne peut plus la repousser */
  const due = (S, J, r, c) => r.f >= 7 || (() => { const manque = but(S, r, c) - (jds(c) ? faitSem(J, r, c, plus(c, -1)) : 0); return manque > 0 && manque >= 7 - jds(c) })();
  const modeLe = (S, c) => { let m = S.mode; if (S.modes) for (const [d, x] of S.modes) if (d <= c) m = x; return m };
  const seuil = (S, n, c) => modeLe(S, c) === 'doux' ? Math.max(1, Math.ceil(n * .7 - 1e-9)) : n;
  function jour(E, c) {
    const S = E.saison; if (!S || c < S.debut) return { hors: 1, L: [], total: 0, n: 0, part: 0 };
    const f = E.jours[c] || {}, L = actives(S, c).map(r => ({ r, ok: !!f[r.id], due: due(S, E.jours, r, c) })), T = L.filter(x => x.due || x.ok), n = T.filter(x => x.ok).length, total = T.length, s = seuil(S, total, c);
    return { L, total, n, seuil: s, part: total ? Math.min(1, n / s) : 0, libre: !total, pause: !!(E.pauses || {})[lundi(c)], tenu: total > 0 && n >= s, plein: total > 0 && n === total };
  }
  const fin = S => S.sansfin ? null : plus(S.debut, S.duree - 1);
  const numero = (S, c) => ecart(S.debut, c) + 1;
  const semaines = S => ecart(lundi(S.debut), lundi(plus(S.debut, S.duree - 1))) / 7 + 1;
  const semaine = (S, c) => ecart(lundi(S.debut), lundi(c)) / 7; /* 0 = la première, du lundi au dimanche */

  /* ---------- une règle écrite par la personne : ses mots donnent le dessin, la couleur et une fréquence ---------- */
  const sansAccent = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’`]/g, "'"), NOMBRES = { une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7 };
  let motifs = null; const couleurDe = p => { const r = C.REGLES.find(r => r.p === p); if (r) return r.c; const d = Object.values(C.DESSINS).find(l => l.some(x => x.split(' ')[0] === p)); return d ? d[0] : '#FFC928' };
  function devine(texte, g) {
    motifs = motifs || C.MOTS.map(([m, p, f, q]) => [new RegExp('(^|[^a-z0-9])(' + m + ')(?![a-z0-9])'), p, f || 7, q]); const t = sansAccent(texte); let o = null;
    for (const [re, p, f, q] of motifs) { const m = t.match(re); if (!m) continue; const i = m.index + m[1].length, l = m[2].length; if (!o || i < o.i || (i === o.i && l > o.l)) o = { i, l, p: g === 'laisse' && q ? q : p, f } }
    const p = o ? o.p : { laisse: 'prohibit', corps: 'heartbeat' }[g] || 'star'; return { p, c: couleurDe(p), f: g === 'laisse' || !o ? 7 : o.f, su: !!o };
  }
  /* « piscine 2 fois par semaine » → « Piscine », 2 ; « pas de alcool. » → « Pas d’alcool » */
  function propre(texte) {
    let f = 0, n = texte.replace(/['`]/g, '’').replace(/\s+/g, ' ').trim(); const ote = (re, v) => { const m = n.match(re); if (!m) return; const q = n.replace(re, ' ').replace(/\s+/g, ' ').trim(); if (q.replace(/[^a-zà-ÿ]/gi, '').length < 2) return; n = q; f = typeof v === 'function' ? v(m) : v };
    ote(/[\s,(]*\b([1-7]|une|deux|trois|quatre|cinq|six|sept) fois (?:par|la) semaine\b\)?/i, m => +m[1] || NOMBRES[m[1].toLowerCase()]); if (!f) ote(/[\s,(]*\b(?:chaque semaine|toutes les semaines)\b\)?/i, 1); if (!f) ote(/[\s,(]*\b(?:tous les jours|chaque jour)\b\)?/i, 7);
    n = n.replace(/^(pas|plus) de (?=[aeiouyâàéèêëîïôûù])/i, '$1 d’').replace(/[\s.,;:]+$/, '').replace(/^./, m => m.toUpperCase()); return { n, f };
  }
  /* « lire plus » ne se vérifie pas : il manque une quantité. « Plus de soda » (= pas de soda) et tout ce qui contient un nombre conviennent. */
  const flou = (texte, g) => { const t = sansAccent(texte); return /(^|\s)(plus|moins|mieux|davantage|souvent|beaucoup|trop|regulierement)(?=\s|$)/.test(t) && !/\d|(^|[\s’'])(une?|deux|trois|quatre|cinq|six|sept|huit|dix|demi) /.test(t) && !(g === 'laisse' && /^plus d/.test(t)) };
  const deQuoi = n => (/^[aeiouhâàéèêëîïôûùœ]/i.test(n) && !/^h(?:amburger|aricot|ockey|and|ip|ard|omard|areng|asard|ors|uit)/i.test(n) ? 'd’' : 'de ') + n;
  /* … alors on propose la même règle, avec de quoi la vérifier : « lire plus » → « Lire 10 pages » ; « moins de téléphone » → « 1 heure de téléphone au maximum » */
  const DUREE = 'barbell person-simple-run person-simple-walk bicycle person-simple-swim person-simple-tai-chi soccer-ball basketball volleyball tennis-ball ping-pong boxing-glove student exam calculator translate pencil-line code laptop target guitar piano-keys music-notes microphone-stage paint-brush broom leaf sun headphones'.split(' '), TEMPS = 'device-mobile-slash eye-slash television game-controller'.split(' ');
  function pistes(texte, g) {
    const p = devine(texte, g).p, t = propre(texte).n; if (g === 'laisse') { const m = t.match(/(?:^|\s)(?:moins|trop) (?:de |d’)(.+)$/i); if (!m) return []; const q = deQuoi(m[1]); return TEMPS.includes(p) ? ['1 heure ' + q + ' au maximum', 'Pas ' + q + ' après 21 h', 'Pas ' + q + ' à table'] : ['Pas ' + q, 'Pas ' + q + ' en semaine'] }
    if (p === 'orange' || p === 'carrot') return ['Manger un fruit', 'Manger des légumes à midi']; const Q = { 'moon-stars': ['8 heures', '9 heures'], drop: ['1 litre', '1,5 litre'], 'book-open': ['10 pages', '20 pages', '20 minutes'] }[p] || (DUREE.includes(p) ? ['10 minutes', '20 minutes', '30 minutes'] : []);
    const m = t.match(/^(.*?)\s*(?:plus|davantage|beaucoup) (?:de |d’)(.+)$/i), reste = t.replace(/(^|\s)(?:plus|moins|mieux|davantage|souvent|beaucoup|trop|régulièrement)(?=\s|$)/gi, ' ').replace(/\s+/g, ' ').trim(); return Q.map(q => propre(m ? (m[1] ? m[1] + ' ' : '') + q + ' ' + deQuoi(m[2]) : reste + ' ' + q).n);
  }
  /* le nom d’origine a-t-il été gardé ? (« 20 pages de lecture » au lieu de 10 reste la même règle, mais le compte de pages change) */
  const origine = (r, exact) => { const o = C.REGLES.find(q => q.id === r.id), k = n => sansAccent(n).replace(exact ? /^$/ : /[\d\s]/g, ''); return !!o && k(o.n) === k(r.n) };
  /* toutes les versions d’une règle qu’on a modifiée en route, et son vrai premier jour */
  const versions = (S, r) => { const L = S.regles.filter(q => q.id === r.id).sort((a, b) => a.d < b.d ? -1 : 1); let i = L.indexOf(r); if (i < 0) return [r]; let j = i; while (j > 0 && L[j - 1].x === L[j].d) j--; return L.slice(j, i + 1) };

  /* ---------- le bocal d’une semaine : une bille par règle tenue. Il est plein quand l’objectif y est ---------- */
  function bocal(E, l) {
    const S = E.saison, f = fin(S), pause = !!(E.pauses || {})[l], H = {}; let n = 0, compte = 0, tot = 0, jours = 0;
    for (let i = 0; i < 7; i++) {
      const c = plus(l, i); if (c < S.debut || (f && c > f)) continue; jours++; const d = E.jours[c] || {};
      for (const r of actives(S, c)) { const ok = d[r.id] ? 1 : 0; n += ok; if (r.f >= 7) { tot++; compte += ok } else { const h = H[r.id] = H[r.id] || { f: r.f, j: 0, n: 0 }; h.j++; h.n += ok } }
    }
    for (const h of Object.values(H)) { const b = Math.min(h.f, Math.ceil(h.f * h.j / 7)); tot += b; compte += Math.min(h.n, b) } /* en faire plus que prévu ajoute des billes, sans remplacer une règle oubliée */
    const o = Math.max(1, modeLe(S, plus(l, 6)) === 'doux' ? Math.ceil(tot * .7 - 1e-9) : tot);
    return { l, n, but: o, manque: pause ? 0 : Math.max(0, o - compte), plein: !pause && jours > 0 && compte >= o, pause, jours };
  }
  /* l’étagère : tous les bocaux du parcours, dans l’ordre */
  function bocaux(E, c) { const S = E.saison, ici = lundi(c), N = S.sansfin ? Math.max(13, semaine(S, c) + 1) : semaines(S), o = []; for (let w = 0; w < N; w++) { const l = plus(lundi(S.debut), 7 * w); o.push({ ...bocal(E, l), w, etat: l < ici ? 'passe' : l === ici ? 'ici' : 'futur' }) } return o }

  /* le bilan du parcours jusqu’à c inclus */
  function bilan(E, c) {
    const S = E.saison; if (!S) return null; const f = fin(S), der = f && c > f ? f : c, L = [], R = {}; let serie = 0, rec = 0, tenus = 0, compte = 0, somme = 0, ici = 0;
    for (let k = S.debut; k <= der; k = plus(k, 1)) {
      const x = jour(E, k), a = { c: k, part: x.part, tenu: x.tenu, plein: x.plein, pause: x.pause, libre: x.libre, n: x.n, total: x.total }; L.push(a);
      for (const y of x.L) { const r = R[y.r.id] = R[y.r.id] || { r: y.r, ok: 0, sur: 0 }; r.r = y.r; if (x.pause || (k === der && !y.ok)) continue; if (y.due || y.ok) { r.sur++; if (y.ok) r.ok++ } }
      if (x.pause || x.libre) continue; if (k === c && !x.tenu) { ici = serie; continue } /* aujourd’hui n’est pas encore perdu */
      compte++; somme += x.part; if (x.tenu) { tenus++; serie++; rec = Math.max(rec, serie) } else serie = 0; ici = serie;
    }
    const F = Object.values(R).filter(r => r.sur >= 3).sort((a, b) => a.ok / a.sur - b.ok / b.sur);
    return { L, serie: ici, record: rec, tenus, compte, taux: compte ? somme / compte : 0, faible: F.length > 1 && F[0].ok / F[0].sur < .999 ? F[0] : null, solide: F.length > 1 ? F[F.length - 1] : null, regles: R };
  }
  /* une semaine gagnée : son bocal est plein (quatre jours au moins) */
  const semainePleine = (E, l) => { const b = bocal(E, l); return b.plein && b.jours >= 4 };

  /* ---------- 365 pompes : une le premier jour, 365 le dernier ---------- */
  function pompes(P, c) {
    const n = ecart(P.debut, c) + 1, dep = Math.max(0, Math.min(365, n)), du = dep * (dep + 1) / 2, fait = Object.entries(P.faits).reduce((s, [k, v]) => s + (k <= c ? v : 0), 0), auj = P.faits[c] || 0, avant = fait - auj, retard = Math.max(0, du - dep - avant);
    return { n, but: dep, du, fait, auj, retard, reste: Math.max(0, du - fait), avance: Math.max(0, fait - du), fini: n >= 365 && fait >= 66795, attend: n < 1 ? 1 - n : 0 };
  }
  /* une idée pour les répartir : « 2 séries de 10, puis 4 » ; jusqu’à dix, il n’y a rien à répartir */
  const coupe = n => { if (n <= 10) return ''; const k = n <= 40 ? 10 : n <= 120 ? 15 : n <= 220 ? 20 : 25, q = Math.floor(n / k), r = n - q * k; return (q > 1 ? q + ' séries de ' + k : k) + (r ? ', puis ' + r : '') };
  /* un défi de 30 jours : 30 cases, une par jour ; un jour sauté ne remplit rien et n’efface rien */
  const defi = (X, c) => { const n = Object.keys(X.faits).length; return { n, auj: !!X.faits[c], fini: n >= 30 } };

  /* ---------- les cartes ---------- */
  const T = C.TECHNIQUES.map(t => t.id), HAUT = 3; /* « vitrail » et au-dessus */
  const CHANCES = [[620, 300, 65, 11, 3.5, .5], [0, 660, 260, 60, 17, 3], [0, 0, 760, 165, 62, 13]].map(l => l.map(v => v / 1000)); /* cartes 1 à 3, carte 4, carte 5 */
  function tirage(cartes, espece, garantie, h = Math.random) {
    const o = [], pris = new Set(), choix = l => { let x = h(), i = 0; while (i < 5 && (x -= l[i]) >= 0) i++; return i };
    const prend = (t, e) => { let L = cartes.filter(c => c.t === T[t] && !pris.has(c.n) && (!e || c.p === e)); if (!L.length) L = cartes.filter(c => c.t === T[t] && !pris.has(c.n)); if (!L.length) L = cartes.filter(c => !pris.has(c.n)); const c = L[Math.floor(h() * L.length)]; pris.add(c.n); return c };
    for (let i = 0; i < 5; i++) { let t = choix(CHANCES[i < 3 ? 0 : i - 2]); if (i === 4 && garantie >= 9 && t < HAUT && !o.some(c => T.indexOf(c.t) >= HAUT)) { const l = CHANCES[2].slice(HAUT), s = l.reduce((a, b) => a + b); let x = h() * s; t = HAUT; while (t < 5 && (x -= l[t - HAUT]) >= 0) t++ } o.push(prend(t, i === 0 || i === 4 ? espece : null)) }
    return o;
  }
  /* ouvre un paquet : range les cartes, fond les doubles, tient la garantie (une très rare au moins tous les dix paquets) */
  function ouvre(K, cartes, espece, h) {
    const L = tirage(cartes, espece, K.garantie || 0, h), o = []; let ecl = 0;
    for (const c of L) { const neuf = !K.album[c.n]; K.album[c.n] = (K.album[c.n] || 0) + 1; if (neuf) K.neuves[c.n] = 1; else ecl += C.TECHNIQUES[T.indexOf(c.t)].fonte; o.push({ n: c.n, neuf }) }
    K.eclats += ecl; K.ouverts++; K.paquets = Math.max(0, K.paquets - 1); K.garantie = L.some(c => T.indexOf(c.t) >= HAUT) ? 0 : (K.garantie || 0) + 1; return { L: o, eclats: ecl };
  }
  const SERIES = { 7: 2, 14: 1, 30: 3, 45: 1, 60: 4, 75: 1, 90: 6 };
  /* les paquets gagnés, une seule fois chacun */
  function gains(E, c) {
    const S = E.saison, K = E.cartes, o = [], don = (k, n, t) => { if (K.gagnes[k]) return; K.gagnes[k] = n; K.paquets += n; o.push({ n, t }) };
    if (S) {
      const id = S.debut + ':', b = bilan(E, c); for (const j of b.L.slice(-9)) if (j.tenu && !j.pause) don('j' + j.c, 1, j.c === c ? 'Journée réussie' : 'Journée du ' + dit(j.c));
      for (const l of [lundi(c), plus(lundi(c), -7)]) if (plus(l, 6) >= S.debut && semainePleine(E, l)) don('s' + l, 1, 'Bocal plein');
      for (const s in SERIES) if (b.record >= +s) don('r' + id + s, SERIES[s], s + ' jours de suite');
    }
    if (E.pompes) { const p = pompes(E.pompes, c); for (const k of [7, 30, 60, 100, 150, 200, 250, 300, 365]) if (p.n >= k && !p.reste) don('p' + E.pompes.debut + ':' + k, k === 365 ? 6 : 1, k === 365 ? '365 pompes, un an' : '365 pompes, jour ' + k) }
    for (const i in E.defis || {}) { const n = Object.keys(E.defis[i].faits).length; for (const k of [10, 20, 30]) if (n >= k) don('d' + i + E.defis[i].debut + ':' + k, k === 30 ? 3 : 1, k === 30 ? 'Défi terminé' : k + ' cases remplies') }
    return o;
  }

  /* l’album : un peu d’éclats toutes les dix cartes, davantage quand un personnage est complet */
  const PALIERS = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  function primes(K, cartes) {
    const o = [], P = K.paliers = K.paliers || {}, n = Object.keys(K.album).length, don = (k, e, t) => { if (P[k]) return; P[k] = 1; K.eclats += e; o.push({ e, t }) };
    for (const p of PALIERS) if (n >= p) don('n' + p, 40, p + ' cartes'); for (const p of new Set(cartes.map(c => c.p))) if (cartes.every(c => c.p !== p || K.album[c.n])) don('p' + p, 200, p); if (n >= cartes.length) don('tout', 500, 'tout'); return o;
  }
  /* ce qui donnera le prochain paquet, du plus proche au plus lointain */
  function prochains(E, c) {
    const S = E.saison, o = []; if (!S || c < S.debut) return o; const f = fin(S), x = jour(E, c), b = bilan(E, c); if (f && c > f) return o;
    if (!x.pause && !x.libre && !x.tenu) o.push({ id: 'jour', n: x.n, sur: x.seuil, p: 1 }); const w = bocal(E, lundi(c)); if (!w.pause && !w.plein && w.jours >= 4) o.push({ id: 'bocal', n: Math.max(0, w.but - w.manque), sur: w.but, p: 1 });
    const s = Object.keys(SERIES).map(Number).find(k => k > b.serie && (S.sansfin || k <= S.duree) && !E.cartes.gagnes['r' + S.debut + ':' + k]); if (s) o.push({ id: 'serie', n: b.serie, sur: s, p: SERIES[s] }); return o;
  }

  /* ---------- l’évolution : tout ce que montrent les graphiques ----------
     La force d’une habitude monte à chaque fois qu’on la tient et baisse un peu quand on la manque ; un oubli n’efface pas tout. Moyenne qui s’amortit de moitié en 13 jours, comme dans Loop Habit Tracker. */
  const AMORTI = f => Math.pow(.5, Math.sqrt(Math.min(7, f) / 7) / 13);
  function stats(E, c) {
    const S = E.saison, b = bilan(E, c); if (!S || !b) return null; const L = b.L, der = L.length - 1, J = E.jours, H = E.h || {}, force = []; let s = 0;
    L.forEach((x, i) => { if (!x.pause && !x.libre && !(i === der && !x.tenu)) s = s * AMORTI(7) + x.part * (1 - AMORTI(7)); force.push({ c: x.c, v: s }) });
    const compte = L.filter((x, i) => !x.pause && !x.libre && !(i === der && !x.tenu)), moy = l => l.length ? l.reduce((a, x) => a + (x.total ? x.n / x.total : 0), 0) / l.length : null;
    const semaine7 = Array.from({ length: 7 }, (_, j) => { const l = compte.filter(x => jds(x.c) === j); return { n: l.length, v: moy(l), tenus: l.filter(x => x.tenu).length } });
    const heures = Array(24).fill(0); let nh = 0; for (const k in H) if (k >= S.debut && k <= c) for (const id in H[k]) if ((J[k] || {})[id]) { heures[Math.floor(H[k][id] / 60) % 24]++; nh++ }
    /* les séries, de la plus longue à la plus courte */
    const series = []; let d = null, n = 0, fin1 = null; const clot = () => { if (n) series.push({ d, f: fin1, n }); n = 0; d = null }; L.forEach((x, i) => { if (x.pause || x.libre) return; if (x.tenu) { if (!n) d = x.c; n++; fin1 = x.c } else if (i !== der) clot() }); clot(); series.sort((a, z) => z.n - a.n || (a.d < z.d ? 1 : -1));
    /* cette semaine et la précédente, comptées jusqu’au même jour */
    const billes = (l, j) => { let q = 0; for (let i = 0; i <= j; i++) { const k = plus(l, i); if (k >= S.debut && k <= c) q += Object.keys(J[k] || {}).filter(id => S.regles.some(r => r.id === id)).length } return q }, l0 = lundi(c), l1 = plus(l0, -7), ici = billes(l0, jds(c)), avant = l1 >= S.debut || plus(l1, 6) >= S.debut ? billes(l1, jds(c)) : null;
    /* chaque règle : sa force, ses jours, son heure habituelle */
    const regles = actives(S, c).map(r => {
      const q = [], V = versions(S, r), d0 = V[0].d > S.debut ? V[0].d : S.debut; let f = 0, tot = 0, serie = 0, rec = 0, hs = 0, hn = 0; const jw = Array.from({ length: 7 }, () => [0, 0]);
      for (let k = d0; k <= c; k = plus(k, 1)) {
        const v0 = V.find(z => !z.x || z.x > k) || r, m = AMORTI(v0.f), ok = !!(J[k] || {})[r.id], pa = !!(E.pauses || {})[lundi(k)], att = k === c && !ok; let v = ok ? 1 : 0; if (v0.f < 7) { let w = 0; for (let i = 0; i < 7; i++) if ((J[plus(k, -i)] || {})[r.id]) w++; const vecu = Math.min(7, ecart(d0, k) + 1); v = Math.min(1, w / Math.max(1, v0.f * vecu / 7)) }
        if (!pa && !att) f = f * m + v * (1 - m); if (ok) { tot++; const t = (H[k] || {})[r.id]; if (t != null) { hs += t < 180 ? t + 1440 : t; hn++ } } if (!pa && !att) { const w = jw[jds(k)]; w[1]++; if (ok) w[0]++; if (v0.f >= 7) { serie = ok ? serie + 1 : 0; rec = Math.max(rec, serie) } } q.push({ c: k, v: f, ok, pause: pa })
      }
      const x = b.regles[r.id] || { ok: 0, sur: 0 }, a = q[Math.max(0, q.length - 8)]; return { r, q, force: f, avant: q.length > 7 ? a.v : null, tot, ok: x.ok, sur: x.sur, serie, record: rec, jours: jw, heure: hn > 2 ? Math.round(hs / hn) % 1440 : null };
    });
    /* à ce rythme : les jours réussis attendus à la fin, d’après les 14 derniers */
    const r14 = compte.slice(-14), taux = r14.length ? r14.filter(x => x.tenu).length / r14.length : 0, f = fin(S), reste = f ? Math.max(0, ecart(c, f)) + (L[der] && L[der].tenu ? 0 : c <= f ? 1 : 0) : 0;
    return { ...b, force, semaine7, heures, nh, series, ici, avant, liste: regles, valides: [...new Set(S.regles.map(r => r.id))].reduce((a, i) => a + L.filter(x => (J[x.c] || {})[i]).length, 0), prevu: f && r14.length >= 7 ? Math.min(S.duree, Math.round(b.tenus + reste * taux)) : null, parfaits: L.filter(x => x.plein && !x.pause).length };
  }

  /* ---------- ce qu’on dit de soi à un ami : une lettre par jour depuis le début (0 à 8 = part faite, 9 = tenu, p = pause, l = libre) ---------- */
  const trace = (E, c) => { const S = E.saison; if (!S) return null; const b = bilan(E, c); return { d: S.debut, s: b.L.map(x => x.pause ? 'p' : x.libre ? 'l' : x.tenu ? '9' : String(Math.min(8, Math.floor(x.part * 9)))).join('').slice(-400), n: S.sansfin ? numero(S, c) : Math.min(S.duree, numero(S, c)), m: S.mode, f: S.sansfin ? 0 : S.duree } };
  /* le dernier jour du parcours de quelqu’un, s’il en a un */
  const finDe = t => t && t.f ? plus(t.d, t.f - 1) : '';
  const lit = (t, c) => { if (!t || !t.s) return ''; const fin = plus(t.d, t.n - 1), i = t.s.length - 1 - ecart(c, fin); return t.s[i] || '' };
  /* la flamme d’un duo : jours de suite où les deux ont tenu (pause et jour libre n’éteignent rien) */
  function flamme(a, b, c) { const etat = k => { const x = lit(a, k), y = lit(b, k); if (!x || !y) return 'x'; if ('pl'.includes(x) || 'pl'.includes(y)) return x === '9' || y === '9' ? 'n' : 'n'; return x === '9' && y === '9' ? 'o' : 'x' }; let n = 0, k = etat(c) === 'o' ? c : plus(c, -1); for (let i = 0; i < 400; i++, k = plus(k, -1)) { const e = etat(k); if (e === 'n') continue; if (e === 'x') break; n++ } return { n, auj: etat(c) === 'o' } }

  /* la flamme des semaines : une semaine réussie (bocal plein) l’allume. La première semaine manquée est couverte par le gel, un seul par tranche de 90 jours ; la suivante l’éteint, et on peut la rallumer.
     Une semaine en pause ou trop courte (moins de quatre jours) ne compte ni pour, ni contre. etat : 'ok', 'gel', 'rate', 'neutre', 'ici', 'futur' */
  function flammeSem(E, c) {
    const S = E.saison; if (!S || c < S.debut) return { n: 0, record: 0, gel: 1, L: [] }; const B = bocaux(E, c), L = []; let n = 0, rec = 0, pris = -1; for (const b of B) { const t = Math.floor(b.w / 13), dedans = b.etat === 'passe' || (b.etat === 'ici' && (b.plein || (fin(S) && c >= fin(S)))); let e = b.etat; if (dedans) { if (b.pause || b.jours < 4) e = 'neutre'; else if (b.plein) { e = 'ok'; n++; rec = Math.max(rec, n) } else if (n && pris !== t) { e = 'gel'; pris = t } else { e = 'rate'; n = 0 } } L.push({ w: b.w, l: b.l, etat: e }) }
    return { n, record: rec, gel: pris !== Math.floor(semaine(S, c) / 13) ? 1 : 0, L };
  }
  /* les paliers d’une série : chacun a sa bille */
  const RANGS = [[3, 'Argile'], [7, 'Cuivre'], [14, 'Argent'], [30, 'Or'], [45, 'Nacre'], [60, 'Diamant'], [90, 'Arc-en-ciel']];
  const rang = n => { let i = -1; while (i + 1 < RANGS.length && n >= RANGS[i + 1][0]) i++; const s = RANGS[i + 1]; return { i, nom: i < 0 ? '' : RANGS[i][1], suivant: s ? { n: s[0], nom: s[1] } : null } };
  /* la série de quelqu’un, lue dans ce qu’il partage : pause et jour libre ne comptent pas, aujourd’hui n’est pas encore perdu. Un parcours terminé garde la sienne sept jours, le temps d’en commencer un autre. */
  function serieDe(t, c) { const z = finDe(t), clos = !!z && c > z; if (clos) { if (ecart(z, c) > 7) return 0; c = z } let n = 0; for (let i = 0, k = c; i < 400; i++, k = plus(k, -1)) { const x = lit(t, k); if (x === '9') n++; else if (x === 'p' || x === 'l' || (!i && !clos)) continue; else break } return n }
  /* le duel : 100 points chacun au départ, un de moins par journée manquée, le meilleur score au dernier jour l’emporte. Il part du jour où les deux ont commencé et dure jusqu’à la fin du parcours qui se termine en premier (90 jours si aucun n’a de fin) : les deux téléphones trouvent donc le même score sans rien s’envoyer de plus */
  function duel(a, b, c) {
    if (!a || !b) return null; let d = a.d > b.d ? a.d : b.d; const e = [finDe(a), finDe(b)].filter(Boolean).sort()[0] || ''; if (c < d || (e && e < d)) return null; if (!e) while (ecart(d, c) >= 90) d = plus(d, 90);
    const z = e || plus(d, 89), sur = ecart(d, z) + 1, jour = Math.min(sur, ecart(d, c) + 1), pts = t => { let p = 100, vus = 0; for (let k = d; k <= c && k <= z; k = plus(k, 1)) { const x = lit(t, k); if (!x) continue; vus++; if (k !== c && /\d/.test(x) && x !== '9') p-- } return { p, vus } }, x = pts(a), y = pts(b); return { d, x: x.p, y: y.p, jour, sur, reste: sur - jour, fini: c > z, vu: x.vus && y.vus };
  }
  /* la flamme d’un groupe : jours de suite où au moins la moitié des membres ont réussi. On ne compte que ceux dont on a des nouvelles ce jour-là, deux au moins */
  function flammeGroupe(T, c) { const etat = k => { const L = T.map(t => lit(t, k)).filter(x => x && !'pl'.includes(x)); return L.length < 2 ? 'n' : L.filter(x => x === '9').length * 2 >= L.length ? 'o' : 'x' }; let n = 0, vide = 0; for (let i = 0, k = c; i < 400 && vide < 8; i++, k = plus(k, -1)) { const e = etat(k); if (e === 'o') { n++; vide = 0 } else if (e === 'x' && i) break; else vide++ } return { n, auj: etat(c) === 'o' } }
  /* les journées manquées de la semaine, sans compter aujourd’hui */
  const manquesSem = (t, c) => { let n = 0; for (let k = lundi(c); k < c; k = plus(k, 1)) { const x = lit(t, k); if (/\d/.test(x) && x !== '9') n++ } return n };
  /* les dates de départ communes : 1er janvier, 1er mars, 1er juin, 1er octobre */
  const DEPARTS = ['01-01', '03-01', '06-01', '10-01'], prochainDepart = c => { const a = +c.slice(0, 4), L = [a, a + 1].flatMap(y => DEPARTS.map(d => y + '-' + d)); return L.find(d => d > c) };

  return { flammeSem, RANGS, rang, serieDe, finDe, duel, flammeGroupe, manquesSem, prochainDepart, cle, date, plus, ecart, jds, lundi, auj, maintenant, dit, actives, but, faitSem, due, seuil, jour, fin, numero, semaines, semaine, bocal, bocaux, bilan, stats, semainePleine, pompes, coupe, defi, CHANCES, tirage, ouvre, SERIES, gains, PALIERS, primes, prochains, trace, lit, flamme, FIN, devine, propre, flou, pistes, origine, versions, couleurDe };
})();
if (typeof module !== 'undefined') module.exports = D;
