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
let E = VIDE(), MUETTE = false; try { E = complete(JSON.parse(localStorage.getItem(CLE))) } catch { MUETTE = true }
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
const vibre = m => { if (E.vibre && navigator.vibrate) try { navigator.vibrate(m) } catch { } };

/* ---------- les sons : des billes de verre, très doucement. Tout est fabriqué ici. ---------- */
const SON = (() => {
  let a, souffle, roule, vaisselle, dernier = 0; const ctx = () => { if (!E.sons || document.hidden) return null; try { a = a || new (window.AudioContext || window.webkitAudioContext)(); if (a.state === 'suspended') a.resume(); if (!souffle) { souffle = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = souffle.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .86 + (Math.random() * 2 - 1) * .14; d[i] = l } } return a } catch { return null } };
  const bruit = (c, f, q, v, t0, dur, type = 'bandpass') => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = souffle; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(b).connect(g).connect(c.destination); s.start(t0); s.stop(t0 + dur + .05) };
  const note = (c, f, v, t0, dur, vers) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g).connect(vers || c.destination); o.start(t0); o.stop(t0 + dur + .05) };
  addEventListener('pointerdown', () => { if (E.sons) ctx() }, { passive: true });
  return {
    /* la bille qui grossit sous le doigt : elle roule */
    roule() { const c = ctx(); if (!c) return; SON.stop(); const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = souffle; s.loop = true; b.type = 'bandpass'; b.Q.value = 2.2; b.frequency.setValueAtTime(320, t); b.frequency.linearRampToValueAtTime(760, t + .6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .12); s.connect(b).connect(g).connect(c.destination); s.start(); roule = { s, g } },
    stop() { if (!roule) return; const c = a, x = roule; roule = null; x.g.gain.cancelScheduledValues(c.currentTime); x.g.gain.setTargetAtTime(0, c.currentTime, .02); x.s.stop(c.currentTime + .12) },
    pose() { const c = ctx(); if (!c) return; const t = c.currentTime; note(c, 392, .055, t, .16); note(c, 1568, .03, t, .22); note(c, 4320, .012, t, .07) },
    /* un choc de verre, plus grave si la bille est grosse (le même que dans « Défis entre amis ») */
    tinte(force = .5, r = 12) { if (!a || a.state !== 'running' || !E.sons || document.hidden) return; const t = a.currentTime; if (t - dernier < .028) return; dernier = t; if (!vaisselle) { vaisselle = a.createGain(); vaisselle.gain.value = .5; const k = a.createDynamicsCompressor(); vaisselle.connect(k).connect(a.destination) }
      const f = (2300 + Math.random() * 900) * Math.pow(12 / Math.max(5, r), .45), v = .012 + .05 * force * force; for (const [k, z, d] of [[1, 1, .075], [2.76, .45, .045], [5.4, .2, .025]]) if (f * k < 18000) note(a, f * k, v * z, t, d * (1 + force), vaisselle) },
    fete() { const c = ctx(); if (!c) return; const t = c.currentTime + .1;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { note(c, f, .05, t + i * .09, 1.1); note(c, f * 2.76, .008, t + i * .09, .3) }) },
    dechire() { const c = ctx(); if (!c) return; const t = c.currentTime; for (let i = 0; i < 7; i++) bruit(c, 1500 + i * 260, .7, .16, t + i * .035, .09); note(c, 90, .12, t + .22, .4) },
    carte(r = 0) { const c = ctx(); if (!c) return; const t = c.currentTime; bruit(c, 700, .6, .13, t, .09); if (r > 1) [523.25, 659.25, 783.99, 1046.5].slice(0, r).forEach((f, i) => note(c, f, .045, t + .12 + i * .09, 1.1)) }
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
  f.addEventListener('pointermove', e => { if (t) f.style.transform = `translateY(${Math.max(0, e.clientY - t.y)}px)` }); const lache = e => { if (!t) return; const d = e.clientY - t.y, v = d / Math.max(1, e.timeStamp - t.t); t = null; f.style.transition = ''; f.style.transform = ''; if (d > 120 || (d > 30 && v > .5)) fermeFeuille() }; f.addEventListener('pointerup', lache); f.addEventListener('pointercancel', lache);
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
const doux = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
function pose(b, ok, x, y) { const r = b.getBoundingClientRect(), z = $('.sceau', b).getBoundingClientRect(); b.classList.remove('tient', 'lache'); b.classList.toggle('ok', ok); b.setAttribute('aria-pressed', ok); b.style.removeProperty('--p'); if (ok) { b.classList.add('pose'); setTimeout(() => b.classList.remove('pose'), 520); pouf(z.x + z.width / 2, z.y + z.height / 2, getComputedStyle(b).getPropertyValue('--c')); SON.pose(); vibre(14) } else vibre(6); if (r) POSE[b.dataset.g](b.dataset, ok, b) }
function lache(id, tap) { const m = MAINS.get(id); if (!m) return; MAINS.delete(id); SON.stop(); const b = m.b; b.classList.remove('tient'); b.classList.add('lache'); b.style.removeProperty('--p'); setTimeout(() => b.classList.remove('lache'), 430); if (tap && performance.now() - m.t < 330) { if (b.dataset.tape) A[b.dataset.tape](b); else indice(b) } }
function indice(b) { b.classList.remove('indice'); void b.offsetWidth; b.classList.add('indice'); setTimeout(() => b.classList.remove('indice'), 1500); dis(b.classList.contains('ok') ? 'Garde le doigt appuyé pour annuler.' : 'Garde le doigt appuyé un peu plus longtemps.') }
function appuie(b, e) {
  const ok = b.classList.contains('ok'), m = { b, x: e.clientX, y: e.clientY, t: performance.now() }; MAINS.set(e.pointerId, m); b.classList.remove('lache', 'pose', 'indice'); let parti = 0;
  const pas = t => { if (MAINS.get(e.pointerId) !== m) return; const k = Math.max(0, Math.min(1, (t - m.t - 70) / TENUE)); if (k > 0 && !parti) { parti = 1; b.classList.add('tient'); if (!ok) SON.roule() } const v = doux(k); if (parti) b.style.setProperty('--p', ok ? 1 - v : v); if (k >= 1) { MAINS.delete(e.pointerId); SON.stop(); pose(b, !ok) } else requestAnimationFrame(pas) }; requestAnimationFrame(pas);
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
