/* node donnees.cjs : tout ce qui se vérifie sans navigateur, en une seconde. Les calculs (journées, bocaux, séries, pompes, cartes, agenda), les textes, les pictogrammes, les images, et la liste de sw.js. */
const fs = require('fs'), path = require('path'), A = path.resolve(__dirname, '../../../tiens-bon'), lis = f => fs.readFileSync(path.join(A, f), 'utf8'), la = f => fs.existsSync(path.join(A, f));
const D = require(A + '/donnees.js'), C = require(A + '/contenu.js'), CARTES = new Function(lis('cartes-liste.js') + ';return CARTES')(), PICTOS = new Function(lis('pictos.js') + ';return PICTOS')();
let n = 0, rates = 0; const ok = (c, t) => { n++; if (!c) { rates++; console.log('RATÉ  ' + t) } }, egal = (a, b, t) => ok(JSON.stringify(a) === JSON.stringify(b), t + ' : ' + JSON.stringify(a) + ' au lieu de ' + JSON.stringify(b));
/* un hasard toujours pareil : les essais donnent le même résultat à chaque fois */
const hasard = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const neuf = (debut, regles, mode = 'fond') => ({ saison: { debut, mode, modes: [[debut, mode]], duree: 90, sansfin: 0, regles: regles.map(r => ({ d: debut, ...r })) }, jours: {}, pauses: {}, pompes: null, defis: {}, cartes: { eclats: 0, paquets: 0, ouverts: 0, garantie: 0, album: {}, neuves: {}, gagnes: {} } });
const Q = i => ({ id: i, f: 7 }), coche = (E, c, ...l) => { E.jours[c] = E.jours[c] || {}; for (const i of l) E.jours[c][i] = 1 };

/* ---------- les dates ---------- */
egal(D.plus('2026-12-31', 1), '2027-01-01', 'le lendemain du 31 décembre'); egal(D.plus('2027-03-28', 1), '2027-03-29', 'passage à l’heure d’été'); egal(D.plus('2026-10-25', 1), '2026-10-26', 'passage à l’heure d’hiver'); egal(D.ecart('2026-10-20', '2026-11-05'), 16, 'écart à travers l’heure d’hiver'); egal(D.ecart('2027-03-20', '2027-04-02'), 13, 'écart à travers l’heure d’été');
egal(D.lundi('2026-12-25'), '2026-12-21', 'le lundi d’un vendredi'); egal(D.lundi('2026-12-27'), '2026-12-21', 'le lundi d’un dimanche'); egal(D.jds('2026-12-21'), 0, 'lundi est le premier jour'); egal(D.dit('2027-01-01'), '1er janvier', 'le 1er');
egal(D.auj(new Date(2026, 11, 26, 2, 59)), '2026-12-25', 'à 2 h 59, c’est encore la veille'); egal(D.auj(new Date(2026, 11, 26, 3, 1)), '2026-12-26', 'à 3 h 01, c’est le jour même');

