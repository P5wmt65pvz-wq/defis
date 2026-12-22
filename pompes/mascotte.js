/* La mascotte vivante : elle marche, saute, s'accroche au bord des cartes, grimpe, fait des pompes, s'endort,
   se laisse attraper et lancer. Une seule boucle d'images, arrêtée dès que rien ne se voit. */
window.vieMascotte = function (boite, bouton, dessin, opt) {
  const L = 76, H = 84, K = L / 112, HAUT = 100 * K, G = 1900; /* HAUT : de la main levée (y = 4) aux pieds (y = 104) */
  const alea = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const e = { x: 60, y: 0, vx: 0, vy: 0, sens: 1, etat: 'chute', t: 0, fin: 0, ap: null, dx: 0, ang: 0, vang: 0, but: 0, suite: null };
  let M = null, id = '', P = Object.assign({}, REPOS), rafle = 0, avant = 0, cligne = 2, traine = 0, tenu = null, aGlisse = false, pas = 0, oy = 0, vu = 0;
  const sol = () => { const y = opt.sol(); return y > innerHeight * .5 && y < innerHeight + 5 ? y - 2 : innerHeight - 8 };
  const X = v => borne(v, L / 2 - 6, innerWidth - L / 2 + 6);
  function bords() { const s = sol(), l = [];
    for (const el of opt.bords()) { const r = el.getBoundingClientRect(); if (r.width > 90 && r.top > HAUT * .6 && r.top < s - HAUT * .9) l.push({ el, g: r.left + 18, d: r.right - 18, y: r.top }) }
    return l }
  function va(etat, duree) { e.etat = etat; e.t = 0; e.fin = duree || 0 }
  function hauteurAppui() { if (!e.ap) return sol(); if (!e.ap.isConnected) return null; const r = e.ap.getBoundingClientRect();
    if (!r.width || r.top < HAUT * .45 || r.top > sol() - 20) return null; e.g = r.left + 18; e.d = r.right - 18; return r.top }
  function tombe(vx, vy) { e.lache = e.ap; e.tl = .35; e.ap = null; e.vx = vx || 0; e.vy = vy || 0; va('chute') }

  /* ---- décider quoi faire ensuite ---- */
  function decide() {
    const d = Math.random(), g = e.ap ? e.g : L / 2, dr = e.ap ? e.d : innerWidth - L / 2;
    if (d < .3) { e.but = X(alea(g, dr)); if (Math.abs(e.but - e.x) < 30) return va('repos', alea(1, 2)); e.sens = e.but > e.x ? 1 : -1; return va('marche') }
    if (d < .62) { const l = bords().filter(b => b.el !== e.ap && Math.abs(b.y - e.y) > 40); if (l.length) return vise(l[Math.floor(Math.random() * l.length)]) }
    if (d < .74) return va('pompes', alea(3.2, 5));
    if (d < .82) return va('dodo', alea(6, 11));
    if (d < .9) return va('coucou', 1.8);
    if (e.ap && d < .96) { e.sens = e.x < innerWidth / 2 ? -1 : 1; return va('elan', .22), e.suite = () => tombe(e.sens * 90, -330) }
    va('repos', alea(1.5, 3.5));
  }
  function vise(b) { /* saut en cloche : la main arrive pile sur le bord */
    const bx = X(Math.random() < .5 ? b.g + alea(6, 46) : b.d - alea(6, 46)), by = b.y + HAUT, y0 = e.y, monte = Math.max(30, y0 - by + 34), v = Math.sqrt(2 * G * monte), T = v / G + Math.sqrt(2 * Math.max(4, by - (y0 - monte)) / G);
    e.sens = bx > e.x ? 1 : -1; va('elan', .26); e.suite = () => { e.ap = null; e.vx = (bx - e.x) / T; e.vy = -v; e.cible = { el: b.el, x: bx, T }; va('saut') } }
  function accroche(el, x) { e.ap = el; e.x = x; e.dx = 0; e.ang = borne(e.vx * .05, -20, 20); e.vang = borne(e.vx * .8, -190, 190); e.vx = e.vy = 0; va('pend', alea(1.4, 3.4)) }

  /* ---- une image ---- */
  function image(t) {
    rafle = 0; if (boite.hidden || document.hidden) return; if (opt.occupe()) { setTimeout(vit, 700); return }
    const dt = Math.min(.034, (t - avant) / 1000 || .016); avant = t; e.t += dt;
    const c = Object.assign({}, REPOS); let o = '', b = '', T = e.t; const px = e.x, py = e.y;
    if (e.tl > 0) e.tl -= dt; else e.lache = null;
    let ya = null; if (!['chute', 'saut', 'tenu'].includes(e.etat)) { ya = hauteurAppui(); if (ya === null) tombe() }
    const pend = e.etat === 'pend' || e.etat === 'grimpe';
    if (ya !== null && !pend) { e.y = ya; if (e.ap && (e.x < e.g - 14 || e.x > e.d + 14)) e.x = borne(e.x, e.g, e.d); else if (!e.ap) e.x = X(e.x) }
    const souffle = Math.sin(t / 420);
    switch (e.etat) {
      case 'repos': c.cy += souffle * .8; c.sy = 1 + souffle * .018; c.sx = 1 - souffle * .014;
        c.lx = Math.sin(T * 1.7 + e.fin) * 5; c.ly = Math.sin(T * 1.1) * 2; if (T > e.fin) decide(); break;
      case 'marche': { const v = 74; pas += dt * 11; e.x += e.sens * v * dt; const s = Math.sin(pas), k = Math.cos(pas);
        c.flx = 40 + s * 11; c.frx = 60 - s * 11; c.fly = 101 - Math.max(0, k) * 8; c.fry = 101 - Math.max(0, -k) * 8;
        c.cy -= Math.abs(s) * 3.5; c.r = 4 + s * 3; c.hlx = 16 - s * 9; c.hrx = 86 - s * 9; c.hly = 80; c.hry = 80; c.lx = 5; c.m = -9;
        if ((e.but - e.x) * e.sens <= 0) va('repos', alea(.6, 2.4)); break }
      case 'elan': c.cy = 74; c.sy = .78; c.sx = 1.16; c.hlx = 8; c.hly = 92; c.hrx = 92; c.hry = 92; c.ly = -5; o = 'oh'; if (T > e.fin) { const f = e.suite; e.suite = null; f ? f() : decide() } break;
      case 'saut': case 'chute': {
        e.vy += G * dt; e.x += e.vx * dt; e.y += e.vy * dt; const lim = X(e.x); if (lim !== e.x) { e.x = lim; e.vx *= -.55; e.sens *= -1 }
        const u = borne(e.vy / 900, -1, 1); c.sy = 1 + Math.abs(u) * .15; c.sx = 1 - Math.abs(u) * .1; c.r = borne(e.vx * .05 * e.sens, -22, 22); c.m = u * 14;
        c.hlx = 16; c.hly = e.etat === 'saut' ? 26 : 34; c.hrx = 78; c.hry = e.etat === 'saut' ? 14 : 34; c.flx = 40; c.frx = 60; c.fly = 101 + u * -4; c.fry = 96; c.ly = u * 4; o = u > .35 && e.etat === 'chute' ? 'oh' : ''; b = o ? 'oh' : 'joie';
        if (e.etat === 'saut') { const q = e.cible, r = q.el.isConnected && q.el.getBoundingClientRect(); if (T >= q.T) { if (r && r.width && Math.abs(r.top + HAUT - e.y) < 40) accroche(q.el, q.x); else va('chute') } break }
        const s = sol(); let pose = null;
        if (e.vy > 0) { if (e.y >= s) pose = { y: s, el: null }; else for (const k of bords()) if (k.el !== e.lache && py <= k.y + 3 && e.y >= k.y && e.x > k.g - 14 && e.x < k.d + 14) { pose = { y: k.y, el: k.el }; break } }
        if (pose) { const fort = e.vy; e.y = pose.y; e.ap = pose.el; e.vy = 0; e.vx = 0; P.sy = 1 - Math.min(.42, fort / 2300); P.sx = 1 + Math.min(.34, fort / 2900); P.cy = 66 + Math.min(16, fort / 65); va(fort > 1150 ? 'sonne' : 'recu', fort > 1150 ? 1.5 : .45) }
        break }
      case 'recu': if (T > e.fin) va('repos', alea(.5, 1.6)); break;
      case 'sonne': c.cy = 74; c.sy = .82; c.sx = 1.14; c.flx = 28; c.frx = 72; c.hlx = 10; c.hrx = 90; c.hly = c.hry = 98; c.r = Math.sin(T * 9) * 5; o = 'effort'; b = 'effort'; if (T > e.fin) va('repos', 1); break;
      case 'pend': case 'grimpe': {
        const W = e.etat === 'pend', r = e.ap.getBoundingClientRect(); e.y = r.top + HAUT;
        e.vang += (-e.ang * 34 - e.vang * 1.5) * dt; e.ang += e.vang * dt; if (W && Math.abs(e.ang) < 3 && Math.abs(e.vang) < 8) e.vang += (Math.random() < .5 ? -1 : 1) * 34;
        let l = 58, m = 4; if (!W) { const k = borne(T / e.fin, 0, 1), q = k * k * (3 - 2 * k); e.y = r.top + HAUT * (1 - q); m = 4 + 100 * q; l = 58 - q * 96; e.ang *= 1 - q * .2 }
        const a = e.ang * e.sens * Math.PI / 180; const dec = 22 * Math.min(1, l / 58); c.cx = 72 - Math.max(0, dec) + Math.sin(a) * l; c.cy = m + Math.cos(a) * l; c.r = -a * 57.3 + (W ? 9 : 0);
        c.hrx = 72; c.hry = m; if (W) { c.hlx = c.cx - 34; c.hly = c.cy + 14 + Math.sin(T * 6) * 5 } else { c.hlx = 26; c.hly = m }
        const j = Math.sin(T * (W ? 5 : 16)) * (W ? 4 : 7); c.flx = c.cx - 11 + Math.sin(a) * 16 + j; c.frx = c.cx + 11 + Math.sin(a) * 16 - j; c.fly = c.cy + 37; c.fry = c.cy + 37 + j * .6; if (!W && T / e.fin > .8) { c.fly = Math.min(c.fly, 101); c.fry = Math.min(c.fry, 101) }
        c.sy = W ? 1.06 : 1 + Math.sin(T * 16) * .05; c.sx = W ? .96 : 1; c.m = -e.vang * .2; o = W ? (T > e.fin - .8 ? 'effort' : '') : 'effort'; b = W ? (T > e.fin - .8 ? 'effort' : 'joie') : 'effort'; c.ly = W ? 2 : -4;
        if (T > e.fin) { if (!W) { e.y = r.top; e.ang = 0; va('recu', .4) } else if (Math.random() < .75) va('grimpe', .95); else tombe(e.vang * -.6, 0) }
        break }
      case 'pompes': { const k = .5 - .5 * Math.cos(T * 5.2); c.r = 74; c.cy = 63 + k * 10; c.cx = 50; c.hrx = 74; c.hlx = 64; c.hly = c.hry = 101; c.flx = 6; c.frx = 14; c.fly = c.fry = 100; c.sx = 1 + k * .06; c.sy = 1 - k * .05; o = 'effort'; b = k > .6 ? 'effort' : 'oh'; if (T > e.fin) { va('coucou', 1.3) } break }
      case 'dodo': { const q = Math.sin(T * 1.9); c.cy = 80 - q * .9; c.sy = .74 + q * .03; c.sx = 1.17 - q * .015; c.flx = 24; c.frx = 76; c.hlx = 6; c.hrx = 94; c.hly = c.hry = 100; c.m = 16 + q * 4; c.r = -3; o = 'dodo'; b = 'dodo'; if (T > e.fin) { P.sy = 1.2; va('repos', 2) } break }
      case 'coucou': c.hrx = 88 + Math.sin(T * 15) * 8; c.hry = 28; c.r = -4; c.cy = 65 - Math.abs(Math.sin(T * 7.5)) * 3; o = 'joie'; b = 'joie'; if (T > e.fin) va('repos', alea(1, 2)); break;
      case 'joie': { e.vy += G * dt; e.saut = Math.max(0, (e.saut || 0) - e.vy * dt); if (e.saut <= 0 && e.vy > 0) { e.vy = T < .55 ? -400 : 0; P.sy = .8; P.sx = 1.15 } e.y = ya - e.saut; c.hlx = 14; c.hly = 30; c.hrx = 86; c.hry = 30; c.sy = 1.06; c.m = Math.sin(T * 14) * 10; if (e.saut > 3) { c.flx = 34; c.frx = 66; c.fly = c.fry = 97 } o = 'joie'; b = 'joie'; if (T > 1.3 && e.saut <= 0) { e.vy = 0; va('repos', 1.5) } break }
      case 'tenu': { const nx = tenu.x, ny = tenu.y + HAUT - 6; e.vx = e.vx * .7 + ((nx - e.x) / dt) * .3; e.vy = e.vy * .7 + ((ny - e.y) / dt) * .3; e.x = nx; e.y = ny;
        e.vang += (-e.ang * 60 - e.vang * 3.2 - e.vx * 1.1) * dt; e.ang = borne(e.ang + e.vang * dt, -75, 75); const a = e.ang * e.sens * Math.PI / 180, j = Math.sin(T * 13) * 7;
        c.cx = 50 + Math.sin(a) * 56; c.cy = 6 + Math.cos(a) * 56; c.r = -a * 57.3; c.hrx = 52; c.hry = 6; c.hlx = c.cx - 34; c.hly = c.cy + 4 + j; c.flx = c.cx - 12 + Math.sin(a) * 18 + j; c.frx = c.cx + 12 + Math.sin(a) * 18 - j; c.fly = c.cy + 37; c.fry = c.cy + 35; c.sy = 1.08; c.sx = .95; c.m = e.ang * .3; o = Math.abs(e.vx) > 500 ? 'oh' : 'joie'; b = o; break }
    }
    /* le corps rattrape la pose voulue : c'est ce qui rend tout souple */
    const q = 1 - Math.exp(-dt * 17), mains = e.etat === 'pend' || e.etat === 'grimpe' || e.etat === 'tenu' ? 1 - Math.exp(-dt * 40) : q;
    traine = traine * .86 + borne((e.x - px) * e.sens * -2.4 + (e.y - py) * .5, -20, 20) * .14;
    for (const k in c) if (k !== 'cl') P[k] += (c[k] - P[k]) * (k[0] === 'h' || k === 'cx' || k === 'cy' ? mains : q);
    cligne -= dt; if (cligne < -.13) cligne = alea(1.6, 5); const cl = P.cl; P.cl = cligne < 0 && !o ? .1 : 1; const m0 = P.m; P.m += traine;
    M.pose(P, o, b, e.sens); P.m = m0;
    boite.style.transform = 'translate3d(' + (e.x - L / 2).toFixed(1) + 'px,' + (e.y - H + 4.2).toFixed(1) + 'px,0)';
    demande(e.etat === 'dodo' ? 90 : 0);
  }
  function demande(ms) { if (rafle) return; rafle = 1; if (ms) setTimeout(() => { requestAnimationFrame(image) }, ms); else requestAnimationFrame(image) }
  function vit() { if (!M || boite.hidden) return;
    if (opt.calme) { e.x = L / 2 + 6; e.y = sol(); M.pose(REPOS, '', '', 1); boite.style.transform = 'translate3d(' + (e.x - L / 2) + 'px,' + (e.y - H + 4.2) + 'px,0)'; return }
    if (!vu) { vu = 1; e.x = X(innerWidth * .2); e.y = -10; va('chute') } demande() }
  /* ---- le doigt ---- */
  bouton.addEventListener('pointerdown', ev => { if (opt.calme || ev.button) return; aGlisse = false; oy = { x: ev.clientX, y: ev.clientY }; bouton.setPointerCapture(ev.pointerId) });
  bouton.addEventListener('pointermove', ev => { if (!oy) return; if (!aGlisse) { if (Math.hypot(ev.clientX - oy.x, ev.clientY - oy.y) < 8) return; aGlisse = true; e.ap = null; e.vx = e.vy = e.vang = 0; e.ang = 0; tenu = {}; va('tenu'); bouton.classList.add('tenu') } tenu.x = ev.clientX; tenu.y = ev.clientY });
  const lache = () => { oy = 0; bouton.classList.remove('tenu'); if (tenu && e.etat === 'tenu') { tenu = null; e.x = X(e.x); tombe(borne(e.vx, -1100, 1100), borne(e.vy, -1300, 900)); if (Math.abs(e.vx) > 30) e.sens = e.vx > 0 ? 1 : -1 } };
  bouton.addEventListener('pointerup', lache); bouton.addEventListener('pointercancel', lache);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) vit() }); addEventListener('resize', vit);
  return {
    habille(i) { if (i !== id) { id = i; M = creeMascotte(dessin, i) } vit() }, vit,
    joie() { if (opt.calme || !M) return; if (['pend', 'grimpe', 'saut', 'chute', 'tenu', 'elan'].includes(e.etat)) { if (e.etat === 'pend') { e.vang += 260; e.fin = e.t + 1.6 } return } e.saut = 0; e.vy = -430; va('joie'); demande() },
    glisse: () => aGlisse, etat: () => e.etat,
    force(s, d) { va(s, d || 3) }, vise() { const l = bords(); if (l.length) vise(l[l.length - 1]); return l.length }
  };
};
