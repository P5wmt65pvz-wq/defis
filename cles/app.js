/* Double des clés : tout reste dans ce navigateur (réglages et textes dans localStorage, photos dans IndexedDB). Aucun envoi. */
(() => {
  'use strict';
  const CLE = 'double-des-cles.v1', $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const vide = () => ({ v: 1, pret: false, date: '', type: 'loc', meuble: false, coloc: 'panda', essais: {}, faits: {}, perso: [], routines: {}, debut: '', argent: {}, fiche: {}, edl: { mode: 'entree', piece: 'Entrée', entree: {}, sortie: {}, pieces: [...EDL_PIECES], infos: {}, oubli: '' } });
  const complete = o => { const b = vide(), r = { ...b, ...(o && typeof o === 'object' ? o : {}) }; r.edl = { ...b.edl, ...(r.edl || {}) }; for (const k of ['essais', 'faits', 'routines', 'argent', 'fiche']) if (!r[k] || typeof r[k] !== 'object') r[k] = {}; if (!Array.isArray(r.perso)) r.perso = []; return r };
  let st, stockage = true; try { st = complete(JSON.parse(localStorage.getItem(CLE))) } catch { st = vide() }
  const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(st)); stockage = true } catch { if (stockage) mot('Ton navigateur refuse d’enregistrer. Fais une sauvegarde dans les réglages.'); stockage = false } };

  /* ---- dates, toujours en heure locale ---- */
  const deTexte = s => { const [a, m, j] = String(s).split('-').map(Number); return new Date(a, m - 1, j) };
  const enTexte = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const auj = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) };
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const ecart = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
  const beau = (d, an) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...(an || d.getFullYear() !== auj().getFullYear() ? { year: 'numeric' } : {}) });
  const quandDit = d => { const n = ecart(d, auj()); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n === -1 ? 'hier' : n < 0 ? 'il y a ' + -n + ' jours' : n < 8 ? 'dans ' + n + ' jours' : beau(d) };
  const joursAvant = () => st.date ? ecart(deTexte(st.date), auj()) : null;
  const chezToi = () => st.date && joursAvant() <= 0;
  const euro = n => Math.round(n).toLocaleString('fr-FR') + ' €';
  const nb = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) && n > 0 ? n : 0 };

  /* ---- petits outils d'affichage ---- */
  let tMot; const mot = t => { const m = $('#mot'); m.textContent = t; m.classList.add('on'); clearTimeout(tMot); tMot = setTimeout(() => m.classList.remove('on'), 3200) };
  const F = $('#feuille'); let retour;
  const feuille = (titre, corps, sous = '') => { $('#feuille-in').innerHTML = '<div class="f-tete"><div><h2 id="f-titre">' + titre + '</h2>' + (sous ? '<p class="doux">' + sous + '</p>' : '') + '</div><button class="ferme" type="button" data-a="ferme">Fermer</button></div>' + corps; F.setAttribute('aria-labelledby', 'f-titre'); if (!F.open) F.showModal(); F.scrollTop = 0 };
  const ferme = () => F.open && F.close();
  F.addEventListener('close', () => { const s = $('.vitrine svg'); if (s) s.style.transform = ''; const f = retour; retour = null; f?.() });
  F.addEventListener('click', e => { if (e.target === F) ferme() });
  const etapes = l => '<ol class="etapes">' + l.map(x => '<li><span>' + x + '</span></li>').join('') + '</ol>';
  const lien = l => l ? '<p><a href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + '</a></p>' : '';
  const ligne = (a, v, t, d, fait, cl = '') => '<li><button type="button" class="ligne ' + (fait ? 'fait ' : '') + cl + '" data-a="' + a + '" data-v="' + esc(v) + '"' + (fait === undefined ? '' : ' aria-pressed="' + !!fait + '"') + '>' + (fait === undefined ? '' : '<i class="rond"></i>') + '<span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>' + (fait === undefined ? '<i class="fleche"></i>' : '') + '</button></li>';

  /* ---- ce que les données veulent dire ---- */
  const essai = o => ESSAIS.find(e => e.o === o);
  const objets = () => new Set(ESSAIS.filter(e => st.essais[e.o]).map(e => e.o));
  const prochain = () => ESSAIS.find(e => !st.essais[e.o]);
  const mesDemarches = () => {
    const base = DEMARCHES.filter(d => !d.pour || d.pour === (st.type === 'res' ? 'res' : 'loc')).filter(d => !(d.id === 'reserve' && st.date && joursAvant() < -10)).filter(d => !(chezToi() && (d.j < -15 || d.id === 'sac')));
    return [...base, ...st.perso.map(p => ({ ...p, perso: true }))].map(d => ({ ...d, le: d.perso ? (d.date ? deTexte(d.date) : null) : st.date ? plus(deTexte(st.date), d.j) : null, fait: !!st.faits[d.id] })).sort((a, b) => (a.le ? +a.le : a.j != null ? 9e14 + a.j * 1e6 : 9e15) - (b.le ? +b.le : b.j != null ? 9e14 + b.j * 1e6 : 9e15));
  };
  const mesRoutines = () => ROUTINES.filter(r => !r.si || st.essais[r.si]).map(r => { const depuis = st.routines[r.id] || (r.si && st.essais[r.si] > st.debut ? st.essais[r.si] : st.debut) || enTexte(auj()), p = plus(deTexte(depuis), st.routines[r.id] ? r.n : 0); return { ...r, le: p, du: ecart(p, auj()), retard: ecart(auj(), deTexte(depuis)) - r.n } });
  const soucis = () => new Set(chezToi() ? mesRoutines().filter(r => r.souci && r.retard > Math.max(1, r.n * .5)).map(r => r.souci) : []);
  const nuit = () => { const t = document.documentElement.dataset.theme, h = new Date().getHours(); return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches || h >= 21 || h < 7 };

  /* ---- 1. l'appart ---- */
  let neuf = '';
  function etiquette() {
    const n = joursAvant(); if (n === null) return ['Bientôt', 'chez toi', 'Choisir une date'];
    if (n > 0) return ['J-' + n, 'avant tes clés', 'Changer la date'];
    return n === 0 ? ['Aujourd’hui', 'tu as les clés', 'Changer la date'] : ['Jour ' + (1 - n), 'chez toi', 'Changer la date'];
  }
  function suite() {
    const d = mesDemarches().find(x => !x.fait && x.le && ecart(x.le, auj()) <= (chezToi() ? 0 : 7)); const r = chezToi() ? mesRoutines().filter(x => x.du <= 0).sort((a, b) => !!b.souci - !!a.souci || b.retard / b.n - a.retard / a.n)[0] : null, e = prochain();
    if (d && !(r && soucis().size && ecart(d.le, auj()) < -14)) return { t: esc(d.t), s: esc(d.d || ''), b: '<button class="fort" type="button" data-a="demarche" data-v="' + esc(d.id) + '">Voir comment faire</button>' };
    if (r) return { t: r.t, s: r.d, b: '<button class="fort" type="button" data-a="routine" data-v="' + r.id + '">C’est fait</button>' };
    if (e) return { t: e.t, s: 'Compte ' + e.d + '. À la clé : ' + e.nom.replace(/^./, c => c.toLowerCase()) + '.', b: '<button class="fort" type="button" data-a="essai" data-v="' + e.o + '">Je m’y mets</button>' };
    return { t: 'Ton appart est complet. Toi aussi.', s: 'Tu sais faire les vingt choses qui comptent. Le reste, tu l’apprendras en vivant dedans.', b: '' };
  }
  function appart() {
    const o = objets(), n = nuit(), et = etiquette(), pos = APPART.point(5.35, 7.45, 0);
    const scene = '<section class="scene"><div class="vitrine">' + (st.pret ? '<button type="button" class="etiq" data-a="reglages" aria-label="' + et[0] + ', ' + et[1] + '. ' + et[2] + '"><span><b>' + et[0] + '</b>' + et[1] + '</span></button>' : '') + APPART.dessine({ objets: o, soucis: soucis(), nuit: n, neuf }) + (st.pret && st.coloc ? '<button type="button" class="coloc" data-a="coloc" style="left:' + pos[0].toFixed(1) + '%;top:' + pos[1].toFixed(1) + '%" aria-label="' + colocNom() + ', ton coloc"><img src="colocs/' + st.coloc + (neuf ? '-joie' : '') + '.webp" alt="" width="320" height="320"></button>' : '') + '</div></section>';
    neuf = '';
    if (!st.pret) return '<div class="appart">' + scene + '<div class="dessous">' + depart() + '</div></div>';
    const s = suite(), k = o.size;
    return '<div class="appart">' + scene + '<div class="dessous"><section class="suite"><h1>' + s.t + '</h1><p class="doux">' + s.s + '</p><div class="boutons">' + s.b + '</div></section>' +
      '<section><div class="quand"><h2>Tes pièces</h2><span class="doux">' + (k ? k + (k > 1 ? ' meubles sur ' : ' meuble sur ') + ESSAIS.length : 'tout est à gagner') + '</span></div><p class="doux petit" style="margin-bottom:12px">Chaque chose que tu apprends à faire apporte un meuble. Presque tout s’apprend déjà chez tes parents.</p><div class="pieces">' +
      Object.entries(APPART.PIECES).map(([p, q]) => { const l = ESSAIS.filter(e => APPART.pieceDe(e.o) === p), f = l.filter(e => st.essais[e.o]).length; return '<button type="button" class="piece" style="background:' + q.mur + '" data-a="piece" data-v="' + p + '"><b>' + q.nom + '</b><span>' + (f === l.length ? 'complète' : f + ' sur ' + l.length) + '</span></button>' }).join('') + '</div></section>' +
      (chezToi() && edlReste() >= 0 && !st.edl.fini ? '<section class="conseil"><h3>Ton état des lieux peut encore être complété</h3><p>' + (edlReste() === 0 ? 'C’est le dernier jour.' : 'Il te reste ' + edlReste() + (edlReste() > 1 ? ' jours.' : ' jour.')) + ' <a href="#etat-des-lieux">Vérifier</a></p></section>' : '') + '</div></div>';
  }
  const edlReste = () => 10 + (joursAvant() ?? -99);
  const questions = (d = {}) => {
    const c = (n, v, t) => '<label><input type="radio" name="' + n + '" value="' + v + '"' + (d[n] === v ? ' checked' : '') + '>' + t + '</label>';
    return '<fieldset class="choix"><legend>Tu pars quand ?</legend>' + c('quand', 'reve', 'Un jour. Pour l’instant je me prépare') + c('quand', 'date', 'J’ai une date, même approximative') + c('quand', 'deja', 'J’y suis déjà') + '</fieldset>' +
      '<label class="champ" id="q-date"' + (d.quand === 'reve' || !d.quand ? ' hidden' : '') + '><span></span><input type="date" name="date" value="' + esc(d.date || '') + '"></label>' +
      '<fieldset class="choix"><legend>Pour aller où ?</legend>' + c('type', 'loc', 'Un appart ou un studio, en solo ou à deux') + c('type', 'coloc', 'Une colocation') + c('type', 'res', 'Une résidence, un internat, un foyer') + '</fieldset>' +
      '<fieldset class="choix rang" id="q-meuble"' + (d.type === 'res' ? ' hidden' : '') + '><legend>Avec des meubles ?</legend>' + c('meuble', 'oui', 'Meublé') + c('meuble', 'non', 'Vide') + '</fieldset>';
  };
  const depart = () => '<section class="suite"><h1>Voilà ton premier appart. Il est vide.</h1><p class="doux">Apprends à te débrouiller, il se meuble. Le jour du départ, tu auras les dates, les comptes et quoi faire quand ça casse.</p></section><form id="f-depart" class="suite" style="gap:24px">' + questions({ type: 'loc', meuble: 'non' }) + '<div class="boutons"><button class="fort">Entrer</button></div><p class="doux petit">Pas de compte, pas de pub. Ce que tu écris reste sur cet appareil.</p></form>';
  function lisQuestions(f) {
    const d = Object.fromEntries(new FormData(f)); if (!d.quand) { mot('Dis-moi d’abord quand tu pars.'); $('[name=quand]', f).focus(); return false }
    if (d.quand !== 'reve' && !d.date) { mot('Il manque la date.'); $('[name=date]', f).focus(); return false }
    if (d.quand === 'deja' && ecart(deTexte(d.date), auj()) > 0) { mot('Cette date n’est pas encore passée.'); $('[name=date]', f).focus(); return false }
    const avant = chezToi(); st.date = d.quand === 'reve' ? '' : d.date; st.type = d.type || 'loc'; st.meuble = st.type === 'res' || d.meuble === 'oui';
    if (chezToi() && !avant) st.debut = enTexte(auj()); st.pret = true; return true;
  }
  const colocNom = () => (COLOCS.find(c => c[0] === st.coloc) || COLOCS[0])[1];
  function parole() {
    const s = soucis(), n = joursAvant(), l = [];
    if (s.has('poubelle')) l.push('Ça sent un peu, non ? La poubelle.'); if (s.has('vaisselle')) l.push('Je mange où, moi ? Il n’y a plus une assiette propre.'); if (s.has('linge')) l.push('Le tas de linge a bougé. J’ai vu.'); if (s.has('plante')) l.push('La plante fait la tête. Un verre d’eau ?');
    if (l.length) return l[Math.floor(Math.random() * l.length)];
    if (n !== null && n > 0 && n < 8) l.push('Plus que ' + n + (n > 1 ? ' jours' : ' jour') + '. Tu as pensé au papier toilette ?');
    if (n === 0) l.push('C’est ici, alors. On est bien.'); if (nuit()) l.push('Il est tard. Ferme bien la porte à clé.');
    if (!st.essais.lit) l.push('On dort par terre ce soir ?'); if (!st.essais.frigo) l.push('J’ai cherché le frigo. Il n’y a pas de frigo.'); if (st.essais.canape) l.push('Le canapé, c’est mon côté.'); if (st.essais.plante) l.push('J’ai donné un nom à la plante. Je ne te dirai pas lequel.');
    if (!st.fiche.eau) l.push('Tu sais où on coupe l’eau, ici ? Note-le dans ta fiche.');
    l.push('Tu fais quoi à manger ?', 'Moi, je n’aurais pas mis les cartons là.'); return l[Math.floor(Math.random() * l.length)];
  }
  function ouvrePiece(p) {
    const q = APPART.PIECES[p], c = APPART.centre(p, .6), s = $('.vitrine svg');
    if (s) { s.style.transformOrigin = c[0] + '% ' + c[1] + '%'; s.style.transform = 'scale(1.45)' }
    const l = ESSAIS.filter(e => APPART.pieceDe(e.o) === p), so = { cuisine: ['feu', 'gaz', 'eau'], eau: ['eau', 'wc', 'moisi'], entree: ['cles', 'courant'], chambre: ['froid', 'moisi'], sejour: ['froid', 'moral'] }[p];
    feuille(q.nom, '<ul class="liste">' + l.map(e => ligne('essai', e.o, e.t, st.essais[e.o] ? e.nom + ' est à toi' : 'Pour gagner : ' + e.nom.replace(/^./, c => c.toLowerCase()), !!st.essais[e.o])).join('') + '</ul><div><h3>Si ça tourne mal ici</h3><ul class="liste">' + so.map(i => ligne('sos', i, SECOURS.find(x => x.id === i).t, '')).join('') + '</ul></div>');
  }
  function ouvreEssai(o) {
    const e = essai(o), f = st.essais[o];
    feuille(e.t, etapes(e.e) + '<p class="conseil">' + e.a + '</p><div class="boutons">' + (f ? '<button class="doux2" type="button" data-a="desapprend" data-v="' + o + '">Je veux le refaire</button>' : '<button class="fort" type="button" data-a="appris" data-v="' + o + '">J’ai réussi sans aide</button>') + '</div>', f ? e.nom + ', gagné le ' + beau(deTexte(f)) : 'Compte ' + e.d);
  }

  /* ---- 2. à faire ---- */
  function aFaire() {
    const l = mesDemarches(), reste = l.filter(d => !d.fait), ok = l.filter(d => d.fait), chez = chezToi();
    const rel = j => j == null ? '' : j < -45 ? Math.round(-j / 30) + ' mois avant' : j < 0 ? -j + ' jours avant' : j === 0 ? 'le jour même' : j + (j > 1 ? ' jours après' : ' jour après');
    const dit = d => d.le ? (ecart(d.le, auj()) < 0 ? 'Dès que possible' : quandDit(d.le).replace(/^./, c => c.toUpperCase())) : d.perso ? 'Quand tu veux' : rel(d.j).replace(/^./, c => c.toUpperCase());
    const g = [['En premier', d => d.le && ecart(d.le, auj()) < 0], ['Cette semaine', d => d.le && ecart(d.le, auj()) >= 0 && ecart(d.le, auj()) < 8], [st.date ? 'Ensuite' : 'Dans l’ordre', () => true]]; const pris = new Set();
    const blocs = g.map(([t, f]) => { const x = reste.filter(d => !pris.has(d) && f(d)); x.forEach(d => pris.add(d)); return x.length ? '<section><h2>' + t + '</h2><ul class="liste">' + x.map(d => ligne('demarche', d.id, esc(d.t), dit(d))).join('') + '</ul></section>' : '' }).join('');
    const r = chez ? mesRoutines().sort((a, b) => a.du - b.du) : [];
    return '<div class="tete"><div><h1>' + (st.date ? (chez ? 'Ce qui reste à faire' : 'Avant le ' + deTexte(st.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })) : 'Tout, dans l’ordre') + '</h1><p>' + (l.length ? ok.length + ' sur ' + l.length + ' fait' + (ok.length > 1 ? 's' : '') + '.' : '') + (st.date ? '' : ' Donne une date et chaque ligne aura la sienne.') + '</p><div class="jauge"><i style="width:' + (l.length ? ok.length / l.length * 100 : 0) + '%"></i></div>' + (st.date ? '' : '<div class="boutons"><button class="doux2" type="button" data-a="reglages">Mettre une date</button></div>') + '</div></div><div class="page">' +
      (chez ? '<section><h2>La maison</h2><p class="doux petit">Touche une ligne quand c’est fait. Si tu laisses traîner, ça se verra dans ton appart.</p><ul class="liste">' + r.map(x => ligne('routine', x.id, x.t, st.routines[x.id] === enTexte(auj()) ? 'Fait aujourd’hui, la prochaine fois ' + quandDit(x.le) : x.du < 0 && st.routines[x.id] ? 'À faire depuis ' + -x.du + (x.du < -1 ? ' jours' : ' jour') : x.du <= 0 ? 'À faire aujourd’hui' : quandDit(x.le).replace(/^./, c => c.toUpperCase()), st.routines[x.id] === enTexte(auj()), x.du < 0 && st.routines[x.id] ? 'retard' : '')).join('') + '</ul></section>' : '') +
      '<a class="doux2" href="#etat-des-lieux">Ouvrir mon état des lieux</a>' + blocs +
      '<form id="f-ajout" class="deux" style="align-items:end"><label class="champ">Ajouter quelque chose<input name="t" maxlength="120" placeholder="Récupérer le micro-ondes de mamie" required></label><label class="champ">Pour quand (facultatif)<input type="date" name="date"></label><button class="doux2">Ajouter</button></form>' +
      (ok.length ? '<section><h2>Fait</h2><ul class="liste">' + ok.map(d => ligne('demarche', d.id, esc(d.t), '', true)).join('') + '</ul></section>' : '') + '</div>';
  }
  function ouvreDemarche(id) {
    const d = mesDemarches().find(x => x.id === id); if (!d) return;
    const va = d.va ? '<a class="doux2" href="#' + d.va + '" data-a="ferme">' + ({ argent: 'Ouvrir Argent', fiche: 'Ouvrir ma fiche', 'etat-des-lieux': 'Ouvrir l’état des lieux' })[d.va] + '</a>' : '';
    feuille(esc(d.t), (d.d ? '<p>' + esc(d.d) + '</p>' : '') + lien(d.l) + '<div class="boutons"><button class="fort" type="button" data-a="fait" data-v="' + esc(id) + '">' + (d.fait ? 'Remettre à faire' : 'C’est fait') + '</button>' + va + (d.perso ? '<button class="doux2" type="button" data-a="retire" data-v="' + esc(id) + '">Supprimer</button>' : '') + '</div>', d.le ? beau(d.le) : '');
  }

  /* ---- 3. argent ---- */
  const RENTRE = [['salaire', 'Salaire', 'net, celui qui arrive vraiment sur ton compte'], ['bourse', 'Bourse'], ['parents', 'Aide de tes parents'], ['apl', 'Aide au logement', 'fais la simulation sur caf.fr'], ['autre', 'Autre']];
  const SORT = [['loyer', 'Loyer', 'sans les charges'], ['charges', 'Charges', 'écrites dans le bail'], ['elec', 'Électricité et gaz'], ['net', 'Internet et téléphone'], ['assur', 'Assurances'], ['transport', 'Transports'], ['abo', 'Abonnements', 'musique, films, sport…'], ['epargne', 'De côté pour les imprévus']];
  const PREMIER = [['depot', 'Dépôt de garantie'], ['agence', 'Frais d’agence', 'zéro si tu loues à un particulier'], ['achats', 'Ce qu’il faut acheter', 'matelas, casseroles, draps…'], ['camion', 'Camion ou transport'], ['courses', 'Premières courses']];
  const depotMax = () => st.type === 'res' ? 0 : nb(st.argent.loyer) * (st.meuble ? 2 : 1);
  const champEuro = ([k, t, s]) => '<div class="eur"><label for="e-' + k + '">' + t + '<small' + (k === 'depot' ? ' id="s-depot"' : '') + '>' + (s || '') + '</small></label><div><input id="e-' + k + '" data-e="' + k + '" inputmode="decimal" autocomplete="off" placeholder="0" value="' + esc(st.argent[k] || '') + '"></div></div>';
  function calcule() {
    const a = st.argent, S = l => l.reduce((t, [k]) => t + nb(a[k]), 0), r = S(RENTRE), s = S(SORT), logement = nb(a.loyer) + nb(a.charges), depot = a.depot !== undefined && a.depot !== '' ? nb(a.depot) : depotMax();
    return { r, s, logement, reste: r - s, jour: (r - s) / 30.4, depot, un: logement + depot + nb(a.agence) + nb(a.achats) + nb(a.camion) + nb(a.courses), attente: nb(a.apl) * 2 };
  }
  function soldeHTML() {
    const c = calcule();
    if (!c.r || !c.logement) return '<h1>Combien il te restera par jour ?</h1><p>Mets ce qui rentre et ton loyer, même au hasard : la réponse apparaît ici.</p>';
    const p = Math.max(c.r, c.s), autres = c.s - c.logement, seg = [['Logement', c.logement, '#2B4BDB'], ['Autres frais fixes', autres, '#F0442E'], ['Pour vivre', Math.max(0, c.reste), '#1F7A4D']].filter(x => x[1] > 0);
    return (c.reste >= 0 ? '<p>Il te reste</p><strong>' + Math.floor(c.jour).toLocaleString('fr-FR') + ' € par jour</strong><p>pour manger, t’habiller et sortir. Soit ' + euro(c.reste) + ' par mois, une fois tout payé.</p>' : '<p>Il manque</p><strong>' + euro(-c.reste) + '</strong><p>chaque mois. Ce logement est trop cher pour l’instant : cherche moins cher, à plusieurs, ou regarde du côté du Crous et des foyers.</p>') +
      '<div class="barre" role="img" aria-label="' + seg.map(x => x[0] + ' ' + euro(x[1])).join(', ') + '">' + seg.map(x => '<i style="flex:' + x[1] / p + ';background:' + x[2] + '"></i>').join('') + '</div><div class="cles">' + seg.map(x => '<span style="--c:' + x[2] + '">' + x[0] + ' ' + euro(x[1]) + '</span>').join('') + '</div>';
  }
  function premierHTML() {
    const c = calcule(); if (!c.logement) return '<p class="doux">Remplis d’abord ton loyer.</p>';
    return '<div class="total"><span>Premier loyer, charges comprises</span><b>' + euro(c.logement) + '</b></div><div class="total"><span>Dépôt de garantie</span><b>' + euro(c.depot) + '</b></div><div class="total"><span>Tout le reste</span><b>' + euro(c.un - c.logement - c.depot) + '</b></div><div class="total grand"><span>À avoir le premier jour</span><b>' + euro(c.un) + '</b></div>' +
      (c.attente ? '<p class="conseil">Ajoute ' + euro(c.attente) + ' d’avance : l’aide au logement arrive environ deux mois après ton entrée, et il faut payer le loyer entier en attendant.</p>' : '') + (st.type !== 'res' && nb(st.argent.depot) > depotMax() ? '<p class="conseil"><b>Ce dépôt dépasse le maximum.</b> Pour un logement ' + (st.meuble ? 'meublé, c’est deux mois' : 'vide, c’est un mois') + ' de loyer sans les charges, donc ' + euro(depotMax()) + '. <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F31269" target="_blank" rel="noopener">La règle officielle</a></p>' : '');
  }
  const sousDepot = () => st.type === 'res' ? 'demande le montant à la résidence' : depotMax() ? 'au plus ' + euro(depotMax()) + ' pour un ' + (st.meuble ? 'meublé' : 'logement vide') + ', compté par défaut' : 'au plus ' + (st.meuble ? 'deux mois' : 'un mois') + ' de loyer sans charges';
  const argent = () => '<div class="tete"><div class="solde" id="solde" aria-live="polite">' + soldeHTML() + '</div></div><div class="page"><section><h2>Ce qui rentre chaque mois</h2>' + RENTRE.map(champEuro).join('') + '</section><section><h2>Ce qui part, quoi qu’il arrive</h2>' + SORT.map(champEuro).join('') + '</section><section><h2>Le premier jour coûte plus cher</h2><p class="doux petit">Tout arrive en même temps. Autant le savoir avant.</p>' + PREMIER.map(champEuro).join('').replace('id="s-depot">', 'id="s-depot">' + sousDepot()) + '<div id="premier" aria-live="polite" style="margin-top:14px">' + premierHTML() + '</div></section></div>';

  /* ---- 4. au secours ---- */
  const secours = () => '<div class="tete"><div><h1>Qu’est-ce qui se passe ?</h1><p>Tout marche sans internet, une fois la page ouverte.</p></div></div><div class="page"><div class="sos">' + SECOURS.map(s => '<button type="button" class="' + (s.g ? 'grave' : '') + '" data-a="sos" data-v="' + s.id + '">' + s.t + '<i class="fleche"></i></button>').join('') + '</div><section class="conseil"><h3>Ta fiche : ' + ficheN() + ' sur ' + FICHE.length + '</h3><p>Où couper l’eau, qui appeler. Remplis-la un jour où tout va bien.</p><a class="lien" href="#fiche">Ouvrir ma fiche</a></section></div>';
  const ficheN = () => FICHE.filter(f => (st.fiche[f.id] || '').trim()).length;
  function ouvreSos(id) {
    const s = SECOURS.find(x => x.id === id), sub = t => t.replace(/\{(\w+)\}/g, (_, k) => { const f = FICHE.find(x => x.id === k), v = (st.fiche[k] || '').trim(); return v ? '<span class="perso-fiche">' + f.ph + esc(v) + '.</span>' : '' });
    const manque = [...new Set((s.e.join(' ').match(/\{(\w+)\}/g) || []).map(x => x.slice(1, -1)))].filter(k => !(st.fiche[k] || '').trim());
    const tel = s.tel ? '<div class="tel' + (s.g ? '' : ' calme') + '">' + s.tel.map(([n, d]) => '<a href="' + (n === '114' ? 'sms:' : 'tel:') + n.replace(/\s/g, '') + '"><b>' + n + '</b><span>' + d + '</span></a>').join('') + '</div>' : '';
    feuille(s.t, (s.id === 'gaz' ? etapes(s.e.map(sub)) + tel : tel + etapes(s.e.map(sub))) + (s.q ? '<p class="conseil">' + s.q + '</p>' : '') + lien(s.l) + (manque.length ? '<p class="doux petit">Pas encore dans ta fiche : ' + manque.map(k => FICHE.find(f => f.id === k).t.replace(/^./, c => c.toLowerCase())).join(', ') + '. <a href="#fiche" data-a="ferme">Compléter</a></p>' : ''));
  }
  const fiche = () => '<div class="tete"><div><h1>Ma fiche</h1><p>Ce que tu chercheras partout le jour où ça arrivera. Les pannes d’« Au secours » s’en servent.</p></div></div><div class="page">' + FICHE.map(f => '<label class="champ">' + f.t + '<input data-f="' + f.id + '" maxlength="140" autocomplete="off" placeholder="' + f.ex + '" value="' + esc(st.fiche[f.id] || '') + '"></label>').join('') + '<div class="boutons"><a class="doux2" href="#au-secours">Retour à Au secours</a></div></div>';

  /* ---- 5. l'état des lieux ---- */
  const PH = (() => { let b, mem = null; const ouvre = () => b ||= new Promise((ok, non) => { const r = indexedDB.open('double-des-cles', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); r.onblocked = () => non(new Error('bloqué')) });
    const op = async (m, f) => { if (!mem) try { const d = await ouvre(); return await new Promise((ok, non) => { const t = d.transaction('photos', m), q = f(t.objectStore('photos')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => non(t.error) }) } catch (e) { if (m === 'readwrite' && e?.name === 'QuotaExceededError') throw e; mem = new Map() } return f({ getAll: () => ({ result: [...mem.values()] }), put: x => (mem.set(x.id, x), {}), delete: k => (mem.delete(k), {}), clear: () => (mem.clear(), {}) }).result };
    return { tout: () => op('readonly', s => s.getAll()), met: x => op('readwrite', s => s.put(x)), ote: k => op('readwrite', s => s.delete(k)), vide: () => op('readwrite', s => s.clear()), enMemoire: () => !!mem } })();
  const points = p => [...EDL_POINTS.base, ...(EDL_POINTS[p] || EDL_POINTS[Object.keys(EDL_POINTS).find(k => p.startsWith(k))] || [])];
  const ETATS = ['Bon', 'Usé', 'Abîmé'];
  const val = (m, p, q) => st.edl[m]?.[p]?.[q] || {};
  function edl() {
    const e = st.edl, m = e.mode, p = e.pieces.includes(e.piece) ? e.piece : e.piece = e.pieces[0], r = edlReste(), i = e.infos[m] || {};
    const n = e.pieces.reduce((t, x) => t + points(x).filter(q => val(m, x, q).e).length, 0), T = e.pieces.reduce((t, x) => t + points(x).length, 0);
    return '<div class="tete"><div><h1>État des lieux</h1><p>Note tout, photographie tout. Ce qui n’est pas écrit à l’entrée peut t’être compté à la sortie.</p>' + (chezToi() && m === 'entree' ? '<p><b>' + (r > 0 ? 'Encore ' + r + (r > 1 ? ' jours' : ' jour') + ' pour demander un ajout, jusqu’au ' + beau(plus(deTexte(st.date), 10)) + '.' : r === 0 ? 'Dernier jour pour demander un ajout.' : 'Le délai de 10 jours pour demander un ajout est passé.') + '</b></p>' : '') + '<div class="jauge"><i id="edl-j" style="width:' + n / T * 100 + '%"></i></div></div></div><div class="page">' +
      '<div class="onglets" role="tablist" aria-label="Moment">' + [['entree', 'J’arrive'], ['sortie', 'Je pars']].map(([k, t]) => '<button type="button" role="tab" aria-selected="' + (m === k) + '" data-a="edl-mode" data-v="' + k + '">' + t + '</button>').join('') + '</div>' +
      '<div class="onglets" role="tablist" aria-label="Pièces">' + e.pieces.map(x => '<button type="button" role="tab" aria-selected="' + (x === p) + '" data-a="edl-piece" data-v="' + esc(x) + '">' + esc(x) + '</button>').join('') + '<button type="button" data-a="edl-plus">Ajouter une pièce</button></div>' +
      '<section><div class="quand"><h2>' + esc(p) + '</h2><button type="button" class="lien" data-a="edl-bon">Tout est bon</button></div>' + points(p).map(q => pointHTML(m, p, q)).join('') + '</section>' +
      '<section><h2>Photos</h2><p class="doux petit" style="margin-bottom:10px">Une vue large de la pièce, puis chaque défaut de près. Elles restent sur ton appareil.</p><div class="photos" id="photos"><label class="ajout"><input type="file" accept="image/*" multiple data-photo>Ajouter des photos</label></div></section>' +
      '<section><h2>Compteurs et clés</h2><div class="deux" style="margin-top:10px">' + [['elec', 'Électricité'], ['eau', 'Eau'], ['gaz', 'Gaz'], ['cles', 'Nombre de clés']].map(([k, t]) => '<label class="champ">' + t + '<input data-i="' + k + '" maxlength="30" inputmode="decimal" value="' + esc(i[k] || '') + '"></label>').join('') + '</div></section>' +
      '<section class="conseil" style="display:grid;gap:10px"><h3>Le garder et l’envoyer</h3><p>Le fichier contient tout, photos comprises. Envoie-le-toi par mail le jour même : la date du mail compte.</p><div class="boutons"><button class="fort" type="button" data-a="edl-fichier">Télécharger le fichier</button><button class="doux2" type="button" data-a="edl-copie">Copier le texte</button></div></section>' +
      (m === 'entree' ? '<section style="display:grid;gap:10px"><h2>Un défaut découvert après coup ?</h2><label class="champ"><small>Décris-le, l’appli écrit la lettre. À envoyer en recommandé avec accusé de réception, dans les 10 jours (le premier mois de chauffe pour le chauffage).</small><textarea data-oubli maxlength="1200" aria-label="Défauts découverts après l’état des lieux" placeholder="Le robinet de la douche fuit quand on le ferme.">' + esc(e.oubli) + '</textarea></label><div class="boutons"><button class="doux2" type="button" data-a="edl-lettre">Écrire la lettre</button></div><p><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F31270" target="_blank" rel="noopener">Ce que dit la règle</a></p></section>' : '') + '</div>';
  }
  const pointHTML = (m, p, q) => { const v = val(m, p, q), a = m === 'sortie' ? val('entree', p, q) : {}; return '<div class="point" data-q="' + esc(q) + '"><div><b>' + q + '</b><span class="etat" role="group" aria-label="' + q + '">' + ETATS.map(x => '<button type="button" class="' + (x === 'Abîmé' ? 'abime' : '') + '" aria-pressed="' + (v.e === x) + '" data-a="edl-etat" data-v="' + x + '">' + x + '</button>').join('') + '</span></div>' + (a.e ? '<small class="doux">À l’entrée : ' + a.e.toLowerCase() + (a.n ? ', ' + esc(a.n) : '') + '</small>' : '') + (v.e && v.e !== 'Bon' || v.n ? '<input data-note maxlength="200" aria-label="Précision, ' + q + '" placeholder="Où exactement ? Rayure, trou, tache…" value="' + esc(v.n || '') + '">' : '') + '</div>' };
  const urls = new Map();
  async function photos() {
    const z = $('#photos'); if (!z) return; const e = st.edl, l = (await PH.tout().catch(() => []) || []).filter(x => x.m === e.mode && x.p === e.piece).sort((a, b) => a.t - b.t); if (!z.isConnected) return;
    $$('button', z).forEach(b => b.remove()); urls.clear(); l.forEach((x, i) => { urls.set(x.id, x); const b = document.createElement('button'); b.type = 'button'; b.dataset.a = 'photo'; b.dataset.v = x.id; b.setAttribute('aria-label', 'Photo ' + (i + 1) + ', ' + e.piece); const im = new Image; im.alt = ''; im.src = x.d; b.append(im); z.insertBefore(b, z.lastElementChild) });
  }
  async function reduit(f) {
    const u = URL.createObjectURL(f); try { const im = new Image; im.src = u; await im.decode(); const k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .76) } finally { URL.revokeObjectURL(u) }
  }
  async function ajoutePhotos(fs) {
    let ok = 0, rate = 0; const e = st.edl, m = e.mode, p = e.piece;
    for (const f of fs) try { await PH.met({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), m, p, t: Date.now(), d: await reduit(f) }); ok++ } catch { rate++ }
    await photos(); mot(rate ? rate + (rate > 1 ? ' photos n’ont pas pu être ajoutées.' : ' photo n’a pas pu être ajoutée.') : PH.enMemoire() ? 'Ajouté, mais ce navigateur ne les gardera pas. Télécharge le fichier avant de fermer.' : ok > 1 ? ok + ' photos ajoutées.' : 'Photo ajoutée.');
  }
  const NOMI = { elec: 'Électricité', eau: 'Eau', gaz: 'Gaz', cles: 'Clés remises' };
  function edlTexte(m) {
    const e = st.edl, i = e.infos[m] || {}, l = ['État des lieux ' + (m === 'entree' ? 'd’entrée' : 'de sortie') + ', notes personnelles', 'Écrit le ' + beau(auj(), true) + (st.date ? '. Entrée dans le logement le ' + beau(deTexte(st.date), true) : '') + '.'];
    for (const p of e.pieces) { const q = points(p).filter(x => val(m, p, x).e || val(m, p, x).n); if (q.length) l.push('', p.toUpperCase(), ...q.map(x => { const v = val(m, p, x); return '- ' + x + ' : ' + (v.e || 'à préciser').toLowerCase() + (v.n ? ' (' + v.n + ')' : '') })) }
    const c = Object.keys(NOMI).filter(k => i[k]); if (c.length) l.push('', 'COMPTEURS ET CLÉS', ...c.map(k => '- ' + NOMI[k] + ' : ' + i[k])); return l.join('\n');
  }
  async function edlFichier() {
    const e = st.edl, m = e.mode, ph = (await PH.tout().catch(() => []) || []).filter(x => x.m === m), t = esc(edlTexte(m));
    const h = '<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>État des lieux</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:820px;margin:auto;padding:24px;color:#222;background:#fff}pre{white-space:pre-wrap;font:inherit}figure{margin:0 0 18px;break-inside:avoid}img{width:100%;border-radius:6px}div{columns:2 280px}</style><pre>' + t + '</pre>' + e.pieces.map(p => { const l = ph.filter(x => x.p === p); return l.length ? '<h2>' + esc(p) + '</h2><div>' + l.map(x => '<figure><img alt="" src="' + x.d + '"><figcaption>' + new Date(x.t).toLocaleString('fr-FR') + '</figcaption></figure>').join('') + '</div>' : '' }).join('') + '</html>';
    enregistre('etat-des-lieux-' + (m === 'entree' ? 'entree' : 'sortie') + '-' + enTexte(auj()) + '.html', h, 'text/html');
  }
  const lettre = () => 'Prénom Nom\nAdresse du logement\n\nNom du propriétaire ou de l’agence\nAdresse\n\nLe ' + beau(auj(), true).replace(/^\S+ /, '') + '\n\nLettre recommandée avec accusé de réception\nObjet : demande de complément à l’état des lieux d’entrée\n\nMadame, Monsieur,\n\nJe loue le logement situé à l’adresse ci-dessus' + (st.date ? ' depuis le ' + beau(deTexte(st.date), true).replace(/^\S+ /, '') : '') + '. Depuis l’état des lieux d’entrée, j’ai constaté ceci :\n\n' + st.edl.oubli.trim() + '\n\nJe vous demande de compléter l’état des lieux d’entrée avec ces éléments. Vous trouverez des photos avec cette lettre.\n\nSans accord de votre part, je pourrai saisir la commission départementale de conciliation.\n\nJe vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.\n\nSignature';

  /* ---- sortir quelque chose de l'appli ---- */
  async function enregistre(nom, data, type) {
    if (window.claude?.use) { const d = await Promise.race([window.claude.use('downloads').catch(() => null), new Promise(r => setTimeout(r, 4000, null))]); if (!d) return mot('Le téléchargement ne marche pas dans cette version d’essai.'); try { await d.save({ filename: nom, data }); mot('Fichier prêt.') } catch { mot('Rien n’a été enregistré.') } return }
    const u = URL.createObjectURL(new Blob([data], { type })), a = document.createElement('a'); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); mot('Regarde dans tes téléchargements.');
  }
  async function copie(t) { try { await navigator.clipboard.writeText(t); mot('Copié.') } catch { feuille('À copier', '<textarea rows="14" readonly aria-label="Texte à copier">' + esc(t) + '</textarea>'); $('#feuille textarea').select() } }
  async function sauvegarde() { enregistre('double-des-cles-' + enTexte(auj()) + '.json', JSON.stringify({ quoi: 'double-des-cles', st, photos: await PH.tout().catch(() => []) }), 'application/json') }
  async function restaure(f) {
    try { const o = JSON.parse(await f.text()); if (o.quoi !== 'double-des-cles' || !o.st) throw 0; await PH.vide(); for (const x of o.photos || []) if (typeof x.d === 'string' && x.d.startsWith('data:image/jpeg;base64,')) await PH.met({ id: String(x.id), m: x.m === 'sortie' ? 'sortie' : 'entree', p: String(x.p), t: +x.t || 0, d: x.d }); st = complete(o.st); garde(); ferme(); rend(); mot('Tout est revenu.') } catch { mot('Ce fichier n’est pas une sauvegarde de Double des clés.') }
  }

  /* ---- réglages et mentions ---- */
  function reglages() {
    const d = { quand: !st.date ? 'reve' : chezToi() ? 'deja' : 'date', date: st.date, type: st.type, meuble: st.meuble ? 'oui' : 'non' };
    feuille('Réglages', '<form id="f-reglages" style="display:grid;gap:22px">' + questions(d) + '<fieldset class="persos"><legend>Ton coloc</legend>' + COLOCS.map(([k, n]) => '<label><input type="radio" name="coloc" value="' + k + '"' + (st.coloc === k ? ' checked' : '') + ' aria-label="' + n + '"><img src="colocs/' + k + '.webp" alt="" width="320" height="320" loading="lazy"></label>').join('') + '<label><input type="radio" name="coloc" value=""' + (st.coloc ? '' : ' checked') + '>Personne</label></fieldset><button class="fort">Enregistrer</button></form>' +
      '<div style="display:grid;gap:8px"><h3>Tes données</h3><p class="doux petit">Elles ne sont que sur cet appareil. Certains navigateurs effacent ce qui ne sert plus depuis longtemps : garde une sauvegarde.</p><div class="boutons"><button class="doux2" type="button" data-a="sauvegarde">Faire une sauvegarde</button><label class="doux2" style="display:inline-flex;align-items:center;min-height:46px;border-radius:14px;background:var(--bloc);font-weight:600;padding:10px 18px;cursor:pointer">Reprendre une sauvegarde<input type="file" accept=".json,application/json" data-restaure style="position:absolute;opacity:0;width:1px"></label></div><button class="lien" type="button" data-a="efface">Tout effacer</button><a href="#mentions" data-a="ferme">Mentions et sources</a></div>');
    accordeDate($('#f-reglages'));
  }
  const accordeDate = f => { const q = $('[name=quand]:checked', f)?.value, d = $('#q-date', f); d.hidden = !q || q === 'reve'; $('span', d).textContent = q === 'deja' ? 'Tu as eu les clés quand ?' : 'Quel jour as-tu les clés ?'; $('#q-meuble', f).hidden = $('[name=type]:checked', f)?.value === 'res' };
  const mentions = () => { const s = new Map(); [...DEMARCHES, ...SECOURS].forEach(x => x.l && s.set(x.l[1], x.l[0])); SOURCES.forEach(([t, u]) => s.set(u, t));
    return '<div class="tete"><div><h1>Mentions et sources</h1></div></div><div class="page"><section><h2>Ce que c’est</h2><p>Une aide gratuite pour quitter le domicile de ses parents, en France. Les règles ont été vérifiées le ' + VERIFIE + ' sur des sites officiels. Elles changent : en cas de désaccord ou de grosse somme, vérifie à la source ou appelle l’ADIL de ton département, c’est gratuit. Cette appli ne remplace ni un juriste ni un médecin.</p></section><section><h2>Tes données</h2><p>Rien n’est envoyé. Pas de compte, pas de publicité, pas de mesure d’audience. Tes réponses et tes photos restent dans ce navigateur, et « Tout effacer », dans les réglages, les supprime.</p></section><section><h2>Sources</h2><ul>' + [...s].map(([u, t]) => '<li style="margin:8px 0"><a href="' + u + '" target="_blank" rel="noopener">' + t + '</a></li>').join('') + '</ul></section><section><h2>Polices</h2><p>Gabarito et Figtree, sous licence libre SIL OFL 1.1.</p></section></div>' };

  /* ---- quelle page ---- */
  const PAGES = { appart: ['Mon appart', appart, 'appart'], 'a-faire': ['À faire', aFaire, 'a-faire'], argent: ['Argent', argent, 'argent'], 'au-secours': ['Au secours', secours, 'au-secours'], fiche: ['Ma fiche', fiche, 'au-secours'], 'etat-des-lieux': ['État des lieux', edl, 'a-faire'], mentions: ['Mentions', mentions, ''] };
  let ici = '';
  function rend(haut) {
    let p = decodeURIComponent(location.hash.slice(1)); if (!PAGES[p]) p = 'appart'; const [, f, nav] = PAGES[p], change = p !== ici; ici = p;
    document.documentElement.classList.toggle('nuit', nuit()); $('#vue').innerHTML = f();
    $$('nav a').forEach(a => a.hash === '#' + nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (p === 'etat-des-lieux') { photos(); $$('.onglets [aria-selected=true]').forEach(b => b.parentElement.scrollLeft = b.offsetLeft - 40) } if ($('#f-depart')) accordeDate($('#f-depart')); if (change && haut) { scrollTo(0, 0); $('#vue').focus({ preventScroll: true }) }
  }
  addEventListener('hashchange', () => { ferme(); rend(true) });

  /* ---- les gestes ---- */
  const A = {
    ferme, reglages, sauvegarde, piece: ouvrePiece, essai: ouvreEssai, demarche: ouvreDemarche, sos: ouvreSos, 'edl-fichier': edlFichier, 'edl-copie': () => copie(edlTexte(st.edl.mode)),
    appris(o) { st.essais[o] = enTexte(auj()); garde(); neuf = o; ferme(); if (ici !== 'appart') location.hash = 'appart'; else rend(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); const e = essai(o), n = objets().size; mot(n === ESSAIS.length ? 'Dernier meuble. C’est chez toi.' : e.nom + ', c’est à toi.') },
    desapprend(o) { delete st.essais[o]; garde(); ferme(); rend() },
    fait(id) { const f = st.faits[id]; if (f) delete st.faits[id]; else st.faits[id] = enTexte(auj()); garde(); ferme(); rend(); if (!f) mot('Une chose de moins.') },
    retire(id) { st.perso = st.perso.filter(p => p.id !== id); delete st.faits[id]; garde(); ferme(); rend() },
    routine(id) { const t = enTexte(auj()); if (st.routines[id] === t) { const a = st.routines['_' + id]; a ? st.routines[id] = a : delete st.routines[id] } else { if (st.routines[id]) st.routines['_' + id] = st.routines[id]; else delete st.routines['_' + id]; st.routines[id] = t; mot('C’est fait.') } garde(); rend() },
    coloc() { const b = $('.coloc'), s = $('.vitrine'); b.classList.remove('saute'); void b.offsetWidth; b.classList.add('saute'); $('.bulle')?.remove(); const d = document.createElement('div'); d.className = 'bulle'; d.setAttribute('role', 'status'); d.textContent = parole(); s.append(d); clearTimeout(A.t); A.t = setTimeout(() => d.remove(), 4200) },
    'edl-mode'(m) { st.edl.mode = m; garde(); rend() }, 'edl-piece'(p) { st.edl.piece = p; garde(); rend() },
    'edl-bon'() { const e = st.edl, z = (e[e.mode][e.piece] ||= {}); points(e.piece).forEach(q => { if (!z[q]?.e) z[q] = { ...z[q], e: 'Bon' } }); garde(); rend(); mot('Vérifie quand même chaque ligne.') },
    'edl-etat'(v, b) { const e = st.edl, d = b.closest('.point'), q = d.dataset.q, z = ((e[e.mode][e.piece] ||= {})[q] ||= {}); if (z.e === v) delete z.e; else z.e = v; garde(); const t = document.createElement('template'); t.innerHTML = pointHTML(e.mode, e.piece, q); const n = t.content.firstChild; d.replaceWith(n); $('[data-v="' + v + '"]', n).focus({ preventScroll: true }); $('#edl-j').style.width = e.pieces.reduce((t, x) => t + points(x).filter(q => val(e.mode, x, q).e).length, 0) / e.pieces.reduce((t, x) => t + points(x).length, 0) * 100 + '%' },
    'edl-plus'() { feuille('Ajouter une pièce', '<form id="f-piece" style="display:grid;gap:14px"><label class="champ">Son nom<input name="n" maxlength="30" required placeholder="Chambre 2, balcon, cave…"></label><button class="fort">Ajouter</button></form>'); $('#f-piece input').focus() },
    'edl-lettre'() { if (!st.edl.oubli.trim()) { mot('Décris d’abord ce que tu as trouvé.'); $('[data-oubli]').focus(); return } feuille('Ta lettre', '<textarea id="lettre" rows="16" aria-label="Lettre">' + esc(lettre()) + '</textarea><p class="doux petit">Remplace les noms et les adresses, puis relis.</p><div class="boutons"><button class="fort" type="button" data-a="lettre-copie">Copier</button></div>') },
    'lettre-copie': () => copie($('#lettre').value),
    photo(id) { const x = urls.get(id); if (x) feuille(esc(x.p), '<img alt="Photo de la pièce" style="width:100%;border-radius:16px;display:block" src="' + x.d + '"><div class="boutons"><button class="doux2" type="button" data-a="photo-ote" data-v="' + id + '">Supprimer cette photo</button></div>', new Date(x.t).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })) },
    async 'photo-ote'(id) { await PH.ote(id); ferme(); photos(); mot('Photo supprimée.') },
    efface() { feuille('Tout effacer ?', '<p>Tes meubles, tes comptes, ton état des lieux et ses photos disparaîtront de cet appareil. On ne pourra pas les retrouver.</p><div class="boutons"><button class="doux2" type="button" data-a="ferme">Non, je garde</button><button class="fort" style="background:var(--rouge-fond)" type="button" data-a="efface-oui">Oui, tout effacer</button></div>') },
    async 'efface-oui'() { await PH.vide().catch(() => { }); st = vide(); try { localStorage.removeItem(CLE) } catch { } ferme(); if (location.hash && location.hash !== '#appart') location.hash = 'appart'; else rend() }
  };
  $('#b-reglages').onclick = () => st.pret ? reglages() : mot('Réponds d’abord aux trois questions.');
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) return A[b.dataset.a](b.dataset.v, b); const p = st.pret && e.target.closest('.vitrine [data-p]'); if (p) ouvrePiece(p.dataset.p) });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if (f.id === 'f-depart' && lisQuestions(f)) { garde(); rend(); scrollTo(0, 0); mot('Touche une pièce pour commencer.') }
    if (f.id === 'f-reglages' && lisQuestions(f)) { st.coloc = new FormData(f).get('coloc') || ''; garde(); ferme(); rend() }
    if (f.id === 'f-ajout') { const d = new FormData(f), t = d.get('t').trim(); if (t) { st.perso.push({ id: 'p' + Date.now().toString(36), t, date: d.get('date') || '' }); garde(); rend(); mot('Ajouté.') } }
    if (f.id === 'f-piece') { const n = new FormData(f).get('n').trim(); if (n) { if (!st.edl.pieces.includes(n)) st.edl.pieces.push(n); st.edl.piece = n; garde(); ferme(); rend() } }
  });
  document.addEventListener('change', e => { const t = e.target; if (t.name === 'quand' || t.name === 'type') accordeDate(t.form); if ('photo' in t.dataset && t.files.length) { ajoutePhotos([...t.files]); t.value = '' } if ('restaure' in t.dataset && t.files[0]) restaure(t.files[0]) });
  document.addEventListener('input', e => {
    const t = e.target, d = t.dataset;
    if (d.e) { st.argent[d.e] = t.value; garde(); $('#solde').innerHTML = soldeHTML(); $('#premier').innerHTML = premierHTML(); $('#s-depot').textContent = sousDepot() }
    if (d.f) { st.fiche[d.f] = t.value; garde() } if (d.i) { (st.edl.infos[st.edl.mode] ||= {})[d.i] = t.value; garde() } if ('oubli' in d) { st.edl.oubli = t.value; garde() }
    if ('note' in d) { const x = st.edl; ((x[x.mode][x.piece] ||= {})[t.closest('.point').dataset.q] ||= {}).n = t.value; garde() }
  });
  /* minuit passe, le thème change, un autre onglet écrit : on se remet à jour sans gêner une saisie */
  let jour = enTexte(auj()); const calme = () => !F.open && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && !$('#f-depart');
  document.addEventListener('visibilitychange', () => { if (!document.hidden && jour !== enTexte(auj()) && calme()) { jour = enTexte(auj()); rend() } });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => calme() && rend()); new MutationObserver(() => calme() && rend()).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  addEventListener('storage', e => { if (e.key === CLE && e.newValue) try { st = complete(JSON.parse(e.newValue)); calme() && rend() } catch { } });
  if (st.date && chezToi() && !st.debut) { st.debut = enTexte(auj()); garde() }
  rend();
  if ('serviceWorker' in navigator && !window.claude && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