/* ---------- la journée, selon la façon de faire ---------- */
{
  const E = neuf('2026-12-21', [Q('a'), Q('b'), Q('c')]); let x = D.jour(E, '2026-12-21'); egal([x.n, x.total, x.seuil, x.tenu], [0, 3, 3, false], 'journée vide'); coche(E, '2026-12-21', 'a', 'b'); x = D.jour(E, '2026-12-21'); ok(!x.tenu && x.n === 2, 'deux règles sur trois ne suffisent pas à fond'); coche(E, '2026-12-21', 'c'); ok(D.jour(E, '2026-12-21').tenu, 'trois sur trois : journée tenue'); ok(D.jour(E, '2026-12-20').hors, 'avant le premier jour, rien');
  const F = neuf('2026-12-21', 'abcdefghij'.split('').map(Q), 'doux'); coche(F, '2026-12-21', ...'abcdefg'); x = D.jour(F, '2026-12-21'); ok(x.seuil === 7 && x.tenu && !x.plein, 'en douceur, sept sur dix suffisent'); F.jours['2026-12-21'] = { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1 }; ok(!D.jour(F, '2026-12-21').tenu, 'en douceur, six sur dix ne suffisent pas');
  for (let k = 1; k <= 12; k++) ok(D.seuil({ mode: 'doux' }, k, '2026-12-21') >= k * .7 - 1e-9 && D.seuil({ mode: 'doux' }, k, '2026-12-21') <= k, 'seuil en douceur pour ' + k);
  /* une règle « trois fois par semaine » n’est obligatoire que quand on ne peut plus la repousser */
  const G = neuf('2026-12-21', [Q('a'), { id: 's', f: 3 }]), du = c => D.jour(G, c).L.find(y => y.r.id === 's').due; egal(['21', '22', '23', '24', '25', '26', '27'].map(j => du('2026-12-' + j)), [false, false, false, false, true, true, true], 'sport trois fois : obligatoire à partir du vendredi si rien n’est fait'); coche(G, '2026-12-21', 's'); coche(G, '2026-12-23', 's'); egal(['24', '25', '26', '27'].map(j => du('2026-12-' + j)), [false, false, false, true], 'deux fois faites : la dernière tombe dimanche'); coche(G, '2026-12-24', 's'); ok(!du('2026-12-27'), 'trois fois faites : plus rien à faire');
  /* départ en cours de semaine : l’objectif est réduit */
  const H = neuf('2026-12-25', [{ id: 's', f: 3 }]); egal(D.but(H.saison, H.saison.regles[0], '2026-12-25'), 2, 'départ un vendredi : deux fois au lieu de trois'); egal(D.but(H.saison, H.saison.regles[0], '2026-12-28'), 3, 'la semaine suivante : trois');
  /* pas à pas : une règle ajoutée plus tard ne compte pas avant */
  const P = neuf('2026-12-21', [Q('a'), { ...Q('b'), d: '2026-12-23' }]); egal([D.jour(P, '2026-12-22').total, D.jour(P, '2026-12-23').total], [1, 2], 'pas à pas'); P.saison.regles[0].x = '2026-12-24'; egal([D.jour(P, '2026-12-23').total, D.jour(P, '2026-12-24').total], [2, 1], 'une règle retirée ne change pas le passé');
}

/* ---------- le bocal, les séries, la pause ---------- */
{
  const E = neuf('2026-12-21', [Q('a'), Q('b')]); for (let i = 0; i < 7; i++) coche(E, D.plus('2026-12-21', i), 'a', 'b'); let b = D.bocal(E, '2026-12-21'); egal([b.n, b.but, b.plein, b.manque], [14, 14, true, 0], 'une semaine entière remplit le bocal'); delete E.jours['2026-12-23'].a; b = D.bocal(E, '2026-12-21'); egal([b.n, b.plein, b.manque], [13, false, 1], 'une règle oubliée : il manque une bille');
  const G = neuf('2026-12-21', [Q('a'), { id: 's', f: 3 }]); for (let i = 0; i < 7; i++) coche(G, D.plus('2026-12-21', i), 's'); for (let i = 0; i < 6; i++) coche(G, D.plus('2026-12-21', i), 'a'); b = D.bocal(G, '2026-12-21'); ok(!b.plein && b.n === 13 && b.manque === 1, 'en faire plus que prévu ne remplace pas une règle oubliée');
  const S = neuf('2026-12-01', [Q('a')]); for (let i = 0; i < 20; i++) if (i !== 9) coche(S, D.plus('2026-12-01', i), 'a'); let x = D.bilan(S, '2026-12-20'); egal([x.serie, x.record, x.tenus, x.compte], [10, 10, 19, 20], 'série après un jour raté'); x = D.bilan(S, '2026-12-21'); egal([x.serie, x.compte], [10, 20], 'aujourd’hui pas encore fait : la série tient'); x = D.bilan(S, '2026-12-22'); egal(x.serie, 0, 'un jour entier raté : la série repart de zéro');
  S.pauses[D.lundi('2026-12-10')] = 1; x = D.bilan(S, '2026-12-20'); egal([x.serie, x.compte], [13, 13], 'une semaine en pause ne casse rien et ne compte pas'); ok(D.bocal(S, D.lundi('2026-12-10')).pause, 'bocal en pause');
  egal(D.semaines({ debut: '2026-12-25', duree: 90 }), 14, 'quatre-vingt-dix jours à partir d’un vendredi : quatorze bocaux'); egal(D.semaines({ debut: '2026-12-21', duree: 90 }), 13, 'à partir d’un lundi : treize'); egal(D.fin({ debut: '2026-12-25', duree: 90 }), '2027-03-24', 'le dernier jour'); egal(D.bocaux(neuf('2026-12-25', [Q('a')]), '2027-01-05').filter(b => b.etat === 'futur').length, 11, 'les bocaux à venir');
}

