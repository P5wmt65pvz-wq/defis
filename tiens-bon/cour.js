/* La cour, en haut d’« Aujourd’hui » : le bocal de la semaine, les amis autour, la lumière et la saison.
   Une règle tenue = une bille. Une journée tenue = un calot doré en plus. Tes amis remplissent le même bocal que toi, avant dimanche soir. */
BILLES.push({ id: 'calot', nom: 'Calot', c: '#FFD84D', d: '#D98200', m: 'etoiles', x: '#FFFDF0' }); /* la grosse bille des journées tenues : personne ne la choisit */
const MES_BILLES = BILLES.filter(b => b.id !== 'calot');
const COUR = (() => {
  const FORME = { x: 18, y: 36, w: 200, h: 244, rc: 48, col: 124, colH: 34, L: 236, haut: 120 }, FAIBLE = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 2;
  const PEAU = { corps: 'M52 44C52 62 14 66 14 104V236C14 268 34 284 66 284H170C202 284 222 268 222 236V104C222 66 184 62 184 44Z', contour: 'M52 44C52 62 14 66 14 104V236C14 268 34 284 66 284H170C202 284 222 268 222 236V104C222 66 184 62 184 44', reflets: 'M29 112C29 98 36 90 44 84M27 134V196' };
  const ref = () => { const c = D.auj(), S = E.saison; return S && !S.sansfin && c > D.fin(S) ? D.fin(S) : c };
  const tenusSem = (l, c) => { let n = 0; for (let i = 0; i < 7; i++) { const k = D.plus(l, i), x = k <= c && D.jour(E, k); if (x && x.tenu && !x.pause) n++ } return n };
  /* ce que chacun a mis dans le bocal cette semaine : moi, puis trois amis au plus */
  function semaine(c) {
    const l = D.lundi(c), g = []; if (E.saison) { const b = D.bocal(E, l); g.push({ id: 'moi', nom: E.prenom, bille: E.bille, n: b.n, o: b.pause ? 0 : b.but, k: Math.max(0, tenusSem(l, c) - retenu), plein: b.plein, pause: b.pause }) }
    for (const [id, a] of autour()) if (a.w && a.w[0] === l) g.push({ id, nom: a.p, bille: motifDe(a), n: a.w[1], o: a.w[2], k: a.w[3] || 0 }); return { l, gens: g, n: g.reduce((t, x) => t + x.n, 0), o: g.reduce((t, x) => t + x.o, 0) };
  }
  const autour = () => Object.entries(E.amis.liste).filter(([, a]) => a.duo && !a.parti).slice(0, 3);
  /* la taille des billes : l’objectif, calots compris, remplit pile le bocal */
  const rayons = W => { const u = W.gens.reduce((t, g) => t + Math.max(g.o, g.n) + 15.75, 0), r = Math.min(24, MONDE.rayonBille(FORME, Math.max(12, u))); return { 1: Math.round(Math.max(4.4, r) * 10) / 10, k: Math.round(Math.max(6.6, r * 1.5) * 10) / 10 } };
  const lot = (g, R, n, k) => [...Array(Math.max(0, n)).fill(1), ...Array(Math.max(0, k)).fill('k')].map(v => ({ id: v === 1 ? g.bille : 'calot', o: g.id, v, r: R[v] }));
  let B = null, sig = '', dedans = {}, en = 0, retenu = 0; /* dedans : ce qui est déjà dans le verre ; en : billes encore en l’air */
  const visible = () => { const c = $('#cvBocal'); if (!c.clientWidth || VUE !== 'jour') return false; const r = $('#bocal').getBoundingClientRect(); return r.bottom > 90 && r.top < innerHeight - 90 };
  function bocal() {
    const c = ref(), cv = $('#cvBocal'); if (!cv.clientWidth) return; const W = semaine(c), R = rayons(W), s = W.l + '|' + R[1] + '|' + W.gens.map(g => g.id + g.bille).join() + cv.clientWidth, vu = E.bocal && E.bocal.l === W.l ? E.bocal.n : {};
    if (!B) { B = MONDE.creeBocal(cv, FORME); if (FAIBLE) B.leger(); B.quandChoc((f, r) => SON.tinte(f, r)) }
    if (sig !== s) { sig = s; B.taille(); dedans = {}; let l = [], neuf = 0; for (const g of W.gens) { const [a = 0, k = 0] = vu[g.id] || []; neuf += Math.max(0, g.n - a) } const max = CALME ? 0 : FAIBLE ? 14 : 40;
      for (const g of W.gens) { const [a = 0, k = 0] = CALME ? [g.n, g.k] : vu[g.id] || [], x = neuf > max ? Math.ceil((g.n - a) * max / neuf) : 1e9, d = Math.max(0, Math.min(g.n, Math.max(a, g.n - x))); dedans[g.id] = [d, Math.min(k, g.k)]; l = l.concat(lot(g, R, d, Math.min(k, g.k))) } B.remplis(l) }
    /* ce qui a changé depuis la dernière fois tombe sous tes yeux ; hors de l’écran, les billes attendent que tu reviennes */
    if (visible()) { const plus = []; for (const g of W.gens) { const d = dedans[g.id] = dedans[g.id] || [0, 0], n = g.id === 'moi' ? g.n - en : g.n; if (n < d[0]) B.retire(z => z.o === g.id && z.v === 1, d[0] - n); if (g.k < d[1]) B.retire(z => z.o === g.id && z.v === 'k', d[1] - g.k); plus.push(...lot(g, R, n - d[0], g.k - d[1])); dedans[g.id] = [Math.max(0, n), g.k] }
      if (plus.length) { plus.sort((a, b) => (a.v === 'k') - (b.v === 'k') || Math.random() - .5); B.verse(plus, Math.min(130, 2400 / plus.length)) }
      const n = JSON.parse(JSON.stringify(dedans)); if (JSON.stringify(E.bocal) !== JSON.stringify({ l: W.l, n })) { E.bocal = { l: W.l, n }; garde() } }
    const t = $('#bocalPlein'), plein = W.o > 0 && W.gens.every(g => g.id === 'moi' ? g.plein || g.pause : g.n >= g.o); if (plein && t.hidden && bocal.la) setTimeout(() => B.secoue(.5), 900); t.hidden = !plein; bocal.la = 1;
    $('#bocal').setAttribute('aria-label', 'Le bocal de la semaine : ' + s_(W.n, 'bille') + (W.o ? ' sur ' + W.o : '') + '. ' + (W.gens.length > 1 ? W.gens.map(g => (g.id === 'moi' ? 'Toi' : g.nom) + ' ' + g.n).join(', ') + '.' : '')); mini(W); return W;
  }
  /* le petit bocal collé en haut quand le grand est sorti de l’écran */
  function mini(W) { const m = $('#mini'); $('span', m).textContent = typeof enBref === 'function' ? enBref() : ''; m.style.setProperty('--m', teinte(E.bille)); m.style.setProperty('--n', Math.min(1, W.o ? (W.n - en) / W.o : 0)); $('b', m).innerHTML = `${W.n - en}<small> sur ${W.o}</small>` }
  const suitMini = () => { const s = $('#mini span'), t = typeof enBref === 'function' ? enBref() : ''; if (s.textContent !== t) s.textContent = t; $('#mini').classList.toggle('la', VUE === 'jour' && !$('#cour').hidden && !!E.saison && enCours() && !(E.pauses || {})[D.lundi(D.auj())] && $('#cour').getBoundingClientRect().bottom < 120) };
  addEventListener('scroll', () => { suitMini(); if (visible() && B && sig) { clearTimeout(suitMini.t); suitMini.t = setTimeout(() => bocal(), 140) } }, { passive: true }); let tR; addEventListener('resize', () => { clearTimeout(tR); tR = setTimeout(() => { if (VUE === 'jour') { sig = ''; decor(); titre(); bocal() } }, 200) });
  /* une bille lancée d’un point à un autre, en cloche */
  function lance(x0, y0, x1, y1, o = {}) {
    const T = o.t || 34, haut = Math.min(y0, y1) - Math.min(150, 60 + Math.abs(x1 - x0) * .3), e = document.createElement('div'), d = Math.min(900, 520 + Math.hypot(x1 - x0, y1 - y0) * .5), h1 = Math.max(1, y0 - haut), h2 = Math.max(1, y1 - haut), m = Math.sqrt(h1) / (Math.sqrt(h1) + Math.sqrt(h2)); x0 -= T / 2; x1 -= T / 2;
    e.className = 'vole'; e.innerHTML = `<i style="--t:${T}px">${bille(o.id || E.bille)}</i>`; document.body.append(e); e.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration: d, fill: 'forwards', easing: 'linear' });
    return new Promise(ok => e.firstChild.animate([{ transform: `translateY(${y0 - T / 2}px) scale(1.15)`, easing: 'cubic-bezier(.2,.6,.45,1)' }, { transform: `translateY(${haut - T / 2}px) rotate(200deg)`, offset: m, easing: 'cubic-bezier(.55,0,.8,.4)' }, { transform: `translateY(${y1 - T / 2}px) scale(${o.k || .8}) rotate(420deg)` }], { duration: d, fill: 'forwards' }).onfinish = () => { e.remove(); ok() });
  }
  /* elle part de la ligne et tombe dans le bocal (ou dans le petit, en haut, si le grand est sorti de l’écran) */
  async function vole(b) {
    if (CALME || VUE !== 'jour' || $('#cour').hidden || $('#feuille').open) { bocal(); return APRES_VOL() } const a = $('.sceau', b).getBoundingClientRect(), gd = visible(), v = (gd ? $('#couvercle') : $('#mini .mb')).getBoundingClientRect(); if (!gd) $('#mini').classList.add('la'); en++;
    await lance(a.x + a.width / 2, a.y + a.height / 2, v.x + v.width / 2, gd ? v.y : v.y + 6, { k: gd ? .8 : .45 }); en = Math.max(0, en - 1); vibre(12); const W = bocal(); if (!gd) { SON.tinte(.6, 10); const k = $('#mini'); if (W) mini(W); k.classList.remove('hop'); void k.offsetWidth; k.classList.add('hop'); suitMini() } APRES_VOL();
  }
  /* un autre bocal vivant, posé n’importe où (l’arrivée) */
  function pose2(boite, liste) { const z = $('#bocal').cloneNode(true); z.removeAttribute('id'); z.classList.add('seul'); z.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); z.querySelector('.tamp').remove(); boite.append(z); const b = MONDE.creeBocal(z.querySelector('canvas'), FORME); b.taille(); b.quandChoc((f, r) => SON.tinte(f, r)); b.remplis(liste); return { b, z } }
  /* secouer le bocal, plonger le doigt dedans, pencher le téléphone */
  { const b = $('#bocal'); let bas = null, penche = 0; const p = e => { const r = $('#cvBocal').getBoundingClientRect(), k = 236 / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k - FORME.haut } };
    const incline = e => { if (!B || performance.now() > penche) return removeEventListener('deviceorientation', incline); const g = Math.max(-50, Math.min(50, +e.gamma || 0)); B.gravite(Math.sin(g * Math.PI / 180), Math.max(.25, Math.cos(g * Math.PI / 180))) };
    b.addEventListener('pointerdown', e => { if (!B || CALME) return; bas = { x: e.clientX, y: e.clientY }; if (B.B.length) { B.secoue(.42); vibre([12, 50, 12]) } if (performance.now() > penche) addEventListener('deviceorientation', incline); penche = performance.now() + 9000; setTimeout(() => B.gravite(0, 1), 9100); b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-2.2deg)' }, { transform: 'rotate(1.8deg)' }, { transform: 'rotate(-1deg)' }, { transform: 'rotate(0)' }], { duration: 420, easing: 'ease-out' }) });
    b.addEventListener('pointermove', e => { if (bas && B && Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 8) B.doigt(p(e)) }); for (const f of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(f, () => { bas = null; B && B.doigt(null) }) }
  /* un bocal dessiné une fois pour toutes (étagère, image à partager) : W = { gens: [{ bille, n, o, k }] } */
  function peint(g, k, d, W, o = {}) {
    const R = rayons(W), b = MONDE.creeBocal(null, FORME), l = []; for (const p of W.gens) l.push(...lot(p, R, p.n, p.k)); b.remplis(l.sort(() => Math.random() - .5)); for (let i = b.B.length; i--;) if (b.B[i].y < 46 + b.B[i].r * .5) b.B.splice(i, 1); /* rien ne flotte au-dessus du couvercle */
    g.save(); g.scale(k, k); g.fillStyle = 'rgba(227,239,255,.6)'; g.fill(new Path2D(PEAU.corps)); b.peins(g, 0, 0, Math.max(.5, k * d)); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#2B1660'; g.lineWidth = o.trait || (k < .5 ? 8 : 5); g.stroke(new Path2D(PEAU.contour)); g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke(new Path2D(PEAU.reflets));
    g.fillStyle = '#FF6A2B'; g.strokeStyle = '#2B1660'; g.lineWidth = k < .5 ? 7 : 4; g.beginPath(); g.roundRect(44, 30, 148, 17, 8); g.fill(); g.stroke(); g.restore();
  }

  /* ---------- la saison, les craies ---------- */
  function decor() {
    const s = CIEL.saison(), g = $('#guirlande'), L = $('#cour').clientWidth || innerWidth, h = document.documentElement; h.dataset.fete = s.fete ? 1 : 0; h.dataset.tombe = s.tombe; g.hidden = !s.fete;
    if (s.fete && g.dataset.l !== String(L)) { g.dataset.l = L; const n = Math.max(3, Math.round(L / 128)), w = L / n, C = ['#FF4B4B', '#FFC928', '#3FD07A', '#7CC7FF', '#FF7DB6']; let p = 'M0 6', b = '', k = 0; for (let i = 0; i < n; i++) { const x = i * w, f = 9 + (i % 2) * 3; p += 'Q' + (x + w / 2) + ' ' + (6 + f * 2) + ' ' + (x + w) + ' 6'; for (const t of [.14, .38, .62, .86]) { const y = 6 + f * 4 * t * (1 - t); b += `<button type="button" tabindex="-1" style="left:${(x + w * t).toFixed(1)}px;top:${y.toFixed(1)}px;--c:${C[k % 5]};--d:${k * 37 % 23 / 10}s"></button>`; k++ } } g.innerHTML = `<svg width="${L}" height="40"><path d="${p}" fill="none" stroke="currentColor" stroke-width="3"/></svg>` + b }
    const c = $('#chutes'), n = CALME || FAIBLE || !s.tombe ? 0 : s.tombe === 'neige' ? 22 : 9; if (c.dataset.n !== n + s.tombe) { c.dataset.n = n + s.tombe; c.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${i * 37 % 100}%;--t:${7 + i * 13 % 7}s;--d:-${i * 29 % 13}s;--x:${(i % 2 ? 1 : -1) * (10 + i * 7 % 30)}px;--z:${.5 + i * 11 % 7 / 10}"></i>`).join('') }
  }
  $('#guirlande').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.classList.toggle('off'); SON.tinte(.35, 6) } });
  const CRAIES = { 'g-chat': ['Miaou !'], 'g-coeur': ['Il est joli, ce cœur.'], 'g-fusee': ['Trois, deux, un, décollage !'], 'g-batons': ['Quelqu’un comptait les jours.'], 'g-morpion': ['Qui a gagné ?'], 'g-etoile': ['Elle est pour toi.'] };
  $('#craies').addEventListener('click', e => { const i = e.target.closest('img'); if (!i) return; if (!CALME) i.animate([{ transform: 'rotate(var(--r,0deg)) scale(1)' }, { transform: 'rotate(calc(var(--r,0deg) - 9deg)) scale(1.16)' }, { transform: 'rotate(calc(var(--r,0deg) + 6deg)) scale(1.05)' }, { transform: 'rotate(var(--r,0deg)) scale(1)' }], { duration: 460, easing: 'ease-out' }); const k = i.classList[1]; if (k === 'g-soleil' || k === 'g-lune') { document.documentElement.dataset.ciel = k === 'g-soleil' ? 'nuit' : 'jour'; return bulle(k === 'g-soleil' ? 'Bonne nuit !' : 'Bonjour !') } if (CRAIES[k]) bulle(hasard(CRAIES[k])) });

  /* ---------- le titre, les amis ---------- */
  function titre(t, sous) { const s = $('#titre'), z = s.parentElement; if (t !== undefined) { s.innerHTML = `<span>${t}</span>${sous ? `<small>${sous}</small>` : ''}`; s.dataset.k = '' } const L = z.clientWidth, H = z.clientHeight, k = L + 'x' + H; if (!L || s.dataset.k === k) return; s.dataset.k = k; for (let p = innerWidth >= 900 ? 124 : 74; p > 26; p -= 2) { s.style.fontSize = p + 'px'; if (s.scrollWidth <= L && s.offsetHeight <= H) break } }
  function copains(c) {
    const l = autour(); let h = l.map(([id, a], i) => { const n = tenuDe(a, c), w = a.w && a.w[0] === D.lundi(c) ? a.w[1] : null, etat = n === true ? 'journée réussie' : n === null ? 'pas de nouvelles aujourd’hui' : 'journée en cours'; return `<button type="button" class="copain c${i}${n === true ? ' ok' : ''}" data-a="ami" data-i="${esc(id)}" aria-label="${esc(a.p)} : ${etat}">${perso(a.k, n === true ? 'joie' : '')}<span class="nom${AMIS.la(id) ? ' la' : ''}">${bille(motifDe(a))}<i>${esc(a.p)}</i>${n === true ? CHECK : w !== null ? ` <b>${w}</b>` : ''}</span></button>` }).join('');
    if (l.length < 2) h += `<button type="button" class="copain libre c${l.length}" data-a="invite" data-t="duo" aria-label="Inviter un ami"><span class="vide-p"></span><span class="craie-t">Inviter</span></button>`; const b = $('#copains'); if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h }
  }
  /* la fête : tout le monde saute, le calot tombe */
  function fete() {
    if (CALME) return; scrollTo({ top: 0, behavior: 'smooth' }); const c = $('#cour'); c.classList.remove('fete'); void c.offsetWidth; c.classList.add('fete'); clearTimeout(fete.t); fete.t = setTimeout(() => c.classList.remove('fete'), 2600);
    $$('#copains .copain:not(.libre) .perso').forEach((im, i) => { const s = im.getAttribute('src'); im.src = MONDE.persoHumeur(s, 'joie'); setTimeout(() => { if (im.isConnected) im.src = s }, 2500); im.animate([{ transform: 'none' }, { transform: 'scale(1.12,.82)', offset: .14 }, { transform: 'translateY(-52px) scale(.95,1.07)', offset: .44 }, { transform: 'scale(1.12,.84)', offset: .78 }, { transform: 'none' }], { duration: 640, delay: 260 + i * 140, iterations: 3, easing: 'ease-in-out' }) });
  }
  return { bocal, semaine, autour, vole, lance, pose: pose2, peint, decor, titre, copains, fete, mini: suitMini, retiens: n => { retenu = n }, tenusSem, oublie: () => { sig = '' }, FORME, get en() { return en } };
})();
const CHECK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.8l5 5L19.500 7"/></svg>', hasard = l => l[Math.floor(Math.random() * l.length)];
let APRES_VOL = () => { };
