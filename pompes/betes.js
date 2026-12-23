/* Les créatures à quatre pattes : le dessin de monsieur, coupé en calques (queue, corps, têtes, expressions) et déformé en douceur, jamais redessiné.
   peint.js s'occupe de la toile et appelle BETES.place pour toutes les fiches « q4 » de peints.js (fabriquées par outils/creatures/peints/betes.py).
   Pattes : [gauche, droite, hanche, sol], dans l'ordre arrière proche, avant proche, arrière loin, avant loin. */
window.BETES = (function () {
  const RD = Math.PI / 180, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (a, b, v) => { v = borne((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) }, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const VISAGE = { joie: 'joie', effort: 'effort', mal: 'effort', oh: 'oh', dodo: 'clos', compte: 'clos', mange: 'parle' };
  const NC = 26, NT = 12, NE = 5;
  const P0 = s => s.pattes.length ? s.pattes[0][3] - s.pattes[0][2] + 40 : 100;
  const taille = s => s.k || (s.k = Math.min(100 / (s.sol - s.haut), 114 / s.lar));
  /* l'ordre des calques : la queue, le corps, puis chaque tête et son expression */
  const plan = s => s.plan || (s.plan = [['queue', 8], ['corps', NC], ...s.cou.flatMap((_, j) => [['tete' + j, NT], ['expr' + j, NE]])]);
  const compte = s => plan(s).reduce((n, [, N]) => n + (N + 1) * (N + 1), 0);
  function index(s) { const l = []; let o = 0; for (const [, N] of plan(s)) { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i; l.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1) } o += (N + 1) * (N + 1) } return new Uint16Array(l) }

  /* ce que font les pattes : a = angle (vers l'avant si positif), l = levée, ar / av = l'arrière et l'avant qui s'abaissent, te = la tête, qu = la queue */
  function allure(etat, ph, T, t, q, vie) {
    const A = [0, 0, 0, 0], L = [0, 0, 0, 0], r = { A, L, ar: 0, av: 0, te: 0, qu: sin(t * 2.6) * 7 * vie, ty: 0, rot: 0 };
    const pas = (amp, haut, D) => { for (let i = 0; i < 4; i++) { const f = ph + D[i] * 2 * PI; A[i] = amp * cos(f); L[i] = Math.max(0, -sin(f)) * haut } };
    switch (etat) {
      case 'marche': case 'equilibre': pas(24, 34, [0, .25, .5, .75]); r.ar = 7 + 6 * cos(ph * 2); r.av = 7 - 6 * cos(ph * 2); r.te = sin(ph * 2) * 2.4; r.qu = sin(ph) * 13; break;
      case 'course': pas(33, 50, [.36, 0, .46, .1]); r.rot = sin(ph + .6) * 5.5; r.te = -r.rot * .7; r.ar = r.av = 14 - 44 * Math.max(0, sin(ph + 2.4)); r.qu = 14 + sin(ph) * 12; break;
      case 'elan': r.ar = 78; r.av = 44; r.te = 6; r.qu = -14; break;
      case 'saut': A[0] = -34; A[2] = -26; A[1] = 34; A[3] = 40; L[1] = 34; L[3] = 30; r.te = -5; r.qu = 26; break;
      case 'chute': for (let i = 0; i < 4; i++) { A[i] = sin(t * 19 + i * 1.7) * 22; L[i] = 12 + sin(t * 19 + i * 1.7 + 1) * 12 } r.qu = 24; break;
      case 'sautille': case 'joie': case 'pirouette': A[0] = A[2] = -20 * q.air; A[1] = A[3] = 20 * q.air; L[1] = L[3] = 34 * q.air; L[0] = L[2] = 10 * q.air; r.te = -4 * q.air; r.qu = sin(t * 15) * 16; break;
      case 'coucou': { const k = borne(T / .22, 0, 1); A[1] = (34 + sin(T * 15) * 13) * k; L[1] = (88 + sin(T * 15) * 10) * k; r.ar = 26 * k; r.av = -4 * k; r.te = -5 * k; r.qu = sin(t * 14) * 17; break }
      case 'assis': case 'mange': { const k = doux(0, .35, T); r.ar = 96 * k; r.av = -6 * k; A[0] = 20 * k; A[2] = 14 * k; r.rot = -7 * k; r.te = 6 * k + sin(T * .9) * 3; r.qu = sin(t * 3.4) * 15; break }
      case 'dodo': { const k = doux(0, .6, T); r.ar = 118 * k; r.av = 112 * k; A[1] = A[3] = 26 * k; A[0] = A[2] = 16 * k; r.te = 9 * k; r.ty = 26 * k; r.qu = -8 * k + sin(t * 1.3) * 3; break }
      case 'sonne': r.ar = 104; r.av = 92; A[1] = A[3] = 30; A[0] = A[2] = -22; r.te = sin(T * 5) * 8; r.ty = 14; r.qu = -16; break;
      case 'etire': case 'etire2': { const k = sin(borne(T / (etat === 'etire' ? 1.7 : 1.1), 0, 1) * PI); r.av = 104 * k; r.ar = -6 * k; A[1] = A[3] = 40 * k; A[0] = A[2] = -8 * k; r.te = -12 * k; r.qu = 30 * k; break }
      case 'danse': { const a = T * 7; for (let i = 0; i < 4; i++) { const v = Math.max(0, sin(a + (i === 0 || i === 3 ? 0 : PI))); L[i] = 40 * v; A[i] = 10 * sin(a) } r.ar = 14 + 18 * sin(a); r.av = 14 - 18 * sin(a); r.te = sin(a) * 9; r.qu = sin(a) * 26; break }
      case 'pompes': { const k = .5 - .5 * cos(T * 5); r.av = 96 * k; r.ar = 20 * k; r.te = -4 * k; break }
      case 'glisse': A[0] = A[2] = -20; A[1] = A[3] = 30; r.ar = 34; r.av = 26; r.qu = 26; break;
      case 'cherche': r.te = -4 + sin(T * 3) * 5; r.av = -5; A[1] = T % 3 > 1.5 ? 12 : 0; L[1] = T % 3 > 1.5 ? 36 : 0; break;
      case 'montre': r.te = sin(T * 4) * 5; A[1] = 40; L[1] = 78; r.ar = 18; break;
      case 'colere': { const a = T * 16; L[1] = 46 * Math.max(0, sin(a)); L[3] = 46 * Math.max(0, -sin(a)); r.av = 12; r.te = 7; r.qu = 28; break }
      case 'tenu': for (let i = 0; i < 4; i++) { A[i] = sin(t * 8 + i * 1.9) * 24; L[i] = -6 } r.te = -3; r.qu = sin(t * 9) * 20; break;
      case 'pend': case 'grimpe': for (const i of [0, 2]) { A[i] = 10 + sin(t * 14 + i * 1.6) * 34; L[i] = 20 + 20 * cos(t * 14 + i * 1.6) } A[1] = 74; A[3] = 22; r.te = -8; r.qu = sin(t * 9) * 24; break;
      case 'effort': r.ar = 40; r.av = 60; r.te = 5; break;
      default: r.ar = 2.5 * sin(t * 2.5) * vie; r.av = 2.5 * sin(t * 2.5 + .5) * vie;
    }
    return r;
  }

  function place(s, q, humeur, etat, info, t, V) {
    const m = etat.flip < 0, k = taille(s), tient = info.tient, vie = info.vie, dodo = humeur === 'dodo' ? 1 : 0, nom = info.etat || (humeur === 'effort' ? 'effort' : info.garde && humeur === 'joie' ? 'joie' : ''), T = info.T || 0, assise = !s.pattes.length;
    q.air = info.garde ? 1 : borne((info.h || 0) / 14, 0, 1); 
    /* le pied posé recule exactement de ce que le corps avance : il ne glisse pas sur le sol */
    const ch = info.chemin || 0, long = P0(s) * k * 2 * sin((nom === 'course' ? 33 : 24) * RD), av = borne(ch - (etat.ch === undefined ? ch : etat.ch), 0, 12); etat.ch = ch; etat.ph = (etat.ph || 0) + Math.min(av * PI / Math.max(6, long), .5); const but = allure(nom, etat.ph, T, t, q, vie);
    /* d'une pose à l'autre, tout glisse : rien ne saute d'une image à la suivante */
    const vif = info.garde ? 1 : 1 - Math.exp(-(info.dt || .016) * (nom === 'course' || nom === 'marche' || nom === 'pend' ? 34 : 17)), c = etat.pose && etat.pour === s ? etat.pose : (etat.pour = s, etat.pose = JSON.parse(JSON.stringify(but)));
    for (let i = 0; i < 4; i++) { c.A[i] += (but.A[i] - c.A[i]) * vif; c.L[i] += (but.L[i] - c.L[i]) * vif } for (const n of ['ar', 'av', 'te', 'qu', 'ty', 'rot']) c[n] += (but[n] - c[n]) * vif;
    if (assise) but.ar = but.av = c.ar = c.av = 0;
    const accroche = tient === 'mains', tenu = tient === 'tete', px = m ? -q.px : q.px, pz = q.pz || 0, creux = q.cy - 59, r = ((m ? -q.r : q.r) * (assise ? 1 : tenu ? 1 : .55) + c.rot + (accroche ? -58 + 34 * (info.tire || 0) : tenu ? 0 : borne(q.pit, -20, 20) * .35)) * RD;
    const kx = borne(q.sx + (assise ? creux * .004 : 0), .7, 1.4), ky = borne(q.sy - (assise ? creux * .0055 : 0), .6, 1.3), s0 = sin(t * (dodo ? 1.9 : 2.5)) * (dodo ? 1.2 : .55) * vie * (tient ? 0 : 1), pli = px * .1;
    const P = s.pattes, haut = assise ? s.sol : Math.min(...P.map(p => p[2])), G = s.g, W = s.lar, pivot = accroche ? [P.length ? (P[1][0] + P[1][1]) / 2 + 60 : s.mil, s.sol - 30] : tenu ? s.prise : [s.mil, s.sol - (assise ? 40 : 120)];
    const tourne = (x, y, c, a) => { const C = cos(a), S = sin(a); x -= c[0]; y -= c[1]; return [c[0] + x * C - y * S, c[1] + x * S + y * C] };
    const tout = (x, y) => { const h = s.sol - y; x = s.mil + (x - s.mil) * kx + pli * h * h / 1000; y = s.sol - h * ky; return r ? tourne(x, y, pivot, r) : [x, y] };
    /* un repli = un bout qui ploie autour de sa base : oreille, flamme, fleur, pousse, étoile */
    const replis = (L, x, y, n) => { for (const [g, bx, by, ex, ey, large] of L) { const vx = ex - bx, vy = ey - by, l2 = vx * vx + vy * vy, u = ((x - bx) * vx + (y - by) * vy) / l2, lat = Math.abs((x - bx) * vy - (y - by) * vx) / Math.sqrt(l2);
      if (g === 'brille') { const d = Math.hypot(x - bx, y - by); if (d < large) { const z = 1 + (.035 * sin(t * 3.2) * vie + (humeur === 'joie' ? .09 : 0)) * doux(large, large * .5, d); x = bx + (x - bx) * z; y = by + (y - by) * z } continue }
      if (u <= 0) continue; const w = doux(0, .75, u) * doux(large, large * .6, lat); if (!w) continue;
      if (g === 'flamme') { const f = u * 3.4 - t * 9 * vie + bx * .01; x += (sin(f) * 9 + px * 60) * w * vie; y += (sin(t * 11 + bx) * 7 * vie + pz * 26) * w * u; continue }
      const a = g === 'oreille' ? (n % 2 ? 1 : -1) * (borne(pz * .5 + Math.abs(px) * .2 + (dodo ? .16 : 0) + (humeur === 'mal' ? .22 : 0), -.3, .4)) + (sin(t * 2.9 + n) > .985 ? .16 * vie : 0) + px * .25 : g === 'pousse' ? px * 1.1 + sin(t * 2.3) * .09 * vie : px * .16 + sin(t * 1.4) * .018 * vie, p = tourne(x, y, [bx, by], a * w); x = p[0]; y = p[1]; n++ } return [x, y] };
    /* le corps : chaque patte tourne à la hanche, le pied reste au sol quand le dos s'abaisse */
    const court = .85 * Math.min(1, (P0(s) - 40) / 225), sinkA = c.ar * court, sinkV = c.av * court;
    const corps0 = (x, y) => { let fx = 0, fy = 0, pied = 0;
      for (let i = 0; i < P.length; i++) { const p = P[i], w0 = doux(p[0] - 34, p[0] + 8, x) * doux(p[1] + 34, p[1] - 8, x); if (!w0) continue; const w = w0 * doux(p[2] - 40, p[2] + (p[3] - p[2]) * .72, y); pied = Math.max(pied, w0 * doux(p[2] - 60, p[3] - 22, y)); if (!w) continue; const loin = i > 1 ? .8 : 1, z = tourne(x, y, [(p[0] + p[1]) / 2, p[2]], -c.A[i] * RD * w * loin); fx += z[0] - x; fy += z[1] - y - c.L[i] * w * loin }
      const g = Math.exp(-(((x - s.ventre[0]) / 300) ** 2 + ((y - s.ventre[1]) / 190) ** 2)); x += fx + (x - s.ventre[0]) * s0 * .035 * g; const u = borne((x - G) / W, 0, 1); y += fy + (sinkA * (1 - u) + sinkV * u) * (1 - pied); y -= s0 * (10 * doux(s.sol - 60, haut - 200, y) + 7 * g); if (!tient && y > s.sol) y = s.sol; /* rien ne passe sous le sol */
      return s.plis.length ? replis(s.plis, x, y, 0) : [x, y] };
    const corps = (x, y) => { const p = corps0(x, y); return tout(p[0], p[1]) };
    const q0 = corps0(...s.qp), aq = (-c.qu * (accroche ? .6 : 1) + pz * 30 - px * 40) * RD, bout = s.flammeQ;
    const queue = (x, y) => { const d = Math.hypot(x - s.qp[0], y - s.qp[1]), l = Math.max(60, G > 0 ? s.qp[0] - G : 60); if (bout) { const u = borne((bout[1] - y) / (bout[1] - bout[3]), 0, 1); x += sin(u * 3.4 - t * 9 * vie) * 9 * u * vie; y += sin(t * 11) * 7 * u * u * vie } const p = tourne(x, y, s.qp, aq * (.35 + .65 * doux(0, l, d))); return tout(p[0] + q0[0] - s.qp[0], p[1] + q0[1] - s.qp[1]) };
    /* chaque tête garde son équilibre et suit avec un léger retard ; le cerbère en a trois, qui ne bougent jamais ensemble */
    const nT = s.cou.length, tetes = s.cou.map((co, j) => { const b = corps0(co[0], Math.min(co[1], haut - 30)), d0 = [b[0] - co[0], b[1] - Math.min(co[1], haut - 30)], ph = j * 2.1, mache = humeur === 'mange' ? .5 - .5 * cos(t * 13 + ph) : 0;
      const a = borne((c.te + (nT > 1 ? sin(t * 1.7 + ph) * 2.6 * vie : 0)) * RD - r * (accroche ? .55 : tenu ? .2 : .4) + px * .3 + (info.tete || 0) * .011 * (j ? cos(ph) : 1) + sin(t * 1.25 + ph) * .017 * vie, -.42, .42), voix = (info.voix || 0), saut = nT > 1 ? sin(t * 2.6 + ph) * 3 * vie : 0;
      const f = (x, y) => { const L = s.plisT[j]; if (L.length) { const p = replis(L, x, y, j); x = p[0]; y = p[1] } const p = tourne(x, y, co, a); return tout(p[0] + d0[0], p[1] + d0[1] + pz * 12 + c.ty + saut - s0 * 5 + (mache - voix * .4) * 9) }; return f });
    const parle = info.voix > .45 && !['mal', 'oh', 'dodo', 'effort'].includes(humeur), cil = info.cil < .5, mot = parle ? (humeur === 'joie' ? 'joie' : 'parle') : humeur === 'mange' ? (sin(t * 13) > 0 ? 'parle' : '') : VISAGE[humeur] || (cil ? 'clos' : '');
    let o = 0; for (const [n, N] of plan(s)) { const j = +n.slice(4) || 0, ex = n[0] === 'e', c = s.c[ex ? (mot && !(nT > 1 && parle && j !== Math.floor(t * 1.3) % nT) ? mot + j : '') : n], nv = (N + 1) * (N + 1) * 4; if (!c) { V.fill(0, o, o += nv); continue }
      const f = n === 'queue' ? queue : n === 'corps' ? corps : tetes[j]; for (let b = 0; b <= N; b++) for (let i = 0; i <= N; i++) { const p = f(c[0] + (c[2] - c[0]) * i / N, c[1] + (c[3] - c[1]) * b / N); V[o++] = 50 + (p[0] - s.mil) * k; V[o++] = 104 + (p[1] - s.sol) * k; V[o++] = (c[4] + c[6] * i / N) / 1024; V[o++] = (c[5] + c[7] * b / N) / (s.hT || 512) } }
    /* tenue, elle pend sous le doigt ; accrochée, ses pattes avant sont sur le bord ; penchée, elle repose sur son point le plus bas */
    let dx = 0, dy = 0; if (tenu) { const p = tout(...s.prise); dx = -(p[0] - s.mil) * k; dy = info.prise - 104 - (p[1] - s.sol) * k } else if (accroche) { const m0 = P.length ? corps0((P[3][0] + P[3][1]) / 2, P[3][3] - 40) : pivot, p = tout(...m0); /* la patte avant est posée sur le bord */ dx = -(p[0] - s.mil) * k; dy = info.prise - 104 - (p[1] - s.sol) * k } else if (r) { let bas = -1e9; for (const p of s.bord) bas = Math.max(bas, tout(...p)[1]); dy = -(bas - s.sol - 6) * k }
    const g = info.garde ? 1 : tient && !etat.tient ? .3 : tient ? .45 : 1; etat.tient = tient; dx = m ? -dx : dx; if (g < 1) { etat.dx += (dx - etat.dx) * g; etat.dy += (dy - etat.dy) * g } else { etat.dx = dx; etat.dy = dy }
    const fl = (m ? -1 : 1) * (.62 + .38 * Math.abs(etat.flip)); for (let i = 0; i < o; i += 4) { V[i] = 50 + (V[i] - 50) * fl + etat.dx; V[i + 1] += etat.dy }
  }
  return { place, index, compte };
})();