/* ---------- 365 pompes, défi de 30 jours ---------- */
{
  const P = { debut: '2027-01-01', faits: {} }; egal([D.pompes(P, '2026-12-25').attend, D.pompes(P, '2026-12-25').reste], [7, 0], 'avant le départ'); egal(D.pompes(P, '2027-01-01').reste, 1, 'une le premier jour'); egal(D.pompes(P, '2027-01-03').reste, 6, 'ce qui n’est pas fait s’ajoute : 1 + 2 + 3'); P.faits['2027-01-03'] = 6; egal([D.pompes(P, '2027-01-03').reste, D.pompes(P, '2027-01-04').reste], [0, 4], 'le retard rattrapé'); P.faits['2027-01-04'] = 9; egal([D.pompes(P, '2027-01-04').avance, D.pompes(P, '2027-01-05').reste], [5, 0], 'prendre de l’avance');
  let t = 0; for (let i = 1; i <= 365; i++) t += i; egal(t, 66795, 'le total de l’année'); const T = { debut: '2027-01-01', faits: { '2027-12-31': 66795 } }; ok(D.pompes(T, '2027-12-31').fini, 'un an, c’est fini'); for (let i = 1; i <= 365; i++) { const e = D.coupe(i), v = e.split(', puis ').reduce((s, m) => s + m.split(' séries de ').reduce((a, b) => a * b, 1), 0); if (i <= 10 ? e !== '' : v !== i) ok(false, 'découpe de ' + i + ' pompes : ' + e) } ok(1, 'les découpes');
  const X = { debut: '2027-01-01', faits: {} }; for (let i = 0; i < 30; i++) X.faits[D.plus('2027-01-01', i * 2)] = 1; ok(D.defi(X, '2027-03-01').fini && D.defi({ faits: { a: 1 } }, 'a').auj, 'trente cases, même avec des jours sautés');
}

