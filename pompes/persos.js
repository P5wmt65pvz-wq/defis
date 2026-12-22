/* Mascottes du Défi Pompes : un seul squelette (corps mou, bras et jambes souples), huit habillages.
   persoSVG(id, humeur) : image fixe. creeMascotte(id) : la même, articulée, que mascotte.js fait bouger.
   Repère : boîte de 100 × 110, pieds au sol à y = 104, corps dessiné autour de (0,0), bas du corps à +30. */
(function () {
  const PERSOS = [
    { id: 'braise', nom: 'Braise', a: '#ffd76a', c1: '#ff9d3c', c2: '#f4502a', ch: '#3a4a86', forme: 'rond', acc: 'meche', cond: 'Offert au départ', desc: 'Toujours chaud pour une série.' },
    { id: 'pepin', nom: 'Pépin', a: '#d6f7a0', c1: '#86d95c', c2: '#2f9e4c', ch: '#ffcf4a', forme: 'graine', acc: 'feuille', cond: '3 jours d\u2019affilée', desc: 'Petit mais têtu.' },
    { id: 'bloc', nom: 'Bloc', a: '#bfe2ff', c1: '#6db6fb', c2: '#2c6fd6', ch: '#ff5a4d', forme: 'carre', acc: 'bandeau', cond: '7 jours d\u2019affilée', desc: 'Solide comme un mur.' },
    { id: 'patate', nom: 'Patate', a: '#fbe6bd', c1: '#e6bb7c', c2: '#b47a3e', ch: '#ff7a2f', forme: 'patate', acc: 'taches', cond: '100 pompes au total', desc: 'Une patate qui pousse.' },
    { id: 'nuage', nom: 'Nuage', a: '#ffffff', c1: '#eaf0fb', c2: '#a9b9dc', ch: '#7f9be0', forme: 'nuage', acc: '', cond: 'Toutes les pompes du jour en une seule fois', desc: 'Léger, mais il pousse fort.' },
    { id: 'bulle', nom: 'Bulle', a: '#ffd9ea', c1: '#ff93c0', c2: '#dd4a92', ch: '#7a4fd0', forme: 'rond', acc: 'antennes', cond: '500 pompes au total', desc: 'Elle ne lâche jamais.' },
    { id: 'glacon', nom: 'Glaçon', a: '#f2fdff', c1: '#a5e8fb', c2: '#3fafd8', ch: '#2c6fd6', forme: 'carre', acc: 'givre', cond: '7 jours réussis à deux le même jour', desc: 'Garde la tête froide.' },
    { id: 'roi', nom: 'Le Roi', a: '#fff2b0', c1: '#ffcf45', c2: '#d98a06', ch: '#c62f4a', forme: 'rond', acc: 'couronne', cond: '30 jours d\u2019affilée', desc: 'Le plus rare de tous.' }
  ];
  const FORMES = {
    rond: 'M0-31C21-31 33-17 33 2 33 21 20 31 0 31S-33 21-33 2C-33-17-21-31 0-31z',
    graine: 'M0-34C16-28 31-12 31 6 31 22 18 31 0 31S-31 22-31 6C-31-12-16-28 0-34z',
    carre: 'M-15-30H15C26-30 31-24 31-13V13C31 25 26 31 15 31H-15C-26 31-31 25-31 13V-13C-31-24-26-30-15-30z',
    patate: 'M-4-33C14-36 27-22 28-5 29 5 34 9 31 19 28 29 14 31 0 31S-30 28-31 14C-32 4-27-1-26-10-24-23-16-31-4-33z',
    nuage: 'M-20 31C-32 31-38 20-32 11-39 1-32-12-20-12-17-28 2-35 12-23 25-27 35-14 30-3 39 4 37 18 29 22 27 29 22 31 15 31z'
  };
  let n = 0;
  const N = '#2b1712', f1 = v => Math.round(v * 10) / 10;
  function derriere(p) { /* ce qui dépasse derrière la tête et suit le mouvement */
    if (p.acc === 'meche') return '<path d="M-13-20C-19-34-9-40-9-52 1-47 3-42 3-37 8-41 9-46 8-50 19-42 20-29 13-18z" fill="#ffb02e"/><path d="M-6-22C-9-31-3-35-3-42 5-36 9-31 6-20z" fill="#ffe27a"/>';
    if (p.acc === 'feuille') return '<path d="M0-28C0-36 1-40 2-44" stroke="#2c7a34" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M2-42C2-56 14-61 25-58 24-46 14-39 2-42z" fill="#59bf4a"/><path d="M1-41C-2-51-12-54-20-50-18-41-9-37 1-41z" fill="#3fa03f"/>';
    if (p.acc === 'antennes') return '<g stroke="#dd4a92" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-9-26C-10-36-14-40-18-43"/><path d="M9-26C10-36 14-40 18-43"/></g><circle cx="-19" cy="-45" r="6" fill="#ffc3dd"/><circle cx="19" cy="-45" r="6" fill="#ffc3dd"/>';
    if (p.acc === 'couronne') return '<path d="M-17-24L-21-47-9-37 0-52 9-37 21-47 17-24z" fill="#ffb300" stroke="#c87a00" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-34" r="4" fill="#ff4d6d"/>';
    return '';
  }
  function devant(p) {
    if (p.acc === 'bandeau') return '<path d="M-31-19Q0-25 31-19V-10Q0-16-31-10z" fill="#ff5a4d"/>';
    if (p.acc === 'taches') return '<g fill="#8f5c2b" opacity=".45"><circle cx="-19" cy="-17" r="2.6"/><circle cx="-11" cy="-24" r="1.8"/><circle cx="21" cy="19" r="2.4"/><circle cx="-23" cy="19" r="2"/></g>';
    if (p.acc === 'givre') return '<path d="M12-23h7q5 0 5 6v6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>';
    return '';
  }
  function yeux(o) {
    const deux = d => '<g fill="none" stroke="' + N + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + d + '</g>';
    if (o === 'joie') return deux('<path d="M-17 1q6-8 12 0"/><path d="M5 1q6-8 12 0"/>');
    if (o === 'effort') return deux('<path d="M-16-6l9 5-9 5"/><path d="M16-6l-9 5 9 5"/>');
    if (o === 'dodo') return deux('<path d="M-17-1q6 5 12 0"/><path d="M5-1q6 5 12 0"/>');
    const k = o === 'oh' ? 1.18 : 1, oeil = x => '<g transform="translate(' + x + ' -1) scale(' + k + ')"><ellipse rx="6" ry="8" fill="' + N + '"/><circle cx="2" cy="-3.2" r="2.5" fill="#fff"/><circle cx="-2" cy="3.4" r="1.2" fill="#fff" opacity=".8"/></g>';
    return oeil(-11) + oeil(11);
  }
  function bouche(b) {
    if (b === 'joie') return '<path d="M-7 9Q0 11 7 9 7 19 0 19T-7 9z" fill="' + N + '"/><path d="M-3.5 16.5Q0 13.5 3.5 16.5 2 19 0 19T-3.5 16.5z" fill="#ff7d86"/>';
    if (b === 'oh') return '<ellipse cy="13" rx="3.6" ry="4.6" fill="' + N + '"/>';
    if (b === 'effort') return '<path d="M-6 13q3-4 6 0t6 0" fill="none" stroke="' + N + '" stroke-width="3" stroke-linecap="round"/>';
    if (b === 'dodo') return '<ellipse cy="12" rx="2.4" ry="2" fill="' + N + '"/>';
    return '<path d="M-5 10q5 5 10 0" fill="none" stroke="' + N + '" stroke-width="3" stroke-linecap="round"/>';
  }
  /* pose de repos ; mains et pieds sont donnés dans la boîte, pas par rapport au corps */
  const REPOS = { cx: 50, cy: 66, r: 0, sx: 1, sy: 1, hlx: 12, hly: 84, hrx: 88, hry: 84, flx: 38, fly: 101, frx: 62, fry: 101, lx: 0, ly: 0, m: 0, cl: 1, z: 1 };
  function calcule(P) {
    const a = P.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const pt = (x, y) => [P.cx + (x * P.sx) * c - (y * P.sy) * s, P.cy + (x * P.sx) * s + (y * P.sy) * c];
    const membre = (d, x, y, plie) => { const mx = (d[0] + x) / 2, my = (d[1] + y) / 2, l = Math.hypot(x - d[0], y - d[1]) || 1, k = Math.max(0, plie - l * .16);
      return 'M' + f1(d[0]) + ' ' + f1(d[1]) + 'Q' + f1(mx + (y - d[1]) / l * k) + ' ' + f1(my - (x - d[0]) / l * k) + ' ' + f1(x) + ' ' + f1(y) };
    return {
      bg: membre(pt(-25, 6), P.hlx, P.hly, 7), bd: membre(pt(25, 6), P.hrx, P.hry, -7),
      jg: membre(pt(-12, 22), P.flx, P.fly - 3, 0), jd: membre(pt(12, 22), P.frx, P.fry - 3, 0),
      pg: 'translate(' + f1(P.flx) + ' ' + f1(P.fly) + ')', pd: 'translate(' + f1(P.frx) + ' ' + f1(P.fry) + ')',
      corps: 'translate(' + f1(P.cx) + ' ' + f1(P.cy) + ') rotate(' + f1(P.r) + ') scale(' + P.sx.toFixed(3) + ' ' + P.sy.toFixed(3) + ')',
      meche: 'rotate(' + f1(P.m) + ' 0 -22)', visage: 'translate(' + f1(P.lx) + ' ' + f1(P.ly) + ')', yeux: 'translate(0 -1) scale(1 ' + P.cl.toFixed(2) + ')'
    };
  }
  function dessin(id, P, o, b) {
    const p = PERSOS.find(x => x.id === id) || PERSOS[0], g = 'ms' + (++n), k = calcule(P);
    const pied = (q, t) => '<g data-p="' + q + '" transform="' + t + '"><path d="M-9 3C-9-5-4-7 1-7S10-3 10 3z" fill="' + p.ch + '"/><path d="M-9 3H10" stroke="' + N + '" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/></g>';
    const m = (q, d, w) => '<path data-p="' + q + '" d="' + d + '" fill="none" stroke="' + p.c2 + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    return '<svg class="perso" viewBox="-6 -4 112 114" aria-hidden="true" focusable="false"><defs><radialGradient id="' + g + '" cx=".36" cy=".22" r=".95"><stop offset="0" stop-color="' + p.a + '"/><stop offset=".42" stop-color="' + p.c1 + '"/><stop offset="1" stop-color="' + p.c2 + '"/></radialGradient></defs><g data-p="tout">' +
      m('jg', k.jg, 10) + m('jd', k.jd, 10) + pied('pg', k.pg) + pied('pd', k.pd) + m('bg', k.bg, 10) + m('bd', k.bd, 10) +
      '<g data-p="corps" transform="' + k.corps + '"><g data-p="meche" transform="' + k.meche + '">' + derriere(p) + '</g><path d="' + FORMES[p.forme] + '" fill="url(#' + g + ')"/>' +
      '<ellipse cx="-13" cy="-19" rx="8" ry="4.5" transform="rotate(-28 -13 -19)" fill="#fff" opacity=".55"/>' + devant(p) +
      '<g data-p="visage" transform="' + k.visage + '"><g fill="#ff5d6c" opacity=".38"><ellipse cx="-21" cy="9" rx="5" ry="3.4"/><ellipse cx="21" cy="9" rx="5" ry="3.4"/></g><g data-p="yeux" transform="' + k.yeux + '">' + yeux(o) + '</g><g data-p="bouche">' + bouche(b) + '</g></g></g>' +
      '</g></svg>';
  }
  const FIXES = {
    '': [{}, '', ''],
    joie: [{ cy: 62, hlx: 14, hly: 34, hrx: 86, hry: 34, sy: 1.04, sx: .98, m: 4 }, 'joie', 'joie'],
    effort: [{ cy: 68, sx: 1.05, sy: .95, hlx: 24, hly: 90, hrx: 76, hry: 90 }, 'effort', 'effort']
  };
  window.PERSOS = PERSOS; window.REPOS = REPOS;
  window.persoSVG = (id, h) => { const f = FIXES[h] || FIXES['']; return dessin(id, Object.assign({}, REPOS, f[0]), f[1], f[2]) };
  window.creeMascotte = function (el, id) {
    el.innerHTML = dessin(id, REPOS, '', '');
    const q = {}; el.querySelectorAll('[data-p]').forEach(e => q[e.dataset.p] = e); let o = '', b = '', der = {};
    return { pose(P, oeil, bou, sens) {
      const k = calcule(P); for (const c in k) if (der[c] !== k[c]) { der[c] = k[c]; q[c].setAttribute(c.length === 2 && c[0] !== 'p' ? 'd' : 'transform', k[c]) }
      if (oeil !== o) { o = oeil; q.yeux.innerHTML = yeux(o) } if (bou !== b) { b = bou; q.bouche.innerHTML = bouche(b) }
      const t = sens < 0 ? 'matrix(-1 0 0 1 100 0)' : ''; if (der.t !== t) { der.t = t; q.tout.setAttribute('transform', t) }
    } };
  };
})();
