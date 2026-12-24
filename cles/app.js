/* Double des clés : tout reste dans ce navigateur (réglages et textes dans localStorage, photos dans IndexedDB). Aucun envoi, aucune IA payante : les réponses sont choisies dans la page (questions.js). */
(() => {
  'use strict';
  const CLE = 'double-des-cles.v1', $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const vide = () => ({ v: 1, pret: false, quand: 0, deja: false, date: '', type: 'loc', meuble: false, coloc: 'panda', essais: {}, vus: {}, faits: {}, etape: {}, moi: {}, infos: {}, prets: {}, perso: [], routines: {}, debut: '', argent: {}, fiche: {}, edl: { mode: 'entree', piece: 'Entrée', entree: {}, sortie: {}, pieces: [...EDL_PIECES], infos: {}, oubli: '' } });
  const complete = o => { const b = vide(), r = { ...b, ...(o && typeof o === 'object' ? o : {}) }; r.edl = { ...b.edl, ...(r.edl || {}) }; for (const k of ['essais', 'vus', 'faits', 'etape', 'moi', 'infos', 'prets', 'routines', 'argent', 'fiche']) if (!r[k] || typeof r[k] !== 'object') r[k] = {}; if (!Array.isArray(r.perso)) r.perso = [];
    if (o?.pret && !o.vus) { const n = r.date ? ecart(deTexte(r.date), auj()) : null; r.quand = n === null ? 0 : 1; r.deja = n !== null && n <= 0; for (const [k, v] of Object.entries(r.essais)) r.faits[k === 'clefs' ? 'transport' : k] ||= v; for (const c of CHOSES) if (r.faits[c.id]) r.vus[c.id] = r.faits[c.id] } /* données d'avant les cartons */
    r.quand = Math.min(2, Math.max(0, +r.quand || 0)); return r };
  let st, stockage = true;
  const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(st)); stockage = true } catch { if (stockage) mot('Votre navigateur refuse d’enregistrer. Faites une sauvegarde dans les réglages.'); stockage = false } };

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

  try { st = complete(JSON.parse(localStorage.getItem(CLE))) } catch { st = vide() }

  /* ---- petits outils d'affichage ---- */
  let tMot; const mot = t => { const m = $('#mot'); (F.open ? F : document.body).append(m); void m.offsetWidth; /* au-dessus de la feuille quand elle est ouverte */ m.textContent = t; m.classList.add('on'); clearTimeout(tMot); tMot = setTimeout(() => m.classList.remove('on'), 3200) };
  /* la typographie française : rien ne se coupe avant ? ! : ; » € ni après « ; on ne touche qu'au texte, jamais aux balises */
  const typo = h => h.replace(/>[^<]+/g, s => s.replace(/ (?=[?!:;»€%])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/([a-zé])-(?=(?:t-)?(?:ce|vous|il|elle|je|on)\b)/g, '$1-\u2060').replace(/(\d) (?=\d|m²)/g, '$1\u00a0'));
  const F = $('#feuille'); let retour;
  const feuille = (titre, corps, sous = '') => { $('#feuille-in').innerHTML = typo('<div class="f-tete"><div><h2 id="f-titre">' + titre + '</h2>' + (sous ? '<p class="doux">' + sous + '</p>' : '') + '</div><button class="ferme" type="button" data-a="ferme">Fermer</button></div>' + corps); F.setAttribute('aria-labelledby', 'f-titre'); if (!F.open) F.showModal(); F.scrollTop = 0 };
  const ferme = () => F.open && F.close();
  F.addEventListener('close', () => { if (F.open) return; document.body.append($('#mot')); /* rouverte aussitôt : l'étape en cours reste */ const vu = PAS?.touche; PAS = J = null; revision = []; if (vu && ici === 'appart') rend(); const f = retour; retour = null; f?.() });
  F.addEventListener('click', e => { if (e.target === F) ferme() });
  /* une étape à l'écran à la fois : rien à retenir, on avance quand c'est fait */
  let PAS = null; const pas = (l, fin, haut = '', plus) => { PAS = { l, fin, haut, i: 0, ...plus }; return '<div id="pas">' + unPas() + '</div>' };
  const unPas = () => { const { l, fin, haut, i } = PAS, der = i === l.length - 1; return typo('<div class="points" role="img" aria-label="Étape ' + (i + 1) + ' sur ' + l.length + '">' + l.map((_, k) => '<i' + (k <= i ? ' class="on"' : '') + '></i>').join('') + '</div><p class="grand" tabindex="-1">' + l[i] + '</p>' + (PAS.aide?.[i] || '') + haut + (der ? fin : '') + '<div class="boutons">' + (der ? PAS.bout || '' : '<button class="fort" type="button" data-a="pas" data-v="1">' + (PAS.mot || 'Étape suivante') + '</button>') + (i ? '<button class="doux2" type="button" data-a="pas" data-v="-1">Revenir</button>' : '') + (i || der ? '' : PAS.deja || '') + '</div>') };
  /* un guide : chaque étape peut porter une précision, un message prêt à envoyer, un lien officiel ou une page de l'appli */
  const phrase = x => Array.isArray(x) ? x[0] : x;
  /* les messages ont des trous : on les remplit une fois, ils se remplissent partout. {lieu} et {autre} changent à chaque fois, on ne les garde pas */
  const LIBRES = ['lieu', 'autre'], info = k => st.infos[k] || (k === 'date' && st.date ? (joursAvant() < 0 ? auj() : deTexte(st.date)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '');
  const taille = (v, k) => Math.min(30, Math.max(3, (v || CHAMPS[k]).length + 1));
  const remplis = t => t.replace(/\{(\w+)\}/g, (_, k) => '<input class="trou" data-t="' + k + '" size="' + taille(info(k), k) + '" maxlength="140" autocomplete="off" aria-label="' + CHAMPS[k] + '" placeholder="' + CHAMPS[k] + '" value="' + esc(info(k)) + '">');
  const texteDe = z => { const c = z.cloneNode(true), v = $$('input', z); $$('input', c).forEach((x, i) => x.replaceWith(v[i].value.trim() || '…')); return c.textContent.replace(/\u00a0/g, ' ').replace(/\u2060/g, '') };
  const aide = x => { const a = Array.isArray(x) ? x[1] : null; return !a ? '' : (a.n ? '<p class="precis">' + a.n + '</p>' : '') + (a.m ? '<div class="message">' + (/\{/.test(a.m) ? '<p class="doux petit">Complétez les cases, puis copiez le message.</p>' : '') + '<p class="mtexte">' + remplis(a.m) + '</p><button class="doux2" type="button" data-a="copie-ici">' + (a.copie || 'Copier le message') + '</button></div>' : '') + (a.l ? '<a class="doux2 vers" href="' + a.l[1] + '" target="_blank" rel="noopener">' + a.l[0] + '</a>' : '') + (a.va ? '<a class="doux2 vers" href="#' + a.va[1] + '" data-a="ferme">' + a.va[0] + '</a>' : '') };
  const guide = (cle, e, bout, haut = '', deja = '') => pas(e.map(phrase), '', haut, { aide: e.map(aide), cle, bout, deja, i: Math.min(st.etape[cle] || 0, e.length - 1) });
  const lien = l => l ? '<p><a href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + '</a></p>' : '';
  const ligne = (a, v, t, d, fait, cl = '') => '<li><button type="button" class="ligne ' + (fait ? 'fait ' : '') + cl + '" data-a="' + a + '" data-v="' + esc(v) + '"' + (fait === undefined ? '' : ' aria-pressed="' + !!fait + '"') + '>' + (fait === undefined ? '' : '<i class="rond"></i>') + '<span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>' + (fait === undefined ? '<i class="fleche"></i>' : '') + '</button></li>';

  /* ---- ce que les données veulent dire ---- */
  const pourMoi = c => (!c.pour || c.pour === (st.type === 'res' ? 'res' : 'loc')) && (!c.si || st[c.si]) && !(c.id === 'transport' && st.deja);
  const chose = id => CHOSES.find(c => c.id === id), duMoment = i => CHOSES.filter(c => c.quand === i && pourMoi(c)), mienne = () => CHOSES.filter(pourMoi);
  const ouverts = l => l.filter(c => st.vus[c.id]), faites = l => l.filter(c => st.faits[c.id]);
  const objets = () => new Set(CHOSES.filter(c => st.faits[c.id]).flatMap(c => c.a || []));
  const nuit = () => { const t = document.documentElement.dataset.theme, h = new Date().getHours(); return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches || h >= 21 || h < 7 };

  /* ---- 1. la maison : tout part de là. Une étape à la fois ---- */
  let neuf = new Set(), choisi = '';
  /* d'abord ce qu'on n'a jamais ouvert, ensuite ce qu'on a remis à plus tard */
  const cartons = () => { const l = duMoment(st.quand).filter(c => !st.faits[c.id]), o = [...l.filter(c => !st.vus[c.id]), ...l.filter(c => st.vus[c.id])], n = o.find(c => c.id === choisi) || o[0]; return n ? [n, ...o.filter(c => c !== n)] : [] };
  const prochain = () => cartons()[0];
  const brut = () => new Set(st.pret && st.quand > 0 ? [] : Object.keys(APPART.PIECES).filter(p => { const l = duMoment(0).filter(c => c.p === p); return !st.pret || l.some(c => !st.faits[c.id]) }));
  function scene() {
    const l = st.pret ? cartons().slice(0, 5) : CHOSES.filter(c => ['visite', 'dossier', 'bail'].includes(c.id)), n = l[0], svg = APPART.dessine({ objets: objets(), cartons: l, brut: brut(), nuit: nuit(), neuf }), pos = APPART.point(5.35, 7.45, 0), v = st.pret && n && APPART.place(n.id); neuf = new Set();
    return '<section class="scene"><div class="vitrine">' + svg +
      (v ? '<button type="button" class="ici" data-a="carton" data-v="' + n.id + '" style="left:' + v[0].toFixed(1) + '%;top:' + v[1].toFixed(1) + '%" aria-label="' + n.t + '">' + n.n + '</button>' : '') +
      (st.pret && st.coloc ? '<button type="button" class="coloc" data-a="coloc" style="left:' + pos[0].toFixed(1) + '%;top:' + pos[1].toFixed(1) + '%" aria-label="' + colocNom() + ', le personnage de la maison"><img src="colocs/' + st.coloc + '.webp" alt="" width="320" height="320"></button>' : '') + '</div></section>';
  }
  function maison() {
    if (!st.pret) return '<div class="appart">' + scene() + '<div class="dessous">' + depart() + '</div></div>';
    const c = prochain(), m = MAISON[st.quand], l = duMoment(st.quand), f = faites(l).length, der = st.quand === MAISON.length - 1;
    const etat = x => ligne(st.faits[x.id] ? 'page' : st.vus[x.id] ? 'vrai' : 'carton', x.id, x.t, st.faits[x.id] ? 'Terminé' : st.vus[x.id] ? 'Commencé' : '', undefined, st.faits[x.id] ? 'ok' : '');
    const liste = (t, l) => l.length ? (t ? '<h3>' + t + '</h3>' : '') + '<ul class="liste">' + l.map(etat).join('') + '</ul>' : '';
    return '<div class="appart">' + scene() + '<div class="dessous"><div class="moments" role="group" aria-label="Votre situation">' + MAISON.map((x, i) => '<button type="button" data-a="moment" data-v="' + i + '" aria-pressed="' + (i === st.quand) + '">' + x.t + '</button>').join('') + '</div>' +
      (c ? '<section class="suite"><div class="avance"><span>' + (f ? f + ' étape' + (f > 1 ? 's' : '') + ' sur ' + l.length + (f > 1 ? ' terminées' : ' terminée') : l.length + ' étapes') + '</span><div class="jauge"><i style="width:' + f / l.length * 100 + '%"></i></div></div><h1>' + c.t + '</h1><p>' + c.d + '</p><div class="boutons"><button class="fort" type="button" data-a="' + (st.vus[c.id] ? 'vrai' : 'carton') + '" data-v="' + c.id + '">' + (st.vus[c.id] ? 'Reprendre' : 'Commencer') + '</button></div></section>' :
        '<section class="suite"><h1>' + m.fini + '</h1><p>' + m.suite + '</p>' + (der ? '' : '<div class="boutons"><button class="fort" type="button" data-a="moment" data-v="' + (st.quand + 1) + '">Passer à « ' + MAISON[st.quand + 1].t + ' »</button></div>') + '</section>') +
      '<details class="plus"><summary>Voir toutes les étapes</summary>' + (st.quand === 2 ? liste('Les démarches', l.filter(x => !x.m)) + liste('L’aménagement', l.filter(x => x.m)) : liste('', l)) + '</details></div></div>';
  }

  /* l'arrivée : deux questions, puis la première étape */
  let q0 = { n: 0 };
  const depart = () => {
    const b = (a, v, t) => '<button type="button" class="reponse" data-a="' + a + '" data-v="' + v + '">' + t + '</button>';
    if (q0.n === 0) return '<section class="suite"><h1>Les démarches de votre premier logement, étape par étape.</h1><p>Dossier, garant, bail, assurance, aides : nous les préparons avec vous. Où en êtes-vous ?</p>' + b('q-quand', 0, 'Je cherche un logement') + b('q-quand', 1, 'J’emménage bientôt') + b('q-quand', 'deja', 'J’ai déjà emménagé') + '</section>';
    return '<section class="suite"><h1>Quel type de logement ?</h1><p>Les étapes seront adaptées. Vous pourrez changer dans les réglages.</p>' + b('q-type', 'loc non', 'Un logement vide') + b('q-type', 'loc oui', 'Un logement meublé') + b('q-type', 'coloc oui', 'Une colocation') + b('q-type', 'res oui', 'Une résidence ou un internat') + '</section>';
  };

  /* ---- une étape : une situation, ce qu'il faut retenir, puis l'aide pour la faire ---- */
  let J = null, revision = [];
  const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  function ouvreCarton(id) { const c = chose(id); if (!c) return; J = { c, vu: new Set(), i: 0, faute: 0, l: c.ordre ? melange(c.ordre) : null }; if (c.ordre && J.l.every((x, i) => x === c.ordre[i])) J.l.reverse(); feuille(c.t, '<div id="jeu" class="jeu">' + situation() + '</div>') }
  const reste = (n, un) => '<p class="doux" role="status">' + (n > 1 ? 'Il en reste ' + n + '.' : 'Il en reste ' + (un === 'défaut' ? 'un.' : 'une.')) + '</p>';
  function situation() {
    const { c, vu } = J, s = '<p class="grand" tabindex="-1">' + c.s + '</p>', passe = '<button class="tard" type="button" data-a="donne">Voir la réponse</button>';
    if (c.c) return s + c.c.map((x, i) => '<button type="button" class="reponse" data-a="joue" data-v="' + i + '">' + x + '</button>').join('');
    if (c.trouve) { const n = c.trouve.filter((x, i) => x[1] && !vu.has(i)).length; return s + '<div class="papier">' + c.trouve.map((x, i) => '<button type="button" data-a="joue" data-v="' + i + '"' + (vu.has(i) ? ' class="louche" disabled' : '') + '>' + x[0] + (vu.has(i) ? '<small>' + x[1] + '</small>' : '') + '</button>').join('') + '</div>' + (n ? reste(n, 'ligne') + passe : '<button class="fort" type="button" data-a="lecon">Continuer</button>') }
    if (c.tri) return s + '<p class="doux">Document ' + (J.i + 1) + ' sur ' + c.tri.length + '</p><div class="papier seul">' + c.tri[J.i][0] + '</div><div class="deux"><button type="button" class="reponse" data-a="joue" data-v="1">Je le donne</button><button type="button" class="reponse" data-a="joue" data-v="0">Je refuse</button></div>';
    if (c.ordre) return s + J.l.map(x => { const k = vu.has(x) ? c.ordre.indexOf(x) + 1 : 0; return '<button type="button" class="reponse' + (k ? ' bon' : '') + '" data-a="joue" data-v="' + esc(x) + '"' + (k ? ' disabled' : '') + '>' + (k ? '<i>' + k + '</i>' : '') + x + '</button>' }).join('');
    const n = Object.keys(c.defauts).filter(k => !vu.has(k)), P = k => APPART.point(...APPART.DEFAUTS[k]);
    return s + '<div class="loupe">' + APPART.dessine({ soucis: new Set(Object.keys(c.defauts)), objets: new Set() }) + [...vu].map(k => '<i style="left:' + P(k)[0] + '%;top:' + P(k)[1] + '%"></i>').join('') + '</div>' + (vu.size ? '<ul class="trouves">' + [...vu].map(k => '<li>' + c.defauts[k] + '</li>').join('') + '</ul>' : '') + (n.length ? reste(n.length, 'défaut') + passe : '<button class="fort" type="button" data-a="lecon">Continuer</button>');
  }
  const rejoue = () => { const y = F.scrollTop; $('#jeu').innerHTML = typo(situation()); F.scrollTop = y };
  function joue(v) {
    const { c, vu } = J;
    if (c.c) return lecon(+v === c.b ? 'Bonne réponse' : 'Ce n’est pas la bonne réponse');
    if (c.trouve) { if (!c.trouve[v][1]) { J.faute++; return mot('Cette ligne ne pose pas de problème.') } vu.add(+v); return rejoue() }
    if (c.tri) { const [t, bon] = c.tri[J.i]; if (+v !== bon) { J.faute++; mot(bon ? 'Ce document peut vous être demandé.' : 'Ce document ne peut pas vous être demandé.') } return ++J.i < c.tri.length ? rejoue() : lecon(J.faute ? J.faute + (J.faute > 1 ? ' erreurs' : ' erreur') : 'Tout est exact') }
    if (c.ordre) { if (c.ordre[vu.size] !== v) { J.faute++; return mot('Un autre geste est plus urgent.') } vu.add(v); rejoue(); if (vu.size === c.ordre.length) setTimeout(() => J?.c === c && lecon('Voici le bon ordre'), 500) }
  }
  function defaut(e) { /* on touche à peu près au bon endroit : le doigt cache ce qu'il montre */
    const z = $('.loupe'); if (!z || !J?.c.defauts) return; const r = z.getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y;
    const k = Object.keys(J.c.defauts).filter(k => !J.vu.has(k)).map(k => { const [a, b] = APPART.point(...APPART.DEFAUTS[k]); return [Math.hypot(a / 100 * r.width - x, b / 100 * r.height - y), k] }).sort((a, b) => a[0] - b[0])[0];
    if (k && k[0] < Math.max(30, r.width * .08)) { J.vu.add(k[1]); rejoue() } else mot('Pas de défaut à cet endroit.');
  }
  /* ce qu'on retient se range dans le carnet ; ensuite, on aide à le faire */
  function lecon(verdict = '') {
    const { c } = J, deja = st.vus[c.id], fait = st.faits[c.id]; if (!deja) { st.vus[c.id] = enTexte(auj()); garde(); if (ici === 'appart') { choisi = c.id; rend() } }
    const b = (cl, a, t) => '<button class="' + cl + '" type="button" data-a="' + a + '" data-v="' + c.id + '">' + t + '</button>';
    feuille(c.t, '<div class="lecon">' + (verdict ? '<p class="verdict">' + verdict + '</p>' : '') + (c.v && verdict ? '<p>' + c.v + '</p>' : '') + '<div class="retenir"><h3>À retenir</h3><p class="dit" tabindex="-1">' + c.r + '</p></div></div><div class="boutons colonne">' +
      (revision.length ? b('fort', 'revise', 'Question suivante') : fait ? b('fort', 'ferme', 'Fermer') + b('doux2', 'vrai', 'Revoir les étapes') : b('fort', 'vrai', c.m ? 'Voir comment faire' : 'M’aider à le faire') + b('doux2', 'fait', c.ok || 'C’est déjà fait') + b('tard', 'plus-tard', 'Plus tard')) + '</div>' + (verdict ? '' : b('lien', 'carton', 'Revoir la question')));
    $('.lecon .dit').focus({ preventScroll: true });
  }
  /* l'assistant : on demande seulement ce qu'on ne sait pas encore, puis on donne une réponse faite pour la personne */
  const bouton = (cl, a, v, t) => '<button class="' + cl + '" type="button" data-a="' + a + '" data-v="' + v + '">' + t + '</button>';
  function assiste(id) {
    const a = ASSISTANT[id], c = chose(id), m = st.moi, l = a.q(m).filter(Boolean), k = l.find(k => !m[k]); PAS = null;
    if (k) { feuille(c.t, '<div class="jeu"><p class="grand" tabindex="-1">' + MOI[k][0] + '</p>' + MOI[k][1].map(([v, t]) => bouton('reponse', 'moi', id + ' ' + k + ' ' + v, t)).join('') + '<p class="doux petit">Votre réponse reste sur cet appareil et ne vous sera pas redemandée.</p></div>'); return $('.jeu .grand').focus({ preventScroll: true }) }
    const r = a.r(m), pris = st.prets[id] || {};
    const items = r.cases ? '<div class="coches">' + r.l.map(x => { const [t, lettre] = [].concat(x); return '<label><input type="checkbox" data-pret="' + id + '" value="' + esc(t) + '"' + (pris[t] ? ' checked' : '') + '><span>' + t + '</span></label>' + (lettre ? bouton('doux2', 'lettre-de', lettre, 'Rédiger ce document') : '') }).join('') + '</div>' : r.l.length ? '<ul class="puces">' + r.l.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '';
    feuille(c.t, '<div class="jeu"><p class="grand" tabindex="-1">' + r.t + '</p>' + (r.p ? '<p>' + r.p + '</p>' : '') + (r.cases ? '<p class="doux">Cochez au fur et à mesure. Votre liste est enregistrée.</p>' : '') + items + (r.n ? '<p class="precis">' + r.n + '</p>' : '') + (r.s ? '<p><a href="' + r.s[1] + '" target="_blank" rel="noopener">' + r.s[0] + '</a></p>' : '') + '</div><div class="boutons">' + (r.fin ? bouton('fort', 'fait', id, c.ok) + bouton('doux2', 'guide', id, 'Voir Visale') : bouton('fort', 'guide', id, 'Continuer')) + '</div>' + bouton('lien', 'remoi', id, 'Modifier mes réponses'));
    $('.jeu .grand').focus({ preventScroll: true });
  }
  /* un document rédigé par l'appli : on remplit, on relit, on imprime */
  const lettreTexte = k => LETTRES[k].c.replace(/\{(\w+)\}/g, (_, x) => x === 'jour' ? beau(auj(), true).replace(/^\S+ /, '') : (st.infos[x] || '').trim() || '………………');
  function ouvreLettre(k) { const L = LETTRES[k]; PAS = null; feuille(L.t, L.champs.map(x => '<label class="champ">' + (x === 'nom' ? 'Votre prénom et nom' : CHAMPS[x]) + '<input data-t="' + x + '" maxlength="140" autocomplete="off" value="' + esc(st.infos[x] || '') + '"></label>').join('') + '<div class="papier lettre" id="lettre-vue" data-l="' + k + '">' + esc(lettreTexte(k)) + '</div><p class="doux petit">Le document est à faire signer par la personne qui vous loge.</p><div class="boutons">' + bouton('fort', 'lettre-fichier', k, 'Télécharger') + bouton('doux2', 'lettre-texte', k, 'Copier le texte') + '</div>' + bouton('lien', 'vrai', 'dossier', 'Revenir à ma liste')) }
  /* la démarche elle-même : une étape à l'écran à la fois, avec les messages prêts et les liens officiels */
  function ouvreGuide(id, direct) {
    const c = chose(id), d = c || { ...DEMARCHES[id], e: GUIDES[id] }; if (!d.e) return; const a = c && ASSISTANT[id]; if (a && !direct && !st.etape[id]) return assiste(id);
    feuille(d.t, guide(id, d.e, c ? st.faits[id] ? bouton('doux2', 'defait', id, 'Ce n’est pas encore fait') : bouton('fort', 'fait', id, 'C’est fait') : '<button class="fort" type="button" data-a="ferme">Terminer</button>', a ? bouton('lien', 'assiste', id, a.r(st.moi).cases ? 'Revoir ma liste' : 'Revoir mes conditions') : ''));
  }

  /* le petit bonhomme : il ne réagit que quand on le touche */
  const colocNom = () => (COLOCS.find(c => c[0] === st.coloc) || COLOCS[0])[1];
  const HUMEURS = [['saute', 1, '♥', ['Je me sens bien ici.', 'Ce logement me plaît beaucoup.']], ['rit', 1, 'Ha !', ['Ça chatouille !']], ['sursaute', 0, '!', ['Oh ! Vous m’avez surpris.']], ['dort', 0, 'Zzz', ['Encore cinq minutes…']], ['danse', 1, '♪', ['J’adore cette chanson.']], ['boude', 0, '…', ['Il reste des cartons à ouvrir.']]];
  let humeur = -1, tH;
  function touche() {
    const b = $('.coloc'), s = $('.vitrine'), [cl, joie, signe, dits] = HUMEURS[humeur = (humeur + 1) % HUMEURS.length], o = objets(), l = [...dits]; if (cl === 'danse' && o.has('enceinte')) l.push('Un peu plus fort, s’il vous plaît !'); if (cl === 'dort' && !o.has('lit')) l.push('Un lit serait plus confortable.');
    b.className = 'coloc'; void b.offsetWidth; b.classList.add(cl); $('img', b).src = 'colocs/' + st.coloc + (joie ? '-joie' : '') + '.webp'; $('.signe', b)?.remove(); b.insertAdjacentHTML('beforeend', '<i class="signe" aria-hidden="true">' + signe + '</i>');
    $('.bulle')?.remove(); s.insertAdjacentHTML('beforeend', '<div class="bulle" role="status">' + typo('>' + l[Math.floor(Math.random() * l.length)]).slice(1) + '</div>');
    clearTimeout(tH); tH = setTimeout(() => { $('.bulle')?.remove(); $('.signe')?.remove(); if (b.isConnected) { b.className = 'coloc'; $('img', b).src = 'colocs/' + st.coloc + '.webp' } }, 3200);
  }

  /* ---- 2. le carnet : ce qu'on a appris, une question, les outils ---- */
  function carnet() {
    const l = mienne(), v = ouverts(l), o = (h, t, d) => '<li><a class="ligne" href="#' + h + '"><span><b>' + t + '</b><small>' + d + '</small></span><i class="fleche"></i></a></li>';
    return '<div class="tete"><div><h1>Mon carnet</h1><p>' + (v.length ? 'Retrouvez ici vos fiches et vos outils.' : 'Chaque étape commencée ajoute une fiche ici.') + '</p></div></div><div class="page">' + demande('Une question sur votre logement ?') +
      '<section><h2>Vos outils</h2><ul class="liste">' + o('argent', 'Budget', 'Ce qu’il reste par jour après le loyer') + o('etat-des-lieux', 'État des lieux', 'Vos notes et vos photos, pièce par pièce') + o('etiquettes', 'Étiquettes', 'Les consignes d’urgence à coller chez vous') + o('questions', 'Toutes les questions', QUESTIONS.length + ' réponses avec leur source officielle') + '</ul></section>' +
      (v.length ? '<section><div class="quand"><h2>Vos fiches</h2><span class="doux">' + v.length + ' sur ' + l.length + '</span></div>' + MAISON.map((m, i) => { const x = v.filter(c => c.quand === i); return x.length ? '<details class="plus"' + (i === st.quand ? ' open' : '') + '><summary>' + m.t + '</summary><ul class="liste">' + x.map(c => ligne('page', c.id, c.n, st.faits[c.id] ? 'Terminé' : 'Commencé')).join('') + '</ul></details>' : '' }).join('') + (v.length > 2 ? '<button class="doux2" type="button" data-a="revise" data-v="1">Réviser trois fiches</button>' : '') + '</section>' : '') + '</div>';
  }

  /* ---- la question : un programme à nous, gratuit, choisit la réponse vérifiée la plus proche (questions.js). Il n'écrit rien lui-même ---- */
  const demande = (t, v = '') => '<form class="demande" data-q><label class="champ">' + t + '<input name="q" type="search" enterkeyhint="send" autocomplete="off" maxlength="300" required placeholder="Je n’ai pas de garant" value="' + esc(v) + '"></label><button class="doux2">Rechercher</button></form>';
  let avant = '';
  const boutonsQ = f => { const g = f.carton || f.g; return '<div class="boutons">' + (f.sos ? bouton('fort', 'sos', f.sos, 'Voir les gestes à faire') : g && (chose(g) || GUIDES[g]) ? bouton('fort', 'vrai', g, 'Voir comment faire') : f.va && st.pret ? '<a class="fort" href="#' + f.va[1] + '" data-a="ferme">' + f.va[0] + '</a>' : '') + (f.l ? '<a class="doux2 vers" href="' + f.l[1] + '" target="_blank" rel="noopener">' + f.l[0] + '</a>' : '') + '</div>' };
  const lignesQ = (t, l) => l.length ? '<div><h3>' + t + '</h3><ul class="liste">' + l.map(f => ligne('question', f.id, f.q)).join('') + '</ul></div>' : '';
  const reponse = (titre, corps, t, voisines) => { feuille(titre, '<div id="rep" aria-live="polite">' + corps + '</div>' + lignesQ(t, voisines) + demande('Poser une autre question')); $('#f-titre').tabIndex = -1; $('#f-titre').focus({ preventScroll: true }) };
  const fiche1 = f => '<p class="dit">' + (f.r || 'Suivez les gestes un par un.') + '</p>' + boutonsQ(f) + (f.l ? '<p class="doux petit">Vérifié le ' + VERIFIE + '.</p>' : '');
  function ouvreQuestion(id) { const f = CHERCHE.tout.find(x => x.id === id); if (f) { avant = f.q; reponse(f.q, fiche1(f), 'Voir aussi', QUESTIONS.filter(x => x.th === f.th && x !== f).slice(0, 2)) } }
  function pose(q) {
    const s = CHERCHE(q, avant), l = s.filter(x => x.s >= s[0].s * .5).map(x => x.f), f = l[0]; avant = q; if (f?.sos && SECOURS.find(s => s.id === f.sos).g) return ouvreSos(f.sos); /* un danger : on n'attend pas */
    if (!f) return reponse('Nous n’avons pas la réponse', '<p>Votre question : « ' + esc(q) + ' »</p><p>L’ADIL de votre département répond gratuitement à toutes les questions de logement. Vous pouvez aussi essayer avec d’autres mots.</p>' + boutonsQ({ l: ADIL }), '', []);
    reponse(f.q, '<p class="doux petit">Votre question : « ' + esc(q) + ' »</p>' + fiche1(f), 'Vous cherchiez autre chose ?', l.slice(1, 3));
  }
  const questionsPage = () => '<div class="tete"><div><h1>Toutes les questions</h1><p>Chaque réponse vient d’une source officielle.</p></div></div><div class="page">' + demande('Écrivez votre question avec vos mots') + THEMES.map((t, i) => '<details class="plus"><summary>' + t + '</summary><ul class="liste">' + QUESTIONS.filter(f => f.th === i).map(f => ligne('question', f.id, f.q)).join('') + '</ul></details>').join('') + '</div>';

  /* ---- 3. argent ---- */
  const RENTRE = [['salaire', 'Vos revenus', 'par mois : salaire, bourse, aide des parents'], ['apl', 'Aide au logement', 'simulation sur caf.fr']];
  const SORT = [['loyer', 'Le loyer', 'sans les charges'], ['charges', 'Charges', 'écrites dans le bail'], ['elec', 'Électricité et gaz'], ['net', 'Internet et téléphone'], ['assur', 'Assurances'], ['transport', 'Transports'], ['abo', 'Abonnements'], ['epargne', 'Épargne']];
  const PREMIER = [['depot', 'Dépôt de garantie'], ['agence', 'Frais d’agence'], ['achats', 'Meubles, vaisselle, draps'], ['camion', 'Camion'], ['courses', 'Premières courses']], ANCIENS = ['bourse', 'parents', 'autre'];
  const depotMax = () => st.type === 'res' ? 0 : nb(st.argent.loyer) * (st.meuble ? 2 : 1);
  const champEuro = ([k, t, s]) => '<div class="eur"><label for="e-' + k + '">' + t + '<small' + (k === 'depot' ? ' id="s-depot"' : '') + '>' + (s || '') + '</small></label><div><input id="e-' + k + '" data-e="' + k + '" inputmode="decimal" autocomplete="off" placeholder="0" value="' + esc(st.argent[k] || '') + '"></div></div>';
  function calcule() {
    const a = st.argent, S = l => l.reduce((t, [k]) => t + nb(a[k]), 0), r = S(RENTRE) + ANCIENS.reduce((t, k) => t + nb(a[k]), 0), s = S(SORT), logement = nb(a.loyer) + nb(a.charges), depot = a.depot !== undefined && a.depot !== '' ? nb(a.depot) : depotMax();
    return { r, s, logement, reste: r - s, jour: (r - s) / 30.4, depot, un: logement + depot + nb(a.agence) + nb(a.achats) + nb(a.camion) + nb(a.courses), attente: nb(a.apl) * 2 };
  }
  function soldeHTML() {
    const c = calcule();
    if (!c.r || !c.logement) return '<h1>Combien vous restera-t-il par jour ?</h1><p>Remplissez les deux cases pour voir le résultat.</p>';
    const p = Math.max(c.r, c.s), autres = c.s - c.logement, seg = [['Logement', c.logement, '#2B4BDB'], ['Autres frais fixes', autres, '#F0442E'], ['Pour vivre', Math.max(0, c.reste), '#1F7A4D']].filter(x => x[1] > 0);
    return (c.reste >= 0 ? '<p>Il vous reste</p><strong>' + Math.floor(c.jour).toLocaleString('fr-FR') + ' € par jour</strong><p>' + (autres ? 'pour les courses, les vêtements et les sorties.' : 'avant de payer l’électricité, internet et les transports. Vous pouvez les ajouter plus bas.') + '</p>' : '<p>Il manque</p><strong>' + euro(-c.reste) + '</strong><p>chaque mois. Ce loyer est trop élevé pour ces revenus. Une colocation, ou un logement du Crous pour les étudiants, peut coûter moins cher.</p>') +
      '<div class="barre" role="img" aria-label="' + seg.map(x => x[0] + ' ' + euro(x[1])).join(', ') + '">' + seg.map(x => '<i style="flex:' + x[1] / p + ';background:' + x[2] + '"></i>').join('') + '</div><div class="cles">' + seg.map(x => '<span style="--c:' + x[2] + '">' + x[0] + ' ' + euro(x[1]) + '</span>').join('') + '</div>';
  }
  function premierHTML() {
    const c = calcule(); if (!c.logement) return '<p class="doux">Indiquez d’abord le loyer, en haut de la page.</p>';
    return '<div class="total"><span>Premier loyer, charges comprises</span><b>' + euro(c.logement) + '</b></div><div class="total"><span>Dépôt de garantie</span><b>' + euro(c.depot) + '</b></div><div class="total"><span>Tout le reste</span><b>' + euro(c.un - c.logement - c.depot) + '</b></div><div class="total grand"><span>À prévoir pour le premier jour</span><b>' + euro(c.un) + '</b></div>' +
      (c.attente ? '<p class="conseil">Prévoyez aussi ' + euro(c.attente) + ', soit deux mois d’aide au logement. Elle commence le mois qui suit votre arrivée, et la Caf met en moyenne 36,5 jours à traiter un dossier.</p>' : '') + (st.type !== 'res' && nb(st.argent.depot) > depotMax() ? '<p class="conseil"><b>Ce dépôt dépasse le maximum.</b> Pour un logement ' + (st.meuble ? 'meublé, c’est deux mois' : 'vide, c’est un mois') + ' de loyer sans les charges, donc ' + euro(depotMax()) + '. <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F31269" target="_blank" rel="noopener">La règle officielle</a></p>' : '');
  }
  const sousDepot = () => st.type === 'res' ? 'demandez le montant à la résidence' : depotMax() ? 'au plus ' + euro(depotMax()) + ' pour un ' + (st.meuble ? 'meublé' : 'logement vide') + ', compté par défaut' : 'au plus ' + (st.meuble ? 'deux mois' : 'un mois') + ' de loyer sans charges';
  /* les deux chiffres sont là : la démarche « combien tu peux payer » est faite, on enchaîne sans revenir en arrière */
  const suiteArgent = () => { const d = nb(st.argent.salaire) && nb(st.argent.loyer) && st.pret && !st.faits.budget; return d ? '<button class="fort" type="button" data-a="compte" data-v="budget">Terminer cette étape</button>' : '' };
  const argent = () => { const a = st.argent, plein = l => l.some(([k]) => nb(a[k])), P1 = [RENTRE[0], st.deja ? SORT[0] : ['loyer', 'Un loyer', 'essayez un montant']], P2 = [RENTRE[1], ...SORT.slice(1)]; return '<div class="tete"><div class="solde" id="solde" aria-live="polite">' + soldeHTML() + '</div></div><div class="page"><section class="gros">' + P1.map(champEuro).join('') + '</section><div id="suite-argent">' + suiteArgent() + '</div><details class="plus"' + (plein(P2) ? ' open' : '') + '><summary>Ajouter les autres dépenses</summary>' + P2.map(champEuro).join('') + '</details><details class="plus"' + (plein(PREMIER) ? ' open' : '') + '><summary>La somme à prévoir pour le premier jour</summary>' + PREMIER.map(champEuro).join('').replace('id="s-depot">', 'id="s-depot">' + sousDepot()) + '<div id="premier" aria-live="polite" style="margin-top:14px">' + premierHTML() + '</div></details></div>' };

  /* ---- 4. au secours ---- */
  const secours = () => { const b = s => '<button type="button" class="' + (s.g ? 'grave' : '') + '" data-a="sos" data-v="' + s.id + '">' + s.t + '<i class="fleche"></i></button>'; return '<div class="tete"><div><h1>Que se passe-t-il ?</h1></div></div><div class="page"><div class="sos">' + SECOURS.filter(s => s.p).map(b).join('') + '</div><details class="plus"><summary>Autre problème</summary><div class="sos">' + SECOURS.filter(s => !s.p).map(b).join('') + '</div></details><section class="etiqs"><h2>Des étiquettes pour ne pas chercher le jour venu</h2><p>Quatre consignes à coller chez vous, aux bons endroits.</p>' + etiqHTML(ETIQUETTES[0]) + '<a class="fort" href="#etiquettes">Préparer mes étiquettes</a></section></div>' };
  const etiqHTML = e => '<div class="tag"><i></i><div><b>' + e.g + '</b><span>' + e.s + (e.id === 'frigo' && (st.fiche.proprio || '').trim() ? ' Propriétaire : ' + esc(st.fiche.proprio.trim()) + '.' : '') + '</span></div></div>';
  /* les étiquettes : une par écran, une question, un endroit où la coller */
  const etiquettes = () => { const i = Math.min(st.tag || 0, ETIQUETTES.length), e = ETIQUETTES[i], f = e && FICHE.find(x => x.id === e.f); if (!e) return '<div class="tete"><div><h1>Vos quatre étiquettes sont prêtes</h1><p>Imprimez-les, ou recopiez-les sur papier.</p></div></div><div class="page">' + ETIQUETTES.map(etiqHTML).join('') + '<div class="boutons"><button class="fort" type="button" data-a="planche">Télécharger la feuille</button><button class="doux2" type="button" data-a="tag" data-v="0">Recommencer</button><a class="doux2" href="#fiche">Mes informations</a></div></div>';
    return '<div class="tete"><div><h1>À coller ' + e.ou + '</h1></div></div><div class="page"><div class="points" role="img" aria-label="Étiquette ' + (i + 1) + ' sur 4">' + ETIQUETTES.map((_, k) => '<i' + (k <= i ? ' class="on"' : '') + '></i>').join('') + '</div>' + etiqHTML(e) + '<p>Vous pourrez imprimer les quatre à la fin.</p><label class="champ">' + e.q + '<input data-f="' + e.f + '" maxlength="140" autocomplete="off" placeholder="' + f.ex + '" value="' + esc(st.fiche[e.f] || '') + '"></label><div class="boutons"><button class="fort" type="button" data-a="tag" data-v="' + (i + 1) + '">Étiquette suivante</button><button class="doux2" type="button" data-a="tag" data-v="' + (i - 1) + '"' + (i ? '' : ' hidden') + '>Revenir</button></div></div>' };
  const planche = () => enregistre('mes-etiquettes.html', '<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mes étiquettes</title><style>body{font:22px/1.3 system-ui,sans-serif;margin:24px;color:#24163A}div{border:4px dashed #24163A;border-radius:26px;padding:22px 26px;margin:0 0 20px;break-inside:avoid;background:#FFCE3A;print-color-adjust:exact;-webkit-print-color-adjust:exact}b{display:block;font-size:52px;line-height:1.1}small{display:block;margin-top:8px}</style>' + ETIQUETTES.map(e => '<div><b>' + e.g + '</b>' + e.s + (e.id === 'frigo' && (st.fiche.proprio || '').trim() ? '<br>Propriétaire : ' + esc(st.fiche.proprio.trim()) : '') + '<small>À coller ' + e.ou + '</small></div>').join('') + '</html>', 'text/html');
  const ficheN = () => FICHE.filter(f => (st.fiche[f.id] || '').trim()).length;
  function ouvreSos(id) {
    const s = SECOURS.find(x => x.id === id), sub = t => t.replace(/\{(\w+)\}/g, (_, k) => { const f = FICHE.find(x => x.id === k), v = (st.fiche[k] || '').trim(); return v ? '<span class="perso-fiche">' + f.ph + esc(v) + '.</span>' : '' });
    const tel = s.tel ? '<div class="tel' + (s.g ? '' : ' calme') + '">' + s.tel.map(([n, d]) => '<a href="' + (n === '114' ? 'sms:' : 'tel:') + n.replace(/\s/g, '') + '"><b>' + n + '</b><span>' + d + '</span></a>').join('') + '</div>' : '';
    const c = pas(s.e.map(x => sub(phrase(x))), (s.tard ? tel : '') + (s.q ? '<p class="conseil">' + s.q + '</p>' : '') + lien(s.l), s.tard ? '' : tel, { aide: s.e.map(aide) }); PAS.bout = '<button class="fort" type="button" data-a="ferme">Terminé</button>'; feuille(s.t, c);
  }
  const fiche = () => '<div class="tete"><div><h1>Mes informations</h1><p>Elles s’afficheront dans « Urgences », au moment utile.</p></div></div><div class="page">' + FICHE.map(f => '<label class="champ">' + f.t + '<input data-f="' + f.id + '" maxlength="140" autocomplete="off" placeholder="' + f.ex + '" value="' + esc(st.fiche[f.id] || '') + '"></label>').join('') + '<div class="boutons"><a class="doux2" href="#au-secours">Retour aux urgences</a></div></div>';

  /* ---- 5. l'état des lieux ---- */
  const edlReste = () => 10 + (joursAvant() ?? -99);
  const PH = (() => { let b, mem = null; const ouvre = () => b ||= new Promise((ok, non) => { const r = indexedDB.open('double-des-cles', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); r.onblocked = () => non(new Error('bloqué')) });
    const op = async (m, f) => { if (!mem) try { const d = await ouvre(); return await new Promise((ok, non) => { const t = d.transaction('photos', m), q = f(t.objectStore('photos')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => non(t.error) }) } catch (e) { if (m === 'readwrite' && e?.name === 'QuotaExceededError') throw e; mem = new Map() } return f({ getAll: () => ({ result: [...mem.values()] }), put: x => (mem.set(x.id, x), {}), delete: k => (mem.delete(k), {}), clear: () => (mem.clear(), {}) }).result };
    return { tout: () => op('readonly', s => s.getAll()), met: x => op('readwrite', s => s.put(x)), ote: k => op('readwrite', s => s.delete(k)), vide: () => op('readwrite', s => s.clear()), enMemoire: () => !!mem } })();
  const points = p => [...EDL_POINTS.base, ...(EDL_POINTS[p] || EDL_POINTS[Object.keys(EDL_POINTS).find(k => p.startsWith(k))] || [])];
  const ETATS = ['Bon', 'Usé', 'Abîmé'];
  const val = (m, p, q) => st.edl[m]?.[p]?.[q] || {};
  function edl() {
    const e = st.edl, m = e.mode, p = e.pieces.includes(e.piece) ? e.piece : e.piece = e.pieces[0], r = edlReste(), i = e.infos[m] || {};
    const n = e.pieces.reduce((t, x) => t + points(x).filter(q => val(m, x, q).e).length, 0), T = e.pieces.reduce((t, x) => t + points(x).length, 0);
    return '<div class="tete"><div><h1>État des lieux</h1><p>Notez tous les défauts et prenez-les en photo. Un défaut oublié à l’entrée peut vous être facturé à la sortie.</p>' + (chezToi() && m === 'entree' ? '<p><b>' + (r > 0 ? 'Encore ' + r + (r > 1 ? ' jours' : ' jour') + ' pour demander un ajout, jusqu’au ' + beau(plus(deTexte(st.date), 10)) + '.' : r === 0 ? 'Dernier jour pour demander un ajout.' : 'Le délai de 10 jours pour demander un ajout est passé.') + '</b></p>' : '') + '<div class="jauge"><i id="edl-j" style="width:' + n / T * 100 + '%"></i></div></div></div><div class="page">' +
      '<div class="onglets" role="tablist" aria-label="Moment">' + [['entree', 'Entrée'], ['sortie', 'Sortie']].map(([k, t]) => '<button type="button" role="tab" aria-selected="' + (m === k) + '" data-a="edl-mode" data-v="' + k + '">' + t + '</button>').join('') + '</div>' +
      '<div class="onglets" role="tablist" aria-label="Pièces">' + e.pieces.map(x => '<button type="button" role="tab" aria-selected="' + (x === p) + '" data-a="edl-piece" data-v="' + esc(x) + '">' + esc(x) + '</button>').join('') + '<button type="button" data-a="edl-plus">Ajouter une pièce</button></div>' +
      '<section><div class="quand"><h2>' + esc(p) + '</h2><button type="button" class="lien" data-a="edl-bon">Tout est bon</button></div>' + points(p).map(q => pointHTML(m, p, q)).join('') + '</section>' +
      '<section><h2>Photos</h2><p class="doux petit" style="margin-bottom:10px">Prenez d’abord la pièce entière, puis chaque défaut de près. Les photos restent sur votre appareil.</p><div class="photos" id="photos"><label class="ajout"><input type="file" accept="image/*" multiple data-photo>Ajouter des photos</label></div></section>' +
      '<section><h2>Compteurs et clés</h2><div class="deux" style="margin-top:10px">' + [['elec', 'Électricité'], ['eau', 'Eau'], ['gaz', 'Gaz'], ['cles', 'Nombre de clés']].map(([k, t]) => '<label class="champ">' + t + '<input data-i="' + k + '" maxlength="30" inputmode="decimal" value="' + esc(i[k] || '') + '"></label>').join('') + '</div></section>' +
      '<section class="conseil" style="display:grid;gap:10px"><h3>Conserver l’état des lieux</h3><p>Le fichier contient vos notes et vos photos. Envoyez-le-vous par e-mail le jour même, pour garder une trace de la date.</p><div class="boutons"><button class="fort" type="button" data-a="edl-fichier">Télécharger le fichier</button><button class="doux2" type="button" data-a="edl-copie">Copier le texte</button></div></section>' +
      (m === 'entree' ? '<section style="display:grid;gap:10px"><h2>Un défaut découvert après la signature ?</h2><label class="champ"><small>Décrivez-le ici : la lettre est rédigée pour vous. Envoyez-la en recommandé avec accusé de réception, dans les 10 jours. Pour le chauffage, le délai court pendant tout le premier mois de la période de chauffe.</small><textarea data-oubli maxlength="1200" aria-label="Défauts découverts après l’état des lieux" placeholder="Le robinet de la douche fuit quand on le ferme.">' + esc(e.oubli) + '</textarea></label><div class="boutons"><button class="doux2" type="button" data-a="edl-lettre">Rédiger la lettre</button></div><p><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F31270" target="_blank" rel="noopener">La règle officielle</a></p></section>' : '') + '</div>';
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
    await photos(); mot(rate ? rate + (rate > 1 ? ' photos n’ont pas pu être ajoutées.' : ' photo n’a pas pu être ajoutée.') : PH.enMemoire() ? 'Ajouté, mais ce navigateur ne les gardera pas. Téléchargez le fichier avant de fermer.' : ok > 1 ? ok + ' photos ajoutées.' : 'Photo ajoutée.');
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
    if (window.claude?.use) { const d = await Promise.race([window.claude.use('downloads').catch(() => null), new Promise(r => setTimeout(r, 4000, null))]); if (!d) return mot('Le téléchargement ne fonctionne pas dans cette version d’essai.'); try { await d.save({ filename: nom, data }); mot('Fichier prêt.') } catch { mot('Rien n’a été enregistré.') } return }
    const u = URL.createObjectURL(new Blob([data], { type })), a = document.createElement('a'); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); mot('Le fichier est dans vos téléchargements.');
  }
  async function copie(t) { try { await navigator.clipboard.writeText(t); mot('Copié.') } catch { feuille('À copier', '<textarea rows="14" readonly aria-label="Texte à copier">' + esc(t) + '</textarea>'); $('#feuille textarea').select() } }
  async function sauvegarde() { enregistre('double-des-cles-' + enTexte(auj()) + '.json', JSON.stringify({ quoi: 'double-des-cles', st, photos: await PH.tout().catch(() => []) }), 'application/json') }
  async function restaure(f) {
    try { const o = JSON.parse(await f.text()); if (o.quoi !== 'double-des-cles' || !o.st) throw 0; await PH.vide(); for (const x of o.photos || []) if (typeof x.d === 'string' && x.d.startsWith('data:image/jpeg;base64,')) await PH.met({ id: String(x.id), m: x.m === 'sortie' ? 'sortie' : 'entree', p: String(x.p), t: +x.t || 0, d: x.d }); st = complete(o.st); garde(); ferme(); rend(); mot('Sauvegarde restaurée.') } catch { mot('Ce fichier n’est pas une sauvegarde de Double des clés.') }
  }

  /* ---- réglages et mentions ---- */
  const NOTICE = '<p>Chaque carton correspond à une étape. Elle commence par une question courte, suivie de ce qu’il faut retenir.</p><p>Nous vous aidons ensuite à la faire : liste de papiers, messages déjà rédigés, liens officiels. Quand une étape est terminée, la maison avance.</p><p>Vos fiches restent dans votre carnet.</p>';
  function reglages() {
    const c = (n, v, t, ok) => '<label><input type="radio" name="' + n + '" value="' + v + '"' + (ok ? ' checked' : '') + '>' + t + '</label>', ty = st.type === 'loc' ? 'loc ' + (st.meuble ? 'oui' : 'non') : st.type + ' oui';
    feuille('Réglages', '<form id="f-reglages" style="display:grid;gap:22px"><fieldset class="choix"><legend>Votre logement</legend>' + [['loc non', 'Un logement vide'], ['loc oui', 'Un logement meublé'], ['coloc oui', 'Une colocation meublée'], ['coloc non', 'Une colocation vide'], ['res oui', 'Une résidence ou un internat']].map(([v, t]) => c('type', v, t, v === (st.type === 'coloc' && !st.meuble ? 'coloc non' : ty))).join('') + '</fieldset><label class="champ">La date de remise des clés<small>Facultatif. Elle sert à compter les 10 jours de l’état des lieux.</small><input type="date" name="date" value="' + esc(st.date || '') + '"></label><fieldset class="persos"><legend>Le personnage de la maison</legend>' + COLOCS.map(([k, n]) => '<label><input type="radio" name="coloc" value="' + k + '"' + (st.coloc === k ? ' checked' : '') + ' aria-label="' + n + '"><img src="colocs/' + k + '.webp" alt="" width="320" height="320" loading="lazy"></label>').join('') + '<label><input type="radio" name="coloc" value=""' + (st.coloc ? '' : ' checked') + '>Personne</label></fieldset><button class="fort">Enregistrer</button></form>' +
      '<details class="plus"><summary>Comment ça marche</summary><div class="bloc2">' + NOTICE + '</div></details><div style="display:grid;gap:8px"><h3>Vos données</h3><p class="doux petit">Elles restent sur cet appareil. Pour les retrouver sur un autre, faites une sauvegarde ici, puis ouvrez-la sur l’autre appareil.</p><div class="boutons"><button class="doux2" type="button" data-a="sauvegarde">Faire une sauvegarde</button><label class="doux2" style="display:inline-flex;align-items:center;min-height:46px;border-radius:14px;background:var(--bloc);font-weight:600;padding:10px 18px;cursor:pointer">Ouvrir une sauvegarde<input type="file" accept=".json,application/json" data-restaure style="position:absolute;opacity:0;width:1px"></label></div><button class="lien" type="button" data-a="efface">Tout effacer</button><a href="#mentions" data-a="ferme">Mentions et sources</a></div>');
  }
  const mentions = () => { const s = new Map(); QUESTIONS.forEach(x => x.l && s.set(x.l[1], x.l[0])); SECOURS.forEach(x => x.l && s.set(x.l[1], x.l[0])); [...ESSAIS, ...Object.entries(GUIDES).map(([k, e]) => ({ t: (DEMARCHES[k] || {}).t || 'État des lieux', e }))].forEach(x => x.e.forEach(e => e[1]?.l && s.set(e[1].l[1], x.t + ' : ' + e[1].l[1].split('/')[2].replace('www.', '')))); SOURCES.forEach(([t, u]) => s.set(u, t));
    return '<div class="tete"><div><h1>Mentions et sources</h1></div></div><div class="page"><section><h2>À propos</h2><p>Une aide gratuite pour emménager dans son premier logement, en France. Les règles ont été vérifiées le ' + VERIFIE + ' sur des sites officiels. Elles peuvent changer. En cas de désaccord ou de doute, consultez la page officielle ou l’ADIL de votre département, dont les conseils sont gratuits. Ce service est indépendant des administrations et ne remplace pas un juriste.</p></section><section><h2>Vos données</h2><p>Rien n’est envoyé, pas même vos questions. Il n’y a ni compte, ni publicité, ni mesure d’audience. Vos réponses et vos photos restent dans ce navigateur, et « Tout effacer », dans les réglages, les supprime.</p></section><section><h2>Sources</h2><ul>' + [...s].map(([u, t]) => '<li style="margin:8px 0"><a href="' + u + '" target="_blank" rel="noopener">' + t + '</a></li>').join('') + '</ul></section><section><h2>Polices</h2><p>Gabarito et Figtree, sous licence libre SIL OFL 1.1.</p></section></div>' };

  /* ---- quelle page ---- */
  const PAGES = { appart: ['Ma maison', maison, 'appart'], carnet: ['Carnet', carnet, 'carnet'], 'a-faire': ['Carnet', carnet, 'carnet'], argent: ['Budget', argent, 'carnet'], 'au-secours': ['Urgences', secours, 'au-secours'], etiquettes: ['Mes étiquettes', etiquettes, 'au-secours'], fiche: ['Mes informations', fiche, 'au-secours'], 'etat-des-lieux': ['État des lieux', edl, 'carnet'], questions: ['Questions', questionsPage, 'carnet'], mentions: ['Mentions', mentions, ''] };
  let ici = '';
  function rend(haut) {
    let p = decodeURIComponent(location.hash.slice(1)); if (!PAGES[p]) p = 'appart'; const [, f, nav] = PAGES[p], change = p !== ici; ici = p; document.body.classList.toggle('arrivee', !st.pret && p === 'appart');
    document.documentElement.classList.toggle('nuit', nuit()); const titre = d => $('summary', d).textContent.replace(/\d+/g, ''), ouverts = change ? null : new Map($$('#vue details').map(d => [titre(d), d.open])); $('#vue').innerHTML = typo(f()); if (ouverts) $$('#vue details').forEach(d => { const o = ouverts.get(titre(d)); if (o !== undefined) d.open = o });
    $$('nav a').forEach(a => a.hash === '#' + nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (p === 'etat-des-lieux') { photos(); $$('.onglets [aria-selected=true]').forEach(b => b.parentElement.scrollLeft = b.offsetLeft - 40) } if (change && haut) { scrollTo(0, 0); $('#vue').focus({ preventScroll: true }) }
  }
  addEventListener('hashchange', () => { ferme(); rend(true) });

  /* ---- les gestes ---- */
  const A = {
    pas(v) { PAS.i = Math.max(0, Math.min(PAS.l.length - 1, PAS.i + +v)); if (PAS.cle) { PAS.i ? st.etape[PAS.cle] = PAS.i : delete st.etape[PAS.cle]; PAS.touche = 1; garde() } F.scrollTop = 0; $('#pas').innerHTML = unPas(); $('#pas .grand').focus({ preventScroll: true }) },
    'copie-ici': (_, b) => copie(texteDe($('.mtexte', b.parentElement))),
    planche, tag(i) { st.tag = +i; if (+i >= ETIQUETTES.length && !st.faits.fiche) st.faits.fiche = enTexte(auj()); garde(); rend(); scrollTo(0, 0) },
    'q-quand'(v) { q0 = { n: 1, quand: v }; rend(); scrollTo(0, 0) },
    'q-type'(v) { const [ty, m] = v.split(' '); st.type = ty; st.meuble = m === 'oui'; st.deja = q0.quand === 'deja'; st.quand = st.deja ? 1 : +q0.quand; st.pret = true; q0 = { n: 0 }; garde(); rend(); scrollTo(0, 0); $('.vitrine').insertAdjacentHTML('beforeend', '<div class="bulle" role="status">Voici votre première étape.</div>') },
    question: ouvreQuestion, ferme, reglages, sauvegarde, sos: ouvreSos, 'edl-fichier': edlFichier, 'edl-copie': () => copie(edlTexte(st.edl.mode)),
    moment(i) { st.quand = +i; choisi = ''; garde(); rend(); scrollTo({ top: 0, behavior: 'instant' }) },
    carton: ouvreCarton, joue, lecon: () => lecon('Tout est trouvé'), page(id) { J = { c: chose(id) }; lecon() }, vrai: id => ouvreGuide(id), guide: id => ouvreGuide(id, true), assiste, coloc: touche, 'plus-tard'() { choisi = ''; ferme(); if (ici === 'appart') rend() },
    moi(v) { const [id, k, r] = v.split(' '); st.moi[k] = r; garde(); assiste(id) }, remoi(id) { ASSISTANT[id].q(st.moi).filter(Boolean).forEach(k => delete st.moi[k]); garde(); assiste(id) },
    'lettre-de': ouvreLettre, 'lettre-texte': k => copie(lettreTexte(k)), 'lettre-fichier'(k) { const L = LETTRES[k]; enregistre('attestation-hebergement.html', '<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' + L.t + '</title><style>body{font:18px/1.7 Georgia,serif;max-width:680px;margin:auto;padding:48px 28px;color:#111}h1{font-size:26px;text-align:center;margin-bottom:48px}p{white-space:pre-line}</style><h1>' + L.t + '</h1><p>' + esc(lettreTexte(k)) + '</p></html>', 'text/html') },
    donne() { const { c, vu } = J; if (c.trouve) c.trouve.forEach((x, i) => x[1] && vu.add(i)); else Object.keys(c.defauts).forEach(k => vu.add(k)); rejoue() },
    revise(v) { const l = v ? melange(ouverts(mienne())).slice(0, 3) : revision.slice(1), c = l[0]; if (!c) return ferme(); revision = l; ouvreCarton(c.id); if (l.length === 1) revision = [] },
    fait(id) { const c = chose(id); st.faits[id] = enTexte(auj()); st.vus[id] ||= st.faits[id]; delete st.etape[id]; neuf = new Set(c.a || []); garde(); PAS = null; ferme(); if (ici !== 'appart') location.hash = 'appart'; else rend(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); choisi = ''; mot('Étape terminée. Votre maison avance.') },
    defait(id) { delete st.faits[id]; garde(); ferme(); rend() },
    compte(id) { A.fait(id) },
    'edl-mode'(m) { st.edl.mode = m; garde(); rend() }, 'edl-piece'(p) { st.edl.piece = p; garde(); rend() },
    'edl-bon'() { const e = st.edl, z = (e[e.mode][e.piece] ||= {}); points(e.piece).forEach(q => { if (!z[q]?.e) z[q] = { ...z[q], e: 'Bon' } }); garde(); rend(); mot('Vérifiez tout de même chaque ligne.') },
    'edl-etat'(v, b) { const e = st.edl, d = b.closest('.point'), q = d.dataset.q, z = ((e[e.mode][e.piece] ||= {})[q] ||= {}); if (z.e === v) delete z.e; else z.e = v; garde(); const t = document.createElement('template'); t.innerHTML = pointHTML(e.mode, e.piece, q); const n = t.content.firstChild; d.replaceWith(n); $('[data-v="' + v + '"]', n).focus({ preventScroll: true }); $('#edl-j').style.width = e.pieces.reduce((t, x) => t + points(x).filter(q => val(e.mode, x, q).e).length, 0) / e.pieces.reduce((t, x) => t + points(x).length, 0) * 100 + '%' },
    'edl-plus'() { feuille('Ajouter une pièce', '<form id="f-piece" style="display:grid;gap:14px"><label class="champ">Son nom<input name="n" maxlength="30" required placeholder="Chambre 2, balcon, cave…"></label><button class="fort">Ajouter</button></form>'); $('#f-piece input').focus() },
    'edl-lettre'() { if (!st.edl.oubli.trim()) { mot('Décrivez d’abord le défaut.'); $('[data-oubli]').focus(); return } feuille('Votre lettre', '<textarea id="lettre" rows="16" aria-label="Lettre">' + esc(lettre()) + '</textarea><p class="doux petit">Complétez les noms et les adresses, puis relisez.</p><div class="boutons"><button class="fort" type="button" data-a="lettre-copie">Copier</button></div>') },
    'lettre-copie': () => copie($('#lettre').value),
    photo(id) { const x = urls.get(id); if (x) feuille(esc(x.p), '<img alt="Photo de la pièce" style="width:100%;border-radius:16px;display:block" src="' + x.d + '"><div class="boutons"><button class="doux2" type="button" data-a="photo-ote" data-v="' + id + '">Supprimer cette photo</button></div>', new Date(x.t).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })) },
    async 'photo-ote'(id) { await PH.ote(id); ferme(); photos(); mot('Photo supprimée.') },
    efface() { feuille('Tout effacer ?', '<p>Votre maison, votre carnet, votre budget et vos photos seront effacés de cet appareil. Il ne sera pas possible de les récupérer.</p><div class="boutons"><button class="doux2" type="button" data-a="ferme">Annuler</button><button class="fort" style="background:var(--rouge-fond)" type="button" data-a="efface-oui">Tout effacer</button></div>') },
    async 'efface-oui'() { await PH.vide().catch(() => { }); st = vide(); q0 = { n: 0 }; choisi = ''; try { localStorage.removeItem(CLE) } catch { } ferme(); if (location.hash && location.hash !== '#appart') location.hash = 'appart'; else rend() }
  };
  $('#b-reglages').onclick = () => st.pret ? reglages() : mot('Répondez d’abord aux deux questions.');
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) return A[b.dataset.a](b.dataset.v, b); if (e.target.closest('.loupe')) return defaut(e); if (!st.pret) return; const k = e.target.closest('.vitrine [data-o^="c-"]'); if (k) return ouvreCarton(k.dataset.o.slice(2)); const p = e.target.closest('.vitrine [data-p]'), c = p && cartons().find(x => x.p === p.dataset.p); if (c) { choisi = c.id; rend() } });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if ('q' in f.dataset) { const q = new FormData(f).get('q').trim(); return q ? pose(q) : mot('Écrivez d’abord votre question.') }
    if (f.id === 'f-reglages') { const d = new FormData(f), [ty, m] = String(d.get('type') || 'loc non').split(' '); st.type = ty; st.meuble = m === 'oui'; st.date = d.get('date') || ''; st.coloc = d.get('coloc') || ''; garde(); ferme(); rend() }
    if (f.id === 'f-piece') { const n = new FormData(f).get('n').trim(); if (n) { if (!st.edl.pieces.includes(n)) st.edl.pieces.push(n); st.edl.piece = n; garde(); ferme(); rend() } }
  });
  document.addEventListener('change', e => { const t = e.target; if ('photo' in t.dataset && t.files.length) { ajoutePhotos([...t.files]); t.value = '' } if (t.dataset.pret) { (st.prets[t.dataset.pret] ||= {})[t.value] = t.checked ? 1 : 0; garde() } if ('restaure' in t.dataset && t.files[0]) restaure(t.files[0]) });
  document.addEventListener('input', e => {
    const t = e.target, d = t.dataset;
    if (d.e) { st.argent[d.e] = t.value; garde(); $('#solde').innerHTML = soldeHTML(); $('#premier').innerHTML = premierHTML(); $('#suite-argent').innerHTML = suiteArgent(); $('#s-depot').textContent = sousDepot() }
    if (d.t) { if (t.classList.contains('trou')) t.size = taille(t.value, d.t); if (!LIBRES.includes(d.t)) { st.infos[d.t] = t.value; garde() } const v = $('#lettre-vue'); if (v) v.textContent = lettreTexte(v.dataset.l) }
    if (d.f) { st.fiche[d.f] = t.value; garde() } if (d.i) { (st.edl.infos[st.edl.mode] ||= {})[d.i] = t.value; garde() } if ('oubli' in d) { st.edl.oubli = t.value; garde() }
    if ('note' in d) { const x = st.edl; ((x[x.mode][x.piece] ||= {})[t.closest('.point').dataset.q] ||= {}).n = t.value; garde() }
  });
  /* minuit passe, le thème change, un autre onglet écrit : on se remet à jour sans gêner une saisie */
  let jour = enTexte(auj()); const calme = () => !F.open && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && st.pret;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && jour !== enTexte(auj()) && calme()) { jour = enTexte(auj()); rend() } });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => calme() && rend()); new MutationObserver(() => calme() && rend()).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  addEventListener('storage', e => { if (e.key === CLE && e.newValue) try { st = complete(JSON.parse(e.newValue)); calme() && rend() } catch { } });
  rend();
  if ('serviceWorker' in navigator && !window.claude && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