/* ---------- les cartes ---------- */
{
  egal(CARTES.length, 96, 'le nombre de cartes'); egal(new Set(CARTES.map(c => c.n)).size, 96, 'des numéros tous différents'); egal(new Set(CARTES.map(c => c.c)).size, 96, 'des cartels tous différents'); for (const p in C.PERSOS) ok(CARTES.filter(c => c.p === p).length === 16, 'seize cartes pour ' + p); ok(CARTES.every(c => C.PERSOS[c.p] && C.TECHNIQUES.some(t => t.id === c.t)), 'perso et technique connus');
  for (const l of D.CHANCES) ok(Math.abs(l.reduce((a, b) => a + b) - 1) < 1e-9, 'les chances font cent pour cent'); const h = hasard(7), T = C.TECHNIQUES.map(t => t.id), K = neuf('2026-12-21', [Q('a')]).cartes; K.paquets = 4000; let sans = 0, pire = 0; const compte = {};
  for (let i = 0; i < 4000; i++) { const r = D.ouvre(K, CARTES, 'panda', h); if (r.L.length !== 5 || new Set(r.L.map(x => x.n)).size !== 5) { ok(false, 'cinq cartes différentes'); break } const t = r.L.map(x => T.indexOf(CARTES.find(c => c.n === x.n).t)); t.forEach(x => compte[x] = (compte[x] || 0) + 1); sans = t.some(x => x >= 3) ? 0 : sans + 1; pire = Math.max(pire, sans) } ok(pire < 10, 'une très rare au moins tous les dix paquets (au pire ' + pire + ' sans)'); egal(K.paquets, 0, 'chaque paquet ouvert est retiré'); egal(Object.keys(K.album).length, 96, 'on peut toutes les avoir');
  const lu = (s, x) => { const p = D.CHANCES; let z = 1; for (let i = 0; i < 5; i++) z *= 1 - p[i < 3 ? 0 : i - 2].slice(x).reduce((a, b) => a + b, 0); return 1 - z }; ok(Math.abs((1 - lu(0, 5)) - Math.pow(.9995, 3) * .997 * .987) < 1e-9, 'la chance d’une médaille par paquet');
  /* chaque paquet n’est donné qu’une fois */
  const E = neuf('2026-12-21', [Q('a')]); for (let i = 0; i < 7; i++) { const c = D.plus('2026-12-21', i); coche(E, c, 'a'); D.gains(E, c); D.gains(E, c) } egal(E.cartes.paquets, 7 + 1 + D.SERIES[7], 'sept journées, un bocal plein, une série de sept'); egal(D.gains(E, '2026-12-27'), [], 'rien de plus la deuxième fois');
  const Z = { ...neuf('2026-12-21', [Q('a')]).cartes }; Z.album = Object.fromEntries(CARTES.map(c => [c.n, 1])); const pr = D.primes(Z, CARTES); ok(pr.length === D.PALIERS.length + 6 + 1 && !D.primes(Z, CARTES).length, 'les primes de l’album, une seule fois'); ok(D.prochains(E, '2026-12-28').some(p => p.id === 'serie' && p.sur === 14), 'la prochaine série à viser');
}

/* ---------- entre amis ---------- */
{
  const E = neuf('2026-12-01', [Q('a'), Q('b')]), F = neuf('2026-12-10', [Q('a')]); for (let i = 0; i < 24; i++) coche(E, D.plus('2026-12-01', i), 'a', ...(i === 15 ? [] : ['b'])); for (let i = 0; i < 16; i++) coche(F, D.plus('2026-12-10', i), 'a'); const a = D.trace(E, '2026-12-25'), b = D.trace(F, '2026-12-25'); egal(a.s.length, 25, 'une lettre par jour'); egal([D.lit(a, '2026-12-16'), D.lit(a, '2026-12-24'), D.lit(a, '2026-12-25'), D.lit(a, '2026-11-30')], ['4', '9', '0', ''], 'ce que lit un ami'); egal(D.flamme(a, b, '2026-12-25'), { n: 8, auj: false }, 'la flamme du duo : du 17 au 24'); coche(E, '2026-12-25', 'a', 'b'); egal(D.flamme(D.trace(E, '2026-12-25'), b, '2026-12-25'), { n: 9, auj: true }, 'elle grandit quand les deux ont tenu'); E.pauses[D.lundi('2026-12-25')] = 1; ok(D.flamme(D.trace(E, '2026-12-25'), b, '2026-12-25').n >= 4, 'une semaine en pause ne l’éteint pas');
}

