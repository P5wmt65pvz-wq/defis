/* La mémoire du téléphone, et les gestes communs : tenir le doigt, feuilles, plein écran, sons, billes. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* « veux-tu » ne se coupe jamais en deux au bout d’une ligne */
const uni = h => h.replace(/[^\s<>]+-tu(?=\s|$)/g, '<span class="uni">$&</span>');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const CALME = matchMedia('(prefers-reduced-motion: reduce)').matches, attends = ms => new Promise(r => setTimeout(r, CALME ? Math.min(ms, 30) : ms));
const s_ = (n, un, des) => n + ' ' + (n < 2 ? un : des || un + 's'), nb = n => Number(n).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');
/* un « ? » ou un « : » ne part jamais seul à la ligne : son espace devient insécable, partout, dès qu’un texte arrive dans la page */
const lie = t => t.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/(\d) (?=[a-zà-ÿ%€])/g, '$1\u00a0'), lieTout = n => { if (n.nodeType === 3) { const t = lie(n.data); if (t !== n.data) n.data = t } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.nodeName)) n.childNodes.forEach(lieTout) };
new MutationObserver(L => { for (const m of L) m.type === 'characterData' ? lieTout(m.target) : m.addedNodes.forEach(lieTout) }).observe(document.body, { childList: true, subtree: true, characterData: true }); lieTout(document.body);
const deQui = n => (/^[aeiouyhàâéèêëîïôöûùü]/i.test(n) ? 'd’' : 'de ') + n;

