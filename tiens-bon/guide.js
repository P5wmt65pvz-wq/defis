/* Savoir quoi faire, à tout moment : une seule règle à la fois, dans l’ordre de la journée (matin, journée, soir), et comment s’y prendre. Puis « Tes premiers pas », la première semaine.
   Les conseils viennent de contenu.js (ASTUCES), les moments aussi (QUAND). La personne peut changer le moment d’une règle dans « Modifier la règle ». */
const MOMENTS = { matin: 'Ce matin', jour: 'Dans la journée', soir: 'Ce soir' }, ORDRE = Object.keys(MOMENTS);
const momentDe = r => MOMENTS[r.q] ? r.q : (D.origine(r) && QUAND[r.id]) || (r.g === 'laisse' ? 'soir' : 'jour');
const heureDe = () => { const h = D.maintenant().getHours(); return h < 3 || h >= 18 ? 'soir' : h < 12 ? 'matin' : 'jour' };
let MOMENT = heureDe();

/* ---------- la journée, dans l’ordre ---------- */
/* E.vu.tard : ce que la personne a remis à plus tard aujourd’hui ; E.vu.avance : le jour où elle a voulu valider le soir avant l’heure */
const remis = c => (E.vu.tard && E.vu.tard.c === c ? E.vu.tard.l : []);
const presque = c => E.vu.avance === c ? 'soir' : heureDe();
function pasDuJour(c, x) {
  const R = x.L.filter(y => y.due || y.ok).map(y => ({ k: 'r' + y.r.id, g: 'r', ok: y.ok, m: momentDe(y.r), y })), F = defisDuJour(c).map(o => ({ k: o.g + (o.i || ''), g: o.g, ok: o.ok, m: 'jour', o }));
  return ORDRE.flatMap(m => [...R, ...F].filter(p => p.m === m));
}
const DEMANDE = { dodo: 'La nuit dernière, as-tu dormi 8 heures ?', couche: 'Hier soir, étais-tu au lit avant 23 h ?' };
/* le même conseil toute la journée, un autre le lendemain */
const comment = (r, c) => { const l = D.origine(r) && ASTUCES[r.id]; return l ? l[(D.ecart('2026-01-01', c) + 1) % l.length] : r.s || 'Prends le temps qu’il te faut.' };
/* où on en est : { t, d, p, c, b: [action, texte, picto], l: [action, texte] } */
function etape(c, x) {
  if (x.pause) return { k: 'pause', h: 'En pause', t: 'Ta semaine est en pause.', d: 'Ta série est conservée.', p: 'pause', c: '#AFCDFB', b: ['pause', 'Reprendre la semaine'] };
  const L = pasDuJour(c, x), i = ORDRE.indexOf(presque(c)), T = remis(c), reste = L.filter(p => !p.ok && !(x.tenu && p.g === 'r')), la = reste.filter(p => ORDRE.indexOf(p.m) <= i), p = la.find(p => !T.includes(p.k)), n = E.cartes.paquets, paquet = n ? ['ouvrir', n > 1 ? 'Ouvrir tes ' + n + ' paquets' : 'Ouvrir ton paquet'] : null;
  if (p && p.g === 'r') { const r = p.y.r, evite = r.g === 'laisse', q = D.origine(r) && DEMANDE[r.id]; return { k: p.k, i: r.id, h: evite || q ? 'À valider' : 'À faire maintenant', t: r.n, d: q || (evite ? 'As-tu respecté cette règle aujourd’hui ?' : comment(r, c)), p: r.p, c: r.c, b: ['fait', evite || q ? 'Oui' : 'C’est fait', 'check-fat'], l: ['tard', evite || q ? 'Pas cette fois' : 'Plus tard'] } }
  if (p) return { k: p.k, h: 'À faire maintenant', t: p.o.n, d: (p.g === 'p' ? 'Défi des 365 pompes. ' : 'Défi de 30 jours. ') + p.o.s, p: p.o.p, c: p.o.c, b: [p.g === 'p' ? 'pompes' : `defi" data-i="${p.o.i}`, 'Commencer', 'play'], l: ['tard', 'Plus tard'] };
  if (x.tenu) return { k: 'fini', h: 'Journée réussie', t: finDeJour(x, c), d: 'Reviens demain pour la suite.', p: 'check-fat', c: '#7FE0B0', b: paquet || ['partage" data-t="jour', 'Partager ma journée', 'export'], l: paquet ? ['partage" data-t="jour', 'Partager ma journée'] : null };
  const soir = reste.filter(p => ORDRE.indexOf(p.m) > i), cote = la.length;
  if (soir.length) return { k: 'attend', h: 'C’est tout pour l’instant', t: soir.some(p => p.m === 'jour') ? 'La suite dans la journée.' : 'Rendez-vous ce soir.', d: (soir.length > 1 ? 'Il te restera ' + soir.length + ' règles à valider.' : 'Il te restera une règle à valider.') + (cote ? ' ' + (cote > 1 ? cote + ' autres sont' : 'Une autre est') + ' à reprendre quand tu veux.' : ''), p: 'moon-stars', c: '#AFCDFB', b: paquet || (cote ? ['reprends', 'Reprendre maintenant', 'play'] : null), l: ['avance-soir', 'Valider la suite'] };
  if (cote) return { k: 'cote', h: i === 2 ? 'Fin de la journée' : 'C’est tout pour l’instant', t: x.n + ' sur ' + x.total + ' aujourd’hui.', d: i === 2 ? 'Demain, tu repars avec une nouvelle page.' : 'Tu as remis ' + s_(cote, 'règle') + ' à plus tard.', p: 'moon', c: '#AFCDFB', b: ['reprends', cote > 1 ? 'Reprendre ces ' + cote + ' règles' : 'Reprendre cette règle', 'play'], l: paquet };
  return { k: 'libre', h: 'Jour de repos', t: 'Aucune règle prévue aujourd’hui.', d: 'Reviens demain pour la suite.', p: 'leaf', c: '#9BE3A8', b: paquet };
}
const finDeJour = (x, c) => { const s = D.bilan(E, c), S = E.saison; return !S.sansfin && D.numero(S, c) === S.duree ? 'Tes ' + S.duree + ' jours sont terminés. Bravo !' : s.serie > 1 ? s.serie + ' jours de suite' + (s.serie === s.record && s.serie > 3 ? ', ta meilleure série.' : '.') : 'Bravo, tu as terminé ta journée.' };
let DERNIER = '';
function carteGuide(c, x) {
  const e = etape(c, x), L = pasDuJour(c, x), n = L.filter(p => p.ok).length, neuf = DERNIER && DERNIER !== e.k; DERNIER = e.k; const bouton = ([a, t, p], cl) => `<button type="button" class="${cl}" data-a="${a}">${p && cl === 'gros' ? P(p) : ''}${t}</button>`;
  return `<div class="etape${neuf ? ' neuf' : ''}" id="etape" data-k="${esc(e.k)}"${e.i ? ` data-i="${esc(e.i)}"` : ''} style="--c:${e.c}">${L.length && !x.pause ? `<div class="fil-j" role="img" aria-label="${n} sur ${L.length} aujourd’hui"><ol aria-hidden="true">${L.map(p => `<li class="${p.ok ? 'ok' : p.k === e.k ? 'ici' : ''}">${p.ok ? bille(E.bille) : ''}</li>`).join('')}</ol><b aria-hidden="true">${n} sur ${L.length}</b></div>` : ''}<div class="quoi"><i class="sceau">${P(e.p)}</i><div><small>${e.h}</small><h2>${esc(e.t)}</h2></div></div><p>${esc(e.d)}</p>${e.b || e.l ? `<div class="agir">${e.b ? bouton(e.b, 'gros') : ''}${e.l ? bouton(e.l, 'lien') : ''}</div>` : ''}</div>`;
}
const redit = () => { const c = D.auj(), z = $('#bj'); if (!z || !enCours(c)) return; const la = z.contains(document.activeElement); z.innerHTML = blocJour(c, D.jour(E, c)); COUR.mini(); if (la) { const b = $('.agir button', z); if (b) b.focus({ preventScroll: true }) } };
A.fait = b => { const z = $('#etape'), i = z.dataset.i, c = D.auj(), r = $('.sceau', z).getBoundingClientRect(); pouf(r.x + r.width / 2, r.y + r.height / 2, getComputedStyle(z).getPropertyValue('--c')); SON.pose(faites()); vibre(24); POSE.r({ g: 'r', i, j: c }, true, z); const s = $('#etape .agir button'); if (s) s.focus({ preventScroll: true }) };
A.tard = () => { const c = D.auj(), k = $('#etape').dataset.k; E.vu.tard = { c, l: [...remis(c), k] }; garde(); vibre(6); redit() };
A.reprends = () => { E.vu.tard = null; garde(); redit() };
A['avance-soir'] = () => { E.vu.avance = D.auj(); garde(); redit() };
/* ce que dit la bande du haut, quand on descend dans la page */
const enBref = () => { const c = D.auj(), z = $('#etape'); return z && enCours(c) ? $('h2', z).textContent : '' };