/* ---------- l’agenda ---------- */
{
  const S = neuf('2026-12-25', [Q('a')]).saison, t = D.agenda(S, '23:55', C.RAPPELS.direct, 'Tiens bon', 'https://exemple.fr/tiens-bon/', '2026-12-25'), L = t.split('\r\n'); egal((t.match(/BEGIN:VEVENT/g) || []).length, 90, 'un rappel par soir'); egal((t.match(/BEGIN:VALARM/g) || []).length, 90, 'avec une alarme'); ok(L.every(l => Buffer.byteLength(l) <= 75), 'lignes de 75 octets au plus'); ok(!/[^\r]\n/.test(t), 'fins de ligne de la norme'); ok(t.includes('DTSTART:20261225T235500') && t.includes('DTEND:20261226T000500'), 'un rappel à 23 h 55 finit le lendemain'); egal(new Set(t.match(/UID:[^\r]+/g)).size, 90, 'identifiants tous différents'); ok(D.agenda(S, '21:00', C.RAPPELS.direct, 'Tiens bon', '', '2027-03-20').match(/BEGIN:VEVENT/g).length === 5, 'refait en route : seulement les jours qui restent');
}

/* ---------- les textes ---------- */
{
  egal(C.PHRASES.length, 90, 'une phrase par jour'); egal(new Set(C.PHRASES).size, 90, 'toutes différentes'); const tout = JSON.stringify([C.REGLES, C.DEFIS, C.PHRASES, C.PHRASES_LIBRES, C.RAPPELS, C.CONSEILS, C.ASTUCES, C.VOIX, C.ENJEUX, C.MODES]) + JSON.stringify(CARTES);
  ok(!/[a-zà-ÿ]'[a-zà-ÿ]/i.test(tout), 'des apostrophes courbes partout'); ok(!/\p{Extended_Pictographic}/u.test(tout.replace(/[©®™]/g, '')), 'pas d’emoji'); ok(!/\b(pote|potes|machin|truc|ouais|kiffer|lol)\b/i.test(tout), 'pas de mot qui sonne faux'); ok(!/undefined|\bnull\b|NaN|\[object/.test(tout.replace(/"[a-z]+":null/g, '')), 'pas de reste de programme'); ok(!/\b(vous avez|votre règle|vos règles)\b/i.test(tout), 'on tutoie partout'); ok(!/ {2}|\.\.\.| ,| \./.test(tout), 'ni double espace, ni trois points, ni espace avant une virgule'); ok(!/kilo|calorie|maigrir|mincir|r[ée]gime\b|poids id/i.test(tout), 'jamais de poids ni de calories');
  for (const i of C.DEPART) ok(C.REGLES.some(r => r.id === i), 'règle de départ ' + i); for (const i in C.ASTUCES) ok(C.REGLES.some(r => r.id === i), 'astuce pour une règle qui existe : ' + i); for (const p in C.PERSOS) for (const k of ['matin', 'reste', 'une', 'tenu', 'tard', 'rate', 'pause', 'bille', 'libre']) ok(((C.VOIX[p] || {})[k] || []).length, 'voix de ' + p + ' : ' + k); ok(Object.values(C.VOIX).every(v => v.reste.every(t => t.includes('{r}'))), 'chaque « reste » dit combien');
  /* le ton (25/12/2026) : ni argot, ni oral relâché, ni reproche, dans toute l’appli. Les textes sont pris dans le code, sans les commentaires. */
  const ecrans = fs.readdirSync(A).filter(f => /\.(js|html)$/.test(f) && !/^(monde|pictos|sw)\.js$/.test(f)).map(f => [f, lis(f).replace(/\/\*[\s\S]*?\*\//g, '')]), faux = /flemme|\bdodos\b|kebab|canapé|\bT’as\b|\bC’est pas\b|\bpub\b|\blâch(?:e|es|er|é)\b|qui tient|on avise|perd, c’est|râteau|\bboulot\b|\bbosser?\b|\bzut\b|\bmouais\b/i; for (const [f, t] of ecrans) { const x = t.match(faux); ok(!x, f + ' : ancien ton « ' + (x && t.slice(Math.max(0, x.index - 30), x.index + 40)) + ' »') }
  /* on ne sait pas si la personne est un garçon ou une fille : rien ne s’accorde avec elle */
  ok(!/\b(tu es|tu seras|t’es) (prêt|fier|content|sûr|seul|motivé|fatigué|arrivé|allé|resté|venu)/i.test(ecrans.map(x => x[1]).join('\n')), 'aucun accord avec la personne');
  /* une phrase du jour : trois lignes au plus à l’écran */
  ok(C.PHRASES.every(t => t.length <= 130), 'phrases du jour courtes'); ok(C.PHRASES_LIBRES.length >= 30 && C.PHRASES_LIBRES.every(t => C.PHRASES.includes(t) && !/~/.test(t)) && C.PHRASES.every(t => !/~/.test(t)), 'les phrases sans date resservent'); ok(C.PHRASES_LIBRES.every(t => !/\b(jour|semaine|mois) (déjà|restant)|parcours|moitié|tiers|\d+e?\b.*jour|semaines/i.test(t)), 'et ne parlent d’aucun jour précis');
  /* un conseil pour chaque jour de l’année */
  const trous = []; for (let i = 0; i < 366; i++) { const m = D.plus('2028-01-01', i).slice(5); if (!C.CONSEILS.some(([a, b]) => m >= a && m <= b)) trous.push(m) } egal(trous, [], 'jours sans conseil');
}

/* ---------- les fichiers ---------- */
{
  const js = fs.readdirSync(A).filter(f => f.endsWith('.js')), code = js.filter(f => !/^(monde|pictos|cartes-liste)\.js$/.test(f)).map(lis).join('\n'), noms = new Set([...code.matchAll(/\bP\('([a-z-]+)'/g)].map(m => m[1])); C.REGLES.forEach(r => noms.add(r.p)); C.CONSEILS.forEach(c => noms.add(c[2])); Object.values(C.MODES).forEach(m => noms.add(m.p)); const sans = [...noms].filter(p => !PICTOS[p] && p !== 'v'); egal(sans, [], 'pictogrammes manquants');
  for (const c of CARTES) ok(la('cartes/' + c.n + '.webp'), 'image de la carte ' + c.n); for (const p in C.PERSOS) { ok(la('paquets/' + p + '.webp'), 'paquet de ' + p); for (const h of ['', '-joie', '-effort', '-compte']) ok(la('persos/' + p + h + '.webp'), p + h) }
  const BASE = new Function('self', lis('sw.js') + ';return BASE')({ addEventListener() { } }), html = lis('index.html') + lis('mentions.html'), css = lis('style.css'), dit = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]), url = [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => m[1]).filter(u => !/^(data|#)/.test(u));
  for (const f of BASE) ok(f === './' || la(f), 'sw.js garde un fichier qui n’existe pas : ' + f); egal(BASE.length, new Set(BASE).size, 'pas de fichier en double dans sw.js'); for (const f of js.filter(f => f !== 'sw.js')) ok(BASE.includes(f), 'sw.js oublie ' + f); for (const f of new Set([...dit, ...url])) { const g = f.split('?')[0]; ok(g === './' || la(g), 'fichier introuvable : ' + f); if (/\.(js|css|woff2|webp|html)$/.test(g)) ok(BASE.includes(g), 'sw.js oublie ' + g) }
  const M = JSON.parse(lis('manifest.webmanifest')); for (const i of M.icons) ok(la(i.src), 'icône ' + i.src); ok(M.icons.some(i => /maskable/.test(i.purpose || '')) && M.start_url === './', 'installable'); ok(!/https?:\/\/(?!0\.peerjs|example\.org\/|www\.w3\.org|github\.com|docs\.github|www\.cnil|cnil)/.test(code.replace(/\/\*[\s\S]*?\*\//g, '')), 'aucune adresse extérieure dans le code');
}
console.log((rates ? 'RATÉ' : 'BON ') + ' donnees : ' + (n - rates) + ' sur ' + n); process.exitCode = rates ? 1 : 0;