/* ---------- la mémoire ---------- */
const CLE = window.CLE_ESSAI || 'tiens-bon.v1', BASE = window.CLE_ESSAI ? 'tiens-bon.essai' : 'tiens-bon';
const VIDE = () => ({ v: 1, prenom: '', perso: 'panda', ton: 'doux', heure: '21:00', matin: '', rappel: '', bille: 'coccinelle', sons: 1, vibre: 1, saison: null, jours: {}, pauses: {}, archives: [], pompes: null, defis: {}, cartes: { eclats: 0, paquets: 0, ouverts: 0, garantie: 0, album: {}, neuves: {}, vitrine: [], gagnes: {} }, photos: {}, amis: { id: '', liste: {}, groupes: {} }, vu: {} });
const complete = x => { const b = VIDE(); if (!x || typeof x !== 'object' || x.v !== 1) return b; const o = Object.assign(b, x); o.cartes = Object.assign(VIDE().cartes, x.cartes); o.amis = Object.assign(VIDE().amis, x.amis); return o };
let E = VIDE(), MUETTE = false; try { E = complete(JSON.parse((localStorage.getItem(CLE) || 'null').replace(/#C9B8FF/gi, '#AFCDFB'))) /* les règles gardent leur couleur : l’ancien lilas devient bleu (29/12/2026) */ } catch { MUETTE = true }
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); MUETTE = false } catch { if (!MUETTE) dis('Ton navigateur ne peut pas garder tes données. Quitte la navigation privée pour continuer.'); MUETTE = true } if (typeof RAPPEL !== 'undefined') RAPPEL.suit(); pastille() };
/* Safari efface les données d’un site resté sept jours sans visite, sauf s’il est sur l’écran d’accueil (webkit.org/blog/10218). Ailleurs, le navigateur les garde si on le lui demande. */
const fragile = () => !window.ESSAI && !installee() && (IOS || /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent));
const protege = () => { try { if (navigator.storage && navigator.storage.persist && !/firefox/i.test(navigator.userAgent)) navigator.storage.persist().catch(() => 0) } catch { } }; /* Firefox poserait une question : on ne la déclenche pas sans prévenir */
/* le nombre de règles qui restent, sur l’icône de l’appli installée (sur iPhone : si les notifications sont acceptées) */
const pastille = () => { if (!navigator.setAppBadge || window.ESSAI) return; try { const c = D.auj(), x = enCours(c) ? D.jour(E, c) : null, n = x && !x.pause && !x.libre ? Math.max(0, x.seuil - x.n) : 0; (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => { }) } catch { } };
/* à quelle heure chaque règle est validée : sert aux graphiques du parcours */
const quand = (c, id) => { const d = D.maintenant(), H = E.h = E.h || {}; if (c === D.auj()) (H[c] = H[c] || {})[id] = d.getHours() * 60 + d.getMinutes() };
const IMG = (() => { /* les photos du jour, dans une petite base à part */
  let b; const ouvre = () => b || (b = new Promise((ok, ko) => { const r = indexedDB.open(BASE, 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error) })), fait = (m, f) => ouvre().then(d => new Promise((ok, ko) => { const t = d.transaction('photos', m), r = f(t.objectStore('photos')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ko(t.error) }));
  return { met: (j, x) => fait('readwrite', s => s.put(x, j)), lit: j => fait('readonly', s => s.get(j)), ote: j => fait('readwrite', s => s.delete(j)), vide: () => fait('readwrite', s => s.clear()) };
})();

/* ---------- dire quelque chose ---------- */
/* geste : [« Annuler », ce qu’on fait] */
const TOAST = $('#toast'); let tDis; function dis(t, ms = 2600, geste) { const e = TOAST, f = $('#feuille'); (f && f.open ? f : document.body).append(e); e.textContent = t; e.classList.toggle('agit', !!geste); if (geste) { const b = document.createElement('button'); b.type = 'button'; b.textContent = geste[0]; b.onclick = () => { e.classList.remove('la', 'agit'); vibre(8); geste[1]() }; e.append(b) } /* une feuille qui monte jusqu’en haut ne laisse pas de place au-dessus : le message se pose alors juste au-dessus de ses boutons */ const la = f && f.open, dd = la && f.getBoundingClientRect().top < 96; e.classList.toggle('dedans', !!dd); if (dd) e.style.setProperty('--pied', ($('.f-pied', f) || { offsetHeight: 0 }).offsetHeight + 'px'); const co = $('#coBulle'); if (co) co.classList.remove('on'); void e.offsetWidth; e.classList.add('la'); clearTimeout(tDis); tDis = setTimeout(() => e.classList.remove('la', 'agit'), Math.max(ms, 1200 + t.length * 48)) }
/* ---------- le retour sous le doigt : tout ce qui se touche répond. Les moments qui comptent ont leur propre rythme (vibre([…])), le reste un petit coup bref ---------- */
const HAPT = { der: -1, iphone: !navigator.vibrate && /iPhone|iPod/.test(navigator.userAgent) && 'switch' in HTMLInputElement.prototype }; HAPT.la = !!navigator.vibrate || HAPT.iphone;
const vibre = m => { if (!E.vibre) return; HAPT.der = performance.now(); if (navigator.vibrate) try { navigator.vibrate(typeof m === 'number' ? Math.max(12, m) : m) } catch { } };
{ /* un bouton qui n’a rien demandé lui-même vibre quand même : on regarde après son action. Ceux qu’on tient ou qu’on glisse gèrent le leur. */
  const TOUT = 'button,a[href],label,#craies img', SEULS = '.regle,.empreinte,.paquet,.poignee,#coBtn'; let t0 = 0;
  addEventListener('click', () => { t0 = performance.now() }, true);
  addEventListener('click', e => { const b = e.isTrusted && e.target.closest && e.target.closest(TOUT); if (b && HAPT.der < t0 && !b.closest(SEULS)) vibre(12) });
}
/* iPhone : Safari n’a pas de vibration. Seul un vrai toucher sur un interrupteur de la page (input switch) en donne une : chaque bouton porte donc une étiquette invisible reliée à un interrupteur caché. Un seul coup par toucher, rien pendant qu’on tient ou qu’on glisse. */
HAPT.pose = () => { if (!HAPT.iphone) return; const oui = !!E.vibre; document.documentElement.classList.toggle('hapt', oui); if (oui) for (const b of document.querySelectorAll('button')) if (!b.matches('.empreinte,.paquet,.poignee') && !b.querySelector(':scope>.hap')) { const l = document.createElement('label'), i = document.createElement('input'); l.className = 'hap'; l.setAttribute('aria-hidden', 'true'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; i.addEventListener('click', e => e.stopPropagation()); l.append(i); b.append(l) } };
if (HAPT.iphone) {
  new MutationObserver(HAPT.pose).observe(document.body, { childList: true, subtree: true }); HAPT.pose();
  /* le bouton a pu disparaître pendant son action (page redessinée) : l’étiquette reste le temps que Safari la relie à l’interrupteur */
  addEventListener('click', e => { const l = e.isTrusted && e.target.closest && e.target.closest('.hap'); if (!l || (l.isConnected && l.getClientRects().length)) return; l.classList.add('reste'); ($('#feuille').open ? $('#feuille') : document.body).append(l); l.getBoundingClientRect(); setTimeout(() => l.remove(), 500) });
}

/* ---------- les sons : marimba, kalimba, harpe, clochettes, tous dans la même gamme, doucement ---------- */
const SON = (() => { /* de vrais instruments, rangés bout à bout dans sons.flac (voir sons.js) ; chaque geste en a plusieurs, un peu différents à chaque fois */
  let a, sortie, tout = null, charge = null, monte = [], dernier = 0, rang = 0, quand = -1e9; const vus = {};
  const ctx = () => { if (!E.sons || document.hidden) return null; try { if (!a) { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient' } catch { } a = new (window.AudioContext || window.webkitAudioContext)(); sortie = a.createGain(); sortie.gain.value = .8; const k = a.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; sortie.connect(k).connect(a.destination) } if (a.state !== 'running') a.resume(); prend(); return a } catch { return null } };
  const prend = () => charge = charge || fetch('sons.flac').then(r => r.arrayBuffer()).then(b => new Promise((ok, non) => a.decodeAudioData(b, ok, non))).then(b => { tout = b }).catch(() => { charge = null });
  /* v : volume ; h : hauteur ; r : retard ; d : jeu autour de la hauteur */
  const joue = (nom, { v = 1, h = 1, r = 0, d = 0, boucle = false, n = null } = {}) => { const c = ctx(); if (!c) return null; if (!tout) { if (!boucle) { const t0 = performance.now(); prend().then(() => { if (tout && performance.now() - t0 < 220) joue(nom, { v, h, r, d, n }) }) } return null } const L = SONS[nom]; let i = n ?? Math.floor(Math.random() * L.length); if (n === null && L.length > 1 && i === vus[nom]) i = (i + 1) % L.length; vus[nom] = i; const [de, dur] = L[i], s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + r; s.buffer = tout; s.playbackRate.value = h * (1 + (Math.random() * 2 - 1) * d); g.gain.value = v * (.9 + Math.random() * .2); s.connect(g).connect(sortie); if (boucle) { s.loop = true; s.loopStart = de; s.loopEnd = de + dur; s.start(t, de) } else s.start(t, de, dur); return { s, g, t } };
  addEventListener('pointerdown', () => { if (E.sons) ctx() }, { passive: true });
  return {
    joue, pret: () => prend().then(() => !!tout),
    /* la bille qui grossit sous le doigt : des notes qui montent, tout bas, jusqu'à la fin du geste ; on relâche, elles s'arrêtent */
    roule(ms = 560, de = 0) { SON.stop(); const N = SONS.monte.length; for (let i = Math.floor(de * N); i < N; i++) { const x = joue('monte', { n: i, r: Math.max(0, (i / N - de) * ms / 1000), v: .55 + .45 * i / N }); if (!x) return; monte.push(x) } },
    stop() { if (!a) return; const t = a.currentTime; for (const x of monte) if (x.t > t) try { x.s.stop() } catch { } monte = [] },
    /* valider : deux notes qui montent. n = combien sont déjà faites aujourd'hui ; sans n, chaque réussite proche de la précédente joue le degré suivant */
    clic: () => joue('clic'), pose(n) { const t = performance.now(), N = SONS.pose.length; rang = Number.isFinite(n) ? n : t - quand < 9e3 ? rang + 1 : 0; quand = t; joue('pose', { n: rang < N ? rang : N - 1 - (rang - N) % 2 }) },
    /* deux billes se touchent dans le bocal : une boîte à musique, plus grave si la bille est grosse, plus forte si elle va vite */
    tinte(force = .5, r = 12) { if (!a || a.state !== 'running') return; const t = a.currentTime; if (t - dernier < .06) return; dernier = t; const N = SONS.tinte.length; joue('tinte', { v: .06 + .6 * Math.min(1, force) ** 1.7, n: Math.max(0, Math.min(N - 1, Math.round((16 - r) / 11 * (N - 1) + (Math.random() - .5) * 3))) }) },
    /* le sachet : du papier et une note de harpe à chaque pas du doigt, de plus en plus haut, puis l’ouverture */
    dechire: (k = 0) => joue('dechire', { v: .75 + .25 * k, n: Math.min(SONS.dechire.length - 1, Math.floor(k * SONS.dechire.length)) }), ouvre: () => joue('ouvre'),
    retourne: () => joue('retourne'), suivante: () => joue('suivante'), attente: () => joue('attente', { d: 0 }),
    carte(r = 0) { joue('retourne'); if (r > 1) joue('rare', { n: Math.min(3, r - 2), r: .16, d: 0 }) },
    fete: () => joue('fete', { d: 0, r: .06 })
  };
})();

/* ---------- une journée = une bille : entière si tout est tenu, petite si c’est en partie ---------- */
const { BILLES, billeDe } = MONDE, PEINTES = {};
/* chaque motif n’est peint qu’une fois, puis sert d’image partout (--b-coccinelle…) */
function teinte(id) { const b = billeDe(id); if (!PEINTES[b.id]) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 104; g.translate(52, 52); MONDE.motif(g, b, 50); MONDE.lumiere(g, b, 50); PEINTES[b.id] = 1; document.documentElement.style.setProperty('--b-' + b.id, `url(${c.toDataURL()})`) } return `var(--b-${b.id})` }
const bille = (id, cl = '', k = 1) => `<i class="bj ${cl}" style="--m:${teinte(id)}${k < 1 ? `;--k:${k.toFixed(2)}` : ''}" aria-hidden="true"></i>`;
/* x = un jour lu par D.jour ; o = { futur, ici, id : la bille de quelqu’un d’autre } */
const billeJour = (x, o = {}) => { const p = x.tenu ? 1 : Math.min(.86, x.part || 0), c = o.futur ? 'futur' : x.pause ? 'pause' : x.libre ? 'libre' : p >= 1 ? 'tenu' : p > .02 ? 'part' : 'rate'; return bille(o.id || E.bille, c + (o.ici ? ' ici' : ''), p < 1 ? .34 + p * .5 : 1) };
const persoImg = (id, h = '', t = 0) => 'persos/' + (MONDE.persoSur(id)) + (t ? '-c' + t : '') + (h ? '-' + h : '') + '.webp', perso = (id, h = '', cl = '') => `<img class="perso ${cl}" src="${persoImg(id, h)}" alt="" draggable="false">`;

/* ---------- feuilles du bas et plein écran ; le bouton Retour du téléphone les ferme ---------- */
const COUCHES = [], HIST = !window.ESSAI; let cran = HIST && !!(history.state && history.state.tb); /* une seule entrée d’avance dans l’historique, remise en place tant qu’une couche reste ouverte */
const accroche = () => { if (HIST && !cran) try { history.pushState({ tb: 1 }, ''); cran = true } catch { } }, empile = f => { COUCHES.push(f); accroche() }, depile = f => { const i = COUCHES.lastIndexOf(f); if (i >= 0) COUCHES.splice(i, 1) };
addEventListener('popstate', () => { if (!HIST) return; cran = !!(history.state && history.state.tb); if (cran) return; const f = COUCHES.pop(); if (!f) return history.back(); f(true); if (COUCHES.length) accroche() });
let finFeuille = null;
function feuille(titre, corps, pied = '', apres) {
  const f = $('#feuille'), mot = f.contains(TOAST); finFeuille = null; f.innerHTML = `<div class="f-tete"><h2 tabindex="-1">${uni(titre)}</h2><button class="rond" data-a="ferme" aria-label="Fermer">${P('x')}</button></div><div class="f-corps">${corps}</div><div class="f-pied">${pied}</div>`; if (mot) f.append(TOAST); f.style.transform = '';
  if (!f.open) { f.showModal(); document.body.classList.add('bloque'); empile(fermeFeuille) } finFeuille = apres || null; f.setAttribute('aria-label', f.querySelector('h2').textContent); $('.f-tete h2', f).focus({ preventScroll: true }); return f;
}
/* une flèche en haut à gauche, quand la feuille vient d’une autre feuille */
const retourF = (f, quoi) => { const t = $('.f-tete', f); t.classList.add('avec-r'); t.insertAdjacentHTML('afterbegin', `<button type="button" class="rond" id="av" aria-label="Revenir en arrière">${P('caret-left')}</button>`); $('#av', f).onclick = quoi; return f };
function fermeFeuille(parRetour) { const f = $('#feuille'); if (!f.open) return; document.body.append(TOAST); f.close(); if ($('#plein').hidden) document.body.classList.remove('bloque'); if (parRetour !== true) depile(fermeFeuille); const g = finFeuille; finFeuille = null; if (g) g() }
$('#feuille').addEventListener('cancel', e => { e.preventDefault(); fermeFeuille() });
$('#feuille').addEventListener('click', e => { if (e.target === e.currentTarget) fermeFeuille() });
{ /* on ferme aussi la feuille en la tirant vers le bas par le titre */
  let t = null; const f = $('#feuille'); f.addEventListener('pointerdown', e => { if (e.target.closest('.f-tete') && !e.target.closest('button') && innerWidth < 960) { t = { y: e.clientY, t: e.timeStamp }; f.setPointerCapture(e.pointerId); f.style.transition = 'none' } });
  f.addEventListener('pointermove', e => { if (t) f.style.transform = `translateY(${Math.max(0, e.clientY - t.y)}px)` }); const lache = e => { if (!t) return; const d = e.clientY - t.y, v = d / Math.max(1, e.timeStamp - t.t); t = null; f.style.transition = ''; f.style.transform = ''; if (d > 120 || (d > 30 && v > .5)) { vibre(12); fermeFeuille() } }; f.addEventListener('pointerup', lache); f.addEventListener('pointercancel', lache);
}
let finPlein = null;
function plein(html, classe = '', o = {}) { const p = $('#plein'), neuf = p.hidden; if (finPlein) { const g = finPlein; finPlein = null; g() } p.className = classe; p.innerHTML = '<div class="col">' + html + '</div>'; p.hidden = false; document.body.classList.add('bloque'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', o.nom || 'Stay Cold'); $('#appli').inert = true; PLEIN.retour = o.retour || null; if (neuf) empile(p.retour = r => { if (!PLEIN.retour) return fermePlein(r); if (r === true) empile(p.retour); PLEIN.retour() }); const h = $('h1,h2', p); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } return $('.col', p) }
const PLEIN = { retour: null };
function fermePlein(parRetour) { const p = $('#plein'); if (p.hidden) return; if (finPlein) { const g = finPlein; finPlein = null; g() } p.hidden = true; p.innerHTML = ''; $('#appli').inert = false; document.body.classList.remove('bloque'); PLEIN.retour = null; if (parRetour !== true) depile(p.retour) }
/* une question courte, avant un geste qu’on ne peut pas défaire */
/* grave : ce qui est effacé ne revient pas, le bouton est rouge */
const demande = (t, d, oui, grave, non = 'Annuler') => new Promise(ok => { let r = false; feuille(esc(t), `<p>${esc(d)}</p>`, `<button class="gros${grave ? ' grave' : ''}" id="oui">${esc(oui)}</button><button class="lien centre" data-a="ferme">${esc(non)}</button>`, () => ok(r)); $('#oui').onclick = () => { r = true; fermeFeuille() } });

/* ---------- le geste : poser le doigt et tenir ; la bille grossit dans le creux ---------- */
const TENUE = 560, MAINS = new Map(), POSE = {}; /* POSE[type](données, vrai/faux, bouton) */
const faites = () => { try { return E.saison ? D.jour(E, D.auj()).n : 0 } catch { return 0 } }; /* combien de règles déjà validées aujourd'hui : la note monte avec elles */
const doux = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
function pose(b, ok, x, y) { const r = b.getBoundingClientRect(), z = $('.sceau', b).getBoundingClientRect(); b.classList.remove('tient', 'lache'); b.classList.toggle('ok', ok); b.setAttribute('aria-pressed', ok); b.style.removeProperty('--p'); if (ok) { b.classList.add('pose'); setTimeout(() => b.classList.remove('pose'), 520); pouf(z.x + z.width / 2, z.y + z.height / 2, getComputedStyle(b).getPropertyValue('--c')); SON.pose(faites()); vibre(24) } else vibre(12); if (r) POSE[b.dataset.g](b.dataset, ok, b) }
function lache(id, tap) { const m = MAINS.get(id); if (!m) return; MAINS.delete(id); SON.stop(); const b = m.b; b.classList.remove('tient'); b.classList.add('lache'); b.style.removeProperty('--p'); setTimeout(() => b.classList.remove('lache'), 430); if (tap && performance.now() - m.t < 330) { if (b.dataset.tape) A[b.dataset.tape](b); else indice(b) } }
function indice(b) { b.classList.remove('indice'); void b.offsetWidth; b.classList.add('indice'); vibre([12, 70, 12]); setTimeout(() => b.classList.remove('indice'), 1500); dis(b.classList.contains('ok') ? 'Garde le doigt appuyé pour annuler.' : 'Garde le doigt appuyé un peu plus longtemps.') }
function appuie(b, e) {
  const ok = b.classList.contains('ok'), m = { b, x: e.clientX, y: e.clientY, t: performance.now() }; MAINS.set(e.pointerId, m); b.classList.remove('lache', 'pose', 'indice'); let parti = 0;
  const pas = t => { if (MAINS.get(e.pointerId) !== m) return; const k = Math.max(0, Math.min(1, (t - m.t - 70) / TENUE)); if (k > 0 && !parti) { parti = 1; b.classList.add('tient'); vibre(12); if (!ok) SON.roule() } const v = doux(k); if (parti) b.style.setProperty('--p', ok ? 1 - v : v); if (k >= 1) { MAINS.delete(e.pointerId); SON.stop(); pose(b, !ok) } else requestAnimationFrame(pas) }; requestAnimationFrame(pas);
}
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.regle[data-g]'); if (b && !b.disabled && !e.button) appuie(b, e) });
addEventListener('pointermove', e => { const m = MAINS.get(e.pointerId); if (m && Math.hypot(e.clientX - m.x, e.clientY - m.y) > 14) lache(e.pointerId) }, { passive: true });
addEventListener('pointerup', e => lache(e.pointerId, true)); addEventListener('pointercancel', e => lache(e.pointerId)); addEventListener('blur', () => [...MAINS.keys()].forEach(k => lache(k)));
document.addEventListener('contextmenu', e => { if (e.target.closest('.regle,.empreinte,.paquet,.c3d,.signe,.bocal,#coBtn')) e.preventDefault() });
document.addEventListener('dragstart', e => e.preventDefault());
/* quelques éclats de peinture autour du creux */
function pouf(x, y, c, n = 10) { if (CALME) return; for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = i / n * 6.28 + Math.random() * .5, d = 26 + Math.random() * 26, t = 5 + Math.random() * 6; e.className = 'eclat'; e.style.cssText = `left:${x}px;top:${y}px;width:${t}px;height:${t}px;background:${i % 3 ? c : '#FFF9EA'}`; ($('#feuille').open ? $('#feuille') : document.body).append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px))`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.15}px),calc(-50% + ${Math.sin(a) * d * 1.15 + 6}px)) scale(.2)`, opacity: 0 }], { duration: 420 + Math.random() * 160, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => e.remove() } }

/* ---------- partager, enregistrer ---------- */
function enregistre(blob, nom) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000) }
async function copie(t) { try { await navigator.clipboard.writeText(t); return true } catch { const z = document.createElement('textarea'); z.value = t; z.style.cssText = 'position:fixed;opacity:0'; ($('#feuille').open ? $('#feuille') : document.body).append(z); z.select(); let ok = false; try { ok = document.execCommand('copy') } catch { } z.remove(); return ok } }
async function envoie(texte, url) { if (navigator.share && !window.ESSAI) try { await navigator.share(url ? { text: texte, url } : { text: texte }); return true } catch (x) { if (x.name === 'AbortError') return false } const ok = await copie(url ? texte + ' ' + url : texte); dis(ok ? 'Message copié. Tu peux le coller où tu veux.' : 'Le message n’a pas pu être copié.'); return ok }
const image = u => new Promise((ok, ko) => { const i = new Image; i.onload = () => ok(i); i.onerror = () => ko(new Error('image ' + u)); i.src = u });

/* ---------- les actions : tout bouton porte data-a="nom" ---------- */
const A = { ferme: () => fermeFeuille(), 'ferme-plein': () => fermePlein() };
document.addEventListener('click', e => {
  const r = e.target.closest('.regle[data-g]'); if (r) { if (e.detail === 0 && !r.disabled) pose(r, !r.classList.contains('ok')); return } /* clavier et lecteurs d’écran : pas besoin de tenir */
  const b = e.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a]) A[b.dataset.a](b, e);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#feuille').open && !$('#plein').hidden) $('#plein').retour() });
