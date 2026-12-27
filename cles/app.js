/* Double des clés : tout reste dans ce navigateur (réglages et textes dans localStorage, photos dans IndexedDB). Aucun envoi, aucune IA payante : les réponses sont choisies dans la page (questions.js). */
(() => {
  'use strict';
  const CLE = 'double-des-cles.v1', $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];

  /* un iPhone pas à jour (Safari d'avant 17.5, mai 2024) ne connaît pas light-dark() : on lui donne les couleurs de jour, sinon il n'en aurait aucune */
  function deJour(css) {
    for (let i; (i = css.indexOf('light-dark(')) >= 0;) {
      let n = 0, fin = i + 11, virgule = 0;
      for (; n >= 0; fin++) { if (css[fin] === '(') n++; else if (css[fin] === ')') n--; else if (css[fin] === ',' && !n && !virgule) virgule = fin }
      css = css.slice(0, i) + css.slice(i + 11, virgule) + css.slice(fin);
    }
    return css.replace('color-scheme: light dark', 'color-scheme: light');
  }
  if (!CSS.supports('color', 'light-dark(#000, #fff)')) { document.documentElement.dataset.theme = 'light'; for (const l of $$('link[rel=stylesheet]')) fetch(l.href).then(r => r.text()).then(t => { const s = document.createElement('style'); s.textContent = deJour(t); l.replaceWith(s) }) }

  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const vide = () => ({ v: 1, pret: false, ou: '', sais: null, arrive: '', arriveLe: '', entre: false, sansDate: false, prio: '', demande: [], visite: '', reperes: {}, repereA: -1, gamme: -1, attente: {}, atteint: null, date: '', type: 'loc', meuble: false, coloc: 'panda', essais: {}, vus: {}, faits: {}, etape: {}, agi: {}, tard: {}, moi: {}, infos: {}, prets: {}, perso: [], routines: {}, debut: '', argent: {}, fiche: {}, edl: { mode: 'entree', piece: 'Entrée', entree: {}, sortie: {}, pieces: [...EDL_PIECES], infos: {}, oubli: '' } });
  const complete = o => { const b = vide(), r = { ...b, ...(o && typeof o === 'object' ? o : {}) }; r.edl = { ...b.edl, ...(r.edl || {}) }; for (const k of ['essais', 'vus', 'faits', 'etape', 'agi', 'tard', 'attente', 'moi', 'infos', 'prets', 'routines', 'argent', 'fiche', 'reperes']) if (!r[k] || typeof r[k] !== 'object') r[k] = {}; for (const k of ['perso', 'demande']) if (!Array.isArray(r[k])) r[k] = [];
    if (o?.pret && !o.vus) { for (const [k, v] of Object.entries(r.essais)) r.faits[k === 'clefs' ? 'transport' : k] ||= v; for (const c of CHOSES) if (r.faits[c.id]) r.vus[c.id] = r.faits[c.id] } /* données d'avant les cartons */
    if (o?.pret && !o.ou) { /* données d'avant le bilan : on en déduit le moment, sans rien redemander */
      const n = r.date ? ecart(deTexte(r.date), auj()) : null, d = o.depart ?? [0, 2, 4][Math.min(2, Math.max(0, +o.quand || 0))];
      r.ou = o.deja || (n !== null && n <= 0) || d > 2 ? 'habite' : d === 2 || r.faits.bail ? 'signe' : r.faits.visite ? 'trouve' : 'cherche'; r.sais = true; if (r.ou === 'habite') { r.arrive = 'plus'; r.arriveLe = enTexte(auj()) } }
    if (!STADES.includes(r.ou)) r.ou = ''; return r };
  let st, stockage = true;
  const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(st)); stockage = true } catch { if (stockage) mot('Votre navigateur n’a pas pu enregistrer vos réponses. Faites une sauvegarde dans les réglages pour ne rien perdre.'); stockage = false } };

  /* ---- dates, toujours en heure locale ---- */
  const deTexte = s => { const [a, m, j] = String(s).split('-').map(Number); return new Date(a, m - 1, j) };
  const enTexte = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const auj = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) };
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const ecart = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
  const beau = (d, an) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...(an || d.getFullYear() !== auj().getFullYear() ? { year: 'numeric' } : {}) });
  const quandDit = d => { const n = ecart(d, auj()); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n === -1 ? 'hier' : n < 0 ? 'il y a ' + -n + ' jours' : n < 8 ? 'dans ' + n + ' jours' : beau(d) };
  const plusMois = (d, n) => { const f = new Date(d.getFullYear(), d.getMonth() + n + 1, 0); return new Date(f.getFullYear(), f.getMonth(), Math.min(d.getDate(), f.getDate())) }; /* le 31 plus un mois : le dernier jour du mois */
  const joursAvant = () => st.date ? ecart(deTexte(st.date), auj()) : null;
  const chezToi = () => st.date && joursAvant() <= 0;
  /* n jours et m mois après la remise des clés (n négatif : avant) */
  const desCles = (n, m = 0) => plus(plusMois(deTexte(st.date), m), n);
  const euro = n => Math.round(n).toLocaleString('fr-FR') + ' €';
  const nb = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) && n > 0 ? n : 0 };

  try { st = complete(JSON.parse(localStorage.getItem(CLE))) } catch { st = vide() }

  /* ---- petits outils d'affichage ---- */
  let tMot; const mot = t => { const m = $('#mot'); (F.open ? F : document.body).append(m); void m.offsetWidth; /* au-dessus de la feuille quand elle est ouverte */ m.textContent = t; m.classList.add('on'); clearTimeout(tMot); tMot = setTimeout(() => m.classList.remove('on'), 3200) };
  /* la typographie française : rien ne se coupe avant ? ! : ; » € ni après « ; on ne touche qu'au texte, jamais aux balises */
  const typo = h => h.replace(/>[^<]+/g, s => s.replace(/ (?=[?!:;»€%])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/([a-zé])-(?=(?:t-)?(?:ce|vous|il|elle|je|on)\b)/g, '$1-\u2060').replace(/(\d) (?=\d|m²)/g, '$1\u00a0'));
  const F = $('#feuille'); let retour;
  const feuille = (titre, corps, sous = '') => { $('#feuille-in').innerHTML = typo('<div class="f-tete"><div><h2 id="f-titre" tabindex="-1">' + titre + '</h2>' + (sous ? '<p class="doux">' + sous + '</p>' : '') + '</div><button class="ferme" type="button" data-a="ferme">Fermer</button></div>' + corps); F.setAttribute('aria-labelledby', 'f-titre'); if (!F.open) F.showModal(); F.scrollTop = 0; ($('.grand[tabindex]', F) || $('#f-titre')).focus({ preventScroll: true }) };
  const ferme = () => F.open && F.close();
  F.addEventListener('close', () => { if (F.open) return; document.body.append($('#mot')); /* rouverte aussitôt : l'étape en cours reste */ const vu = PAS?.touche && ici === 'appart' || aRendre; PAS = J = null; revision = []; liste = 0; if (vu) rend(); const f = retour; retour = null; f?.() });
  F.addEventListener('click', e => { if (e.target === F) ferme() });
  /* une étape à l'écran à la fois : rien à retenir, on avance quand c'est fait */
  let PAS = null; const pas = (l, fin, haut = '', plus) => { PAS = { l, fin, haut, i: 0, ...plus }; return '<div id="pas">' + unPas() + '</div>' };
  const unPas = () => { if (PAS.e) return typo(unGuide()); const { l, fin, haut, i } = PAS, der = i === l.length - 1; return typo('<div class="points" role="img" aria-label="Étape ' + (i + 1) + ' sur ' + l.length + '">' + l.map((_, k) => '<i' + (k <= i ? ' class="on"' : '') + '></i>').join('') + '</div><p class="grand" tabindex="-1">' + l[i] + '</p>' + (PAS.aide?.[i] || '') + haut + (der ? fin : '') + '<div class="boutons">' + (der ? PAS.bout || '' : '<button class="fort" type="button" data-a="pas" data-v="1">' + (PAS.mot || 'Étape suivante') + '</button>') + (i ? '<button class="doux2" type="button" data-a="pas" data-v="-1">Revenir</button>' : '') + (i || der ? '' : PAS.deja || '') + '</div>') };
  /* un guide : chaque étape peut porter une précision, un message prêt à envoyer, un lien officiel ou une page de l'appli */
  const phrase = x => Array.isArray(x) ? x[0] : x;
  /* les messages ont des trous : on les remplit une fois, ils se remplissent partout. {lieu} et {autre} changent à chaque fois, on ne les garde pas */
  const LIBRES = ['lieu', 'autre'], info = k => st.infos[k] || (k === 'date' && st.date ? (joursAvant() < 0 ? auj() : deTexte(st.date)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '');
  const taille = (v, k) => Math.min(30, Math.max(3, (v || CHAMPS[k]).length + 1));
  const remplis = t => t.replace(/\{(\w+)\}/g, (_, k) => '<input class="trou" data-t="' + k + '" size="' + taille(info(k), k) + '" maxlength="140" autocomplete="off" aria-label="' + CHAMPS[k] + '" placeholder="' + CHAMPS[k] + '" value="' + esc(info(k)) + '">');
  const texteDe = z => { const c = z.cloneNode(true), v = $$('input', z); $$('input', c).forEach((x, i) => x.replaceWith(v[i].value.trim() || '…')); return c.textContent.replace(/\u00a0/g, ' ').replace(/\u2060/g, '') };
  const aide = x => { const a = Array.isArray(x) ? x[1] : null; return !a ? '' : (a.n ? '<p class="precis">' + dit(a.n) + '</p>' : '') + (a.m ? '<div class="message">' + (/\{/.test(a.m) ? '<p class="doux petit">Complétez les cases, puis copiez le message.</p>' : '') + '<p class="mtexte">' + remplis(a.m) + '</p><button class="doux2" type="button" data-a="copie-ici">' + (a.copie || 'Copier le message') + '</button></div>' : '') + (a.l ? '<a class="doux2 vers" href="' + a.l[1] + '" target="_blank" rel="noopener">' + a.l[0] + '</a>' : '') + (a.va ? '<a class="doux2 vers" href="#' + a.va[1] + '" data-a="ferme">' + a.va[0] + '</a>' : '') };
  /* un guide : une seule action par écran, un seul gros bouton. Quand elle est faite, le bouton mène à la suite */
  const guide = (cle, tous, bout, bas = '', ok = '') => { const s = soi(), r = tous.map((_, k) => k).filter(k => !tous[k][1]?.si || tous[k][1].si(s)), e = r.map(k => tous[k]), i = r.findIndex(k => k >= (st.etape[cle] || 0)); return pas(e.map(phrase), '', '', { e, r, cle, bout, bas, ok, libre: {}, i: i < 0 ? r.length - 1 : i }) };
  const cleAgi = () => PAS.cle + PAS.r[PAS.i];
  const b2 = (cl, a, v, t) => '<button class="' + cl + '" type="button" data-a="' + a + '" data-v="' + v + '">' + t + '</button>';
  const trous = m => [...new Set([...m.matchAll(/\{(\w+)\}/g)].map(x => x[1]))], valeur = k => LIBRES.includes(k) ? PAS.libre[k] || '' : info(k);
  const messageDe = (m, gras) => m.replace(/\{(\w+)\}/g, (_, k) => { const v = valeur(k).trim(); return gras ? '<b>' + (esc(v) || '…') + '</b>' : v || '…' });
  const morceaux = m => { const q = /\?/.test(m); return (q ? m.split(/(?<=\?) /) : m.replace(/\.$/, '').split(', ')).map(x => x[0].toUpperCase() + x.slice(1)) };
  const partageable = () => !window.claude && !!navigator.share && matchMedia('(pointer:coarse)').matches;
  /* où acheter : on choisit son budget une seule fois, puis trois adresses au plus */
  const ouAcheter = k => '<div class="gammes" role="group" aria-label="Votre budget">' + BUDGETS.map(([t], i) => '<button type="button" data-a="gamme" data-v="' + i + '" data-k="' + k + '" aria-pressed="' + (st.gamme === i) + '">' + t + '</button>').join('') + '</div>' + (st.gamme < 0 ? '<p class="conseil">Choisissez votre budget pour voir les adresses.</p>' : '<p class="conseil">' + BUDGETS[st.gamme][1] + '</p><ul class="liste adresses">' + ACHATS[k].b[st.gamme].map(([l, t]) => '<li><a class="ligne" href="' + LIEUX[l][1] + '" target="_blank" rel="noopener"><span><b>' + LIEUX[l][0] + '</b><small>' + t + '</small></span></a></li>').join('') + '</ul>');
  function unGuide() {
    const { e, i, cle, bout, bas } = PAS, der = i === e.length - 1, brute = (Array.isArray(e[i]) && e[i][1]) || {}, a = { ...brute, n: dit(brute.n) }, fait = st.agi[cleAgi()], relance = cle.startsWith('relance-'), dejaMot = PAS.ok || 'C’est déjà fait', lienFort = a.l && /^(Ouvrir|S’inscrire)/.test(a.l[0]);
    const suite = (mot, cl = 'fort') => der ? bout : b2(cl, 'pas', 1, mot), href = (l, cl, t) => '<a class="' + cl + ' vers" href="' + l[1] + '" target="_blank" rel="noopener" data-a="agi">' + (t || l[0]) + '</a>', source = a.l && !lienFort ? '<a class="source" href="' + a.l[1] + '" target="_blank" rel="noopener">' + a.l[0] + '</a>' : '';
    let bloc = '', boutons, passer = !der;
    if (a.m && a.copie) { bloc = '<ul class="puces a-voir">' + morceaux(a.m).map(x => '<li>' + x + '</li>').join('') + '</ul>'; boutons = suite('Continuer') + b2('doux2', 'copie-ici', '', a.copie); passer = false }
    else if (a.m) {
      const manque = trous(a.m).filter(k => !valeur(k).trim());
      if (manque.length && !PAS.libre.assez || PAS.modifie) {
        const l = PAS.modifie ? trous(a.m) : manque;
        return entete(e, i) + '<p class="precis">Pour écrire le message à votre place, il nous manque ' + (l.length > 1 ? l.length + ' informations.' : 'une information.') + '</p><form id="f-infos">' + l.map(k => '<label class="champ">' + (k === 'autre' ? a.q || 'À compléter' : DEMANDES[k]) + '<input name="' + k + '" required maxlength="140" autocomplete="' + (k === 'nom' ? 'name' : 'off') + '"' + (k === 'date' ? ' type="date" value="' + esc(st.date) + '"' : ' value="' + esc(valeur(k)) + '"') + '></label>').join('') + '<div class="boutons"><button class="fort">Écrire mon message</button></div></form><div class="petits">' + (i ? b2('tard', 'pas', -1, 'Revenir') : '') + b2('tard', 'assez', '', 'Continuer sans ces informations') + (relance ? bas : der ? b2('tard', 'fait', cle, dejaMot) : b2('tard', 'pas', 1, 'Passer')) + '</div>';
      }
      bloc = '<div class="message"><p class="mtexte">' + messageDe(a.m, 1) + '</p>' + (trous(a.m).length ? b2('lien', 'modifie', '', 'Modifier') : '') + '</div>'; const mot = partageable() ? 'Envoyer ce message' : 'Copier le message';
      boutons = fait ? suite('C’est envoyé, continuer') + b2('doux2', 'copie-ici', '', partageable() ? 'Envoyer à nouveau' : 'Copier à nouveau') : b2('fort', 'copie-ici', '', mot) + (der ? '' : ''); if (fait && !partageable()) bloc = '<p class="conseil">Le message est copié. Collez-le dans un SMS ou un e-mail, puis envoyez-le.</p>' + bloc;
    } else if (lienFort) boutons = fait ? suite('C’est fait, continuer') + href(a.l, 'doux2') : href(a.l, 'fort');
    else if (a.va) boutons = fait ? suite('C’est fait, continuer') + '<a class="doux2" href="#' + a.va[1] + '" data-a="va">' + a.va[0] + '</a>' : '<a class="fort" href="#' + a.va[1] + '" data-a="va">' + a.va[0] + '</a>';
    else {
      if (a.achat) bloc = ouAcheter(a.achat);
      if (a.x === 'depot') bloc = champEuro(['loyer', 'Le loyer', 'sans les charges']) + '<p class="resultat" id="depot-max" aria-live="polite">' + depotDit() + '</p>';
      if (a.f) bloc = '<label class="champ">Son prénom et son téléphone<input data-f="' + a.f + '" maxlength="140" autocomplete="off" value="' + esc(st.fiche[a.f] || '') + '"></label>';
      boutons = a.oui ? b2('fort', 'fait', cle, a.oui) + b2('doux2', 'pas', 1, a.non) : suite(a.b || 'Continuer'); passer = false;
    }
    if (a.att && (fait || !a.m)) boutons = boutons.replace(/<button class="doux2" type="button" data-a="copie-ici"[^]*$/, '') + b2('doux2', 'attend', cle, a.att); if (fait) passer = false; const attend = der && !fait && !relance && (a.m && !a.copie || lienFort || a.va);
    return entete(e, i) + (a.ev ? '<div class="eviter">' + pic('alerte', 'corail') + '<p><b>À éviter</b>' + dit(a.ev) + '</p></div>' : '') + bloc + '<div class="boutons">' + boutons + '</div>' + (a.n || source ? '<div class="note">' + (a.n ? '<p>' + a.n + '</p>' : '') + source + '</div>' : '') + '<div class="petits">' + (i ? b2('tard', 'pas', -1, 'Revenir') : '') + (attend ? b2('tard', 'fait', cle, dejaMot) : passer ? b2('tard', 'pas', 1, 'Passer') : '') + (i || relance && fait ? '' : bas) + '</div>';
  }
  const entete = (e, i) => (e.length > 1 ? '<div class="points" role="img" aria-label="Étape ' + (i + 1) + ' sur ' + e.length + '">' + e.map((_, k) => '<i' + (k <= i ? ' class="on"' : '') + '></i>').join('') + '</div>' : '') + '<p class="grand" tabindex="-1">' + phrase(e[i]) + '</p>';
  const repas = () => { $('#pas').innerHTML = unPas(); F.scrollTop = 0; $('#pas .grand').focus({ preventScroll: true }) };
  const depotDit = () => nb(st.argent.loyer) ? 'Dépôt de garantie maximum : <b>' + euro(depotMax()) + '</b>' : '';
  const lien = l => l ? '<p><a href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + '</a></p>' : '';
  const ligne = (a, v, t, d, fait, cl = '', p) => '<li><button type="button" class="ligne ' + (fait ? 'fait ' : '') + cl + '" data-a="' + a + '" data-v="' + esc(v) + '"' + (fait === undefined ? '' : ' aria-pressed="' + !!fait + '"') + '>' + (p ? pic(...p) : fait === undefined ? '' : '<i class="rond"></i>') + '<span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>' + (fait === undefined ? '<i class="fleche"></i>' : '') + '</button></li>';

  /* ---- ce que les données veulent dire ---- */
  const stade = () => Math.max(0, STADES.indexOf(st.ou)), dit = x => typeof x === 'function' ? x(soi()) : x;
  /* depuis combien de temps on habite là : la date des clés si on la connaît, sinon la réponse donnée, qui vieillit avec le calendrier */
  const depuisQuand = n => n <= 10 ? '10j' : n <= 61 ? '2m' : 'plus';
  const arrivee = () => st.ou !== 'habite' ? '' : depuisQuand(chezToi() ? -joursAvant() : ({ '10j': 0, '2m': 11 }[st.arrive] ?? 99) + (st.arriveLe ? ecart(auj(), deTexte(st.arriveLe)) : 0));
  /* tout ce que l'on sait de la personne : c'est ce que reçoivent les conditions de contenu.js */
  const soi = () => ({ ...st.moi, ou: st.ou || 'cherche', type: st.type, meuble: st.meuble, sais: st.sais !== false, prio: st.prio, arrive: arrivee(), entre: st.entre, date: st.date, jour: enTexte(auj()), le: (n, m) => jourDit(enTexte(desCles(n, m))), dans: n => { const d = desCles(n); return ecart(d, auj()) > 0 ? 'vers le ' + jourDit(enTexte(d)) : 'dès maintenant' } });
  const chose = id => { const c = CHOSES.find(c => c.id === id), v = c && VARIANTES[id]?.(soi()); return v ? { ...c, ...v } : c };
  /* une étape est pour moi si mes réponses le disent et si son moment n'est pas passé. Ce qui est fait, commencé en attente ou choisi en priorité reste toujours là */
  const pourMoi = c => !!st.faits[c.id] || (!c.si || !!c.si(soi())) && (st.prio === c.id || !!st.attente[c.id] || (c.j ?? 3) >= stade());
  const mienne = () => CHOSES.filter(pourMoi).map(c => chose(c.id));
  const ouverts = l => l.filter(c => st.vus[c.id]), faites = l => l.filter(c => st.faits[c.id]), deja = (...l) => l.some(k => st.faits[k]);
  /* les objectifs. Pour qui arrive en cours de route, le garant et le dépôt de garantie rejoignent l'objectif du moment */
  const butDe = id => id === 'visale' && st.ou === 'trouve' && !deja('budget', 'dossier') ? 1 : id === 'locapass' && stade() > 1 && !deja('logetu', 'foyer', 'visite', 'bail') ? stade() === 2 ? 2 : 4 : BUTS.findIndex(b => b.l.includes(id));
  const etapes = i => { const l = BUTS[i].l.filter(id => butDe(id) === i); if (i === 1 && butDe('visale') === 1) l.unshift('visale'); if (i > 1 && butDe('locapass') === i) l.splice(i === 2 ? 0 : 1, 0, 'locapass'); return l.map(chose).filter(pourMoi) };
  const but = i => { const b = BUTS[i]; return { ...b, ...b[st.type], ...(b.trouve && stade() && st.type !== 'res' && !deja('visite') && b.trouve), ...(b.equipe && !nu(soi()) && b.equipe), ...(b.verifie && !etapes(i).some(c => c.id === 'edl') && b.verifie) } };
  const fini = i => { const l = etapes(i); return l.length ? l.every(c => st.faits[c.id]) : !i || fini(i - 1) }, enPause = c => !!st.attente[c.id] && !st.faits[c.id], aRevoir = c => enPause(c) && st.attente[c.id].r <= enTexte(auj());
  const minuscule = t => t[0].toLowerCase() + t.slice(1);
  const jourDit = s => deTexte(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er '), pauses = () => BUTS.flatMap((_, i) => etapes(i)).filter(c => enPause(c) && !aRevoir(c)).sort((x, y) => st.attente[x.id].r < st.attente[y.id].r ? -1 : 1);
  /* ---- vos dates : tout se calcule depuis la remise des clés (DATES, dans contenu.js). Rien à saisir, rien à retenir ---- */
  const poseDate = v => { st.date = v || ''; if (!v) return; st.sansDate = false; if (st.ou === 'habite' && chezToi()) { st.arrive = depuisQuand(-joursAvant()); st.arriveLe = enTexte(auj()) } };
  const finDuMois = d => new Date(d.getFullYear(), d.getMonth() + 1, 0);
  const dateDe = x => { if (x.fixe) return deTexte(x.fixe); const a = auj(), k = stade() > 1 && st.date ? deTexte(st.date) : null; return x.mois ? stade() === 3 ? finDuMois(a) : k && finDuMois(k > a ? k : a) : k && desCles(x.j || 0, x.m || 0) };
  function dates() {
    const s = soi(), a = auj(), l = [];
    for (const x of DATES) {
      const c = CHOSES.find(c => c.id === x.id), d = (!x.si || x.si(s)) && !st.faits[x.id] && !(x.parti && st.attente[x.id]) && !(x.pour && st.faits[x.pour] && !st.entre) && (!c || pourMoi(c)) && dateDe(x), n = d && ecart(d, a);
      if (d && (n >= 0 || !x.perdu)) l.push({ ...x, le: n < 0 ? a : d, retard: n < 0 });
    }
    for (const c of BUTS.flatMap((_, i) => etapes(i)).filter(enPause)) { const x = st.attente[c.id], r = deTexte(x.r); l.push({ id: c.id, suivi: 1, q: 'Le', av: 0, t: 'Faire le point', s: 'faire le point sur « ' + c.t + ' »', d: c.t + ' : en attente depuis le ' + jourDit(x.d) + '.', le: r < a ? a : r, retard: r < a }) }
    return l.sort((x, y) => x.le - y.le);
  }
  const dateDite = x => { const n = ecart(x.le, auj()), tard = /tard/.test(x.q); return x.retard ? 'Dès maintenant' : n < 2 ? tard ? 'Au plus tard ' + (n ? 'demain' : 'aujourd’hui') : n ? 'Demain' : 'Aujourd’hui' : x.q + ' ' + jourDit(enTexte(x.le)) + (n < 32 ? ', dans\u00a0' + n + '\u00a0jours' : '') };
  const presse = x => x.retard || ecart(x.le, auj()) <= 10, pourEtape = (x, c) => !x.suivi && (x.id === c.id && c.id !== 'edl' || x.pour === c.id && st.ou === 'habite' && !st.entre);
  const urgente = l => dates().filter(x => /tard/.test(x.q) && presse(x)).map(x => l.find(c => !st.tard[c.id] && pourEtape(x, c))).find(Boolean);
  const echeance = c => { const x = dates().find(x => pourEtape(x, c)); return x ? '<p class="echeance' + (presse(x) ? ' vite' : '') + '">' + pic('calendrier') + '<span>' + dateDite(x) + '</span></p>' : '' };
  const nuit = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches };

  /* ---- 1. mon parcours : une étape à la fois, celle du moment. La maison avance avec la personne ---- */
  let neuf = new Set(), choisi = '', appris = '', depuis = '', aRendre = 0, liste = 0, cleQ = '', vientDe = '';
  /* la prochaine étape : celle qu'on vient d'ouvrir, celle dont on attendait la réponse, l'état des lieux (le jour des clés, ou dans les dix jours quand la date n'est pas connue), celle choisie en priorité, celle dont la date limite tombe dans les dix jours, puis l'ordre du parcours. Rien ne s'affiche avant son moment */
  const venu = c => (c.des ?? 3) <= stade() || st.prio === c.id || !!st.attente[c.id] || !!st.etape[c.id];
  function prochain(sauf) {
    const l = BUTS.flatMap((_, i) => etapes(i)).filter(c => c.id !== sauf && !st.faits[c.id] && !(enPause(c) && !aRevoir(c))), m = l.filter(venu);
    return !sauf && l.find(x => x.id === choisi) || (st.entre || !st.date) && m.find(x => x.id === 'edl' && !st.tard.edl) || m.find(aRevoir) || m.find(x => x.id === st.prio && !st.tard[x.id]) || urgente(m) || m.find(x => !st.tard[x.id]) || m.sort((x, y) => st.tard[x.id] - st.tard[y.id])[0];
  }
  /* la personne a avancé dans la vraie vie : ce qui est dépassé se range, la suite s'ouvre, et l'on ne demande que ce qui manque. sur = le logement est déjà connu */
  const TROUVE = ['visite', 'logetu', 'foyer'], aRefaire = (c, n) => (c.des ?? 3) > n || n < 1 && TROUVE.includes(c.id) || n < 2 && c.id === 'bail';
  function avance(v, sur) {
    const n = STADES.indexOf(v), a = st.ou ? stade() : n, q = [];
    for (const c of CHOSES) {
      if (n < a && aRefaire(c, n)) for (const k of ['faits', 'attente', 'etape', 'tard']) delete st[k][c.id];
      if (n > a && (c.j ?? 3) < n) { if (st.attente[c.id] && (TROUVE.includes(c.id) || c.id === 'bail')) st.faits[c.id] = enTexte(auj()); delete st.attente[c.id]; delete st.tard[c.id] }
    }
    if (st.pret) { if (n < 1 || !a && !sur) q.push('logement'); if (v === 'signe' && !st.date) q.push('date'); if (v === 'habite') q.push('arrive') }
    if (n < 2) { st.date = ''; st.sansDate = false } if (v !== 'habite') st.arrive = ''; st.entre = false; st.ou = v; st.demande = q; st.atteint = null; choisi = '';
  }
  /* la maison : une pièce est peinte dès la première étape de son objectif, et meublée quand il est atteint. À l'accueil, elle montre l'arrivée : une maison habitée */
  const habitee = () => !st.pret && cleQ !== 'fin';
  const objets = () => new Set(habitee() ? BUTS.flatMap(b => b.lot) : BUTS.flatMap((b, i) => fini(i) ? b.lot : b.pose ? [...b.l.flatMap(k => st.faits[k] ? b.pose[k] : []), ...(!nu(soi()) && fini(3) ? ['lit', 'frigo', 'table', 'etagere'] : [])] : []));
  const brut = () => new Set(habitee() ? [] : BUTS.filter((b, i) => b.piece && !fini(i) && !etapes(i).some(c => st.faits[c.id])).map(b => b.piece));
  const OU = { chambre: [[1.5, 1.4], [3.2, 1], [1, 2.8], [3.4, 2.8]], cuisine: [[8.8, 2.4], [9.4, 3], [8, 3], [8.6, 1.4]], eau: [[5.4, 2.4], [5, 3.1], [6.4, 3.2], [5.8, 1.6]], entree: [[8.8, 6], [9.6, 7], [8.2, 7], [9.8, 4.6]], sejour: [[2.6, 5.7], [4.6, 6.6], [1.2, 6.8], [5.4, 5]], '': [[5.4, 5.6], [4.9, 6.6], [6.2, 5.4], [5.6, 7]] };
  const poses = n => { const i = n ? butDe(n.id) : -1, l = n ? [n, ...etapes(i).filter(c => c.id !== n.id && !st.faits[c.id])] : []; return [...l.map((c, k) => { const b = BUTS[i].piece, [x, y] = OU[b][k % 4]; return { ...c, p: b || 'sejour', x, y } }), ...BUTS.flatMap((b, j) => b.piece && j !== i && !fini(j) ? [{ id: 'but-' + j, p: b.piece, x: OU[b.piece][0][0], y: OU[b.piece][0][1] }] : [])] };
  function scene() {
    const svg = APPART.dessine({ objets: objets(), cartons: habitee() ? [] : poses(st.atteint === null ? prochain() : null), brut: brut(), nuit: nuit(), neuf }), pos = APPART.point(5.35, 7.45, 0); neuf = new Set();
    return '<section class="scene"><div class="vitrine">' + svg + (st.coloc ? '<button type="button" class="coloc" data-a="coloc" style="left:' + pos[0].toFixed(1) + '%;top:' + pos[1].toFixed(1) + '%" aria-label="' + colocNom() + ', le personnage de la maison"><img src="colocs/' + st.coloc + '.webp" alt="" width="320" height="320"></button>' : '') + '</div></section>';
  }

  /* ---- le bilan : une question par écran ; les mêmes questions servent ensuite à changer une réponse ---- */
  const questionsB = () => { const s = soi(); return BILAN.filter(q => !q.si || q.si(s)) }, choixB = q => q.c(soi()).filter(Boolean);
  const valeurDe = k => (({ ou: st.ou, logement: st.sais === null ? '' : st.sais === false ? 'sais' : st.type === 'loc' ? st.meuble ? 'meuble' : 'vide' : st.type, date: st.date || (st.sansDate ? 'sans' : ''), arrive: st.arrive && arrivee(), prio: st.pret || choixB(BILAN.at(-1)).some(o => o[0] === st.prio) ? st.prio : '' })[k] ?? st.moi[k]) || undefined;
  const manque = () => questionsB().filter(q => !valeurDe(q.k) && !(st.pret && q.k === 'prio'));
  function repond(k, v) {
    if (k === 'ou') { if (v !== st.ou) avance(v); else st.demande = [] }
    else if (k === 'logement') { st.sais = v !== 'sais'; st.type = ['coloc', 'res', 'hab'].includes(v) ? v : 'loc'; st.meuble = v !== 'vide' && v !== 'sais' }
    else if (k === 'date') { poseDate(v === 'sans' ? '' : v); st.sansDate = v === 'sans' }
    else if (k === 'arrive') { st.arrive = v; st.arriveLe = enTexte(auj()); if (chezToi() && depuisQuand(-joursAvant()) !== v || !chezToi()) st.date = '' }
    else if (k === 'prio') { st.prio = v; delete st.tard[v]; choisi = '' }
    else st.moi[k] = v;
    st.demande = st.demande.filter(x => x !== k);
  }
  const tuile = (p, c) => PICTO[p] ? pic(p, c) : '<i class="pic t-' + c + '"><b>' + p + '</b></i>';
  const option = (a, v, [t, d, p, c], mis) => '<button type="button" class="option" data-a="' + a + '" data-v="' + v + '"' + (mis === undefined ? '' : ' aria-pressed="' + mis + '"') + '>' + tuile(p, c) + '<span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span><i class="fleche"></i></button>';
  function question(q, h = 'h1', p = dit(q.p)) {
    const v = valeurDe(q.k), t = '<' + h + ' class="q-titre" tabindex="-1">' + dit(q.t) + '</' + h + '><p class="pourquoi">' + p + '</p>';
    if (q.date) return t + '<form id="f-date"><label class="champ">' + q.date + '<input type="date" name="d" required value="' + esc(st.date) + '"' + (st.ou === 'habite' ? ' max="' + enTexte(auj()) + '"' : '') + '></label><button class="fort">Continuer</button></form><div class="petits">' + b2('tard', 'rep', q.k + ' sans', dit(q.sans)) + '</div>';
    return t + '<div class="options' + (q.grille ? ' grille' : '') + '">' + choixB(q).map(([x, ...o]) => option('rep', q.k + ' ' + x, o, v ? v === x : undefined)).join('') + '</div>';
  }
  function bilan() {
    const l = questionsB(), trou = l.findIndex(q => !valeurDe(q.k)), voulu = cleQ === 'fin' ? l.length : l.findIndex(q => q.k === cleQ), i = trou >= 0 && (voulu < 0 || voulu > trou) ? trou : Math.max(0, voulu);
    if (i === l.length) return '<div class="appart fin">' + scene() + '<div class="colonne">' + voie() + '</div></div>';
    return '<div class="appart"><div class="colonne bilan"><div class="avancement"><a class="revenir" href="#' + (i ? 'q-' + l[i - 1].k : 'appart') + '">Revenir</a><span>Question ' + (i + 1) + ' sur ' + l.length + '</span><div class="jauge"><i style="width:' + (i + 1) / l.length * 100 + '%"></i></div></div>' + question(l[i]) + '</div>' + scene() + '</div>';
  }
  const aidesA = () => { const s = soi(); return AIDES.map(a => ({ ...a, e: a.etat(s), fait: !!a.g && !!st.faits[a.g], attend: !!a.g && !!st.attente[a.g] && !st.faits[a.g] })) };
  const tetiere = (c, h = 'h1', badge = '') => '<div class="tetiere">' + pic(...c.pic) + '<div>' + (badge ? '<p class="badge">' + badge + '</p>' : '') + '<' + h + ' tabindex="-1">' + c.t + '</' + h + '></div></div>';
  /* ce que les réponses changent : trois lignes au plus, rangées sous « Vos réponses » */
  const constats = () => { const s = soi(); return '<ul class="constats">' + CHANGE.filter(x => x.si(s)).slice(0, 3).map(x => '<li>' + pic(...x.pic) + '<div><b>' + dit(x.t) + '</b><p>' + dit(x.d) + '</p></div></li>').join('') + '</ul>' };
  const accueil = () => '<div class="appart accueil"><div class="colonne"><section class="hero"><h1>Les démarches de votre <span class="mot-bleu">premier logement</span>, étape par étape.</h1><p>Dites-nous où vous en êtes. Nous vous accompagnons ensuite, une démarche à la fois, jusqu’à votre installation.</p><button class="fort vers1" type="button" data-a="commence">' + (st.ou ? 'Reprendre mes réponses' : 'Commencer') + '</button><p class="confiance"><span>Gratuit</span><span>Sans inscription</span><span>Vos réponses restent sur cet appareil</span></p></section></div>' + scene() + '</div>' +
    '<div class="page large"><section><h2>Comment ça se passe</h2><ol class="trois">' + [['bulle', 'bleu', 'Vous répondez à six questions', 'Vos réponses nous permettent de vous montrer seulement ce qui vous concerne.'], ['boussole', 'mauve', 'Nous vous disons par où commencer', 'Vous avancez à votre rythme, une seule étape à la fois.'], ['coche', 'vert', 'Nous préparons chaque démarche', 'Les messages sont déjà écrits, les listes sont prêtes. Vous n’avez plus qu’à relire et à envoyer.']].map(([p, c, t, d]) => '<li>' + pic(p, c) + '<b>' + t + '</b><p>' + d + '</p></li>').join('') + '</ol></section><p class="doux petit">Nos informations viennent de sites officiels. Nous les avons vérifiées le ' + VERIFIE + '. Ce service est indépendant de l’administration. <a href="#mentions">Mentions et sources</a></p></div>';

  /* ---- la carte du moment : une seule chose à faire. Rend la carte, et l'étape qu'elle montre ---- */
  const commencee = c => !!st.etape[c.id] || c.id === 'dossier' && Object.keys(st.prets.dossier || {}).length > 0;
  function haut() {
    const B = (cl, x, v, t) => b2(cl, x, v, t), c = prochain(), p = pauses();
    if (st.atteint !== null) { const b = but(st.atteint), [un, ...reste] = b.fini.split(/(?<=\.) /); return ['<section class="carte atteint"><p class="badge">Objectif atteint</p><h1>' + un.replace(/\.$/, '') + '</h1>' + (reste.length ? '<p>' + reste.join(' ') + '</p>' : '') + '<p class="gain">' + b.gain + '</p><div class="boutons">' + B('fort', 'suivant', '', 'Continuer mon parcours') + '</div></section>'] }
    const q = BILAN.find(q => q.k === st.demande[0] && (!q.si || q.si(soi())));
    if (q) return ['<section class="carte demande1">' + (q.k === 'ou' ? '<p class="badge">Faisons le point</p>' : '') + question(q, 'h1', q.k === 'ou' ? 'Votre situation a peut-être changé depuis votre dernière visite.' : undefined) + (q.date ? '' : '<div class="petits">' + B('tard', 'passer-q', q.k, 'Répondre plus tard') + '</div>') + '</section>'];
    if (st.ou === 'signe' && st.date && joursAvant() <= 0) return ['<section class="carte"><h1>Avez-vous reçu les clés ?</h1><p>La remise des clés ' + (joursAvant() ? 'était prévue le ' + jourDit(st.date) : 'est prévue aujourd’hui') + '.</p><div class="boutons">' + B('fort', 'passe', 'habite', 'Oui, j’ai les clés') + B('doux2', 'autre-date', '', 'Pas encore') + '</div></section>'];
    if (c) {
      const i = butDe(c.id), n = prochain(c.id), rien = !acquis().length, prio = st.prio === c.id;
      /* le mot du dessus dit ce que montre la carte ; le bouton dit ce qui va se passer, jamais « Continuer » tout court */
      const mot1 = commencee(c) ? 'Étape en cours' : rien ? prio ? 'Commencez par votre priorité :' : 'Commencez par :' : prio ? 'Votre priorité' : 'Étape suivante';
      return ['<section class="carte etape"><p class="rang">' + noeud('num la', dejaFinis() + 1) + '<span>' + but(i).t + '</span></p>' + (aRevoir(c) ? point(c, 'h1') : tetiere(c, 'h1', mot1) + '<p>' + c.d + '</p><div class="boutons">' + B('fort', st.pret ? 'vrai' : 'part', c.id, commencee(c) ? 'Reprendre où j’en étais' : c.go) + '</div>' + echeance(c) + (st.pret ? '<div class="petits">' + B('tard', 'fait', c.id, c.ok || 'C’est déjà fait') + (n ? B('tard', 'tard', c.id, 'Plus tard') : '') + '</div>' : '')) + '</section>', c];
    }
    if (st.ou !== 'habite') { const [t, d, g, v] = PASSAGES[st.ou], place = st.ou === 'cherche' && st.type === 'res'; return ['<section class="carte"><h1>' + (place ? 'Avez-vous trouvé une place ?' : t) + '</h1><p>' + (st.ou === 'signe' && st.date ? 'Vous recevez les clés le ' + jourDit(st.date) + '. ' : '') + d + '</p><div class="boutons">' + B('fort', 'passe', v, place ? 'J’ai trouvé une place' : g) + '</div></section>'] }
    if (p.length) return ['<section class="carte"><p class="badge">Rien à faire aujourd’hui</p><h1>Vos demandes sont en cours</h1><p>Vous avez terminé toutes les autres étapes. Nous ferons le point le ' + jourDit(st.attente[p[0].id].r) + '.</p></section>'];
    return ['<section class="carte atteint"><p class="badge">Parcours terminé</p><h1>Votre installation est terminée</h1><p class="gain">Votre maison est complète. Vous êtes chez vous.</p><p>Vous retrouverez vos fiches et vos documents dans « Questions » quand vous en aurez besoin.</p></section>'];
  }
  /* ---- le parcours dessiné : ce qui est fait, la chose à faire, puis la suite, sur un seul trait. C'est la même image à la fin des questions et à chaque visite ---- */
  const mesButs = () => BUTS.map((_, i) => i).filter(i => etapes(i).length), dejaFinis = () => mesButs().filter(fini).length, acquis = () => Object.keys(st.faits).map(chose).filter(x => x && butDe(x.id) >= 0);
  const noeud = (cl, x = '') => '<i class="noeud ' + cl + '" aria-hidden="true">' + x + '</i>';
  function voie() {
    const [carte, c] = haut(), la = c ? butDe(c.id) : -1, f = acquis(), z = f.at(-1), neuve = z && vientDe === z.id; vientDe = '';
    const reste = i => etapes(i).filter(x => !st.faits[x.id] && x.id !== c?.id && !(enPause(x) && !aRevoir(x)));
    const arret = (a, x, cl, dessin, d) => '<li><button type="button" class="arret" data-a="' + a + '" data-v="' + x.id + '">' + noeud(cl, dessin) + '<span>' + x.t + (d ? '<small>' + d + '</small>' : '') + '</span></button></li>', A1 = x => arret('vrai', x, '', '');
    const cl = 'acquis' + (neuve ? ' neuve' : ''), haut1 = f.length === 1 ? '<div class="' + cl + '"><button type="button" class="arret" data-a="page" data-v="' + z.id + '">' + noeud('ok') + '<span>' + z.t + '<small>Étape terminée</small></span><i class="fleche"></i></button></div>' : z ? '<details class="' + cl + '"><summary>' + noeud('ok') + '<span>' + z.t + '<small>' + f.length + ' étapes terminées</small></span></summary><ul class="liste">' + CHOSES.filter(x => f.some(y => y.id === x.id)).map(x => ligne('page', x.id, chose(x.id).t, 'Revoir l’essentiel', undefined, 'ok')).join('') + '</ul></details>'
      : '<details class="acquis"><summary>' + noeud('ok') + '<span>Vos réponses<small>Votre parcours est prêt</small></span></summary>' + constats() + '<div class="petits">' + b2('tard', 'reponses', '', 'Modifier mes réponses') + '</div></details>';
    const suite = [...pauses().map(x => arret('point', x, 'pause', pic('sablier', 'jaune'), 'En attente, prochain point le ' + jourDit(st.attente[x.id].r))), ...(la < 0 ? [] : reste(la).map(A1)),
      ...mesButs().filter(i => i !== la && reste(i).length).map((i, k) => '<li><details class="but1"><summary>' + noeud('num', dejaFinis() + k + (la < 0 ? 1 : 2)) + '<span>' + but(i).t + '</span></summary><p class="doux petit">' + but(i).p + '</p><ul>' + reste(i).map(A1).join('') + '</ul></details></li>')];
    return '<section class="voie" aria-label="Votre parcours">' + haut1 + carte + (suite.length ? '<ol class="suite" aria-label="La suite">' + suite.join('') + '</ol>' : '') + '</section>';
  }
  function maison() {
    if (!st.pret) return accueil();
    const r = appris && chose(appris), v = dates().filter(x => !x.suivi), sansCles = stade() > 1 && !st.date && arrivee() !== 'plus';
    return '<div class="appart">' + scene() + '<div class="colonne">' + voie() + (r ? '<div class="retenir"><h3>À retenir</h3><p>' + r.r + '</p></div>' : repere()) +
      '<section class="autour">' + (v.length || sansCles ? '<a class="ligne" href="#dates">' + pic('calendrier', 'bleu') + '<span><b>Vos dates</b><small>' + (v.length ? v[0].t + ' : ' + minuscule(dateDite(v[0])) : 'Indiquez la date de remise des clés') + '</small></span><i class="fleche"></i></a>' : '') + '<button type="button" class="ligne" data-a="change">' + pic('personne', 'gris') + '<span><b>Ma situation a changé</b><small>Dites-nous où vous en êtes aujourd’hui</small></span><i class="fleche"></i></button></section></div></div>';
  }
  /* un repère : une phrase sur l'appli, au moment où elle sert. Un seul à la fois, et pas de nouveau avant d'avoir terminé une étape de plus */
  function repere() {
    const n = Object.keys(st.faits).length, x = { n, dates: dates().length, stade: stade(), aides: aidesA().filter(a => a.e[0] !== 'non').length }, r = n > st.repereA && st.atteint === null && !st.demande.length && prochain() && REPERES.find(r => !st.reperes[r.id] && (!r.si || r.si(x)));
    return r ? '<section class="repere">' + (st.coloc ? '<img src="colocs/' + st.coloc + '.webp" alt="" width="320" height="320">' : pic('bulle', 'bleu')) + '<div><p>' + r.t.replace('{aides}', x.aides) + '</p>' + b2('lien', 'repere', r.id, 'J’ai compris') + '</div></section>' : '';
  }
  /* la page « Vos dates » : la liste, puis un seul bouton */
  const feuillet = d => '<time class="feuillet" datetime="' + enTexte(d) + '"><b>' + d.getDate() + '</b><i>' + d.toLocaleDateString('fr-FR', { month: 'short' }) + '</i></time>';
  function pageDates() {
    const l = dates(), n = stade(), su = n > 1 && st.date, demander = n > 1 && !su && !st.sansDate && arrivee() !== 'plus', q = BILAN.find(q => q.k === 'date'), futur = l.some(x => !x.retard);
    const L = x => { const dedans = (x.retard ? pic('sablier', 'corail') : feuillet(x.le)) + '<span><b>' + x.t + '</b><small class="delai">' + dateDite(x) + '</small><small>' + x.d + '</small></span><i class="fleche"></i>', cl = 'class="ligne' + (x.id === 'edl' && !x.suivi ? ' jour-j' : '') + '"'; return '<li>' + (x.h ? '<a ' + cl + ' href="#' + x.h + '">' + dedans + '</a>' : '<button type="button" ' + cl + ' data-a="' + (x.suivi ? 'point' : x.aide ? 'aide' : 'vrai') + '" data-v="' + x.id + '">' + dedans + '</button>') + '</li>' };
    return '<div class="tete"><div><h1>Vos dates</h1><p>' + (su ? 'Nous les avons calculées à partir de la remise des clés, le ' + jourDit(st.date) + '.' : demander ? 'Donnez-nous une seule date, et nous calculons les autres.' : n < 2 ? 'Quand vous aurez signé, nous calculerons vos dates à partir de la remise des clés.' : l.length ? 'Voici les dates à ne pas oublier.' : 'Vous n’avez aucune date à retenir pour le moment.') + '</p>' + (futur && !demander ? '<div class="boutons">' + b2('fort', 'agenda', 'tout', l.length > 1 ? 'Ajouter ces dates à mon agenda' : 'Ajouter cette date à mon agenda') + '</div>' : '') + '</div></div><div class="page">' +
      (demander ? '<section class="carte">' + question(q, 'h2') + '</section>' : '') +
      (l.length ? '<section><ol class="liste dates">' + l.map(L).join('') + '</ol>' + (futur && !demander ? '<p class="doux petit">Vous obtenez un fichier : ouvrez-le avec votre agenda pour y ajouter vos dates. C’est ensuite votre agenda qui vous préviendra, car l’application n’envoie pas de notification.</p>' : '') + '</section>' : '') +
      (l.length || demander ? '' : '<div class="boutons"><a class="fort" href="#appart">Revenir à mon parcours</a></div>') +
      (n > 1 && !demander ? '<div class="petits">' + b2('tard', 'redemande', 'date', su ? 'Modifier la date de remise des clés' : 'Indiquer la date de remise des clés') + '</div>' : '') + '</div>';
  }
  /* changer de situation, revoir ses réponses */
  const change = () => { liste = 0; const l = BILAN[0].c(), n = stade(); feuille('Ma situation a changé', '<p class="doux">Où en êtes-vous aujourd’hui ?</p><div class="options">' + [...l.slice(n + 1), ...l.slice(0, n)].map(([x, ...o]) => option('rep', 'ou ' + x, o)).join('') + '</div><div class="petits">' + b2('tard', 'reponses', '', 'Modifier une autre réponse') + '</div>') };
  const reponseDite = q => { const v = valeurDe(q.k); return !v ? 'À compléter' : q.date ? v === 'sans' ? 'Pas encore connue' : beau(deTexte(v)) : (choixB(q).find(o => o[0] === v) || [0, chose(v)?.t || 'À compléter'])[1] };
  const reponses = () => { liste = 1; feuille('Vos réponses', '<p class="doux">Touchez une réponse pour la modifier. Nous mettrons votre parcours à jour.</p><ul class="liste">' + questionsB().map(q => ligne('redemande', q.k, dit(q.t), reponseDite(q))).join('') + '</ul>' + '<div class="boutons">' + b2('fort', 'ferme', '', 'Terminer') + '</div>') };
  const redemande = k => feuille('Modifier une réponse', question(BILAN.find(q => q.k === k), 'h3') + '<div class="petits">' + b2('tard', 'reponses', '', 'Revenir à mes réponses') + '</div>');
  const recul = v => feuille('Modifier votre situation', '<p>Vous devrez refaire les étapes liées à l’ancien logement. Nous gardons votre dossier, votre budget et vos fiches.</p><div class="boutons">' + b2('fort', 'recul-oui', v, 'Confirmer') + b2('doux2', 'ferme', '', 'Annuler') + '</div>');
  /* après une semaine sans visite, on commence par demander où en est la personne */
  const revient = () => { if (!st.pret) return; const d = enTexte(auj()); if (st.visite && ecart(auj(), deTexte(st.visite)) >= 7 && stade() < 3 && !st.demande.length && !(st.ou === 'signe' && st.date)) st.demande = ['ou']; if (st.visite !== d) { st.visite = d; garde() } };

  /* ---- les démarches qui prennent du temps : on met l'étape en attente avec une date, le parcours continue, et l'appli repose la question ---- */
  const point = (c, h) => { const x = st.attente[c.id], t = x.fin && TROUVE.includes(c.id); return '<' + h + (h === 'p' ? ' class="grand" tabindex="-1"' : '') + '>' + (t ? 'Avez-vous trouvé un logement ?' : 'Avez-vous reçu une réponse ?') + '</' + h + '><p>' + c.t + ' : en attente depuis le ' + jourDit(x.d) + '.</p><div class="boutons">' + bouton('fort', 'recu', c.id, t ? 'Oui, j’ai trouvé' : x.fin ? 'Oui, terminer l’étape' : 'Oui, continuer') + bouton('doux2', RELANCES[c.id] && !(x.fin && (t || c.id === 'bail')) && ecart(auj(), deTexte(x.d)) > 1 ? 'relance' : 'attend', c.id, 'Pas encore') + '</div><div class="petits">' + bouton('tard', 'guide', c.id, 'Revoir l’étape') + '</div>' };
  function relance(id) { feuille(titreDe(chose(id)), guide('relance-' + id, [['Vous pouvez envoyer une relance. Nous l’avons déjà écrite.', { n: 'Après quelques jours sans réponse, il est tout à fait normal d’écrire une seconde fois.', m: RELANCES[id].replace('{jour}', jourDit(st.attente[id].d)) }]], b2('fort', 'attend', id, 'C’est envoyé, continuer'), b2('tard', 'attend', id, 'Attendre sans relancer'))) }
  const DELAI = { dossier: 7 };
  function attend(id) {
    const c = chose(id), P = PAS?.cle === id && PAS.e ? PAS : null, a = P?.e[P.i][1], d = auj(), x = st.attente[id], bout = P ? P.i === P.e.length - 1 : !!x?.fin, j = a?.j || x?.j || DELAI[id] || 7, cherche = bout && TROUVE.includes(id); d.setDate(d.getDate() + j);
    if (a?.m && !bout) st.etape[id] = P.r[P.i + 1];
    st.attente[id] = { d: x?.d || enTexte(auj()), r: enTexte(d), j, fin: bout }; choisi = appris = ''; PAS = null; delete st.agi['relance-' + id + '0']; garde(); if (ici !== 'bilan') rend();
    feuille(titreDe(c), '<div class="jeu"><p class="grand" tabindex="-1">' + (cherche ? 'Prenez le temps qu’il vous faut' : 'C’est noté') + '</p><p>' + (cherche ? 'Dès que vous aurez trouvé, revenez nous le dire : nous préparerons la suite avec vous. Sinon, nous ferons le point à cette date.' : 'En attendant la réponse, vous pouvez continuer avec la suite. Nous ferons le point à cette date.') + '</p><label class="champ">Faire le point le<input type="date" data-rappel="' + id + '" min="' + enTexte(auj()) + '" value="' + st.attente[id].r + '"></label></div><div class="boutons">' + bouton('fort', 'ferme', '', 'Continuer mon parcours') + bouton('doux2', 'agenda', id, 'Ajouter un rappel à mon agenda') + '</div><div class="note"><p>L’application n’envoie pas de notification. Nous vous poserons la question à votre prochaine visite.</p></div>'); $('.jeu .grand').focus({ preventScroll: true });
  }
  const icsLigne = s => { const e = new TextEncoder; let r = '', n = 0; for (const c of s) { const k = e.encode(c).length; if (n + k > 74) { r += '\r\n '; n = 1 } r += c; n += k } return r };
  function ics(l) {
    const n = d => enTexte(d).replace(/-/g, ''), t = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), vu = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    /* à 9 heures : le jour même, et quelques jours avant quand c'est une date limite */
    const alarme = (x, quand) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t(x.t), 'TRIGGER:' + quand, 'END:VALARM'];
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Double des cles//FR', 'CALSCALE:GREGORIAN', ...l.flatMap(x => ['BEGIN:VEVENT', 'UID:' + (x.suivi ? 'point-' : '') + x.id + '@double-des-cles', 'DTSTAMP:' + vu, 'DTSTART;VALUE=DATE:' + n(x.le), 'DTEND;VALUE=DATE:' + n(plus(x.le, 1)), 'SUMMARY:' + t('Logement : ' + (x.s || minuscule(x.t))), 'DESCRIPTION:' + t(x.d), 'TRANSP:TRANSPARENT', ...(x.av ? alarme(x, '-P' + (x.av > 1 ? x.av - 1 + 'D' : '') + 'T15H') : []), ...alarme(x, 'PT9H'), 'END:VEVENT']), 'END:VCALENDAR', ''].map(icsLigne).join('\r\n');
  }
  const agenda = id => { const l = dates().filter(x => id === 'tout' ? !x.retard : x.suivi && x.id === id); return l.length ? enregistre(id === 'tout' ? 'mes-dates.ics' : 'rappel-logement.ics', ics(l), 'text/calendar', 'Fichier prêt. Ouvrez-le avec votre agenda.') : mot('Aucune date à venir.') };

  /* ---- se tester, depuis le carnet : une situation, puis ce qu'il faut retenir ---- */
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
    const { c } = J, fait = st.faits[c.id]; 
    const b = (cl, a, t) => '<button class="' + cl + '" type="button" data-a="' + a + '" data-v="' + c.id + '">' + t + '</button>';
    feuille(c.t, '<div class="lecon">' + (verdict ? '<p class="verdict">' + verdict + '</p>' : '') + (c.v && verdict ? '<p>' + c.v + '</p>' : '') + '<div class="retenir"><h3>À retenir</h3><p class="dit" tabindex="-1">' + c.r + '</p></div></div><div class="boutons colonne">' +
      (revision.length ? b('fort', 'revise', 'Question suivante') : fait ? b('fort', 'ferme', 'Fermer') + b('doux2', 'vrai', 'Revoir les étapes') : b('fort', 'vrai', 'Continuer cette étape')) + '</div>' + (verdict ? '' : b('lien', 'carton', 'Me tester')));
    $('.lecon .dit').focus({ preventScroll: true });
  }
  /* l'assistant : on demande seulement ce qu'on ne sait pas encore, en disant pourquoi, puis on donne une réponse faite pour la personne */
  const bouton = b2, titreDe = c => c.pic ? pic(...c.pic) + '<span>' + c.t + '</span>' : c.t;
  let revu = null; /* « Modifier mes réponses » : les questions à reposer. L'ancienne réponse reste valable, et cochée, tant qu'une autre n'est pas choisie */
  let ouvert = {}; /* l'étape ouverte, et si son objectif était déjà atteint à ce moment-là : une réponse peut la rendre inutile en cours de route */
  function assiste(id) {
    const a = ASSISTANT[id], c = chose(id), m = soi(), l = a.q(m).filter(Boolean), k = l.find(k => !m[k] || revu?.id === id && revu.l.includes(k)); PAS = null;
    if (k) { feuille(titreDe(c), '<div class="jeu"><p class="grand" tabindex="-1">' + MOI[k][0] + '</p><p class="pourquoi">' + MOI[k][2] + '</p>' + MOI[k][1].map(([v, t]) => bouton('reponse', 'moi', id + ' ' + k + ' ' + v, t).replace('>', m[k] === v ? ' aria-pressed="true">' : '>')).join('') + '<p class="doux petit">Votre réponse reste sur cet appareil. Nous ne vous la redemanderons pas.</p></div>'); return $('.jeu .grand').focus({ preventScroll: true }) }
    if (id === 'dossier') return papiers();
    const r = a.r(m), choix = l => '<ul class="options">' + l.map(([k, , raison]) => '<li>' + option('type', k, [TYPES[k].n, raison || TYPES[k].l[0], ...TYPES[k].pic]) + '</li>').join('') + '</ul>';
    const milieu = r.types ? choix(r.types) + (r.autres.length ? '<details class="plus"><summary>Voir les autres solutions</summary>' + choix(r.autres) + '</details>' : '') : r.l.length ? '<ul class="puces a-voir">' + r.l.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '';
    feuille(titreDe(c), '<div class="jeu"><p class="grand" tabindex="-1">' + r.t + '</p>' + (r.p ? '<p>' + r.p + '</p>' : '') + milieu + '</div>' + (r.types ? '' : '<div class="boutons">' + (r.fin ? bouton('fort', 'fait', id, 'C’est noté, continuer') + (id === 'visale' ? bouton('doux2', 'guide', id, 'Voir Visale') : '') : bouton('fort', 'guide', id, r.b || 'Continuer')) + '</div>') + '<div class="note">' + (r.n ? '<p>' + r.n + '</p>' : '') + (r.s ? '<a class="source" href="' + r.s[1] + '" target="_blank" rel="noopener">' + r.s[0] + '</a>' : '') + '</div><div class="petits">' + bouton('tard', 'remoi', id, 'Modifier mes réponses') + '</div>');
    $('.jeu .grand').focus({ preventScroll: true });
  }
  /* un type de logement, en détail : trois faits, une décision */
  function type1(k) { const t = TYPES[k]; feuille(pic(...t.pic) + '<span>' + t.n + '</span>', '<div class="jeu"><p class="grand" tabindex="-1">Ce qu’il faut savoir</p><ul class="puces a-voir">' + t.l.map(x => '<li>' + x + '</li>').join('') + '</ul></div><div class="boutons">' + bouton('fort', 'type-oui', k, 'Choisir cette solution') + '</div><div class="petits">' + bouton('tard', 'assiste', 'choix', 'Revenir à la comparaison') + '</div>'); $('.jeu .grand').focus({ preventScroll: true }) }
  /* ---- le dossier : un papier par écran, on le prend en photo, et l'appli en fait un seul fichier PDF. Tout se passe sur l'appareil ---- */
  const TITRE = x => { const [a, b] = x.split(' : '); return [a, b ? b[0].toUpperCase() + b.slice(1) + '.' : ''] };
  const mesPapiers = () => ASSISTANT.dossier.r(st.moi).l.map(x => { const [t, lettre] = [].concat(x); return { t, lettre } });
  const photosDe = async t => (await PH.tout().catch(() => []) || []).filter(x => x.m === 'dossier' && (t === undefined || x.p === t)).sort((a, b) => a.t - b.t);
  const prendre = (t, mot, cl) => '<label class="' + cl + ' prendre">' + mot + '<input type="file" accept="image/*" multiple data-papier="' + esc(t) + '"></label>';
  async function papiers(k) {
    const l = mesPapiers(), pris = st.prets.dossier ||= {}, i = k === undefined ? l.findIndex(x => pris[x.t] === undefined) : +k; if (i < 0 || i >= l.length) return finDossier();
    const { t, lettre } = l[i], [nom, detail] = TITRE(t), ph = await photosDe(t), suite = b2('fort', 'papier', i + 1, i === l.length - 1 ? 'Voir mon dossier' : 'Document suivant'), ecrire = lettre && !ph.length && !st.agi[lettre]; PAS = null;
    feuille('Préparer votre dossier', '<div class="jeu papier1" data-i="' + i + '"><div class="points" role="img" aria-label="Document ' + (i + 1) + ' sur ' + l.length + '">' + l.map((_, n) => '<i' + (n <= i ? ' class="on"' : '') + '></i>').join('') + '</div><p class="precis">' + (ecrire ? 'Il vous faut' : ph.length ? 'Ajouté' : 'Prenez en photo') + '</p><p class="grand" tabindex="-1">' + nom + '</p>' + (detail ? '<p>' + detail + '</p>' : '') +
      (ecrire ? '<p class="precis">Nous l’écrivons pour vous. Vous n’aurez plus qu’à la faire signer.</p>' : '') + (ph.length ? '<div class="photos">' + ph.map((x, n) => '<button type="button" data-a="papier-ote" data-v="' + x.id + '" aria-label="Retirer la page ' + (n + 1) + '"><img src="' + x.d + '" alt=""></button>').join('') + '</div><p class="doux petit">Touchez une photo pour la retirer.</p>' : '') + '</div><div class="boutons">' +
      (ph.length ? suite + prendre(t, 'Ajouter une page', 'doux2') : (ecrire ? b2('fort', 'lettre-de', lettre, 'Écrire l’attestation') : '') + prendre(t, 'Ajouter la photo', ecrire ? 'doux2' : 'fort')) + '</div>' + (i || ph.length ? '' : '<div class="note"><p>Une capture d’écran convient aussi. Vos photos restent sur cet appareil.</p></div>') + '<div class="petits">' + (i ? b2('tard', 'papier', i - 1, 'Revenir') : b2('tard', 'remoi', 'dossier', 'Modifier mes réponses')) + (ph.length ? '' : b2('tard', 'papier-sans', i, 'Je n’ai pas ce document')) + '</div>');
    $('.jeu .grand').focus({ preventScroll: true });
  }
  async function finDossier() {
    const l = mesPapiers(), ph = await photosDe(), a = l.map(x => ph.some(y => y.p === x.t)), n = a.filter(Boolean).length, premier = a.indexOf(false), envoye = st.agi.pdf;
    PAS = null; feuille('Préparer votre dossier', '<div class="jeu"><p class="grand" tabindex="-1">' + (n === l.length ? 'Votre dossier est complet' : n ? 'Votre fichier est prêt. Il contient ' + n + (n > 1 ? ' documents' : ' document') + ' sur ' + l.length : 'Ajoutez au moins un document') + '</p>' + (n ? '<p>Nous avons tout réuni dans un seul fichier. Chaque page porte la mention « Pour la location d’un logement » et la date, pour éviter qu’elle serve à autre chose.</p>' : '') + '</div><div class="boutons">' +
      (!n ? b2('fort', 'papier', 0, 'Ajouter un document') : envoye ? b2('fort', 'fait', 'dossier', 'Terminer cette étape') + b2('doux2', 'dossier-pdf', '', 'Télécharger à nouveau') : b2('fort', 'dossier-pdf', '', 'Télécharger mon dossier')) + '</div><ul class="liste">' + l.map((x, i) => ligne('papier', i, TITRE(x.t)[0], a[i] ? 'Ajouté' : 'À ajouter', undefined, a[i] ? 'ok' : '')).join('') + '</ul><div class="note"><p>DossierFacile, le service de l’État, est fermé et prévoit de rouvrir le 7 janvier 2027. D’ici là, envoyez ce fichier directement. Un propriétaire ne peut pas vous demander votre carte Vitale ni vos relevés de compte.</p><a class="source" href="' + SPU + 'F1169" target="_blank" rel="noopener">La liste officielle</a></div><div class="petits">' + (n < l.length ? b2('tard', 'attend', 'dossier', 'J’attends un document') : '') + (n ? b2('tard', 'photos-vide', '', 'Effacer ces photos de l’appareil') : '') + '</div>');
    $('.jeu .grand').focus({ preventScroll: true });
  }
  async function pagesTimbrees() {
    const ordre = mesPapiers().map(x => x.t), l = (await photosDe()).filter(x => ordre.includes(x.p)).sort((a, b) => ordre.indexOf(a.p) - ordre.indexOf(b.p) || a.t - b.t), dit = 'Pour la location d’un logement, ' + auj().toLocaleDateString('fr-FR'), r = [];
    for (const x of l) {
      const im = new Image; im.src = x.d; await im.decode(); const c = document.createElement('canvas'), g = c.getContext('2d'), L = c.width = im.naturalWidth, H = c.height = im.naturalHeight, s = Math.max(14, Math.max(L, H) / 38);
      g.drawImage(im, 0, 0); g.translate(L / 2, H / 2); g.rotate(-Math.PI / 7); g.font = '600 ' + s + 'px sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(40,60,160,.3)'; g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = s / 12;
      const D = Math.hypot(L, H), pasX = g.measureText(dit).width + s * 3; for (let y = -D / 2, k = 0; y < D / 2; y += s * 5, k++) for (let z = -D / 2 + (k % 2) * pasX / 2; z < D / 2 + pasX; z += pasX) { g.strokeText(dit, z, y); g.fillText(dit, z, y) }
      r.push({ L, H, o: Uint8Array.from(atob(c.toDataURL('image/jpeg', .82).split(',')[1]), z => z.charCodeAt(0)) });
    }
    return r;
  }
  /* un PDF tout simple : une image par page A4. Écrit à la main, sans bibliothèque */
  function pdf(pages) {
    const enc = new TextEncoder, bouts = [], pos = []; let n = 0; const met = x => { const o = typeof x === 'string' ? enc.encode(x) : x; bouts.push(o); n += o.length }, objet = (k, ...x) => { pos[k] = n; met(k + ' 0 obj\n'); x.forEach(met); met('\nendobj\n') };
    met('%PDF-1.4\n'); objet(1, '<</Type/Catalog/Pages 2 0 R>>'); objet(2, '<</Type/Pages/Count ' + pages.length + '/Kids[' + pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ') + ']>>');
    pages.forEach((p, i) => {
      const k = 3 + i * 3, [W, Y] = p.L > p.H ? [842, 595] : [595, 842], e = Math.min((W - 40) / p.L, (Y - 40) / p.H), w = p.L * e, h = p.H * e, d = 'q ' + [w, 0, 0, h, (W - w) / 2, (Y - h) / 2].map(z => z.toFixed(2)).join(' ') + ' cm /I Do Q';
      objet(k, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + W + ' ' + Y + ']/Resources<</XObject<</I ' + (k + 2) + ' 0 R>>>>/Contents ' + (k + 1) + ' 0 R>>'); objet(k + 1, '<</Length ' + d.length + '>>stream\n' + d + '\nendstream');
      objet(k + 2, '<</Type/XObject/Subtype/Image/Width ' + p.L + '/Height ' + p.H + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + p.o.length + '>>stream\n', p.o, '\nendstream');
    });
    const debut = n; met('xref\n0 ' + pos.length + '\n0000000000 65535 f \n' + pos.slice(1).map(x => String(x).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<</Size ' + pos.length + '/Root 1 0 R>>\nstartxref\n' + debut + '\n%%EOF'); return new Blob(bouts, { type: 'application/pdf' });
  }

  /* ---- le budget : une question, une réponse ---- */
  function budget(fini) {
    const s = nb(st.argent.salaire), tiers = Math.floor(s / 3 / 10) * 10; PAS = null;
    if (!s || !fini) feuille('Calculer votre budget', '<form id="f-budget" class="jeu"><p class="grand" tabindex="-1">Combien recevez-vous chaque mois ?</p><label class="champ">Salaire, bourse et aide des parents, en tout<span class="gros-euro"><input name="s" inputmode="decimal" required autocomplete="off" maxlength="9" placeholder="900" value="' + esc(st.argent.salaire || '') + '"></span></label><div class="boutons"><button class="fort">Voir le résultat</button></div></form>');
    else feuille('Calculer votre budget', '<div class="jeu"><p class="grand" tabindex="-1">Vous pouvez viser un loyer autour de</p><p class="somme">' + euro(tiers) + '</p><p>charges comprises. Il vous restera environ ' + euro(Math.floor((s - tiers) / 30.4)) + ' par jour pour tout le reste.</p></div><div class="boutons">' + bouton('fort', 'fait', 'budget', 'Valider ce budget') + '<a class="doux2" href="#argent" data-a="ferme">Essayer un autre loyer</a></div><div class="note"><p>C’est un tiers de vos revenus. Beaucoup de propriétaires demandent cette limite, mais la loi ne l’impose pas. Avec un garant ou une aide au logement, vous pouvez parfois viser un peu plus haut.</p></div><div class="petits">' + bouton('tard', 'rebudget', '', 'Modifier') + '</div>');
    $('.jeu .grand').focus({ preventScroll: true });
  }
  /* un document rédigé par l'appli : on remplit, on relit, on imprime */
  const lettreTexte = k => LETTRES[k].c.replace(/\{(\w+)\}/g, (_, x) => x === 'jour' ? beau(auj(), true).replace(/^\S+ /, '') : (st.infos[x] || '').trim() || '………………');
  /* une fois la lettre prise, le gros bouton mène à la suite */
  function ouvreLettre(k, prise) { const L = LETTRES[k], retour = cl => bouton(cl, 'papier-lettre', k, 'C’est signé, revenir à mon dossier'); PAS = null; feuille(L.t, L.champs.map(x => '<label class="champ">' + (x === 'nom' ? 'Votre prénom et nom' : CHAMPS[x]) + '<input data-t="' + x + '" maxlength="140" autocomplete="off" value="' + esc(st.infos[x] || '') + '"></label>').join('') + '<div class="papier lettre" id="lettre-vue" data-l="' + k + '">' + esc(lettreTexte(k)) + '</div><p class="doux petit">Imprimez-la, faites-la signer par la personne qui vous loge, puis prenez-la en photo.</p><div class="boutons">' + (prise === 1 ? retour('fort') + bouton('doux2', 'lettre-fichier', k, 'Télécharger de nouveau') : bouton('fort', 'lettre-fichier', k, 'Télécharger') + bouton('doux2', 'lettre-texte', k, 'Copier le texte')) + '</div>' + (prise === 1 ? '' : retour('lien'))) }
  /* la démarche elle-même : une étape à l'écran à la fois, avec les messages prêts et les liens officiels */
  /* certaines étapes se terminent dans la vraie vie : « j'ai trouvé », « le bail est signé ». Le dernier écran le demande clairement */
  function ouvreGuide(id, direct) {
    const c = chose(id), d = c || { ...DEMARCHES[id], e: GUIDES[id] }; if (!d.e) return; const a = c && ASSISTANT[id], cherche = TROUVE.includes(id), signe = id === 'bail';
    if (!direct) revu = null; if (c && (!direct || ouvert.id !== id)) ouvert = { id, fini: butDe(id) < 0 || fini(butDe(id)) };
    if (c) { if (!st.vus[id]) { st.vus[id] = enTexte(auj()); garde() } if (venu(c)) choisi = id; if (ici === 'appart') rend() }
    if (id === 'budget') return budget(1); if (id === 'dossier' || id === 'choix') return assiste(id); if (a && !direct && !st.etape[id]) return assiste(id);
    const fin = !c ? '<button class="fort" type="button" data-a="ferme">Terminer</button>' : st.faits[id] ? bouton('doux2', 'defait', id, 'Ce n’est pas encore fait') : cherche ? bouton('fort', 'attend', id, 'Je continue mes recherches') + bouton('doux2', 'fait', id, c.ok) : bouton('fort', 'fait', id, signe ? c.ok : 'Terminer cette étape') + (signe ? bouton('doux2', 'attend', id, 'Pas encore signé') : '');
    feuille(titreDe(d), guide(id, d.e, fin, a ? bouton('tard', 'assiste', id, 'Revoir ma réponse') : '', c && (cherche || signe) ? c.ok : ''));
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

  /* ---- 2. mes aides : ce qui correspond aux réponses, rangé par moment. Une aide = une feuille = une action ---- */
  function aides() {
    const l = aidesA(), m = manque(), oui = l.filter(a => a.e[0] !== 'non');
    const ligneA = a => '<li>' + option('aide', a.id, [a.t, a.fait ? 'Démarche terminée' : a.attend ? 'En attente d’une réponse' : a.e[0] === 'non' ? a.e[1] : a.m, ...a.pic]).replace('</small>', '</small>' + (a.fait || a.attend || a.e[0] === 'non' ? '' : '<small class="delai">' + a.e[1] + '</small>')) + '</li>';
    const G = (t, x) => x.length ? '<section><h2>' + t + '</h2><ul class="options">' + x.map(ligneA).join('') + '</ul></section>' : '';
    if (m.length) return '<div class="tete"><div><h1>Mes aides</h1><p>Répondez à ' + (m.length > 1 ? m.length + ' questions' : 'une question') + ' pour voir les aides qui vous concernent.</p><div class="boutons">' + (st.pret ? b2('fort', 'redemande', m[0].k, 'Répondre') : b2('fort', 'commence', '', 'Répondre')) + '</div></div></div>';
    return '<div class="tete"><div><h1>Mes aides</h1><p>' + 'Vous avez peut-être droit à ' + (oui.length > 1 ? oui.length + ' aides' : 'une aide') + '. C’est l’organisme qui décide, une fois votre demande reçue.</p></div></div><div class="page">' +
      G('À demander maintenant', oui.filter(a => a.e[0] === 'oui' && !a.fait)) + G('Plus tard', oui.filter(a => a.e[0] === 'plus' && !a.fait)) + G('Démarches terminées', oui.filter(a => a.fait)) +
      '<section><details class="plus"><summary>Les autres aides</summary><p class="doux petit">D’après vos réponses, elles ne correspondent pas à votre situation.</p><ul class="options">' + l.filter(a => a.e[0] === 'non').map(ligneA).join('') + '</ul></details></section><div class="petits">' + b2('tard', 'reponses', '', 'Modifier mes réponses') + '</div></div>';
  }
  function aideSeule(id) {
    const a = aidesA().find(a => a.id === id), [q, quand] = a.e, l = a.l(soi()).filter(Boolean), g = a.g && chose(a.g); PAS = null;
    const lienO = a.o && '<a class="fort vers" href="' + a.o[1] + '" target="_blank" rel="noopener">' + a.o[0] + '</a>';
    feuille(pic(...a.pic) + '<span>' + a.t + '</span>', '<div class="jeu aide1"><p class="montant">' + a.m + '</p><p>' + a.dit + '</p>' + (q === 'non' ? '<p class="conseil">' + quand + '</p>' : '<p class="conseil"><span class="mini">' + (q === 'oui' ? 'Quand la demander' : 'À quel moment') + '</span>' + quand + '</p>') + '<div><h3>Les conditions principales</h3><ul class="puces">' + l.map(x => '<li>' + x + '</li>').join('') + '</ul></div></div>' +
      (q === 'non' ? '' : '<div class="boutons">' + (a.fait ? b2('doux2', 'vrai', a.g, 'Revoir la démarche') : g && q === 'oui' ? b2('fort', 'vrai', a.g, st.vus[a.g] ? 'Continuer ma demande' : 'Préparer ma demande') : g ? b2('doux2', 'vrai', a.g, 'Voir la démarche') : lienO) + '</div>') +
      '<div class="note">' + (q === 'plus' && g ? '<p>Nous vous la proposerons au bon moment, dans votre parcours.</p>' : '') + '<a class="source" href="' + a.s[1] + '" target="_blank" rel="noopener">' + a.s[0] + '</a></div>');
  }

  /* ---- 3. les questions : une réponse, puis les outils utiles en ce moment. Le reste est replié ---- */
  const horsParcours = () => mienne().filter(c => butDe(c.id) < 0);
  const achat = k => { PAS = null; feuille(ACHATS[k].t, '<div class="jeu">' + ouAcheter(k) + '</div>') };
  const magasins = () => '<div class="tete"><div><h1>Où acheter</h1><p>Des adresses pour chaque meuble, selon votre budget.</p></div></div><div class="page"><section><h2>Votre budget</h2><div class="gammes" role="group" aria-label="Votre budget">' + BUDGETS.map(([t], i) => '<button type="button" data-a="gamme" data-v="' + i + '" aria-pressed="' + (st.gamme === i) + '">' + t + '</button>').join('') + '</div>' + (st.gamme < 0 ? '' : '<p>' + BUDGETS[st.gamme][1] + '</p>') + '<p class="doux petit">Pour équiper un studio vide de 20 à 30 m², le site Étudiant en France estime la dépense entre 150 et 400 € d’occasion, et entre 700 et 1 300 € en neuf premier prix. <a href="https://www.etudiantenfrance.com/meubler-appart/" target="_blank" rel="noopener">Voir l’estimation</a></p></section><section><h2>Que cherchez-vous ?</h2><ul class="liste">' + Object.entries(ACHATS).map(([k, x]) => ligne('achat', k, x.t)).join('') + '</ul></section><section><h2>Avant de payer</h2><ul class="puces"><li>Mesurez la porte et l’escalier.</li><li>Ne versez jamais d’argent avant d’avoir vu un meuble proposé par un particulier.</li><li>Demandez le prix de la livraison : elle peut coûter plus cher que le meuble.</li><li>Achetez le matelas neuf : les punaises de lit y sont difficiles à repérer.</li></ul></section><p class="doux petit">Les prix changent souvent : consultez-les sur le site de chaque enseigne. Aucune ne nous rémunère.</p></div>';
  function carnet() {
    const s = soi(), n = stade(), v = ouverts(mienne()), o = x => '<li><a class="option" href="#' + x.h + '">' + pic(...x.pic) + '<span><b>' + x.t + '</b><small>' + x.d + '</small></span><i class="fleche"></i></a></li>';
    const l = OUTILS.filter(x => !x.si || x.si(s)), la = l.filter(x => n >= x.de && n <= x.a), autres = [...l.filter(x => !la.includes(x)), ...OUTILS.filter(x => !l.includes(x))], c = n > 2 ? horsParcours() : [];
    return '<div class="tete"><div><h1>Une question ?</h1><p>Posez-la avec vos mots. Toutes nos réponses viennent d’une source officielle.</p>' + demande('Votre question') + '</div></div><div class="page">' +
      '<section><h2>Les questions fréquentes</h2><ul class="liste">' + FREQUENTES[STADES[n]].map(id => QUESTIONS.find(q => q.id === id)).filter(q => q.id !== 'logetu' || eleve(s)).slice(0, 3).map(q => ligne('question', q.id, q.q)).join('') + '</ul></section>' +
      '<section><h2>Ce qui peut vous aider en ce moment</h2><ul class="options">' + la.map(o).join('') + '</ul></section>' +
      '<section><details class="plus"><summary>Les autres outils</summary><ul class="options">' + autres.map(o).join('') + '</ul></details>' +
      (c.length ? '<details class="plus"><summary>Conseils d’aménagement</summary><ul class="liste">' + c.map(c => ligne('vrai', c.id, c.t, st.faits[c.id] ? 'Terminé' : '', undefined, st.faits[c.id] ? 'ok' : '')).join('') + '</ul></details>' : '') +
      (v.length ? '<details class="plus"><summary>Mes fiches</summary><ul class="liste">' + v.map(c => ligne('page', c.id, c.n, st.faits[c.id] ? 'Terminé' : 'Commencé')).join('') + '</ul>' + (v.length > 2 ? '<button class="doux2" type="button" data-a="revise" data-v="1">Réviser trois fiches</button>' : '') + '</details>' : '') + '</section></div>';
  }

  /* ---- la question : un programme à nous, gratuit, choisit la réponse vérifiée la plus proche (questions.js). Il n'écrit rien lui-même ---- */
  const demande = (t, v = '') => '<form class="demande" data-q><label class="champ">' + t + '<input name="q" type="search" enterkeyhint="send" autocomplete="off" maxlength="300" required placeholder="Je n’ai pas de garant" value="' + esc(v) + '"></label><button class="doux2" aria-label="Rechercher"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 20.500 20.500"/></svg></button></form>';
  let avant = '';
  const boutonsQ = f => { const g = f.carton || f.g; return '<div class="boutons">' + (f.sos ? bouton('fort', 'sos', f.sos, 'Voir les gestes à faire') : g && (chose(g) || GUIDES[g]) ? bouton('fort', 'vrai', g, 'Voir comment faire') : f.va && st.pret ? '<a class="fort" href="#' + f.va[1] + '" data-a="ferme">' + f.va[0] + '</a>' : '') + (f.l ? '<a class="doux2 vers" href="' + f.l[1] + '" target="_blank" rel="noopener">' + f.l[0] + '</a>' : '') + '</div>' };
  const lignesQ = (t, l) => l.length ? '<div><h3>' + t + '</h3><ul class="liste">' + l.map(f => ligne('question', f.id, f.q)).join('') + '</ul></div>' : '';
  const reponse = (titre, corps, t, voisines) => { feuille(titre, '<div id="rep" aria-live="polite">' + corps + '</div>' + lignesQ(t, voisines) + demande('Poser une autre question')); $('#f-titre').tabIndex = -1; $('#f-titre').focus({ preventScroll: true }) };
  const fiche1 = f => '<p class="dit">' + (f.r || 'Suivez les gestes un par un.') + '</p>' + boutonsQ(f) + (f.l ? '<p class="doux petit">Vérifié le ' + VERIFIE + '.</p>' : '');
  function ouvreQuestion(id) { const f = CHERCHE.tout.find(x => x.id === id); if (f) { avant = f.q; reponse(f.q, fiche1(f), 'Voir aussi', QUESTIONS.filter(x => x.th === f.th && x !== f).slice(0, 2)) } }
  function pose(q) {
    const s = CHERCHE(q, avant), l = s.filter(x => x.s >= s[0].s * .5).map(x => x.f), f = l[0]; avant = q; if (f?.sos && SECOURS.find(s => s.id === f.sos).g) return ouvreSos(f.sos); /* un danger : on n'attend pas */
    if (!f) return reponse('Nous n’avons pas la réponse', '<p>Votre question : « ' + esc(q) + ' »</p><p>L’ADIL de votre département répond gratuitement à vos questions sur le logement. Vous pouvez aussi essayer avec d’autres mots.</p>' + boutonsQ({ l: ADIL }), '', []);
    reponse(f.q, '<p class="doux petit">Votre question : « ' + esc(q) + ' »</p>' + fiche1(f), 'Vous cherchiez autre chose ?', l.slice(1, 3));
  }
  const questionsPage = () => '<div class="tete"><div><h1>Toutes les questions</h1><p>Toutes nos réponses viennent d’une source officielle.</p></div></div><div class="page">' + demande('Écrivez votre question avec vos mots') + THEMES.map((t, i) => '<details class="plus"><summary>' + t + '</summary><ul class="liste">' + QUESTIONS.filter(f => f.th === i).map(f => ligne('question', f.id, f.q)).join('') + '</ul></details>').join('') + '</div>';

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
    if (!c.r || !c.logement) return '<h1>Combien vous restera-t-il par jour ?</h1><p>Indiquez vos revenus et le loyer pour voir le résultat.</p>';
    const p = Math.max(c.r, c.s), autres = c.s - c.logement, seg = [['Logement', c.logement, '#2B4BDB'], ['Autres frais fixes', autres, '#F0442E'], ['Pour vivre', Math.max(0, c.reste), '#1F7A4D']].filter(x => x[1] > 0);
    return (c.reste >= 0 ? '<p>Il vous reste</p><strong>' + Math.floor(c.jour).toLocaleString('fr-FR') + ' € par jour</strong><p>' + (autres ? 'pour les courses, les vêtements et les sorties.' : 'avant de payer l’électricité, internet et les transports. Vous pouvez les ajouter plus bas.') + '</p>' : '<p>Il manque</p><strong>' + euro(-c.reste) + '</strong><p>chaque mois. Ce loyer est trop élevé pour vos revenus actuels. Une colocation, ou un logement du Crous pour les étudiants, peut coûter moins cher.</p>') +
      '<div class="barre" role="img" aria-label="' + seg.map(x => x[0] + ' ' + euro(x[1])).join(', ') + '">' + seg.map(x => '<i style="flex:' + x[1] / p + ';background:' + x[2] + '"></i>').join('') + '</div><div class="cles">' + seg.map(x => '<span style="--c:' + x[2] + '">' + x[0] + ' ' + euro(x[1]) + '</span>').join('') + '</div>';
  }
  function premierHTML() {
    const c = calcule(); if (!c.logement) return '<p class="doux">Indiquez d’abord le loyer, en haut de la page.</p>';
    return '<div class="total"><span>Premier loyer, charges comprises</span><b>' + euro(c.logement) + '</b></div><div class="total"><span>Dépôt de garantie</span><b>' + euro(c.depot) + '</b></div><div class="total"><span>Tout le reste</span><b>' + euro(c.un - c.logement - c.depot) + '</b></div><div class="total grand"><span>À prévoir pour le premier jour</span><b>' + euro(c.un) + '</b></div>' +
      (c.attente ? '<p class="conseil">Prévoyez aussi ' + euro(c.attente) + ', soit deux mois d’aide au logement. Elle commence le mois qui suit votre arrivée, et la Caf met en moyenne 36,5 jours à traiter un dossier.</p>' : '') + (st.type !== 'res' && nb(st.argent.depot) > depotMax() ? '<p class="conseil"><b>Ce dépôt dépasse le maximum.</b> Pour un logement ' + (st.meuble ? 'meublé, c’est deux mois' : 'vide, c’est un mois') + ' de loyer sans les charges, donc ' + euro(depotMax()) + '. <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F31269" target="_blank" rel="noopener">La règle officielle</a></p>' : '');
  }
  const sousDepot = () => st.type === 'res' ? 'demandez le montant à la résidence' : depotMax() ? 'au plus ' + euro(depotMax()) + ' pour un ' + (st.meuble ? 'meublé' : 'logement vide') + ', compté par défaut' : 'au plus ' + (st.meuble ? 'deux mois' : 'un mois') + ' de loyer sans charges';
  /* les deux chiffres sont là : la démarche « combien tu peux payer » est faite, on enchaîne sans revenir en arrière */
  const suiteArgent = () => { const d = nb(st.argent.salaire) && nb(st.argent.loyer) && st.pret && !st.faits.budget && pourMoi(chose('budget')); return d ? '<button class="fort" type="button" data-a="compte" data-v="budget">Terminer cette étape</button>' : '' };
  const argent = () => { const a = st.argent, plein = l => l.some(([k]) => nb(a[k])), P1 = [RENTRE[0], stade() ? SORT[0] : ['loyer', 'Un loyer', 'essayez un montant']], P2 = [RENTRE[1], ...SORT.slice(1)]; return '<div class="tete"><div class="solde" id="solde" aria-live="polite">' + soldeHTML() + '</div></div><div class="page"><section class="gros">' + P1.map(champEuro).join('') + '</section><div id="suite-argent">' + suiteArgent() + '</div><details class="plus"' + (plein(P2) ? ' open' : '') + '><summary>Ajouter les autres dépenses</summary>' + P2.map(champEuro).join('') + '</details><details class="plus"' + (plein(PREMIER) ? ' open' : '') + '><summary>La somme à prévoir pour le premier jour</summary>' + PREMIER.map(champEuro).join('').replace('id="s-depot">', 'id="s-depot">' + sousDepot()) + '<div id="premier" aria-live="polite" style="margin-top:14px">' + premierHTML() + '</div></details></div>' };

  /* ---- 4. au secours ---- */
  const secours = () => { const b = s => '<button type="button" class="' + (s.g ? 'grave' : '') + '" data-a="sos" data-v="' + s.id + '">' + s.t + '<i class="fleche"></i></button>'; return '<div class="tete"><div><h1>Que se passe-t-il ?</h1></div></div><div class="page"><div class="sos">' + SECOURS.filter(s => s.p).map(b).join('') + '</div><details class="plus"><summary>Autre problème</summary><div class="sos">' + SECOURS.filter(s => !s.p).map(b).join('') + '</div></details><section class="etiqs"><h2>Quatre étiquettes à coller chez vous</h2><p>Le jour d’une fuite ou d’une panne, vous saurez tout de suite quoi faire.</p>' + etiqHTML(ETIQUETTES[0]) + '<a class="fort" href="#etiquettes">Préparer mes étiquettes</a></section></div>' };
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
  const fiche = () => '<div class="tete"><div><h1>Mes informations</h1><p>Vous les retrouverez dans « Urgences », au moment où vous en aurez besoin.</p></div></div><div class="page">' + FICHE.map(f => '<label class="champ">' + f.t + '<input data-f="' + f.id + '" maxlength="140" autocomplete="off" placeholder="' + f.ex + '" value="' + esc(st.fiche[f.id] || '') + '"></label>').join('') + '<div class="boutons"><a class="doux2" href="#au-secours">Retour aux urgences</a></div></div>';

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
    return '<div class="tete"><div><h1>État des lieux</h1><p>Notez tous les défauts et prenez-les en photo. Un défaut oublié à l’entrée peut vous être facturé à la sortie.</p>' + (chezToi() && m === 'entree' && enLocation(soi()) ? '<p><b>' + (r > 0 ? 'Il vous reste ' + r + (r > 1 ? ' jours' : ' jour') + ' pour demander un ajout, jusqu’au ' + beau(plus(deTexte(st.date), 10)) + '.' : r === 0 ? 'C’est le dernier jour pour demander un ajout.' : 'Le délai de 10 jours pour demander un ajout est passé.') + '</b></p>' : '') + '<div class="jauge"><i id="edl-j" style="width:' + n / T * 100 + '%"></i></div></div></div><div class="page">' +
      '<div class="onglets" role="tablist" aria-label="Moment">' + [['entree', 'Entrée'], ['sortie', 'Sortie']].map(([k, t]) => '<button type="button" role="tab" aria-selected="' + (m === k) + '" data-a="edl-mode" data-v="' + k + '">' + t + '</button>').join('') + '</div>' +
      '<div class="onglets" role="tablist" aria-label="Pièces">' + e.pieces.map(x => '<button type="button" role="tab" aria-selected="' + (x === p) + '" data-a="edl-piece" data-v="' + esc(x) + '">' + esc(x) + '</button>').join('') + '<button type="button" data-a="edl-plus">Ajouter une pièce</button></div>' +
      '<section><div class="quand"><h2>' + esc(p) + '</h2><button type="button" class="lien" data-a="edl-bon">Tout est bon</button></div>' + points(p).map(q => pointHTML(m, p, q)).join('') + '</section>' +
      '<section><h2>Photos</h2><p class="doux petit" style="margin-bottom:10px">Prenez d’abord la pièce entière, puis chaque défaut de près. Les photos restent sur votre appareil.</p><div class="photos" id="photos"><label class="ajout"><input type="file" accept="image/*" multiple data-photo>Ajouter des photos</label></div></section>' +
      '<section><h2>Compteurs et clés</h2><div class="deux" style="margin-top:10px">' + [['elec', 'Électricité'], ['eau', 'Eau'], ['gaz', 'Gaz'], ['cles', 'Nombre de clés']].map(([k, t]) => '<label class="champ">' + t + '<input data-i="' + k + '" maxlength="30" inputmode="decimal" value="' + esc(i[k] || '') + '"></label>').join('') + '</div></section>' +
      '<section class="conseil" style="display:grid;gap:10px"><h3>Conserver l’état des lieux</h3><p>Le fichier contient vos notes et vos photos. Envoyez-le à votre propre adresse e-mail le jour même, pour garder une trace de la date.</p><div class="boutons"><button class="fort" type="button" data-a="edl-fichier">Télécharger le fichier</button><button class="doux2" type="button" data-a="edl-copie">Copier le texte</button></div></section>' +
      (m === 'entree' && enLocation(soi()) ? '<section style="display:grid;gap:10px"><h2>Un défaut découvert après la signature ?</h2><label class="champ"><small>Décrivez-le ici, et nous rédigeons la lettre pour vous. Envoyez-la en recommandé avec accusé de réception, dans les 10 jours. Pour le chauffage, vous avez tout le premier mois de la période de chauffe.</small><textarea data-oubli maxlength="1200" aria-label="Défauts découverts après l’état des lieux" placeholder="Le robinet de la douche fuit quand on le ferme.">' + esc(e.oubli) + '</textarea></label><div class="boutons"><button class="doux2" type="button" data-a="edl-lettre">Rédiger la lettre</button></div><p><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F31270" target="_blank" rel="noopener">La règle officielle</a></p></section>' : '') + '</div>';
  }
  const pointHTML = (m, p, q) => { const v = val(m, p, q), a = m === 'sortie' ? val('entree', p, q) : {}; return '<div class="point" data-q="' + esc(q) + '"><div><b>' + q + '</b><span class="etat" role="group" aria-label="' + q + '">' + ETATS.map(x => '<button type="button" class="' + (x === 'Abîmé' ? 'abime' : '') + '" aria-pressed="' + (v.e === x) + '" data-a="edl-etat" data-v="' + x + '">' + x + '</button>').join('') + '</span></div>' + (a.e ? '<small class="doux">À l’entrée : ' + a.e.toLowerCase() + (a.n ? ', ' + esc(a.n) : '') + '</small>' : '') + (v.e && v.e !== 'Bon' || v.n ? '<input data-note maxlength="200" aria-label="Précision, ' + q + '" placeholder="Où exactement ? Rayure, trou, tache…" value="' + esc(v.n || '') + '">' : '') + '</div>' };
  const urls = new Map();
  async function photos() {
    const z = $('#photos'); if (!z) return; const e = st.edl, l = (await PH.tout().catch(() => []) || []).filter(x => x.m === e.mode && x.p === e.piece).sort((a, b) => a.t - b.t); if (!z.isConnected) return;
    $$('button', z).forEach(b => b.remove()); urls.clear(); l.forEach((x, i) => { urls.set(x.id, x); const b = document.createElement('button'); b.type = 'button'; b.dataset.a = 'photo'; b.dataset.v = x.id; b.setAttribute('aria-label', 'Photo ' + (i + 1) + ', ' + e.piece); const im = new Image; im.alt = ''; im.src = x.d; b.append(im); z.insertBefore(b, z.lastElementChild) });
  }
  async function ajoutePapier(p, fs) {
    const i = $('.papier1').dataset.i; let rate = 0; for (const f of fs) try { await PH.met({ id: 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), m: 'dossier', p, t: Date.now(), d: await reduit(f, 1800) }) } catch { rate++ }
    if (rate < fs.length) { (st.prets.dossier ||= {})[p] = 1; delete st.agi.pdf; garde() } if (rate) mot('Cette photo n’a pas pu être ajoutée. Essayez avec une capture d’écran.'); papiers(i);
  }
  async function reduit(f, max = 1400) {
    const u = URL.createObjectURL(f); try { const im = new Image; im.src = u; await im.decode(); const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .76) } finally { URL.revokeObjectURL(u) }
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
  async function enregistre(nom, data, type, fin) {
    if (window.claude?.use) { const d = await Promise.race([window.claude.use('downloads').catch(() => null), new Promise(r => setTimeout(r, 4000, null))]); if (!d) return mot('Le téléchargement ne fonctionne pas dans cette version d’essai.'); try { await d.save({ filename: nom, data }); mot(fin || 'Fichier prêt.'); return true } catch { mot('Rien n’a été enregistré.') } return }
    const u = URL.createObjectURL(new Blob([data], { type })), a = document.createElement('a'); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); mot(fin || 'Le fichier est dans vos téléchargements.'); return true;
  }
  async function copie(t) { try { await navigator.clipboard.writeText(t); mot('Copié.') } catch { feuille('À copier', '<textarea rows="14" readonly aria-label="Texte à copier">' + esc(t) + '</textarea>'); $('#feuille textarea').select() } }
  async function sauvegarde() { enregistre('double-des-cles-' + enTexte(auj()) + '.json', JSON.stringify({ quoi: 'double-des-cles', st, photos: (await PH.tout().catch(() => [])).filter(x => x.m !== 'dossier') }), 'application/json') }
  async function restaure(f) {
    try { const o = JSON.parse(await f.text()); if (o.quoi !== 'double-des-cles' || !o.st) throw 0; await PH.vide(); for (const x of o.photos || []) if (typeof x.d === 'string' && x.d.startsWith('data:image/jpeg;base64,')) await PH.met({ id: String(x.id), m: x.m === 'sortie' ? 'sortie' : 'entree', p: String(x.p), t: +x.t || 0, d: x.d }); st = complete(o.st); garde(); ferme(); rend(); mot('Sauvegarde restaurée.') } catch { mot('Ce fichier n’est pas une sauvegarde de Double des clés.') }
  }

  /* ---- réglages et mentions ---- */
  const NOTICE = '<p>Le bouton bleu indique toujours la prochaine chose à faire. La suite de votre parcours est affichée juste en dessous.</p><p>Vous avez trouvé un logement, signé le bail ou reçu les clés ? Dites-le-nous avec « Ma situation a changé », et nous passons à la suite.</p><p>Vous attendez une réponse ? Mettez l’étape en attente et continuez. Nous ferons le point avec vous à la date choisie.</p><p>« Vos dates » réunit les dates importantes, calculées à partir de la remise des clés. Vous pouvez les ajouter à votre agenda.</p><p>À chaque objectif atteint, une pièce de votre maison est aménagée.</p>';
  function reglages() {
    feuille('Réglages', '<ul class="liste">' + ligne('reponses', '', 'Mes réponses', 'Votre situation, votre logement, votre priorité') + '</ul><form id="f-reglages" style="display:grid;gap:22px"><label class="champ">La date de remise des clés<small>Facultatif. Nous calculons vos autres dates à partir de celle-ci.</small><input type="date" name="date" value="' + esc(st.date || '') + '"></label><fieldset class="persos"><legend>Le personnage de la maison</legend>' + COLOCS.map(([k, n]) => '<label><input type="radio" name="coloc" value="' + k + '"' + (st.coloc === k ? ' checked' : '') + ' aria-label="' + n + '"><img src="colocs/' + k + '.webp" alt="" width="320" height="320" loading="lazy"></label>').join('') + '<label><input type="radio" name="coloc" value=""' + (st.coloc ? '' : ' checked') + '>Personne</label></fieldset><button class="fort">Enregistrer</button></form>' +
      '<details class="plus"><summary>Comment ça marche</summary><div class="bloc2">' + NOTICE + '</div></details><div style="display:grid;gap:8px"><h3>Vos données</h3><p class="doux petit">Elles restent sur cet appareil. Pour les retrouver sur un autre, faites une sauvegarde ici, puis ouvrez-la sur l’autre appareil.</p><div class="boutons"><button class="doux2" type="button" data-a="sauvegarde">Faire une sauvegarde</button><label class="doux2 prendre">Ouvrir une sauvegarde<input type="file" accept=".json,application/json" data-restaure></label></div><button class="lien" type="button" data-a="efface">Tout effacer</button><a href="#mentions" data-a="ferme">Mentions et sources</a></div>');
  }
  const mentions = () => { const s = new Map(); QUESTIONS.forEach(x => x.l && s.set(x.l[1], x.l[0])); SECOURS.forEach(x => x.l && s.set(x.l[1], x.l[0])); [...ESSAIS, ...Object.entries(GUIDES).map(([k, e]) => ({ t: (DEMARCHES[k] || {}).t || 'État des lieux', e }))].forEach(x => x.e.forEach(e => e[1]?.l && s.set(e[1].l[1], x.t + ' : ' + e[1].l[1].split('/')[2].replace('www.', '')))); SOURCES.forEach(([t, u]) => s.set(u, t));
    return '<div class="tete"><div><h1>Mentions et sources</h1></div></div><div class="page"><section><h2>À propos</h2><p>Double des clés est une aide gratuite pour emménager dans un premier logement, en France. Nous avons vérifié les règles le ' + VERIFIE + ' sur des sites officiels, mais elles peuvent changer. En cas de doute ou de désaccord, consultez la page officielle ou l’ADIL de votre département, dont les conseils sont gratuits. Ce service est indépendant des administrations et ne remplace pas l’avis d’un juriste.</p></section><section><h2>Vos données</h2><p>Nous n’envoyons rien, pas même vos questions. Il n’y a ni compte, ni publicité, ni mesure d’audience. Vos réponses, vos documents et vos photos restent dans ce navigateur. Pour les supprimer, touchez « Tout effacer » dans les réglages.</p></section><section><h2>Sources</h2><ul>' + [...s].map(([u, t]) => '<li style="margin:8px 0"><a href="' + u + '" target="_blank" rel="noopener">' + t + '</a></li>').join('') + '</ul></section><section><h2>Polices</h2><p>Gabarito et Figtree, sous licence libre SIL OFL 1.1.</p></section></div>' };

  /* ---- quelle page ---- */
  const PAGES = { appart: ['Mon parcours', maison, 'appart'], bilan: ['Vos réponses', bilan, ''], aides: ['Mes aides', aides, 'aides'], carnet: ['Questions', carnet, 'carnet'], 'a-faire': ['Questions', carnet, 'carnet'], argent: ['Budget', argent, 'carnet'], dates: ['Vos dates', pageDates, 'appart'], 'ou-acheter': ['Où acheter', magasins, 'carnet'], 'au-secours': ['Urgences', secours, 'carnet'], etiquettes: ['Mes étiquettes', etiquettes, 'carnet'], fiche: ['Mes informations', fiche, 'carnet'], 'etat-des-lieux': ['État des lieux', edl, 'carnet'], questions: ['Questions', questionsPage, 'carnet'], mentions: ['Mentions', mentions, ''] };
  let ici = ''; const aller = h => decodeURIComponent(location.hash.slice(1)) === h ? rend(true) : location.hash = h;
  /* sur téléphone, le bouton bleu se voit toujours sans défiler : quand la carte est longue ou l'écran court, c'est la maison qui rapetisse, juste ce qu'il faut */
  let large = innerWidth; function ajuste() {
    const v = $('.vitrine'), b = $('.voie .fort'); if (!v || !b) return; v.style.maxWidth = ''; if (innerWidth > 899) return;
    const trop = b.getBoundingClientRect().bottom + scrollY + 12 - (innerHeight - $('nav').offsetHeight); if (trop > 0) v.style.maxWidth = Math.max(84, v.offsetWidth - trop * (v.offsetWidth + 28) / v.offsetHeight) + 'px';
  }
  addEventListener('resize', () => { if (innerWidth !== large) { large = innerWidth; ajuste() } });
  function rend(force) {
    let p = decodeURIComponent(location.hash.slice(1)), k = ''; if (!st.pret && p.startsWith('q-')) { k = p.slice(2); p = 'bilan' } if (!PAGES[p]) p = 'appart'; const [, f, nav] = PAGES[p], autre = p !== ici || k !== cleQ; ici = p; cleQ = k; aRendre = 0;
    document.body.className = st.pret || p !== 'appart' && p !== 'bilan' ? '' : 'arrivee'; document.documentElement.classList.toggle('nuit', nuit());
    const titre = d => $('summary', d).textContent.replace(/\d+/g, ''), avant = autre ? null : new Map($$('#vue details').map(d => [titre(d), d.open])); $('#vue').innerHTML = typo(f() + (depuis && p !== 'appart' ? '<div class="retour"><button class="fort" type="button" data-a="reprend">Revenir à mon étape</button></div>' : '')); if (avant) $$('#vue details').forEach(d => { const o = avant.get(titre(d)); if (o !== undefined) d.open = o });
    $$('nav a').forEach(a => a.hash === '#' + nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); ajuste();
    if (p === 'etat-des-lieux') { photos(); $$('.onglets [aria-selected=true]').forEach(b => b.parentElement.scrollLeft = b.offsetLeft - 40) } if (autre && force) { scrollTo(0, 0); (p === 'bilan' && ($('.q-titre') || $('.carte h1')) || $('#vue')).focus({ preventScroll: true }) }
  }
  addEventListener('hashchange', () => { ferme(); rend(true) });

  /* ---- les gestes ---- */
  const A = {
    pas(v) { PAS.i = Math.max(0, Math.min(PAS.l.length - 1, PAS.i + +v)); if (PAS.cle) { PAS.i ? st.etape[PAS.cle] = PAS.r[PAS.i] : delete st.etape[PAS.cle]; PAS.touche = 1; garde() } F.scrollTop = 0; PAS.modifie = 0; if (PAS.libre) PAS.libre = {}; $('#pas').innerHTML = unPas(); $('#pas .grand').focus({ preventScroll: true }) },
    async 'copie-ici'(_, b) {
      if (!PAS?.e) return copie(texteDe($('.mtexte', b.parentElement))); const a = PAS.e[PAS.i][1], cle = cleAgi(), x = messageDe(a.m), P = PAS;
      if (!a.copie && partageable()) try { await navigator.share({ text: x }) } catch (e) { if (e.name === 'AbortError') return; await copie(x) } else await copie(x);
      if (!a.copie && PAS === P && $('#pas')) { st.agi[cle] = 1; garde(); repas() }
    },
    agi() { const P = PAS; st.agi[cleAgi()] = 1; P.touche = 1; garde(); setTimeout(() => PAS === P && $('#pas') && repas()) }, va() { depuis = PAS.cle; st.agi[cleAgi()] = 1; if (PAS.i) st.etape[PAS.cle] = PAS.r[PAS.i]; garde(); ferme() },
    reprend() { const id = depuis; depuis = ''; retour = null; if (chose(id)) choisi = id; location.hash = 'appart'; setTimeout(() => ouvreGuide(id, true), 60) }, assez() { PAS.libre.assez = 1; repas() }, modifie() { PAS.modifie = 1; repas() },
    papier: papiers, 'papier-sans'(i) { const l = mesPapiers(); (st.prets.dossier ||= {})[l[i].t] = 0; garde(); papiers(+i + 1) }, 'papier-lettre'(k) { st.agi[k] = 1; garde(); papiers(mesPapiers().findIndex(x => x.lettre === k)) },
    async 'papier-ote'(id) { await PH.ote(id); delete st.agi.pdf; garde(); papiers($('.papier1').dataset.i) },
    async 'dossier-pdf'(_, b) { b.disabled = true; b.textContent = 'Un instant…'; try { const ok = await enregistre('mon-dossier.pdf', pdf(await pagesTimbrees()), 'application/pdf'); if (ok) { st.agi.pdf = 1; garde() } } catch { mot('Le fichier n’a pas pu être créé.') } finDossier() },
    async 'photos-vide'() { for (const x of await photosDe()) await PH.ote(x.id); delete st.prets.dossier; delete st.agi.pdf; garde(); mot('Photos effacées.'); papiers(0) }, rebudget: () => budget(0),
    planche, tag(i) { st.tag = +i; if (+i >= ETIQUETTES.length && !st.faits.fiche) st.faits.fiche = enTexte(auj()); garde(); rend(); scrollTo(0, 0) },
    /* le bilan et les réponses : liste = 1 quand on les revoit toutes, 2 quand on complète celles qui manquent */
    commence() { aller('q-' + (manque()[0]?.k || 'fin')) }, change, reponses, redemande, aide: aideSeule,
    rep(v) {
      const i = v.indexOf(' '), k = v.slice(0, i), r = v.slice(i + 1), L = F.open ? liste : 0; if (!st.pret && !L) { repond(k, r); garde(); const l = questionsB(), n = l[l.findIndex(q => q.k === k) + 1]; return aller('q-' + (n ? n.k : 'fin')) }
      if (k === 'ou' && st.pret && STADES.indexOf(r) < stade() && CHOSES.some(c => (st.faits[c.id] || st.attente[c.id] || st.etape[c.id]) && aRefaire(c, STADES.indexOf(r)))) return recul(r);
      repond(k, r); garde(); if (!L) { ferme(); rend(); return scrollTo(0, 0) } aRendre = 1; if (L === 2) return A.complete(); reponses(); $('[data-v="' + k + '"]', F)?.focus({ preventScroll: true });
    },
    complete() { liste = 2; const m = manque()[0]; m ? redemande(m.k) : ferme() }, 'recul-oui'(v) { avance(v); garde(); ferme(); rend(); scrollTo(0, 0) }, 'passer-q'(k) { st.demande = st.demande.filter(x => x !== k); garde(); rend(); scrollTo(0, 0) }, 'autre-date'() { st.demande = ['date']; garde(); rend(); scrollTo(0, 0) },
    part(id) { st.pret = true; st.visite = enTexte(auj()); garde(); aller('appart'); setTimeout(() => ouvreGuide(id), 80) },
    type: type1, 'type-oui'(k) { const t = TYPES[k]; st.type = t.type; st.meuble = t.meuble; st.sais = true; A.fait('choix') },
    /* un passage de la vraie vie : trouvé, signé, les clés en main */
    passe(v) {
      if (v === 'trouve') { const id = TROUVE.find(k => !st.faits[k] && pourMoi(chose(k))); if (id) return A.fait(id) } if (v === 'signe' && enLocation(soi()) && !st.faits.bail) return A.fait('bail');
      avance(v); if (v === 'habite') { st.demande = []; st.entre = true; if (!st.date || joursAvant() > 0) st.date = enTexte(auj()); st.arrive = '10j'; st.arriveLe = st.date } appris = ''; garde(); rend(); scrollTo(0, 0);
    },
    gamme(v, b) { st.gamme = +v; garde(); if (ici === 'ou-acheter' && !F.open) { rend(); return $('[data-a=gamme][data-v="' + v + '"]').focus({ preventScroll: true }) } if (PAS?.cle) repas(); else achat(b.dataset.k); $('[data-a=gamme][data-v="' + v + '"]', F).focus({ preventScroll: true }) }, achat,
    attend, agenda, relance, repere(id) { st.reperes[id] = 1; st.repereA = Object.keys(st.faits).length; garde(); rend() }, point(id) { PAS = null; feuille(chose(id).t, '<div class="jeu">' + point(chose(id), 'p') + '</div>') }, recu(id) { const f = st.attente[id].fin; if (f) return A.fait(id); delete st.attente[id]; garde(); ouvreGuide(id, true) }, suivant() { st.atteint = null; choisi = appris = ''; garde(); rend(); scrollTo(0, 0) },
    question: ouvreQuestion, ferme, reglages, sauvegarde, sos: ouvreSos, 'edl-fichier': edlFichier, 'edl-copie': () => copie(edlTexte(st.edl.mode)),

    carton: ouvreCarton, joue, lecon: () => lecon('Tout est trouvé'), page(id) { J = { c: chose(id) }; lecon() }, vrai: id => ouvreGuide(id), guide: id => ouvreGuide(id, true), assiste, coloc: touche, tard(id) { st.tard[id] = Date.now(); choisi = appris = ''; garde(); rend(); scrollTo({ top: 0, behavior: 'instant' }) },
    moi(v) { const [id, k, r] = v.split(' '); st.moi[k] = r; if (revu) revu.l = revu.l.filter(x => x !== k); aRendre = 1; garde(); assiste(id) }, remoi(id) { revu = { id, l: ASSISTANT[id].q(soi()).filter(Boolean) }; assiste(id) },
    'lettre-de': ouvreLettre, 'lettre-texte': k => { copie(lettreTexte(k)); ouvreLettre(k, 1) }, 'lettre-fichier'(k) { const L = LETTRES[k]; enregistre('attestation-hebergement.html', '<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' + L.t + '</title><style>body{font:18px/1.7 Georgia,serif;max-width:680px;margin:auto;padding:48px 28px;color:#111}h1{font-size:26px;text-align:center;margin-bottom:48px}p{white-space:pre-line}</style><h1>' + L.t + '</h1><p>' + esc(lettreTexte(k)) + '</p></html>', 'text/html'); ouvreLettre(k, 1) },
    donne() { const { c, vu } = J; if (c.trouve) c.trouve.forEach((x, i) => x[1] && vu.add(i)); else Object.keys(c.defauts).forEach(k => vu.add(k)); rejoue() },
    revise(v) { const l = v ? melange(ouverts(mienne())).slice(0, 3) : revision.slice(1), c = l[0]; if (!c) return ferme(); revision = l; ouvreCarton(c.id); if (l.length === 1) revision = [] },
    fait(id) {
      const c = chose(id), i = butDe(id), avant = i < 0 || (ouvert.id === id ? ouvert.fini : fini(i)); if (!c) return ferme(); ouvert = {};
      st.faits[id] = enTexte(auj()); st.vus[id] ||= st.faits[id]; for (const k of ['etape', 'tard', 'attente']) delete st[k][id]; for (const k of Object.keys(st.agi)) if (k.replace(/^relance-/, '').replace(/\d+$/, '') === id && /\d$/.test(k)) delete st.agi[k]; depuis = choisi = ''; PAS = null;
      if (i < 0) { appris = ''; garde(); ferme(); rend(); return mot('Conseil terminé.') }
      if (TROUVE.includes(id) && stade() < 1) avance('trouve', id !== 'visite'); if (id === 'bail' && stade() < 2) avance('signe');
      const gagne = !avant && fini(i), bout = BUTS.every((_, k) => fini(k)); neuf = new Set(gagne ? BUTS[i].lot : BUTS[i].pose?.[id] || []); appris = c.r && !gagne ? id : ''; vientDe = id; if (gagne && !bout) st.atteint = i;
      garde(); ferme(); ici !== 'appart' ? aller('appart') : rend(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('#mot').textContent = gagne ? '' : 'Étape terminée.';
    },
    defait(id) { delete st.faits[id]; st.atteint = null; if (TROUVE.includes(id) && stade() === 1 || id === 'bail' && stade() === 2) { st.ou = id === 'bail' ? 'trouve' : 'cherche'; st.demande = [] } choisi = id; appris = ''; garde(); ferme(); rend() },
    compte(id) { A.fait(id) },
    'edl-mode'(m) { st.edl.mode = m; garde(); rend() }, 'edl-piece'(p) { st.edl.piece = p; garde(); rend() },
    'edl-bon'() { const e = st.edl, z = (e[e.mode][e.piece] ||= {}); points(e.piece).forEach(q => { if (!z[q]?.e) z[q] = { ...z[q], e: 'Bon' } }); garde(); rend(); mot('Vérifiez tout de même chaque ligne.') },
    'edl-etat'(v, b) { const e = st.edl, d = b.closest('.point'), q = d.dataset.q, z = ((e[e.mode][e.piece] ||= {})[q] ||= {}); if (z.e === v) delete z.e; else z.e = v; garde(); const t = document.createElement('template'); t.innerHTML = pointHTML(e.mode, e.piece, q); const n = t.content.firstChild; d.replaceWith(n); $('[data-v="' + v + '"]', n).focus({ preventScroll: true }); $('#edl-j').style.width = e.pieces.reduce((t, x) => t + points(x).filter(q => val(e.mode, x, q).e).length, 0) / e.pieces.reduce((t, x) => t + points(x).length, 0) * 100 + '%' },
    'edl-plus'() { feuille('Ajouter une pièce', '<form id="f-piece" style="display:grid;gap:14px"><label class="champ">Son nom<input name="n" maxlength="30" required placeholder="Chambre 2, balcon, cave…"></label><button class="fort">Ajouter</button></form>'); $('#f-piece input').focus() },
    'edl-lettre'() { if (!st.edl.oubli.trim()) { mot('Décrivez d’abord le défaut.'); $('[data-oubli]').focus(); return } feuille('Votre lettre', '<textarea id="lettre" rows="16" aria-label="Lettre">' + esc(lettre()) + '</textarea><p class="doux petit">Complétez les noms et les adresses, puis relisez.</p><div class="boutons"><button class="fort" type="button" data-a="lettre-copie">Copier</button></div>') },
    'lettre-copie': () => copie($('#lettre').value),
    photo(id) { const x = urls.get(id); if (x) feuille(esc(x.p), '<img alt="Photo de la pièce" style="width:100%;border-radius:16px;display:block" src="' + x.d + '"><div class="boutons"><button class="doux2" type="button" data-a="photo-ote" data-v="' + id + '">Supprimer cette photo</button></div>', new Date(x.t).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })) },
    async 'photo-ote'(id) { await PH.ote(id); ferme(); photos(); mot('Photo supprimée.') },
    efface() { feuille('Tout effacer ?', '<p>Votre parcours, vos fiches, votre budget et vos photos seront effacés de cet appareil. Vous ne pourrez pas les récupérer.</p><div class="boutons"><button class="doux2" type="button" data-a="ferme">Annuler</button><button class="fort" style="background:var(--rouge-fond)" type="button" data-a="efface-oui">Tout effacer</button></div>') },
    async 'efface-oui'() { await PH.vide().catch(() => { }); st = vide(); choisi = appris = depuis = ''; try { localStorage.removeItem(CLE) } catch { } ferme(); if (location.hash && location.hash !== '#appart') location.hash = 'appart'; else rend() }
  };
  $('#b-reglages').onclick = () => st.pret ? reglages() : mot('Répondez d’abord aux premières questions.');
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) return A[b.dataset.a](b.dataset.v, b); if (e.target.closest('.loupe')) return defaut(e); if (!st.pret) return; const k = e.target.closest('.vitrine [data-o^="c-"]'); if (k) ouvreGuide(k.dataset.o.slice(2)) });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if ('q' in f.dataset) { const q = new FormData(f).get('q').trim(); return q ? pose(q) : mot('Écrivez d’abord votre question.') }
    if (f.id === 'f-infos') { for (const [k, v] of new FormData(f)) if (k === 'date') poseDate(v); else if (LIBRES.includes(k)) PAS.libre[k] = v.trim(); else st.infos[k] = v.trim(); PAS.modifie = 0; garde(); return repas() }
    if (f.id === 'f-budget') { const v = new FormData(f).get('s'); if (!nb(v)) return mot('Écrivez un montant en euros.'); st.argent.salaire = v.trim(); garde(); return budget(1) }
    if (f.id === 'f-date') return A.rep('date ' + new FormData(f).get('d'));
    if (f.id === 'f-reglages') { const d = new FormData(f); poseDate(d.get('date')); st.coloc = d.get('coloc') || ''; garde(); ferme(); rend() }
    if (f.id === 'f-piece') { const n = new FormData(f).get('n').trim(); if (n) { if (!st.edl.pieces.includes(n)) st.edl.pieces.push(n); st.edl.piece = n; garde(); ferme(); rend() } }
  });
  document.addEventListener('change', e => { const t = e.target; if (t.dataset.rappel && t.value && st.attente[t.dataset.rappel]) { st.attente[t.dataset.rappel].r = t.value; garde(); if (ici === 'appart') rend() } if ('photo' in t.dataset && t.files.length) { ajoutePhotos([...t.files]); t.value = '' } if (t.dataset.papier && t.files.length) { ajoutePapier(t.dataset.papier, [...t.files]); t.value = '' } if ('restaure' in t.dataset && t.files[0]) restaure(t.files[0]) });
  document.addEventListener('input', e => {
    const t = e.target, d = t.dataset;
    if (d.e) { st.argent[d.e] = t.value; garde(); if ($('#depot-max')) $('#depot-max').innerHTML = typo('>' + depotDit()).slice(1); if (!$('#solde')) return; $('#solde').innerHTML = soldeHTML(); $('#premier').innerHTML = premierHTML(); $('#suite-argent').innerHTML = suiteArgent(); $('#s-depot').textContent = sousDepot() }
    if (d.t) { if (t.classList.contains('trou')) t.size = taille(t.value, d.t); if (!LIBRES.includes(d.t)) { st.infos[d.t] = t.value; garde() } const v = $('#lettre-vue'); if (v) v.textContent = lettreTexte(v.dataset.l) }
    if (d.f) { st.fiche[d.f] = t.value; garde() } if (d.i) { (st.edl.infos[st.edl.mode] ||= {})[d.i] = t.value; garde() } if ('oubli' in d) { st.edl.oubli = t.value; garde() }
    if ('note' in d) { const x = st.edl; ((x[x.mode][x.piece] ||= {})[t.closest('.point').dataset.q] ||= {}).n = t.value; garde() }
  });
  /* minuit passe, le thème change, un autre onglet écrit : on se remet à jour sans gêner une saisie */
  let jour = enTexte(auj()); const calme = () => !F.open && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && st.pret;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && jour !== enTexte(auj()) && calme()) { jour = enTexte(auj()); revient(); rend() } });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => calme() && rend()); new MutationObserver(() => calme() && rend()).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  addEventListener('storage', e => { if (e.key === CLE && e.newValue) try { st = complete(JSON.parse(e.newValue)); calme() && rend() } catch { } });
  revient(); rend();
  if ('serviceWorker' in navigator && !window.claude && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