/* ---------- tes premiers pas : une découverte à la fois, à la place des cinq cartes ---------- */
function premiersPas(c) {
  const S = E.saison, n = enCours(c) ? D.numero(S, c) : 99; if (n > 10 || E.vu.pasFini || E.archives.length) return '';
  const L = [
    ['regle', 'Valider ta première règle', 'Elle t’attend en haut de la page.', 'check-fat', 'haut', 'Voir ma règle', Object.values(E.jours).some(j => Object.keys(j).length)],
    ['paquet', 'Ouvrir ton premier paquet', 'Chaque journée réussie t’en donne un nouveau.', 'gift', 'ouvrir', 'Ouvrir le paquet', E.cartes.ouverts > 0 || !E.cartes.paquets],
    ['rappel', 'Choisir un rappel', 'Il sonne le soir, seulement s’il te reste des règles.', 'bell', 'mon-rappel', 'Régler le rappel', !!E.rappel],
    ['photo', 'Prendre ta photo du jour 1', 'Tu la compareras à celle du dernier jour.', 'camera', 'photo', 'Prendre la photo', Object.keys(E.photos).length > 0],
    ['ami', 'Inviter un ami', 'Vos billes tombent dans le même bocal.', 'users', 'invite" data-t="duo', 'Inviter un ami', Object.values(E.amis.liste).some(a => !a.parti)],
    ['defi', 'Essayer un défi de 30 jours', 'Un exercice par jour, avec douze défis au choix.', 'trophy', 'defis', 'Voir les défis', !!E.pompes || Object.keys(E.defis).length > 0]
  ].map(([k, t, d, p, a, b, f]) => ({ k, t, d, p, a, b, f: f || !!E.vu['pp' + k] })), faits = L.filter(p => p.f).length, ici = L.find(p => !p.f && p.k !== 'regle'); if (!ici) return '';
  return `<section class="groupe large pas-1" id="premiers"><h2>Tes premiers pas <small>${faits} sur ${L.length}</small></h2><ol class="bloc">${L.map(p => p === ici ? `<li class="ici"><i class="sceau">${P(p.p)}</i><div><b>${p.t}</b><p>${p.d}</p><button type="button" class="gros" data-a="${p.a}">${p.b}</button><button type="button" class="lien" data-a="passe-pas" data-k="${p.k}">Passer</button></div></li>` : `<li class="${p.f ? 'ok' : ''}"><i class="sceau">${P(p.f ? 'check-fat' : p.p)}</i><b>${p.t}</b></li>`).join('')}</ol><button type="button" class="lien centre" data-a="tout-voir">Tout afficher</button></section>`;
}
const refaitPas = () => { const z = $('#premiers'), c = D.auj(); if (!z) return; const t = document.createElement('div'); t.innerHTML = premiersPas(c) || aCote(c); z.replaceWith(...t.childNodes); defileDefis() };
A['passe-pas'] = b => { E.vu['pp' + b.dataset.k] = 1; garde(); refaitPas() };
A['tout-voir'] = () => { E.vu.pasFini = 1; garde(); refaitPas() };
A['mon-rappel'] = () => { va('reglages'); const z = $('#g-rappel'); if (z) z.scrollIntoView({ block: 'start' }) };
A.haut = () => { scrollTo({ top: 0, behavior: CALME ? 'auto' : 'smooth' }); const b = $('#etape .gros'); if (b) b.focus({ preventScroll: true }) };
