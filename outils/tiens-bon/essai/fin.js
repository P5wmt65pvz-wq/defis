/* Version d’essai de « Stay Cold », chargé juste avant le démarrage : le bouton « Essai », des amis joués par l’ordinateur, et une réponse honnête là où le cadre de la page bloque.
   Rien de ceci n’est dans la vraie appli. */
(() => {
  const J = 864e5, K = 'tiens-bon.essai.', note = (k, v) => { try { v === null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, v) } catch { } };

  /* ---------- les amis : s = combien de règles, rate = les jours manqués (sur neuf), tard = pas encore fini aujourd’hui ---------- */
  const GENS = {
    zoezoezoezo1: { p: 'Zoé', k: 'tortue', b: 'lagon', s: 5, rate: [], vt: [30, 70, 92], pompes: 1 },
    malikmalikm1: { p: 'Malik', k: 'fennec', b: 'reglisse', s: 4, rate: [3, 6], vt: [12, 44, 81], tard: 1, pompes: 9 },
    groupegroup0: { p: 'Inès', k: 'chat', b: 'abeille', s: 6, rate: [5], vt: [20, 55] },
    groupegroup1: { p: 'Théo', k: 'cerbere', b: 'fraise', s: 3, rate: [1, 2, 7], vt: [], tard: 1 },
    groupegroup2: { p: 'Lou', k: 'mouton', b: 'galaxie', s: 5, rate: [4], vt: [63] },
    groupegroup3: { p: 'Sacha', k: 'panda', b: 'raisin', s: 4, rate: [0, 8], vt: [5, 77], tard: 1 }
  }, DUO = ['zoezoezoezo1', 'malikmalikm1'], CLASSE = Object.keys(GENS).filter(i => !DUO.includes(i));
  let PLEINE = ''; try { PLEINE = localStorage.getItem(K + 'pleine') || '' } catch { } /* « Finir une semaine » : cette semaine-là, personne n’a rien manqué */
  const rate = (i, q) => D.lundi(q) !== PLEINE && GENS[i].rate.includes(D.ecart('2026-01-05', q) % 9), tard = i => GENS[i].tard && D.lundi(D.auj()) !== PLEINE, demi = i => Math.ceil(GENS[i].s / 2);
  /* une semaine en billes : ce qu’il y a dans le bocal, l’objectif, les journées tenues */
  function semaineDe(i, l, d, c, fini) { let b = 0, o = 0, k = 0; for (let x = 0; x < 7; x++) { const q = D.plus(l, x); if (q < d) continue; o += GENS[i].s; if (q > c) continue; const ok = q === c ? fini : !rate(i, q); b += ok ? GENS[i].s : demi(i); k += ok ? 1 : 0 } return [l, b, o, k] }
  /* ce que l’appli d’un ami enverrait d’elle-même */
  function nouvelles(i, fini, d) {
    const g = GENS[i], a = E.amis.liste[i] || {}, c = D.auj(); d = d || a.d || c; if (d > c) d = c; const n = D.ecart(d, c) + 1, tot = Math.min(n, 100), P = g.pompes && E.pompes && E.pompes.debut <= c, np = P ? D.ecart(E.pompes.debut, c) + 1 : 0;
    const s = Array.from({ length: tot }, (_, x) => { const q = D.plus(c, x - tot + 1); return q === c ? (fini ? '9' : '5') : rate(i, q) ? '6' : '9' }).join('');
    return { i, p: g.p, k: g.k, b: g.b, v: Math.max(D.maintenant().getTime(), (a.v || 0) + 1), t: { d, s, n, m: 'fond' }, a: c, n: fini ? g.s : demi(i), s: g.s, pd: P ? E.pompes.debut : '', pt: P ? Math.max(0, np * (np + 1) / 2 - (g.pompes - 1) * 7) : 0, w: semaineDe(i, D.lundi(c), d, c, fini), vt: g.vt, q: 0 };
  }
  const lesAmis = () => Object.keys(E.amis.liste).filter(i => GENS[i] && !E.amis.liste[i].parti), aFini = i => { const a = E.amis.liste[i]; return a.a === D.auj() && a.n >= a.s };
  const semaineRangee = (i, w) => { const S = E.semaines = E.semaines || {}; (S[w[0]] = S[w[0]] || {})[i] = w.slice(1) };
  /* un nouveau jour : chacun a déjà fait une partie de sa journée, sans message */
  function rafraichit() { for (const i of lesAmis()) if (E.amis.liste[i].a !== D.auj()) { const x = AMIS.propre(nouvelles(i, !tard(i))); Object.assign(E.amis.liste[i], x); if (E.amis.liste[i].duo) semaineRangee(i, x.w) } garde() }
  const finit = i => { if (E.amis.liste[i] && !aFini(i)) AMIS.recoit(i, { t: 'etat', m: nouvelles(i, true), g: {}, l: [] }) };
  /* un par un, les retardataires finissent leur journée pendant qu’on regarde */
  let tV = 0; const vie = (ms = 15000) => { clearTimeout(tV); tV = setTimeout(() => { const L = lesAmis().filter(i => !aFini(i)), i = L.find(i => E.amis.liste[i].duo) || L[0]; if (!i) return; if (!document.hidden && !$('#feuille').open && $('#plein').hidden) finit(i); vie(24000) }, ms) };

  /* ---------- inviter : on fait comme si le lien venait d’être ouvert ---------- */
  let invite = null; const vraieInvite = A.invite, vraieCopie = copie;
  A.invite = b => { invite = { t: b.dataset.t, g: b.dataset.g }; return vraieInvite(b) };
  copie = async t => { const ok = await vraieCopie(t), f = $('#feuille'); if (invite && f.open && $('#co', f) && /#a=/.test(t)) { const v = invite; invite = null; setTimeout(() => arrive(v), 1700) } return ok };
  const entre = (i, g) => { if (E.amis.liste[i] && E.amis.liste[i].parti) delete E.amis.liste[i]; AMIS.recoit(i, { t: 'etat', m: nouvelles(i, !tard(i), D.auj()), g: g ? { [g]: { n: E.amis.groupes[g].n, m: [i] } } : {}, l: [] }) };
  function arrive({ t, g }) {
    const G = t === 'groupe' && E.amis.groupes[g], libre = i => G ? !G.m[i] : !E.amis.liste[i] || E.amis.liste[i].parti, L = (G ? [...CLASSE, ...DUO] : [...DUO, ...CLASSE]).filter(libre).slice(0, G ? 4 : 1); fermeFeuille();
    if (!L.length) return dis('Essai : tous les amis d’exemple sont déjà là.'); dis(G ? 'Essai : ' + s_(L.length, 'personne ouvre', 'personnes ouvrent') + ' ton lien.' : 'Essai : ' + GENS[L[0]].p + ' ouvre ton lien.'); L.forEach((i, k) => setTimeout(() => entre(i, G && g), 3000 + k * 1500)); vie(24000);
  }
  /* un encouragement, et la personne termine sa journée */
  AMIS.relie = i => !!PRESENTS[i]; AMIS.dit = (i, m) => { if (m.t === 'coude') setTimeout(() => finit(i), 3600) };

  /* ---------- ce que le cadre refuse ---------- */
  const vraiDis = dis; dis = (t, ms) => { if (!/^(Image enregistrée|Copie enregistrée)/.test(t)) vraiDis(t, ms) }; /* l’appli l’annonce tout de suite ; ici, on attend la réponse */
  enregistre = async (b, nom) => { let d = null; try { d = window.claude && claude.use ? await claude.use('downloads') : null } catch { } if (d) try { await d.save({ filename: nom, data: b }); return vraiDis('Fichier enregistré.', 4000) } catch (e) { if (e && e.code === 'declined') return dis('Enregistrement annulé.') } dis('Dans l’essai, rien ne s’enregistre sur ton appareil.', 3600) };
  IMG.lit('x').catch(() => { const m = new Map(); Object.assign(IMG, { met: async (j, x) => { m.set(j, x) }, lit: async j => m.get(j), ote: async j => { m.delete(j) }, vide: async () => m.clear() }) });
  document.addEventListener('click', async e => { const a = e.target.closest && e.target.closest('a[href="mentions.html"]'); if (!a) return; e.preventDefault(); try { const d = new DOMParser().parseFromString(await (await fetch('mentions.html')).text(), 'text/html'); feuille('Mentions et crédits', '<div class="petites">' + [...d.querySelectorAll('main section')].map(s => s.outerHTML).join('') + '</div>') } catch { dis('Cette page ne s’ouvre pas dans l’essai.') } }, true);

  /* ---------- sauter dans le temps ---------- */
  const SIGNE = 'M8 96L30 58L52 24L60 40L48 92L72 66L92 58L96 78L118 60L134 70L152 52L176 74L214 50L262 66', SEPT = ['soda', 'table', 'ecran', 'sport', 'lire', 'dehors', 'dodo'];
  const prevue = (r, q) => r.f >= 7 || Math.floor((D.jds(q) + 1) * r.f / 7) > Math.floor(D.jds(q) * r.f / 7);
  /* n = quel jour du parcours ; reste = combien de règles il manque aujourd’hui (sinon, deux seulement sont tenues) */
  function parcours(n, reste) {
    const c = D.auj(), deb = D.plus(c, 1 - n), avant = E, siennes = E.saison ? E.saison.regles.filter(r => !r.x) : [], R = (siennes.length > 2 ? siennes : SEPT.map(id => REGLES.find(r => r.id === id))).map(r => { const { x, ...y } = r; return { ...y, d: deb } }), jours = {}, manques = [5, 13, 37, 52], heures = {}, sante = { j: {} }, ORDRE = ['lire', 'sport', 'ecran', 'dodo', 'dehors'], HAB = { soda: 1290, table: 1265, ecran: 1330, sport: 1110, lire: 1300, dehors: 780, dodo: 470 }; let gr = 11; const al = () => (gr = gr * 16807 % 2147483647) / 2147483647; al(); al();
    for (let k = 0; k < n; k++) { const q = D.plus(deb, k), L = R.filter(r => prevue(r, q)), garder = k === n - 1 ? (reste ? L.length - reste : 2) : manques.includes(k) || (D.jds(q) === 6 && k > 3 && k % 3) ? Math.ceil(L.length / 2) : L.length; /* les règles manquées sont surtout les plus difficiles : les graphiques ont quelque chose à dire */ const rang = r => ORDRE.indexOf(r.id) < 0 ? 9 : ORDRE.indexOf(r.id) + al() * 2.5, G = k === n - 1 ? L.slice(0, garder) : [...L].sort((a, b) => rang(b) - rang(a)).slice(0, garder); if (garder) { jours[q] = Object.fromEntries(G.map(r => [r.id, 1])); heures[q] = Object.fromEntries(G.map(r => [r.id, Math.floor((HAB[r.id] || 1280) + al() * 100 - 50) % 1440])) } sante.j[q] = { pas: Math.round(5400 + al() * 8200), sommeil: Math.round((6.4 + al() * 2.4) * 10) / 10 } }
    const N = { ...VIDE(), prenom: avant.prenom || 'Sam', perso: avant.perso, bille: avant.bille, ton: avant.ton, heure: avant.heure, rappel: avant.rappel, matin: avant.matin, sons: avant.sons, vibre: avant.vibre };
    N.saison = { debut: deb, mode: 'fond', modes: [[deb, 'fond']], duree: 90, sansfin: 0, signe: (avant.saison && avant.saison.signe) || SIGNE, regles: R }; N.jours = jours; N.h = heures; N.sante = sante; N.vu = { bienvenue: 1, geste: 1, persoPris: 1 };
    N.pompes = { debut: deb, faits: Object.fromEntries(Array.from({ length: n - 1 }, (_, k) => [D.plus(deb, k), k + 1])), enjeu: ENJEUX[0], avec: 'ami', signe: '' };
    if (n <= 30) N.defis = { gainage: { debut: deb, faits: Object.fromEntries(Array.from({ length: n - 1 }, (_, k) => [D.plus(deb, k), 1])) } };
    const A1 = CARTES.map(x => x.n).filter(x => n > 60 ? x % 7 : x % 5 === 1 || x % 11 === 3); N.cartes = { ...N.cartes, eclats: 215, ouverts: A1.length, album: Object.fromEntries(A1.map((x, k) => [x, k % 6 ? 1 : 2])), vitrine: A1.slice(-3), gagnes: { bienvenue: 1 }, derniers: A1.slice(-5) };
    N.amis = { id: avant.amis.id || AMIS.hasard(12), liste: {}, groupes: {}, ouvert: 1 }; E = complete(N); D.gains(E, c); E.cartes.paquets = 2; /* les paquets des jours passés sont déjà ouverts */
    for (const i in GENS) { E.amis.liste[i] = { ...AMIS.propre(nouvelles(i, !tard(i), deb)), duo: DUO.includes(i) ? 1 : 0, parti: 0, d: deb }; if (DUO.includes(i)) for (let l = D.lundi(deb); l <= c; l = D.plus(l, 7)) semaineRangee(i, semaineDe(i, l, deb, c, !tard(i))) }
    E.amis.groupes.gggggggg = { n: 'La classe', m: Object.fromEntries([...Object.keys(GENS), E.amis.id].map(i => [i, 1])), d: deb };
  }
  /* quelques photos d’exemple, dessinées ici : toujours au même endroit, un peu plus à l’aise à chaque fois */
  async function photos(n, sans = 0) {
    const c = D.auj(), pas = n > 60 ? 9 : 3, murs = ['#3E7BF2', '#FF7A59', '#B9A2F5', '#FF9EC4', '#3FB8C9', '#7CC7F2']; try { await IMG.vide() } catch { }
    for (let k = 0, x = 0; k < n - 1 - sans; k += pas, x++) try { const i = await image(persoImg(E.perso, x % 3 === 2 ? 'joie' : '')), v = document.createElement('canvas'), g = v.getContext('2d'), T = 470 + 90 * k / n, j = D.plus(c, k + 1 - n); v.width = 640; v.height = 800; g.fillStyle = murs[x % 6]; g.fillRect(0, 0, 640, 800); g.fillStyle = 'rgba(255,255,255,.24)'; g.beginPath(); g.arc(320, 430, 330, 0, 7); g.fill(); g.fillStyle = 'rgba(43,22,96,.24)'; g.beginPath(); g.ellipse(320, 668, T * .4, 26, 0, 0, 7); g.fill(); g.save(); g.translate(320 + (x % 3 - 1) * 12, 680); g.rotate((x % 4 - 1.5) * .02); g.drawImage(i, -T / 2, -T, T, T); g.restore(); g.fillStyle = '#2B1660'; g.font = '600 26px Rubik,sans-serif'; g.textAlign = 'center'; g.fillText('photo d’exemple', 320, 758); await IMG.met(j, await new Promise(ok => v.toBlob(ok, 'image/jpeg', .86))); E.photos[j] = 1 } catch { }
    garde(); if (VUE === 'jour' && !$('#feuille').open) rend();
  }
  function montre1(v = 'jour') { garde(); COUR.oublie(); if (!$('#plein').hidden) fermePlein(); va(v); AMIS.lance(); vie() }
  const horloge = ms => { window.DECALE = ms; note('decale', ms || null) }, saute = (n, reste, dimanche) => { fermeFeuille(); horloge(0); if (dimanche) horloge((6 - D.jds(D.auj())) * J); PLEINE = dimanche ? D.lundi(D.auj()) : ''; note('pleine', PLEINE || null); parcours(n, reste); montre1(); photos(n) };
  const depuis = n => { fermeFeuille(); horloge(0); PLEINE = ''; note('pleine', null); parcours(n, 0) };
  const FAIRE = {
    demain() { horloge(DECALE + J); rafraichit(); D.gains(E, D.auj()); montre1(); dis('Nous sommes ' + jourLong(D.auj()) + '.', 3000) },
    j24: () => saute(24, 0), plein: () => saute(28, 1, 1), j90: () => saute(90, 1),
    /* le lendemain du dernier jour ; puis cinq jours sans rien valider */
    fin() { depuis(90); const c = D.auj(); for (const r of E.saison.regles) E.jours[c][r.id] = 1; photos(90); horloge(J); rafraichit(); D.gains(E, D.auj()); E.cartes.paquets = 0; montre1() },
    absent() { depuis(20); for (let i = 0; i < 6; i++) delete E.jours[D.plus(D.auj(), -i)]; E.cartes.paquets = 0; montre1(); photos(20, 5) },
    paquets() { E.cartes.paquets += 3; montre1('cartes') },
    ciel() { try { localStorage.setItem('tiens-bon.lumiere', CIEL.moment() === 'nuit' ? 'jour' : 'nuit') } catch { } CIEL.applique(); montre1() },
    /* la même journée, à vingt heures */
    soir() { const d = D.maintenant(), h = new Date(d); h.setHours(20, 0, 0, 0); horloge(DECALE + Math.max(0, h - d)); montre1(); dis('Il est vingt heures.', 3000) },
    async zero() { horloge(0); clearTimeout(tV); E = VIDE(); garde(); COUR.oublie(); if (!$('#plein').hidden) fermePlein(); va('jour'); try { await IMG.vide() } catch { } demarre() }
  };
  A.efface = async () => { if (await demande('Tout effacer ?', 'Tes règles, tes journées, tes cartes, tes photos et tes amis seront effacés définitivement.', 'Tout effacer')) FAIRE.zero() };

  /* ---------- le bouton « Essai » et sa feuille ---------- */
  const li = (f, p, k, t, d) => `<button type="button" class="ligne" data-a="essaie" data-f="${f}"><i class="sceau" style="--c:${k}">${P(p)}</i><span><b>${t}</b><small>${d}</small></span>${P('caret-right')}</button>`;
  A.essai = () => feuille('Version d’essai', `<p>Zoé, Malik et les autres sont joués par l’ordinateur. Rien de ce que tu fais ici ne sort de cette page.</p><h3 class="t">Avancer dans le temps</h3><div class="bloc lignes">${E.saison || E.pompes || Object.keys(E.defis).length ? li('demain', 'calendar-check', '#FFC928', 'Passer au lendemain', 'Pour voir la journée suivante.') : ''}${E.saison ? li('soir', 'moon-stars', '#B9A2F5', 'Aller à ce soir', 'Pour voir ce que l’appli propose en fin de journée.') : ''}${li('j24', 'users', '#7FE0D6', 'Aller au jour 24', 'Avec des amis, un groupe et des cartes.')}${li('plein', 'jar', '#FF8F6E', 'Finir une semaine', 'Un dimanche, avec une seule règle à valider.')}${li('j90', 'flag-checkered', '#9BE3A8', 'Aller au jour 90', 'Le dernier jour, avec une seule règle à valider.')}${li('fin', 'trophy', '#FFC928', 'Voir la fin d’un parcours', 'Le lendemain du jour 90 : choisir la suite.')}${li('absent', 'sun', '#FFE08A', 'Revenir après une absence', 'Cinq jours sans rien valider.')}</div><h3 class="t">Autres essais</h3><div class="bloc lignes">${E.vu.bienvenue ? li('paquets', 'cards-three', '#FF9EC4', 'Recevoir trois paquets', 'Pour ouvrir des cartes tout de suite.') : ''}${li('ciel', 'moon-stars', '#C9B8FF', CIEL.moment() === 'nuit' ? 'Voir l’appli de jour' : 'Voir l’appli de nuit', 'Normalement, l’affichage suit l’heure de la journée.')}${li('zero', 'trash', '#FFFFFF', 'Recommencer depuis le début', 'Comme à la première ouverture.')}</div>`);
  A.essaie = b => { const f = FAIRE[b.dataset.f]; fermeFeuille(); f() };
  const s = document.createElement('style'); s.textContent = '.outil.essai{padding:0 2px;min-width:0}.outil.essai span,.essai-coin{font:700 14px/1 Rubik,sans-serif;background:#FFC928;color:#2B1660;border:3px solid #2B1660;border-radius:11px 9px 12px 8px;padding:5px 8px;rotate:-3deg}.essai-coin{display:none;position:fixed;right:10px;top:calc(8px + var(--haut));z-index:21;min-height:40px;padding:0 11px}body:has(#plein.arrivee:not([hidden]):not(.jour1)) .essai-coin{display:block}.petites{display:grid;gap:18px}.petites h2{font-size:21px;margin:0 0 6px}.petites :is(p,ul){margin:0;line-height:1.5}.petites ul{list-style:disc;padding-left:19px}.petites p+p{margin-top:8px}.petites a{color:#1F3BB0;font-weight:700;text-decoration:underline;overflow-wrap:anywhere}@media(max-width:350px){.outil.essai span{padding:4px 5px;font-size:12px}}'; document.head.append(s);
  const vraieNav = nav; nav = () => { vraieNav(); const o = $('#tete .outils'); if (o) o.insertAdjacentHTML('afterbegin', '<button type="button" class="outil essai" data-a="essai" aria-label="Version d’essai"><span>Essai</span></button>') };
  const coin = document.createElement('button'); coin.type = 'button'; coin.className = 'essai-coin'; coin.dataset.a = 'essai'; coin.textContent = 'Essai'; document.body.append(coin);

  if (Object.keys(E.amis.liste).length) rafraichit(); vie();
})();
