/* L'appartement vu en coupe, en 3D isométrique, dessiné en SVG. Aucune image : des boîtes, des cylindres, une seule lumière (de gauche).
   x descend vers la droite, y descend vers la gauche, z monte. Une unité = 50 cm environ.
   APPART.dessine({ objets: Set, cartons: [{ id, p, x, y }], brut: Set de pièces pas encore peintes, nuit, neuf: Set }) rend le SVG ; chaque forme porte data-p (la pièce) et data-o (l'objet, ou c-id pour un carton). */
const APPART = (() => {
  const L = 11, P = 8, H = 2.7, U = 40, C = Math.cos(Math.PI / 6), S = .5;
  const PIECES = {
    chambre: { nom: 'La chambre', x: [0, 4.6], y: [0, 4], sol: '#E2A45F', mur: '#7FA6F5' },
    eau: { nom: 'La salle d’eau', x: [4.6, 7.4], y: [0, 4], sol: '#E9F4F1', mur: '#8ED8C6' },
    cuisine: { nom: 'La cuisine', x: [7.4, 11], y: [0, 4], sol: '#FFF6EA', mur: '#FFF0D2' },
    sejour: { nom: 'Le séjour', x: [0, 7.4], y: [4, 8], sol: '#E2A45F', mur: '#F79AB5' },
    entree: { nom: 'L’entrée', x: [7.4, 11], y: [4, 8], sol: '#D96B4A', mur: '#FFF0D2' }
  };
  let nuit = false, formes = [], ctx = {};
  const px = (x, y, z) => [(x - y) * C * U, (x + y) * S * U - z * U];
  const pt = (x, y, z) => px(x, y, z).map(n => n.toFixed(1)).join(',');
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (c, d, k) => { const a = hex(c), b = hex(d); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('') };
  /* la nuit, tout glisse vers le violet, sauf ce qui éclaire */
  const ton = (c, k = 0, lueur) => { const t = k > 0 ? mix(c, '#ffffff', k) : mix(c, '#3a1d3f', -k); return nuit && !lueur ? sombre(t) : t };
  const sombre = c => '#' + hex(c).map((v, i) => Math.round(v * [.56, .46, .74][i] + [10, 4, 22][i]).toString(16).padStart(2, '0')).join('');
  const poly = (pts, f, extra = '') => '<polygon points="' + pts.map(p => pt(...p)).join(' ') + '" fill="' + f + '" ' + extra + '/>';
  const trait = (a, b, f, w = 1.5) => { const [p, q] = [px(...a), px(...b)]; return '<path d="M' + p.map(n => n.toFixed(1)) + 'L' + q.map(n => n.toFixed(1)) + '" stroke="' + f + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>' };
  const pose = (b, svg) => formes.push({ b, svg, ...ctx });

  /* une boîte : dessus clair, face gauche normale, face droite à l'ombre */
  const boite = (x, y, z, l, p, h, c, o = {}) => {
    const X = x + l, Y = y + p, Z = z + h, e = o.lueur;
    pose([x, y, z, X, Y, Z],
      poly([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], ton(o.gauche || c, 0, e)) +
      poly([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], ton(o.droite || c, -.2, e)) +
      poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], ton(o.dessus || c, .2, e)) + (o.plus ? o.plus(X, Y, Z) : ''));
  };
  const rx = r => (r * U * 1.2247).toFixed(1), ry = r => (r * U * .7071).toFixed(1);
  const rond = (x, y, z, r, f, extra = '') => { const [a, b] = px(x, y, z); return '<ellipse cx="' + a.toFixed(1) + '" cy="' + b.toFixed(1) + '" rx="' + rx(r) + '" ry="' + ry(r) + '" fill="' + f + '" ' + extra + '/>' };
  let nGrad = 0, tourG = 0;
  const cyl = (x, y, z, r, h, c, o = {}) => {
    const r2 = o.r2 ?? r, [a, b] = px(x, y, z), [, d] = px(x, y, z + h), A = +rx(r), B = +ry(r), A2 = +rx(r2), B2 = +ry(r2), id = 'g' + tourG + '-' + nGrad++;
    pose([x - r, y - r, z, x + r, y + r, z + h],
      '<linearGradient id="' + id + '"><stop offset=".1" stop-color="' + ton(c, .12, o.lueur) + '"/><stop offset="1" stop-color="' + ton(c, -.24, o.lueur) + '"/></linearGradient>' +
      '<path d="M' + (a - A2).toFixed(1) + ' ' + d.toFixed(1) + 'L' + (a - A).toFixed(1) + ' ' + b.toFixed(1) + 'A' + A + ' ' + B + ' 0 0 0 ' + (a + A).toFixed(1) + ' ' + b.toFixed(1) + 'L' + (a + A2).toFixed(1) + ' ' + d.toFixed(1) + 'Z" fill="url(#' + id + ')"/>' +
      rond(x, y, z + h, r2, ton(o.dessus || c, .24, o.lueur)) + (o.plus ? o.plus(a, d) : ''));
  };
  /* un dessin libre, posé à un endroit, toujours face à nous */
  const libre = (x, y, z, t, h, f) => { const [a, b] = px(x, y, z); pose([x - t, y - t, z, x + t, y + t, z + h], '<g transform="translate(' + a.toFixed(1) + ' ' + b.toFixed(1) + ')">' + f + '</g>') };
  /* à plat sur le sol, sur le mur du fond droit (y = 0) ou du fond gauche (x = 0) */
  const ombre = (x, y, l, p) => poly([[x, y, 0], [x + l, y, 0], [x + l, y + p, 0], [x, y + p, 0]], '#3a1d3f', 'opacity=".13"');
  const murD = (x0, x1, z0, z1, f, e = '') => poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], f, e);
  const murG = (y0, y1, z0, z1, f, e = '') => poly([[0, y0, z0], [0, y1, z0], [0, y1, z1], [0, y0, z1]], f, e);

  /* ---- le gros œuvre : toujours là, même vide ---- */
  function fond() {
    let s = '';
    const B = '#FFFFFF', bord = '#C9B8C6';
    s += poly([[0, P, -.45], [L, P, -.45], [L, P, 0], [0, P, 0]], ton('#F4E9EE')) + poly([[L, 0, -.45], [L, P, -.45], [L, P, 0], [L, 0, 0]], ton('#F4E9EE', -.2));
    for (const [k, p] of Object.entries(PIECES)) {
      const [x0, x1] = p.x, [y0, y1] = p.y;
      if (etat.brut.has(k)) { s += '<g data-p="' + k + '" class="sol">' + poly([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], ton('#D3C7D6')) + '</g>'; continue }
      s += '<g data-p="' + k + '" class="sol">' + poly([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], ton(p.sol));
      if (k === 'chambre' || k === 'sejour') { for (let y = y0 + .5, i = 0; y < y1; y += .5, i++) { s += trait([x0, y, 0], [x1, y, 0], ton(p.sol, -.16), 1); for (let x = x0 + (i % 3) * .9 + .6; x < x1; x += 2.6) s += trait([x, y - .5, 0], [x, y, 0], ton(p.sol, -.16), 1) } }
      if (k === 'eau') { for (let y = y0; y <= y1; y += .5) s += trait([x0, y, 0], [x1, y, 0], ton('#A9D6CB'), 1); for (let x = x0; x <= x1; x += .56) s += trait([x, y0, 0], [x, y1, 0], ton('#A9D6CB'), 1) }
      if (k === 'cuisine') for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) s += poly([[x0 + i * .6, j * 4 / 7, 0], [x0 + i * .6 + .6, j * 4 / 7, 0], [x0 + i * .6 + .6, (j + 1) * 4 / 7, 0], [x0 + i * .6, (j + 1) * 4 / 7, 0]], ton('#EF5B45'));
      if (k === 'entree') { for (let y = y0; y <= y1; y += .8) s += trait([x0, y, 0], [x1, y, 0], ton(p.sol, .3), 1); for (let x = x0; x <= x1; x += .9) s += trait([x, y0, 0], [x, y1, 0], ton(p.sol, .3), 1) }
      s += '</g>';
    }
    /* murs du fond, avec leur tranche blanche */
    const m = (k, svg) => '<g data-p="' + k + '" class="mur">' + svg + '</g>';
    const c = k => etat.brut.has(k) ? '#ECE3ED' : PIECES[k].mur, sec = etat.brut.has('eau');
    s += m('sejour', murG(4, 8, 0, H, ton(c('sejour')))) + m('chambre', murG(0, 4, 0, H, ton(c('chambre'))) + murD(0, 4.6, 0, H, ton(c('chambre'), -.16)));
    s += m('eau', murD(4.6, 7.4, 0, H, ton(sec ? '#ECE3ED' : '#CFEFE6', -.1)) + (sec ? '' : murD(4.6, 7.4, 0, 1.5, ton(PIECES.eau.mur, -.12))));
    if (!sec) { for (let x = 4.6; x < 7.4; x += .4) s += trait([x, 0, 0], [x, 0, 1.5], ton(PIECES.eau.mur, .25), 1); for (let z = .3; z <= 1.5; z += .3) s += trait([4.6, 0, z], [7.4, 0, z], ton(PIECES.eau.mur, .25), 1) }
    s += m('cuisine', murD(7.4, 11, 0, H, ton(c('cuisine'), -.08)));
    s += murG(0, 8, 0, .14, ton(B)) + murD(0, 11, 0, .14, ton(B, -.12));
    const ep = .16;
    s += poly([[0, 0, H], [0, P, H], [-ep, P, H], [-ep, -ep, H], [L, -ep, H], [L, 0, H]], ton(B)) + poly([[-ep, P, -.45], [0, P, -.45], [0, P, H], [-ep, P, H]], ton('#F4E9EE')) + poly([[L, -ep, -.45], [L, 0, -.45], [L, 0, H], [L, -ep, H]], ton('#F4E9EE', -.2));
    /* fenêtres : ciel de jour ou nuit avec les voisins allumés */
    const fen = (g, a, b, z0, z1) => { const M = g ? murG : murD, u = (a + b) / 2, vit = nuit ? '#4A3A86' : '#BFE6FF';
      let f = M(a - .1, b + .1, z0 - .1, z1 + .1, ton(B, g ? 0 : -.1)) + M(a, b, z0, z1, vit);
      f += nuit ? [[.2, .3], [.45, .65], [.7, .35], [.82, .75]].map(([i, j]) => M(a + (b - a) * i, a + (b - a) * i + .13, z0 + (z1 - z0) * j, z0 + (z1 - z0) * j + .16, '#FFD978')).join('') : M(a, b, z0, z0 + .4, '#9ED39B') + poly(g ? [[0, a + .15, z0 + .4], [0, a + .5, z0 + .4], [0, a + .9, z1], [0, a + .55, z1]] : [[a + .15, 0, z0 + .4], [a + .5, 0, z0 + .4], [a + .9, 0, z1], [a + .55, 0, z1]], '#ffffff', 'opacity=".45"');
      return f + M(u - .035, u + .035, z0, z1, ton(B, g ? 0 : -.1)) };
    s += fen(1, 1.4, 2.9, 1.05, 2.25) + fen(1, 5, 7, .75, 2.3) + fen(0, 9.25, 10.35, 1.45, 2.3);
    /* lumière du jour qui entre et tombe sur le sol */
    if (!nuit) s += poly([[.1, 5, 0], [.1, 7, 0], [2.6, 7.7, 0], [2.6, 5.7, 0]], '#FFF3C4', 'opacity=".4"') + poly([[.1, 1.4, 0], [.1, 2.9, 0], [2, 3.5, 0], [2, 2, 0]], '#FFF3C4', 'opacity=".4"');
    return s;
  }
  /* cloisons basses, coupées pour qu'on voie derrière, avec le passage des portes */
  function cloisons() {
    const h = .62, e = .12, c = '#FFFFFF';
    const cl = (x, y, l, p) => boite(x, y, 0, l, p, h, c, { gauche: '#F7EDF1' });
    cl(0, 4 - e / 2, 3.1, e); cl(4.1, 4 - e / 2, 1.2, e); cl(6.2, 4 - e / 2, 1.6, e); cl(9.4, 4 - e / 2, 1.6, e);
    cl(4.6 - e / 2, 0, e, 3.94); cl(7.4 - e / 2, 0, e, 3.94); cl(7.4 - e / 2, 4.06, e, 1.1); cl(7.4 - e / 2, 6.7, e, 1.3);
  }
  function fixes() {
    ctx = { p: 'eau' };
    boite(4.75, .1, 0, 1.15, 1.15, .14, '#FFFFFF'); // douche
    libre(5.3, .12, .2, .05, 2.2, '<path d="M0 0V-84h16" stroke="' + ton('#9AA3B5') + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 -84h16l-3 8h-10z" fill="' + ton('#C5CCDA') + '"/>');
    boite(6.25, .06, 0, .7, .34, 1.15, '#FFFFFF'); cyl(6.6, .82, 0, .22, .46, '#FFFFFF', { r2: .33, plus: (a, d) => '<ellipse cx="' + a + '" cy="' + d + '" rx="11" ry="6.4" fill="' + ton('#CFE6F2') + '"/>' }); // toilettes
    boite(6.55, 2.1, 0, .72, .95, .82, '#F4B63F', { plus: (X, Y, Z) => rond(6.9, 2.57, Z, .27, ton('#FFFFFF')) + rond(6.9, 2.57, Z, .2, ton('#CFE6F2')) }); // lavabo
    ctx = { p: 'cuisine' };
    boite(8.35, .06, 0, 2.6, .85, 1.0, '#2F6B5E', { dessus: '#F6E7D0', plus: (X, Y, Z) => [8.99, 9.65, 10.3].map(x => trait([x, Y, .08], [x, Y, Z - .1], ton('#1F4E44'), 1.6)).join('') + poly([[9.3, .2, Z], [10.05, .2, Z], [10.05, .74, Z], [9.3, .74, Z]], ton('#A9B2C2')) + poly([[9.36, .28, Z], [9.99, .28, Z], [9.99, .74, Z], [9.36, .74, Z]], ton('#7F8AA0')) });
    boite(10.12, .9, 0, .83, 1.7, 1.0, '#2F6B5E', { dessus: '#F6E7D0', plus: (X, Y, Z) => poly([[10.22, 1.35, Z], [10.85, 1.35, Z], [10.85, 2.35, Z], [10.22, 2.35, Z]], ton('#2A2433')) + rond(10.53, 1.62, Z, .15, ton('#5C5168')) + rond(10.53, 2.07, Z, .15, ton('#5C5168')) });
    ctx = { p: 'entree' };
    /* la porte d'entrée, entrouverte, au bout à droite */
    boite(10.86, 5.2, 0, .1, .1, 2.15, '#FFFFFF'); boite(10.86, 6.4, 0, .1, .1, 2.15, '#FFFFFF'); boite(10.86, 5.2, 2.15, .1, 1.3, .1, '#FFFFFF');
    pose([10, 5.28, 0, 10.86, 5.34, 2.1], poly([[10, 5.34, 0], [10.86, 5.34, 0], [10.86, 5.34, 2.1], [10, 5.34, 2.1]], ton('#3657E8')) + poly([[10.14, 5.34, 1.15], [10.72, 5.34, 1.15], [10.72, 5.34, 1.95], [10.14, 5.34, 1.95]], ton('#3657E8', .14)) + poly([[10.14, 5.34, .2], [10.72, 5.34, .2], [10.72, 5.34, .98], [10.14, 5.34, .98]], ton('#3657E8', .14)) + rond(10.1, 5.36, 1.06, .045, '#FFD23F'));
  }

  /* ---- ce qu'on gagne ---- */
  const lampe = (x, y, z, h, c) => { cyl(x, y, z, .16, .05, '#4B3B57'); libre(x, y, z + .05, .02, h, '<path d="M0 0V-' + h * U + '" stroke="' + ton('#4B3B57') + '" stroke-width="3"/>'); cyl(x, y, z + h, .27, .36, c, { r2: .17, lueur: nuit }) };
  const O = {
    lit: ['chambre', () => { boite(.25, .3, 0, 2.05, 2.5, .3, '#B8753C'); boite(.3, .35, .3, 1.95, 2.4, .24, '#FFFFFF'); boite(.26, 1.15, .4, 2.03, 1.62, .2, '#F25C45', { dessus: '#F46F58', plus: (X, Y, Z) => [.5, 1.02, 1.54].map(d => poly([[.26 + d, 1.15, Z], [.26 + d + .22, 1.15, Z], [.26 + d + .22, Y, Z], [.26 + d, Y, Z]], ton('#FFB4A3', .1))).join('') }); boite(.42, .45, .54, .8, .5, .16, '#FFFFFF'); boite(1.33, .45, .54, .8, .5, .16, '#FFE3EA'); boite(.2, .12, 0, 2.15, .14, 1.15, '#B8753C') }],
    armoire: ['chambre', () => boite(3.2, .08, 0, 1.25, .72, 2.1, '#F4B63F', { plus: (X, Y, Z) => trait([3.825, Y, .1], [3.825, Y, Z - .1], ton('#B97F1C'), 2) + rond(3.72, Y, 1.05, .035, ton('#7A5210')) + rond(3.93, Y, 1.05, .035, ton('#7A5210')) })],
    chevet: ['chambre', () => { boite(2.5, .15, 0, .55, .5, .55, '#FFFFFF'); lampe(2.77, .4, .55, .3, '#FFD35A') }],
    cadre: ['sejour', () => pose([.01, 4.2, 1.2, .02, 4.85, 2.1], murG(4.18, 4.84, 1.2, 2.1, ton('#4B3B57')) + murG(4.24, 4.78, 1.27, 2.03, ton('#FFF6EA')) + murG(4.24, 4.78, 1.27, 1.55, ton('#2F6B5E')) + '<circle cx="' + px(0, 4.5, 1.72)[0].toFixed(1) + '" cy="' + px(0, 4.5, 1.72)[1].toFixed(1) + '" r="6" fill="' + ton('#F25C45') + '"/>')],
    canape: ['sejour', () => { const c = '#2F6B5E'; boite(.25, 4.95, 0, .28, 2.1, 1.0, c); boite(.53, 4.7, 0, .95, .26, .68, c); boite(.53, 7.04, 0, .95, .26, .68, c); boite(.53, 4.96, .1, .95, 1.03, .38, '#3B8273'); boite(.53, 6.01, .1, .95, 1.03, .38, '#3B8273'); boite(.56, 5.06, .48, .18, .5, .44, '#FFD23F'); boite(.56, 6.42, .48, .18, .5, .44, '#F79AB5') }],
    tapis: ['sejour', () => pose([1.7, 4.8, 0, 4.2, 7.3, .01], rond(2.95, 6.05, 0, 1.25, ton('#FFF6EA')) + rond(2.95, 6.05, 0, 1.02, ton('#3657E8')) + rond(2.95, 6.05, 0, .72, ton('#FFF6EA')) + rond(2.95, 6.05, 0, .42, ton('#F25C45')))],
    basse: ['sejour', () => { cyl(2.95, 6.05, .02, .12, .38, '#B8753C'); cyl(2.95, 6.05, .4, .58, .08, '#E9B779', { plus: (a, d) => '<rect x="' + (a - 15) + '" y="' + (d - 7) + '" width="17" height="5" rx="1" fill="' + ton('#F79AB5') + '"/><rect x="' + (a - 14) + '" y="' + (d - 11) + '" width="17" height="5" rx="1" fill="' + ton('#3657E8') + '"/>' }); cyl(3.2, 6.12, .48, .08, .13, '#FFFFFF') }],
    table: ['sejour', () => { const ch = (x, y, d) => { boite(x, y, 0, .5, .5, .5, '#F25C45', { gauche: '#F25C45' }); d === 1 ? boite(x, y, .5, .5, .1, .62, '#F25C45') : boite(x, y, .5, .1, .5, .62, '#F25C45') }; ch(5.35, 4.42, 1); ch(4.35, 5.5, 2); [[5, 5.1], [6.2, 5.1], [5, 6.4], [6.2, 6.4]].forEach(([x, y]) => boite(x, y, 0, .12, .12, .82, '#B8753C')); boite(4.93, 5.03, .82, 1.46, 1.56, .1, '#E9B779', { plus: (X, Y, Z) => rond(5.45, 5.45, Z, .26, ton('#FFFFFF')) + rond(5.45, 5.45, Z, .17, ton('#DDEBF7')) + rond(5.9, 6.12, Z, .26, ton('#FFFFFF')) + rond(5.9, 6.12, Z, .17, ton('#DDEBF7')) }) }],
    etagere: ['chambre', () => { const L = ['#F25C45', '#FFD23F', '#3657E8', '#FFFFFF', '#2F6B5E', '#F79AB5']; boite(.08, 3.05, 0, .42, .8, 1.75, '#FFFFFF', { droite: '#E9DCE6', plus: X => { let s = ''; for (let r = 0; r < 3; r++) { const z = .12 + r * .55; s += poly([[X, 3.13, z], [X, 3.77, z], [X, 3.77, z + .45], [X, 3.13, z + .45]], ton('#8C7596')); for (let i = 0; i < 5; i++) s += poly([[X, 3.16 + i * .115, z], [X, 3.25 + i * .115, z], [X, 3.25 + i * .115, z + .28 + (i * 7 + r * 3) % 4 * .04], [X, 3.16 + i * .115, z + .28 + (i * 7 + r * 3) % 4 * .04]], ton(L[(i + r * 2) % 6])) } return s } }) }],
    bureau: ['chambre', () => { [[2.95, 2.75], [4.3, 2.75], [2.95, 3.55], [4.3, 3.55]].forEach(([x, y]) => boite(x, y, 0, .08, .08, .76, '#4B3B57')); boite(2.9, 2.7, .76, 1.52, .98, .08, '#FFF6EA', { plus: (X, Y, Z) => poly([[3.2, 3.02, Z], [3.8, 3.02, Z], [3.8, 3.42, Z], [3.2, 3.42, Z]], ton('#5C5168')) + poly([[4, 2.9, Z], [4.28, 2.9, Z], [4.28, 3.3, Z], [4, 3.3, Z]], ton('#FFD23F')) }); pose([3.2, 2.98, .84, 3.8, 3.02, 1.26], poly([[3.2, 3, .84], [3.8, 3, .84], [3.8, 2.94, 1.26], [3.2, 2.94, 1.26]], ton('#4B3B57')) + poly([[3.25, 3, .89], [3.75, 3, .89], [3.75, 2.95, 1.22], [3.25, 2.95, 1.22]], nuit ? '#BFE6FF' : '#DDF1FF')) }],
    machine: ['eau', () => boite(4.75, 2.55, 0, .92, .92, 1.05, '#FFFFFF', { plus: (X, Y, Z) => { const [a, b] = px(5.21, Y, .5); return poly([[4.8, Y, .87], [5.62, Y, .87], [5.62, Y, 1.0], [4.8, Y, 1.0]], ton('#DCE3EC')) + '<g transform="matrix(.866 .5 0 1 ' + a.toFixed(1) + ' ' + b.toFixed(1) + ')"><circle r="13.5" fill="' + ton('#A9B2C2') + '"/><circle r="10" fill="' + ton('#5E93C7') + '"/><path class="tambour" d="M-9 2q4.500-5 9 0t9 0a9.500 9.500 0 0 1-18 0" fill="' + ton('#BFE6FF') + '"/></g>' } })],
    miroir: ['eau', () => pose([6.45, .01, 1.55, 7.2, .02, 2.4], murD(6.42, 7.22, 1.55, 2.42, ton('#F4B63F', -.1)) + murD(6.49, 7.15, 1.62, 2.35, ton('#D6EDF7')) + poly([[6.6, 0, 1.62], [6.75, 0, 1.62], [7.05, 0, 2.35], [6.9, 0, 2.35]], '#ffffff', 'opacity="' + (nuit ? .2 : .7) + '"'))],
    etendoir: ['eau', () => { boite(6.05, 3.25, .7, 1.2, .04, .04, '#A9B2C2'); boite(6.05, 3.65, .7, 1.2, .04, .04, '#A9B2C2'); [6.05, 7.2].forEach(x => { boite(x, 3.25, 0, .04, .04, .7, '#A9B2C2'); boite(x, 3.65, 0, .04, .04, .7, '#A9B2C2') }); boite(6.2, 3.66, .3, .4, .05, .42, '#F25C45'); boite(6.72, 3.66, .22, .32, .05, .5, '#FFD23F') }],
    frigo: ['cuisine', () => boite(7.52, .08, 0, .8, .85, 1.95, '#F79AB5', { plus: (X, Y, Z) => trait([7.52, Y, 1.3], [X, Y, 1.3], ton('#C65F80'), 2) + trait([8.2, Y, .8], [8.2, Y, 1.18], ton('#FFFFFF'), 3) + trait([8.2, Y, 1.42], [8.2, Y, 1.65], ton('#FFFFFF'), 3) + poly([[7.66, Y, 1.5], [7.88, Y, 1.5], [7.88, Y, 1.74], [7.66, Y, 1.74]], ton('#FFD23F')) })],
    casserole: ['cuisine', () => { cyl(10.53, 2.07, 1.0, .2, .22, '#F25C45', { dessus: '#FFB4A3' }); if (!nuit) libre(10.53, 2.07, 1.25, .1, .6, '<path class="vapeur" d="M-5 -4q-6-8 0-15t0-15M6 -8q-6-8 0-15" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>') }],
    outils: ['cuisine', () => { boite(7.6, 3.1, 0, .72, .42, .36, '#F25C45', { plus: (X, Y, Z) => trait([7.72, 3.3, Z + .16], [8.2, 3.3, Z + .16], ton('#4B3B57'), 4) + trait([7.72, 3.3, Z], [7.72, 3.3, Z + .16], ton('#4B3B57'), 4) + trait([8.2, 3.3, Z], [8.2, 3.3, Z + .16], ton('#4B3B57'), 4) }) }],
    velo: ['entree', () => libre(8.55, 7.55, 0, .7, 1.2, '<g stroke-linecap="round" stroke-linejoin="round" fill="none" transform="matrix(.866 .5 0 1 0 -21)"><g stroke="' + ton('#4B3B57') + '" stroke-width="3.500"><circle cx="-25" r="17"/><circle cx="25" r="17"/></g><path d="M-25 0L-9 -24H16L-2 1H-25M-2 1L-11 -30M25 0L14 -32h9" stroke="' + ton('#FFD23F') + '" stroke-width="4"/><path d="M-17 -31h12" stroke="' + ton('#4B3B57') + '" stroke-width="5"/></g>')],
    clefs: ['entree', () => { boite(7.5, 4.12, 0, 1.35, .42, .85, '#FFFFFF', { plus: (X, Y, Z) => trait([8.17, Y, .08], [8.17, Y, Z - .08], ton('#C9B8C6'), 1.6) + rond(8.05, 4.32, Z, .13, ton('#3657E8')) + rond(8.05, 4.32, Z, .09, ton('#FFD23F')) }) }],
    plante: ['sejour', () => { const m = etat.soucis.has('plante'), v = m ? '#B7A24A' : '#3E9B5C'; cyl(6.75, 7.35, 0, .2, .42, '#F25C45', { r2: .27, dessus: '#6B4630' }); libre(6.75, 7.35, .4, .25, 1.4, '<g class="' + (m ? 'fane' : 'feuilles') + '" stroke-linecap="round">' + (m ? [[-26, -8], [-15, -26], [0, -32], [16, -24], [27, -6]] : [[-24, -34], [-13, -52], [2, -62], [16, -50], [26, -32]]).map(([x, y], i) => '<path d="M0 0Q' + x * .3 + ' ' + y * .9 + ' ' + x + ' ' + y + 'Q' + x * .95 + ' ' + y * .35 + ' 0 0Z" fill="' + ton(v, i % 2 ? .14 : -.05) + '"/>').join('') + '</g>') }],
    parapluie: ['entree', () => { cyl(10.55, 4.5, 0, .2, .55, '#3657E8', { dessus: '#2A1D3F' }); libre(10.55, 4.5, .55, .12, .8, '<path d="M-3 4L-7 -24q-1-9 6-9M5 4l3-28" stroke="' + ton('#F25C45') + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-7 -24q-1-9 6-9" stroke="' + ton('#4B3B57') + '" stroke-width="4" fill="none" stroke-linecap="round"/>') }],
    box: ['sejour', () => { boite(4.2, 4.1, 0, .62, .36, .46, '#FFFFFF'); boite(4.28, 4.16, .46, .46, .24, .12, '#4B3B57'); libre(4.5, 4.28, .58, .1, .7, '<path d="M-7 0V-13M7 0V-13" stroke="' + ton('#4B3B57') + '" stroke-width="3" stroke-linecap="round"/><path d="M-9 -20a13 13 0 0 1 18 0M-4.500 -14.500a6.500 6.500 0 0 1 9 0" stroke="' + ton('#3657E8', .2, true) + '" stroke-width="3" fill="none" stroke-linecap="round"/>') }],
    boite: ['entree', () => { boite(9.55, 4.3, 0, .08, .08, .75, '#4B3B57'); boite(9.3, 4.14, .75, .6, .4, .42, '#FFD23F', { plus: (X, Y, Z) => poly([[9.4, Y, Z - .16], [9.8, Y, Z - .16], [9.8, Y, Z - .1], [9.4, Y, Z - .1]], ton('#7A5210')) }) }],
    fumee: ['chambre', () => pose([2.62, .01, 2.2, 3, .06, 2.6], '<g transform="translate(' + px(2.8, 0, 2.42).map(n => n.toFixed(1)).join(' ') + ') matrix(.866 .5 0 1 0 0)"><circle r="9" fill="' + ton('#FFFFFF') + '"/><circle r="9" fill="none" stroke="' + ton('#C9B8C6') + '" stroke-width="1.500"/><circle r="2.500" fill="' + ton('#F25C45', 0, true) + '"/></g>')],
    tirelire: ['sejour', () => { boite(6.72, 4.12, 0, .55, .45, .6, '#B8753C'); libre(6.99, 4.34, .6, .2, .5, '<path d="M-9 -2v5M8 -2v5" stroke="' + ton('#C65F80') + '" stroke-width="5" stroke-linecap="round"/><ellipse cy="-9" rx="15" ry="11" fill="' + ton('#F79AB5') + '"/><ellipse cx="13" cy="-8" rx="4.500" ry="5" fill="' + ton('#C65F80') + '"/><path d="M4 -19l6-5 1 8z" fill="' + ton('#C65F80') + '"/><path d="M-6 -19h8" stroke="' + ton('#4B3B57') + '" stroke-width="2.500" stroke-linecap="round"/>') }],
    enceinte: ['sejour', () => { boite(3.3, 4.12, 0, .6, .38, .5, '#B8753C'); boite(3.38, 4.16, .5, .42, .3, .5, '#4B3B57', { plus: (X, Y) => { const [a, b] = px(3.59, Y, .74); return '<g transform="matrix(.866 .5 0 1 ' + a.toFixed(1) + ' ' + b.toFixed(1) + ')"><circle r="6" fill="' + ton('#F79AB5') + '"/><circle r="2.500" fill="' + ton('#4B3B57') + '"/></g>' } }) }]
  };
  /* ce qui traîne quand la maison ne tourne plus */
  const T = {
    /* les quatre défauts à repérer dans la situation « état des lieux » */
    moisi: ['sejour', () => pose([.01, 7.1, .2, .02, 7.9, 1.6], [[7.12, .5, 5], [7.22, .78, 8], [7.34, .55, 11], [7.45, 1.02, 7], [7.5, .74, 12], [7.6, .5, 8], [7.68, .95, 10], [7.8, .68, 9], [7.36, 1.28, 4], [7.58, 1.3, 6], [7.78, 1.2, 4], [7.9, .92, 5], [7.88, .45, 6]].map(([y, z, r]) => { const [a, b] = px(0, y, z); return '<ellipse cx="' + a.toFixed(1) + '" cy="' + b.toFixed(1) + '" rx="' + r * .75 + '" ry="' + r * .9 + '" fill="' + ton('#3F4A3A') + '" opacity=".5"/>' }).join(''))],
    vitre: ['chambre', () => pose([.01, 1.4, 1.05, .02, 2.9, 2.25], [[[1.5, 2.15], [2, 1.8]], [[2, 1.8], [1.75, 1.5]], [[2, 1.8], [2.45, 1.95]], [[2, 1.8], [2.3, 1.3]], [[2.45, 1.95], [2.8, 2.15]], [[1.75, 1.5], [1.5, 1.2]]].map(([a, b]) => trait([0, ...a], [0, ...b], '#24163A', 3)).join(''))],
    flaque: ['cuisine', () => { pose([8.7, 1.1, 0, 10, 2.3, .01], rond(9.35, 1.7, 0, .5, ton('#5AA7EE')) + rond(9.75, 1.45, 0, .28, ton('#5AA7EE')) + rond(9.25, 1.62, 0, .22, ton('#BFE6FF'))); }],
    carreau: ['entree', () => pose([8.3, 6.2, 0, 10.1, 7.6, .01], poly([[8.3, 6.4, 0], [9.2, 6.4, 0], [9.2, 7.2, 0], [8.3, 7.2, 0]], ton('#8A3A25')) + trait([8.3, 6.6, 0], [8.9, 6.9, 0], ton('#F6E7D0'), 3) + trait([8.9, 6.9, 0], [9.2, 6.5, 0], ton('#F6E7D0'), 3) + trait([8.9, 6.9, 0], [8.75, 7.2, 0], ton('#F6E7D0'), 3))],
    linge: ['chambre', () => libre(2.75, 2.1, 0, .35, .4, '<path d="M-24 4q2-18 16-16q6-9 17-2q15-1 15 14q-2 10-24 10t-24-6z" fill="' + ton('#3657E8') + '"/><path d="M-12 -11q8 6 3 16l-9 3M8 -13q-3 8 6 14" stroke="' + ton('#3657E8', -.3) + '" stroke-width="2" fill="none"/><path d="M-1 -9q10-3 12 7l-11 5z" fill="' + ton('#FFD23F') + '"/>')],
    vaisselle: ['cuisine', () => { for (let i = 0; i < 4; i++) cyl(8.85 + i % 2 * .03, .5, 1 + i * .07, .2, .06, i % 2 ? '#DDEBF7' : '#FFFFFF') }],
    poubelle: ['cuisine', () => libre(9.1, 3.2, 0, .3, .8, '<path d="M-17 2q-6-24 9-34l-4-7h22l-4 7q17 10 11 34q-17 8-34 0z" fill="' + ton('#4B3B57') + '"/><path d="M-8 -31h13" stroke="' + ton('#F25C45') + '" stroke-width="4" stroke-linecap="round"/>')]
  };
  const carton = (x, y, t) => boite(x, y, 0, t, t * .85, t * .72, '#D9A066', { plus: (X, Y, Z) => poly([[x + t * .4, y, Z], [x + t * .58, y, Z], [x + t * .58, Y, Z], [x + t * .4, Y, Z]], ton('#F6DDB0')) + poly([[x + t * .4, Y, Z - .2], [x + t * .58, Y, Z - .2], [x + t * .58, Y, Z], [x + t * .4, Y, Z]], ton('#F6DDB0', -.1)) });

  /* du plus loin au plus près : une forme passe avant une autre si elle est derrière, à gauche ou dessous */
  function range(l) {
    const E = .001, avant = (a, b) => a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E, n = l.length, vu = new Uint8Array(n), out = [];
    const seTouchent = (a, b) => { const f = q => [(q[0] - q[4]) * C, (q[3] - q[1]) * C, (q[0] + q[1]) * S - q[5], (q[3] + q[4]) * S - q[2]], p = f(a), r = f(b); return p[0] < r[1] - E && r[0] < p[1] - E && p[2] < r[3] - E && r[2] < p[3] - E };
    const dep = l.map((f, i) => l.reduce((d, g, j) => { if (i !== j && seTouchent(f.b, g.b) && avant(g.b, f.b) && !avant(f.b, g.b)) d.push(j); return d }, []));
    const va = i => { if (vu[i]) return; vu[i] = 1; dep[i].forEach(va); out.push(l[i]) };
    l.map((f, i) => [f.b[0] + f.b[1] + f.b[2] * .1, i]).sort((a, b) => a[0] - b[0]).forEach(([, i]) => va(i));
    return out;
  }
  let etat, places = {};
  const CADRE = [-P * C * U - 26, -H * U - 26, (L + P) * C * U + 52, (L + P) * S * U + H * U + 74];
  function dessine(e) {
    etat = { objets: e.objets || new Set(), soucis: e.soucis || new Set(), neuf: e.neuf || new Set(), brut: e.brut || new Set() }; nuit = !!e.nuit; formes = []; nGrad = 0; tourG++; ctx = {};
    cloisons(); fixes();
    for (const [k, [p, f]] of Object.entries(O)) if (etat.objets.has(k)) { ctx = { p, o: k }; f() }
    for (const [k, [p, f]] of Object.entries(T)) if (etat.soucis.has(k)) { ctx = { p, o: k }; f() }
    /* chaque carton cherche une place libre dans sa pièce, au plus près de l'endroit voulu ; places[id] = où poser l'étiquette */
    places = {}; const T0 = .8, prend = (x, y, t) => formes.some(f => f.b[5] > .05 && f.b[2] < t && f.b[0] < x + t && x < f.b[3] && f.b[1] < y + t && y < f.b[4]);
    for (const k of e.cartons || []) {
      const { x: [x0, x1], y: [y0, y1] } = PIECES[k.p], l = []; for (const t of [T0, .62, .5]) { for (let x = x0 + .15; x + t < x1 - .1; x += .25) for (let y = y0 + .15; y + t * .85 < y1 - .1; y += .25) if (!prend(x, y, t)) l.push([(x - k.x) ** 2 + (y - k.y) ** 2, x, y, t]); if (l.length) break }
      const [, x, y, t] = l.sort((a, b) => a[0] - b[0])[0] || [0, k.x, k.y, .5]; ctx = { p: k.p, o: 'c-' + k.id }; carton(x, y, t); places[k.id] = point(x + t / 2, y + t * .42, t * .72);
    }
    const sols = formes.filter(f => f.b[5] <= .02), hauts = formes.filter(f => f.b[5] > .02);
    const g = f => '<g' + (f.p ? ' data-p="' + f.p + '"' : '') + (f.o ? ' data-o="' + f.o + '"' : '') + (f.o && etat.neuf.has(f.o) ? ' class="neuf"' : '') + '>' + f.svg + '</g>';
    /* ombres au sol, d'un seul tenant par objet */
    const om = {}; for (const f of hauts) if (f.b[2] < .1 && f.p && f.o !== 'velo') { const k = f.o || f.p + f.b[0], q = om[k] ||= [9e9, 9e9, -9e9, -9e9]; q[0] = Math.min(q[0], f.b[0]); q[1] = Math.min(q[1], f.b[1]); q[2] = Math.max(q[2], f.b[3]); q[3] = Math.max(q[3], f.b[4]) }
    const sh = Object.values(om).filter(q => q[2] > 0).map(q => ombre(q[0] + .05, q[1] + .05, q[2] - q[0] + .1, q[3] - q[1] + .1)).join('');
    let lum = '';
    if (nuit) { const halo = (x, y, z, r, k) => { const [a, b] = px(x, y, z); return '<circle cx="' + a.toFixed(0) + '" cy="' + b.toFixed(0) + '" r="' + r + '" fill="url(#halo)" opacity="' + k + '"/>' }; lum = (etat.objets.has('chevet') ? halo(2.77, .4, 1, 190, 1) : '') + halo(3.6, 6, 1.2, 250, .95) + halo(9.4, 1.8, 1.2, 190, .95) + halo(6, 2, 1, 130, .7) }
    return '<svg viewBox="' + CADRE.map(n => n.toFixed(0)).join(' ') + '" role="img" aria-label="Ton appartement vu en coupe"><defs><radialGradient id="halo"><stop offset="0" stop-color="#B8742A" stop-opacity=".62"/><stop offset="1" stop-color="#5A2A10" stop-opacity="0"/></radialGradient></defs>' +
      poly([[-.1, P + .7, -.75], [L + .7, P + .7, -.75], [L + .7, -.1, -.75], [2, 2, -.75]], '#3a1d3f', 'opacity=".14"') + fond() + sols.map(g).join('') + sh + range(hauts).map(g).join('') + '<g style="pointer-events:none;mix-blend-mode:color-dodge">' + lum + '</g></svg>';
  }
  /* où se trouve une pièce dans l'image, en pourcentage : pour y poser une étiquette ou y zoomer */
  const centre = (k, z = 0) => { const p = PIECES[k], [a, b] = px((p.x[0] + p.x[1]) / 2, (p.y[0] + p.y[1]) / 2, z); return [(a - CADRE[0]) / CADRE[2] * 100, (b - CADRE[1]) / CADRE[3] * 100] };
  const point = (x, y, z) => { const [a, b] = px(x, y, z); return [(a - CADRE[0]) / CADRE[2] * 100, (b - CADRE[1]) / CADRE[3] * 100] };
  return { dessine, centre, point, place: id => places[id], PIECES, DEFAUTS: { moisi: [0, 7.5, .95], vitre: [0, 2.1, 1.7], flaque: [9.4, 1.65, 0], carreau: [8.75, 6.8, 0] }, OBJETS: Object.keys(O), pieceDe: k => (O[k] || T[k] || [])[0] };
})();
if (typeof module !== 'undefined') module.exports = APPART;
