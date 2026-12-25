'use strict';
/* Le modèle : une silhouette qui montre chaque exercice, en volume, au rythme à suivre. Aucun dessin : un squelette de longueurs fixes, des poses clés, et les coudes et les genoux se calculent tout seuls.
   Mètres. x devant, y en haut, z à droite de la personne. Une pose = {h bassin, t buste penché en avant (90 : à plat ventre, -90 : sur le dos), b dos rond (+) ou creux (-), n tête,
   m [main gauche, main droite], p [cheville gauche, cheville droite], c [vers où pointent les coudes], g [les genoux], o [inclinaison des pieds], y buste tourné, a buste penché sur le côté}.
   Un geste = {v angle de vue (0 de côté, 90 de face), s décor, k [[pose, secondes pour y aller], …], n répétitions par boucle}. */
const GESTE = (() => {
  const RD = Math.PI / 180, { sin, cos, hypot, max, min, PI } = Math;
  const TIBIA = .43, CUISSE = .43, DOS = .5, BRAS = .29, AVANT = .27, HAN = .1, EPA = .18;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], moins = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norme = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] };
  /* les articulations du milieu : a -> b, os l1 puis l2, du côté p */
  function plie(a, b, l1, l2, p) { let d = moins(b, a), l = hypot(...d); const u = norme(d); if (l > (l1 + l2) * .998) { l = (l1 + l2) * .998; b = add(a, u, l) } const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l || 1), h = Math.sqrt(max(0, l1 * l1 - x * x)); let q = add(p, u, -dot(p, u)); if (hypot(...q) < 1e-3) q = croix(u, [0, 0, 1]); return [add(add(a, u, x), norme(q), h), b] }

  /* ---- des poses toutes faites ---- */
  const deux = (x, y, z) => [[x, y, -z], [x, y, z]], P = (o, q) => Object.assign({}, o, q);
  const DEBOUT = { h: [0, .91, 0], t: 0, m: deux(.05, .87, .25), p: deux(0, .07, .11), o: [0, 0] };
  /* bras tendus ou pliés, le corps droit comme une planche, des chevilles aux épaules (e = hauteur des épaules) */
  const PLANCHE = (e, q = {}) => { const cx = q.cx === undefined ? -1.28 : q.cx, a = Math.asin((e - .1) / 1.36); return P({ h: [cx + .86 * cos(a), .1 + .86 * sin(a), 0], t: 90 - a / RD, n: -14, m: deux(q.mx || 0, .04, q.z || .25), p: deux(cx, .1, .08), o: [-78, -78], c: [[-.7, .5, -.6], [-.7, .5, .6]] }, q.q) };
  const COUDES = PLANCHE(.33, { cx: -1.33, q: { m: deux(.27, .04, .16), c: [[-.4, -1, 0], [-.4, -1, 0]] } });
  const DOS_ = { h: [0, .11, 0], t: -90, n: 6, m: deux(-.04, .05, .32), p: deux(.42, .07, .1), g: [[.2, 1, 0], [.2, 1, 0]], o: [0, 0], c: [[0, 0, -1], [0, 0, 1]] };
  const QUATRE = { h: [0, .48, 0], t: 78, n: -20, m: deux(.5, .04, .17), p: deux(-.43, .06, .1), g: [[1, -1, 0], [1, -1, 0]], o: [-84, -84], c: [[-1, 0, -.3], [-1, 0, .3]] };
  const SQUAT = P(DEBOUT, { h: [-.29, .5, 0], t: 36, n: -24, m: deux(.5, 1, .16), p: deux(0, .07, .16), g: [[1, .2, -.35], [1, .2, .35]] }), LARGE = P(DEBOUT, { p: deux(0, .07, .16) });
  const FACE = q => P(DEBOUT, q), moitie = (a, b, k) => entre(a, b, k);
  /* la même chose de l'autre côté */
  const miroir = q => { const z = v => v && [v[0], v[1], -v[2]], w = l => l && [z(l[1]), z(l[0])], r = P(q, { h: z(q.h), m: w(q.m), p: w(q.p) }); if (q.c) r.c = w(q.c); if (q.g) r.g = w(q.g); if (q.o) r.o = [q.o[1], q.o[0]]; if (q.y) r.y = -q.y; if (q.a) r.a = -q.a; return r };
  const alterne = l => l.concat(l.map(([q, s]) => [miroir(q), s]));
  const GARDE = P(DEBOUT, { h: [0, .86, 0], t: 6, m: [[.27, 1.34, -.1], [.22, 1.32, .12]], p: [[.17, .07, -.14], [-.2, .09, .16]], o: [0, -16], c: [[-.2, -1, -.4], [-.2, -1, .4]] });
  const COURSE = P(DEBOUT, { h: [0, .93, 0], t: 6, m: [[.3, 1.2, -.2], [-.16, .98, .24]], p: [[0, .1, -.1], [.27, .56, .1]], o: [-14, -20], c: [[-1, -.4, -.2], [-1, -.2, .2]] });
  const TALON = P(COURSE, { p: [[0, .1, -.1], [-.36, .62, .1]], o: [-14, -80], g: [[1, 0, 0], [.6, -.6, 0]] });
  const PENTE = P(DEBOUT, { h: [0, .885, 0], t: 140, n: 6, m: deux(.55, .04, .2), p: deux(-.35, .1, .1), o: [-30, -30], c: [[-.4, .5, -.7], [-.4, .5, .7]] });
  const ACCROUPI = P(DEBOUT, { h: [-.24, .38, 0], t: 74, n: -30, m: deux(.32, .04, .2), p: deux(0, .1, .14), o: [-24, -24], g: [[1, .3, -.4], [1, .3, .4]] });
  const SAUT = P(DEBOUT, { h: [0, 1.14, 0], m: deux(.12, 1.95, .2), p: deux(-.02, .29, .11), o: [-50, -50], c: [[0, 0, -1], [0, 0, 1]] });
  const TABLE = P(DOS_, { m: deux(-.5, .66, .16), p: deux(.43, .55, .1), c: [[1, 0, 0], [1, 0, 0]] });
  const ASSIS = { h: [0, .1, 0], t: 6, m: deux(.42, .22, .14), p: deux(.85, .08, .07), g: [[0, 1, 0], [0, 1, 0]], o: [62, 62], c: [[-.3, -.4, -1], [-.3, -.4, 1]] };
  const cercle = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 2 * PI));

  /* ---- les décors : [x0, x1, y0, y1, z0, z1] ---- */
  const CHAISE = [[-.62, -.14, .4, .46, -.25, .25], [-.62, -.57, 0, .4, -.25, -.2], [-.62, -.57, 0, .4, .2, .25], [-.2, -.15, 0, .4, -.25, -.2], [-.2, -.15, 0, .4, .2, .25], [-.64, -.58, .46, .95, -.25, .25]], mur = (x, h) => [[x, x + .05, 0, h, -.5, .5]], MARCHE = [[.18, .62, 0, .2, -.36, .36]];

  const G = {
    pompes: { v: 28, k: [[PLANCHE(.57), .8], [PLANCHE(.2), 1.1]] },
    serrees: { v: 28, k: [[PLANCHE(.57, { z: .1, q: { c: [[-1, .4, -.1], [-1, .4, .1]] } }), .9], [PLANCHE(.21, { z: .1, q: { c: [[-1, .4, -.1], [-1, .4, .1]] } }), 1.3]] },
    dips: { v: 24, s: CHAISE, k: [[P(DEBOUT, { h: [.08, .44, 0], t: 4, m: deux(-.12, .48, .22), p: deux(.68, .07, .1), g: [[0, 1, 0], [0, 1, 0]], c: [[-1, .1, 0], [-1, .1, 0]] }), .9], [P(DEBOUT, { h: [.1, .2, 0], t: 6, m: deux(-.12, .48, .22), p: deux(.68, .07, .1), g: [[0, 1, 0], [0, 1, 0]], c: [[-1, .1, 0], [-1, .1, 0]] }), 1.2]] },
    pic: { v: 22, k: [[PENTE, 1], [P(PENTE, { h: [.12, .8, 0], t: 149 }), 1.3]] },
    epaules: { v: 34, n: 2, k: alterne([[PLANCHE(.57), .45], [PLANCHE(.57, { q: { m: [[0, .04, -.2], [.04, .56, -.13]] } }), .5]]) },
    nageur: { v: 30, tient: 1, k: alterne([[{ h: [0, .12, 0], t: 81, n: -22, m: [[1, .2, -.2], [1, .42, .2]], p: [[-.84, .32, -.1], [-.86, .12, .1]], o: [-100, -100], c: [[0, .2, -1], [0, .2, 1]] }, .38]]) },
    boxe: { v: 38, tient: 1, k: [[GARDE, .3], [P(GARDE, { y: 22, m: [[.72, 1.36, -.02], [.2, 1.32, .12]] }), .2], [GARDE, .25], [P(GARDE, { y: -30, h: [.04, .85, 0], m: [[.24, 1.34, -.1], [.74, 1.36, .02]] }), .22]] },
    squats: { v: 30, k: [[LARGE, .9], [SQUAT, 1.3]] },
    fentes: { v: 22, n: 2, k: alterne([[DEBOUT, .5], [P(DEBOUT, { h: [.04, .88, 0], p: [[0, .08, -.1], [.3, .26, .1]] }), .3], [P(DEBOUT, { h: [.02, .5, 0], m: deux(.04, .5, .24), p: [[-.52, .15, -.1], [.42, .07, .1]], o: [-52, 0], g: [[.6, -.8, 0], [1, .4, 0]] }), .55], [P(DEBOUT, { h: [.02, .5, 0], m: deux(.04, .5, .24), p: [[-.52, .15, -.1], [.42, .07, .1]], o: [-52, 0], g: [[.6, -.8, 0], [1, .4, 0]] }), .15], [P(DEBOUT, { h: [.02, .88, 0], p: [[0, .08, -.1], [.26, .24, .1]] }), .45]]) },
    chaise: { v: 26, tient: 1, s: mur(-.19, 1.35), k: [[P(DEBOUT, { h: [0, .5, 0], m: deux(.12, .53, .24), p: deux(.43, .07, .12), g: [[1, 1, 0], [1, 1, 0]] }), 1.6], [P(DEBOUT, { h: [0, .49, 0], n: -4, m: deux(.12, .52, .24), p: deux(.43, .07, .12), g: [[1, 1, 0], [1, 1, 0]] }), 1.6]] },
    pont: { v: 24, k: [[DOS_, .9], [P(DOS_, { h: [-.07, .37, 0], t: -121, n: 30 }), 1.1], [P(DOS_, { h: [-.07, .37, 0], t: -121, n: 30 }), .4]] },
    mollets: { v: 26, k: [[DEBOUT, .8], [P(DEBOUT, { h: [.05, 1.01, 0], m: deux(.08, .97, .25), p: deux(0, .17, .11), o: [-52, -52] }), .7], [P(DEBOUT, { h: [.05, 1.01, 0], m: deux(.08, .97, .25), p: deux(0, .17, .11), o: [-52, -52] }), .5]] },
    sautes: { v: 28, k: [[SQUAT, .7], [P(SAUT, { p: deux(-.02, .29, .15) }), .4], [P(LARGE, { h: [-.08, .8, 0], t: 14, m: deux(.2, 1.1, .3) }), .32]] },
    marche: { v: 24, s: MARCHE, n: 1, k: alterne([[P(DEBOUT, { h: [-.12, .91, 0], m: deux(-.07, .87, .25), p: deux(-.12, .07, .1) }), .45], [P(DEBOUT, { h: [-.08, .92, 0], t: 8, m: [[.2, 1.05, -.24], [-.2, .92, .24]], p: [[-.12, .09, -.1], [.32, .3, .1]] }), .4], [P(DEBOUT, { h: [.3, 1.11, 0], m: deux(.34, 1.07, .25), p: [[.3, .32, -.1], [.36, .27, .1]] }), .55], [P(DEBOUT, { h: [.33, 1.11, 0], m: deux(.38, 1.07, .25), p: deux(.34, .27, .1) }), .25], [P(DEBOUT, { h: [.05, .98, 0], t: 8, m: deux(.12, .95, .25), p: [[.32, .3, -.1], [-.14, .12, .1]] }), .5]]) },
    planche: { v: 24, tient: 1, k: [[COUDES, 1.6], [P(COUDES, { h: [COUDES.h[0], COUDES.h[1] + .012, 0] }), 1.6]] },
    cote: { v: 8, tient: 1, k: [0, .02].map(d => [{ h: [-.49, .37 + d, 0], u: [.97, .24, 0], f: [0, 0, 1], m: [[.02, .04, .27], [-.05, 1.2, .02]], p: [[-1.31, .08, 0], [-1.31, .17, 0]], g: [[0, 0, 1], [0, 0, 1]], o: [0, 0], c: [[0, -1, -.4], [1, 0, 0]] }, 1.6]) },
    crunch: { v: 24, k: [[P(DOS_, { m: deux(-.66, .2, .13), c: [[-.2, .3, -1], [-.2, .3, 1]] }), .9], [P(DOS_, { t: -60, b: .06, n: 26, m: deux(-.52, .56, .13), c: [[-.2, .3, -1], [-.2, .3, 1]] }), 1]] },
    scarabee: { v: 26, n: 2, k: alterne([[TABLE, .7], [P(TABLE, { m: [[-.98, .22, -.17], [-.5, .66, .16]], p: [[.43, .55, -.1], [.84, .22, .1]], o: [0, 20] }), 1]]) },
    opposes: { v: 26, n: 2, k: alterne([[QUATRE, .7], [P(QUATRE, { n: -10, m: [[.5, .04, -.17], [1.03, .62, .17]], p: [[-.85, .54, -.1], [-.43, .06, .1]], g: [[0, -1, 0], [1, -1, 0]], o: [-80, -84] }), .9], [P(QUATRE, { n: -10, m: [[.5, .04, -.17], [1.03, .62, .17]], p: [[-.85, .54, -.1], [-.43, .06, .1]], g: [[0, -1, 0], [1, -1, 0]], o: [-80, -84] }), .5]]) },
    jambes: { v: 24, k: [[P(DOS_, { m: deux(.02, .05, .16), p: deux(.86, .15, .07), o: [40, 40] }), 1.6], [P(DOS_, { m: deux(.02, .05, .16), p: deux(.1, .96, .07), o: [80, 80] }), 1.1]] },
    ascenseur: { v: 26, n: 1, k: alterne([[COUDES, .6], [PLANCHE(.42, { cx: -1.32, q: { m: [[.24, .04, -.16], [.04, .04, .24]] } }), .55], [PLANCHE(.57, { cx: -1.3 }), .55], [PLANCHE(.42, { cx: -1.32, q: { m: [[.04, .04, -.24], [.27, .04, .16]] } }), .55]]) },
    jacks: { v: 72, k: [[P(DEBOUT, { m: deux(.02, .9, .34), c: [[0, 0, -1], [0, 0, 1]] }), .42], [P(DEBOUT, { h: [0, .9, 0], m: deux(.02, 1.86, .2), p: deux(0, .07, .42), c: [[0, 0, -1], [0, 0, 1]] }), .42]] },
    genoux: { v: 26, tient: 1, k: alterne([[COURSE, .17], [P(COURSE, { h: [0, .9, 0], m: deux(.12, 1.06, .22), p: [[-.02, .16, -.1], [.03, .1, .1]] }), .16]]) },
    grimpeur: { v: 26, tient: 1, k: alterne([[PLANCHE(.57, { q: { p: [[-1.28, .1, -.08], [-.46, .16, .1]], g: [[0, -1, 0], [1, .1, .2]] } }), .36]]) },
    burpees: { v: 26, k: [[DEBOUT, .4], [ACCROUPI, .5], [PLANCHE(.57, { mx: .32, cx: -.96 }), .42], [PLANCHE(.57, { mx: .32, cx: -.96 }), .25], [ACCROUPI, .42], [SAUT, .42], [P(DEBOUT, { h: [-.05, .84, 0], t: 8 }), .3]] },
    corde: { v: 34, tient: 1, k: [[P(DEBOUT, { h: [0, .88, 0], m: deux(.14, 1, .38), c: [[-1, 0, 0], [-1, 0, 0]] }), .2], [P(DEBOUT, { h: [0, 1, 0], m: deux(.2, 1.08, .4), p: deux(0, .17, .09), o: [-44, -44], c: [[-1, 0, 0], [-1, 0, 0]] }), .22]] },
    chasses: { v: 66, tient: 1, k: alterne([[P(DEBOUT, { h: [-.1, .74, -.3], t: 20, n: -14, m: deux(.3, 1.1, .16).map(v => [v[0], v[1], v[2] - .3]), p: [[0, .07, -.62], [0, .07, 0]] }), .3], [P(DEBOUT, { h: [-.08, .8, 0], t: 18, n: -12, m: deux(.3, 1.14, .16), p: [[0, .12, -.12], [0, .1, .1]] }), .26]]) },
    talons: { v: 24, tient: 1, k: alterne([[TALON, .17], [P(COURSE, { h: [0, .9, 0], m: deux(.12, 1.06, .22), p: [[-.04, .16, -.1], [.02, .1, .1]] }), .15]]) },
    danse: { v: 58, tient: 1, k: alterne([[P(DEBOUT, { h: [0, .86, .08], a: 8, y: 16, m: [[.2, 1.62, -.34], [.26, 1.05, .32]], p: deux(0, .07, .2), c: [[0, -.6, -1], [0, -.6, 1]] }), .42], [P(DEBOUT, { h: [0, .9, 0], m: [[.25, 1.3, -.32], [.25, 1.3, .32]], p: deux(0, .07, .2), c: [[0, -.6, -1], [0, -.6, 1]] }), .3]]) },
    chat: { v: 22, tient: 1, k: [[P(QUATRE, { b: .11, n: 46 }), 2], [P(QUATRE, { b: -.07, n: -44 }), 2]] },
    boule: { v: 24, tient: 1, k: [[{ h: [-.36, .18, 0], t: 84, n: 18, m: deux(.62, .04, .16), p: deux(-.4, .05, .1), g: [[1, -.2, 0], [1, -.2, 0]], o: [-96, -96], c: [[0, .4, -1], [0, .4, 1]] }, 2.2], [{ h: [-.38, .17, 0], t: 87, n: 18, b: .03, m: deux(.63, .04, .16), p: deux(-.4, .05, .1), g: [[1, -.2, 0], [1, -.2, 0]], o: [-96, -96], c: [[0, .4, -1], [0, .4, 1]] }, 2.2]] },
    cuisse: { v: 20, tient: 1, s: mur(.5, 1.62), k: [[P(DEBOUT, { m: [[.47, 1.25, -.18], [-.24, .74, .13]], p: [[0, .07, -.09], [-.22, .8, .11]], o: [0, -96], g: [[1, 0, 0], [.3, -1, 0]] }), 2], [P(DEBOUT, { h: [.02, .91, 0], m: [[.47, 1.25, -.18], [-.22, .78, .13]], p: [[0, .07, -.09], [-.2, .84, .11]], o: [0, -96], g: [[1, 0, 0], [.2, -1, 0]] }), 2]] },
    arriere: { v: 24, tient: 1, k: [[P(ASSIS, { t: 14 }), 1.8], [P(ASSIS, { t: 52, n: 6, m: deux(.8, .22, .1) }), 2.4], [P(ASSIS, { t: 54, n: 8, m: deux(.82, .22, .1) }), 1.6]] },
    basse: { v: 22, tient: 1, k: [[{ h: [-.04, .46, 0], t: 0, m: deux(.32, .56, .1), p: [[-.68, .06, -.1], [.46, .07, .1]], g: [[0, -1, 0], [1, 1, 0]], o: [-92, 0], c: [[-.4, .2, -1], [-.4, .2, 1]] }, 1.8], [{ h: [.08, .38, 0], t: -4, m: deux(.4, .56, .1), p: [[-.68, .06, -.1], [.46, .07, .1]], g: [[0, -1, 0], [1, 1, 0]], o: [-92, 0], c: [[-.4, .2, -1], [-.4, .2, 1]] }, 2]] },
    bras: { v: 58, tient: 1, k: [[P(DEBOUT, { p: deux(0, .07, .13), m: [[.27, 1.44, .12], [.3, 1.33, -.32]], c: [[.6, -.8, 0], [.6, -.4, .4]] }), 1.8], [P(DEBOUT, { p: deux(0, .07, .13), y: 6, m: [[.24, 1.44, .1], [.25, 1.34, -.36]], c: [[.6, -.8, 0], [.6, -.4, .4]] }), 1.8]] },
    papillon: { v: 56, tient: 1, k: [[P(ASSIS, { t: 6, m: deux(.3, .12, .05), p: deux(.31, .07, .04), g: [[.2, .75, -1], [.2, .75, 1]], o: [10, 10] }), 1.8], [P(ASSIS, { t: 14, m: deux(.3, .12, .05), p: deux(.31, .07, .04), g: [[.2, .12, -1], [.2, .12, 1]], o: [10, 10] }), 1.8]] },
    torsion: { v: 40, tient: 1, k: alterne([[P(DOS_, { m: deux(-.46, .05, .72), n: 4, p: [[.36, .1, .3], [.36, .08, .4]], g: [[.1, .3, 1], [.1, .1, 1]], c: [[1, 0, 0], [1, 0, 0]] }), 1.7], [P(DOS_, { m: deux(-.46, .05, .72), n: 4, p: [[.36, .1, .3], [.36, .08, .4]], g: [[.1, .3, 1], [.1, .1, 1]], c: [[1, 0, 0], [1, 0, 0]] }), 1.6], [P(DOS_, { m: deux(-.46, .05, .72) }), .9]]) },
    mur: { v: 20, tient: 1, s: mur(.62, 1.6), k: [[P(DEBOUT, { h: [0, .84, 0], t: 18, m: deux(.6, 1.28, .18), p: [[-.52, .07, -.1], [.22, .07, .1]], c: [[0, -1, -.2], [0, -1, .2]] }), 1.8], [P(DEBOUT, { h: [.07, .82, 0], t: 19, m: deux(.6, 1.28, .18), p: [[-.52, .07, -.1], [.22, .07, .1]], c: [[0, -1, -.2], [0, -1, .2]] }), 1.8]] },
    cercles: { v: 40, tient: 1, lisse: 1, k: cercle(8, a => [P(DEBOUT, { p: deux(0, .07, .13), m: deux(sin(a) * .5, 1.42 + cos(a) * .5, .28), c: [[0, 0, -1], [0, 0, 1]] }), .28]) },
    place: { v: 26, tient: 1, k: alterne([[P(DEBOUT, { m: [[.26, 1.08, -.23], [-.2, .92, .24]], p: [[0, .07, -.1], [.18, .4, .1]], o: [0, -20], c: [[-1, -.3, 0], [-1, -.3, 0]] }), .3], [P(DEBOUT, { m: deux(.06, .96, .24), p: [[0, .07, -.1], [.02, .09, .1]], c: [[-1, -.3, 0], [-1, -.3, 0]] }), .26]]) },
    hanches: { v: 52, tient: 1, lisse: 1, k: cercle(8, a => [P(DEBOUT, { h: [cos(a) * .09, .89, sin(a) * .1], a: -sin(a) * 9, t: -cos(a) * 9, m: deux(cos(a) * .09 + .02, .97, .19).map(v => [v[0], v[1], v[2] + sin(a) * .1]), p: deux(0, .07, .16), c: [[-.2, 0, -1], [-.2, 0, 1]] }), .3]) },
    demi: { v: 30, tient: 1, k: [[LARGE, .9], [moitie(LARGE, SQUAT, .55), 1.1]] },
    flexions: { v: 30, tient: 1, k: [[P(DEBOUT, { h: [-.03, .85, 0], t: 5, m: deux(.16, 1, .28) }), .26], [P(DEBOUT, { h: [0, .99, 0], m: deux(.1, .98, .3), p: deux(0, .16, .1), o: [-44, -44] }), .26]] },
    souffle: { v: 40, tient: 1, k: [[P(DEBOUT, { t: 3, n: 8, p: deux(0, .07, .13) }), 1.7], [P(DEBOUT, { h: [0, .915, 0], t: -4, n: -8, m: deux(.12, 1.02, .42), p: deux(0, .07, .13) }), 1.9]] }
  };

  /* ---- les versions plus faciles, quand le mouvement change vraiment ---- */
  const GENOUX = (e, q = {}) => { const kx = -.92, a = Math.asin((e - .06) / .93); return P({ h: [kx + .43 * cos(a), .06 + .43 * sin(a), 0], t: 90 - a / RD, n: -14, m: deux(-.02, .04, q.z || .25), p: deux(kx - .3, .34, .08), g: [[.3, -1, 0], [.3, -1, 0]], o: [-120, -120], c: q.c || [[-.7, .5, -.6], [-.7, .5, .6]] }, q.q) };
  const serre = [[-1, .4, -.1], [-1, .4, .1]], CG = GENOUX(.33, { q: { m: deux(.27, .04, .16), c: [[-.4, -1, 0], [-.4, -1, 0]] } });
  Object.assign(G, {
    pompes_f: { v: 28, k: [[GENOUX(.56), .8], [GENOUX(.22), 1.1]] },
    serrees_f: { v: 28, k: [[GENOUX(.56, { z: .1, c: serre }), .9], [GENOUX(.23, { z: .1, c: serre }), 1.3]] },
    epaules_f: { v: 34, n: 2, k: alterne([[GENOUX(.56), .5], [GENOUX(.56, { q: { m: [[0, .04, -.2], [.04, .55, -.13]] } }), .6]]) },
    planche_f: { v: 24, tient: 1, k: [[CG, 1.6], [P(CG, { h: [CG.h[0], CG.h[1] + .012, 0] }), 1.6]] },
    ascenseur_f: { v: 26, n: 1, k: alterne([[CG, .7], [GENOUX(.42, { q: { m: [[.24, .04, -.16], [.02, .04, .24]] } }), .65], [GENOUX(.56), .65], [GENOUX(.42, { q: { m: [[.02, .04, -.24], [.27, .04, .16]] } }), .65]]) },
    sautes_f: { v: 28, k: [[SQUAT, 1], [P(DEBOUT, { h: [.05, 1.01, 0], m: deux(.12, 1.95, .2), p: deux(0, .17, .16), o: [-52, -52], c: [[0, 0, -1], [0, 0, 1]] }), .9], [LARGE, .4]] },
    jacks_f: { v: 72, k: alterne([[P(DEBOUT, { m: deux(.02, .9, .34), c: [[0, 0, -1], [0, 0, 1]] }), .5], [P(DEBOUT, { h: [0, .89, .12], m: deux(.02, 1.7, .4), p: [[0, .07, -.12], [0, .07, .42]], c: [[0, 0, -1], [0, 0, 1]] }), .55]]) },
    genoux_f: G.place, corde_f: G.place, talons_f: { v: 24, tient: 1, k: alterne([[TALON, .42], [P(DEBOUT, { m: deux(.06, .96, .24) }), .34]]) },
    burpees_f: { v: 26, k: [[DEBOUT, .6], [ACCROUPI, .7], [PLANCHE(.57, { mx: .32, cx: -.96 }), .6], [PLANCHE(.57, { mx: .32, cx: -.96 }), .3], [ACCROUPI, .6], [DEBOUT, .5]] },
    jambes_f: { v: 24, n: 2, k: alterne([[P(DOS_, { m: deux(.02, .05, .16), p: [[.42, .07, -.1], [.86, .15, .07]], o: [0, 40] }), 1.5], [P(DOS_, { m: deux(.02, .05, .16), p: [[.42, .07, -.1], [.1, .96, .07]], o: [0, 80] }), 1.1]]) },
    scarabee_f: { v: 26, n: 2, k: alterne([[P(DOS_, { p: deux(.43, .55, .1) }), .7], [P(DOS_, { p: [[.43, .55, -.1], [.84, .22, .1]], o: [0, 20] }), 1]]) },
    opposes_f: { v: 26, n: 2, k: alterne([[QUATRE, .7], [P(QUATRE, { p: [[-.85, .54, -.1], [-.43, .06, .1]], g: [[0, -1, 0], [1, -1, 0]], o: [-80, -84] }), 1]]) },
    squats_f: { v: 30, s: CHAISE, k: [[P(DEBOUT, { h: [-.02, .91, 0], p: deux(0, .07, .16) }), 1], [P(SQUAT, { h: [-.36, .55, 0] }), 1.3], [P(SQUAT, { h: [-.36, .55, 0], t: 22, n: -12 }), .4]] },
    cote_f: { v: 8, tient: 1, k: [0, .02].map(d => [{ h: [-.47, .32 + d, 0], u: [.95, .32, 0], f: [0, 0, 1], m: [[.02, .04, .27], [-.05, 1.12, .02]], p: [[-1.18, .07, -.3], [-1.2, .15, -.3]], g: [[-.6, -.5, .8], [-.6, .2, .8]], o: [0, 0], c: [[0, -1, -.4], [1, 0, 0]] }, 1.6]) }
  });

  /* ---- d'une pose à l'autre ---- */
  function entre(a, b, k) { const f = (x, y) => Array.isArray(x) || Array.isArray(y) ? (x || y).map((_, i) => f((x || y)[i], (y || x)[i])) : (x || 0) + ((y || 0) - (x || 0)) * k, r = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { let x = a[n], y = b[n]; if (n === 'c' || n === 'g') { const d = n === 'c' ? [[-1, -.2, -.4], [-1, -.2, .4]] : null; if (!x && !y) continue; x = x || d || y; y = y || d || x } r[n] = f(x, y) } return r }
  const duree = g => g.k.reduce((s, k) => s + k[1], 0), doux = k => k * k * (3 - 2 * k);
  function pose(g, T) { const D = duree(g); let u = ((T % D) + D) % D; for (let i = 0; i < g.k.length; i++) { const d = g.k[(i + 1) % g.k.length][1]; if (u <= d || i === g.k.length - 1) { const k = min(1, u / d); return entre(g.k[i][0], g.k[(i + 1) % g.k.length][0], g.lisse ? k : doux(k)) } u -= d } }

  /* ---- le squelette d'une pose ---- */
  function squelette(q) {
    let u, f; if (q.u) { u = norme(q.u); f = norme(q.f) } else { const t = (q.t || 0) * RD; u = [sin(t), cos(t), 0]; f = [cos(t), -sin(t), 0] }
    let d = croix(f, u); if (q.a) { const a = q.a * RD, u2 = add(u.map(v => v * cos(a)), d, sin(a)); u = norme(u2); d = croix(f, u) }
    let de = d; if (q.y) { const a = q.y * RD; de = norme(add(d.map(v => v * cos(a)), f, sin(a))) } const fe = croix(u, de);
    const H = q.h, E = add(H, u, DOS), M = add(add(H, u, DOS * .5), fe, -(q.b || 0) * 1.4), hs = [add(H, d, -HAN), add(H, d, HAN)], es = [add(E, de, -EPA), add(E, de, EPA)], n = (q.n || 0) * RD, hu = norme(add(u.map(v => v * cos(n)), fe, sin(n))), hf = norme(add(fe.map(v => v * cos(n)), u, -sin(n)));
    const C = q.c || [[-1, -.2, -.4], [-1, -.2, .4]], K = q.g || [f, f], br = [0, 1].map(i => { const [c, m] = plie(es[i], q.m[i], BRAS, AVANT, C[i]); return [es[i], c, m] }), ja = [0, 1].map(i => { const [c, p] = plie(hs[i], q.p[i], CUISSE, TIBIA, K[i]), o = ((q.o || [0, 0])[i] || 0) * RD; const av = q.u ? norme([0, 0, 1]) : [cos(o), sin(o), 0]; return [hs[i], c, p, add(p, q.u ? av : av, .15)] });
    return { H, E, M, u, f: fe, d, hs, es, br, ja, cou: add(E, u, .05), tete: add(add(E, hu, .22), hf, .02), hu, hf, hd: croix(hf, hu) } }

  /* ---- le dessin : chaque membre est un ruban arrondi, cerné d'encre, du plus loin au plus près ---- */
  const ENCRE = '#2B1660', T0 = { peau: '#F2B48C', peau2: '#D9936C', haut: '#3CCFC3', haut2: '#25A69C', bas: '#4B3BA6', bas2: '#382B85', chaussure: '#FFF9EA', chaussure2: '#D9CFE8', cheveux: '#3A2230' };
  function ruban(g, a, b, ra, rb) { const x = b[0] - a[0], y = b[1] - a[1], l = hypot(x, y), an = Math.atan2(y, x); if (l < Math.abs(ra - rb) + .01) { const [c, r] = ra > rb ? [a, ra] : [b, rb]; g.moveTo(c[0] + r, c[1]); g.arc(c[0], c[1], r, 0, 7); return } const p = Math.acos(max(-1, min(1, (ra - rb) / l))); g.moveTo(a[0] + cos(an + p) * ra, a[1] + sin(an + p) * ra); g.arc(a[0], a[1], ra, an + p, an - p + 2 * PI); g.arc(b[0], b[1], rb, an - p, an + p); g.closePath() }
  function vue(v) { const a = v * RD, e = 11 * RD, ca = cos(a), sa = sin(a), ce = cos(e), se = sin(e); return p => { const z = p[2] * ca + p[0] * sa; return [p[0] * ca - p[2] * sa, -(p[1] * ce - z * se), z * ce + p[1] * se] } }
  const coins = b => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2 & 1)]]);
  /* la place qu'il faut pour toute la boucle : la silhouette garde la même taille du début à la fin */
  function cadre(g, v) { const V = vue(v); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const met = (p, r) => { const q = V(p); x0 = min(x0, q[0] - r); x1 = max(x1, q[0] + r); y0 = min(y0, q[1] - r); y1 = max(y1, q[1] + r) }, D = duree(g); for (let i = 0; i < 24; i++) { const s = squelette(pose(g, D * i / 24)); met(s.tete, .15); s.br.forEach(b => b.forEach(p => met(p, .07))); s.ja.forEach(b => b.forEach(p => met(p, .07))) } for (const b of g.s || []) coins(b).forEach(p => met(p, .03)); met([(x0 + x1) / 2, 0, .3], .02); return { x0, x1, y0, y1 } }
  function boite(g, V, b, e, coul) { const c = coins(b).map(V), F = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5], [2, 3, 7, 6]], t = [coul[1], coul[1], coul[1], coul[2], coul[0]]; F.map((f, i) => [f, i, f.reduce((s, k) => s + c[k][2], 0)]).sort((a, z) => a[2] - z[2]).slice(2).forEach(([f, i]) => { g.beginPath(); f.forEach((k, j) => g[j ? 'lineTo' : 'moveTo'](c[k][0], c[k][1])); g.closePath(); g.fillStyle = t[i]; g.fill(); g.lineWidth = e; g.strokeStyle = ENCRE; g.stroke() }) }

  function dessine(cv, id, T, o = {}) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, ge = G[id] || G.souffle, v = o.v === undefined ? ge.v : o.v, V = vue(v), c = ge['_' + v] || (ge['_' + v] = cadre(ge, v)), marge = o.marge === undefined ? .06 : o.marge, k = min(W * (1 - 2 * marge) / (c.x1 - c.x0), H * (1 - 2 * marge) / (c.y1 - c.y0), (o.max || 1) * H / 1.3), S = squelette(o.pose || (o.miroir ? miroir(pose(ge, T)) : pose(ge, T))), t = Object.assign({}, T0, o.t), e = max(1.4 / k, .021);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, W / 2 - (c.x0 + c.x1) / 2 * k, H * (1 - marge) - c.y1 * k); g.lineJoin = 'round'; g.lineCap = 'round';
    /* l'ombre au sol, puis le décor */
    const pts = [S.H, S.E, ...S.br.map(b => b[2]), ...S.ja.map(b => b[2])], xs = pts.map(p => V([p[0], 0, p[2]])[0]), mx = (min(...xs) + max(...xs)) / 2, l = (max(...xs) - min(...xs)) / 2 + .16, bas = min(...S.ja.map(b => b[2][1]), ...S.br.map(b => b[2][1])); g.fillStyle = 'rgba(43,22,96,' + (.2 - min(.1, bas * .3)) + ')'; g.beginPath(); g.ellipse(mx, V([0, 0, 0])[1] + .02, l, .1, 0, 0, 7); g.fill();
    for (const b of ge.s || []) boite(g, V, b, e * .8, b[3] > 1 ? ['#FFF1C9', '#F6DE9E', '#EBCB7E'] : ['#FFD98A', '#F0B95A', '#D99A3E']);
    const p2 = a => a.map(V), B = p2(S.br[0]), B2 = p2(S.br[1]), J = p2(S.ja[0]), J2 = p2(S.ja[1]), [h1, h2] = p2(S.hs), [e1, e2] = p2(S.es), M = V(S.M), cou = V(S.cou), tt = V(S.tete), hf = moins(V(add(S.tete, S.hf)), tt), hu = moins(V(add(S.tete, S.hu)), tt), z = a => a.reduce((s, p) => s + p[2], 0) / a.length;
    const bloc = L => { g.strokeStyle = ENCRE; g.lineWidth = e * 2; for (const [f] of L) { g.beginPath(); f(); g.stroke() } for (const [f, q] of L) { g.beginPath(); f(); g.fillStyle = q; g.fill() } }, R = (a, b, ra, rb) => () => ruban(g, a, b, ra, rb), mi = (a, b, x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x];
    const bras = (b, loin) => { const s = loin ? 2 : '', m = mi(b[1], b[2], 1.12); bloc([[R(b[0], b[1], .056, .044), t['peau' + s]], [R(b[1], b[2], .044, .034), t['peau' + s]], [R(b[2], m, .044, .04), t['peau' + s]], [R(b[0], mi(b[0], b[1], .42), .064, .06), t['haut' + s]]]) };
    const jambe = (j, loin) => { const s = loin ? 2 : ''; bloc([[R(mi(j[1], j[2], 0), j[2], .058, .042), t['peau' + s]], [R(j[0], j[1], .088, .062), t['bas' + s]], [R(j[2], j[3], .05, .038), t['chaussure' + s]]]) };
    const buste = () => bloc([[() => { ruban(g, h1, h2, .088, .088) }, t.bas], [() => { ruban(g, mi(h1, h2, .5), M, .1, .112) }, t.haut], [() => { ruban(g, M, mi(e1, e2, .5), .112, .1) }, t.haut], [() => { ruban(g, e1, e2, .066, .066) }, t.haut], [() => { ruban(g, mi(h1, M, .55), e1, .07, .066) }, t.haut], [() => { ruban(g, mi(h2, M, .55), e2, .07, .066) }, t.haut]]);
    const tete = () => { const r = .112, ce = [tt[0], tt[1]], pro = hf[2]; bloc([[R(mi(cou, tt, -.2), mi(cou, tt, .5), .046, .044), t.peau2], [R(ce, ce, r, r), t.peau], [() => { g.moveTo(ce[0] + hf[0] * r + .022, ce[1] + hf[1] * r + .01); g.arc(ce[0] + hf[0] * r * 1.02 - hu[0] * .012, ce[1] + hf[1] * r * 1.02 - hu[1] * .012, .02, 0, 7) }, t.peau]]);
      /* les cheveux : une calotte derrière le visage, une mèche devant quand on la voit de face ; l'oreille du côté qu'on voit */
      const pose2 = (a, b) => [ce[0] + hf[0] * a + hu[0] * b, ce[1] + hf[1] * a + hu[1] * b], dos = pro < -.2;
      g.save(); g.beginPath(); g.arc(ce[0], ce[1], r, 0, 7); g.clip(); g.fillStyle = t.cheveux; g.fillRect(ce[0] - r, ce[1] - r, r * 2, r * 2); if (!dos) { const c1 = pose2(.05, -.045 - max(0, pro) * .012); g.fillStyle = t.peau; g.beginPath(); g.arc(c1[0], c1[1], r * .86, 0, 7); g.fill() } g.restore();
      if (!dos && pro < .82) { const o1 = pose2(-.046, -.03); g.beginPath(); g.arc(o1[0], o1[1], .025, 0, 7); g.fillStyle = t.peau; g.fill(); g.lineWidth = e * .7; g.strokeStyle = ENCRE; g.stroke() }
      g.beginPath(); g.arc(ce[0], ce[1], r + e / 2, 0, 7); g.lineWidth = e; g.strokeStyle = ENCRE; if (dos || pro > .82) g.stroke() };
    const zb = z([h1, h2, e1, e2]), L = [[z(B) + (z(B) > zb ? .06 : -.06), () => bras(B, z(B) < zb)], [z(B2) + (z(B2) > zb ? .06 : -.06), () => bras(B2, z(B2) < zb)], [z(J.slice(0, 3)), () => jambe(J, z(J) < z(J2) - .02)], [z(J2.slice(0, 3)), () => jambe(J2, z(J2) < z(J) - .02)], [zb, buste], [tt[2] + .01, tete]]; L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); return S }

  /* ---- une silhouette vivante dans un canvas : fait(id), rythme r (1 normal), pause ; compte les répétitions ---- */
  function modele(cv, id, o = {}) {
    let cote = false, raf = 0, T = 0, av = performance.now(), ge = G[id] || G.souffle, vit = o.vite || 1, stop = false, n = 0, v = ge.v, dv = 0, sig = ''; const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const taille = () => { const r = cv.getBoundingClientRect(), d = min(devicePixelRatio || 1, 2) * (window.FAIBLE ? .75 : 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; sig = '' } return w };
    const image = t => { raf = requestAnimationFrame(image); if (document.hidden) { av = t; return } const dt = max(0, min(.05, (t - av) / 1000)); av = t; if (!stop) T += dt * vit; const tour = Math.floor(T / duree(ge)); if (tour !== n) { n = tour } if (!taille()) return; const D = duree(ge), P = calme ? Math.floor(T / D * 2) * D / 2 : T /* sans animation : une pose, puis l'autre, au bon rythme */, s = P.toFixed(3) + v.toFixed(1) + cote; if (s === sig) return; sig = s; dessine(cv, id, P, { v, max: o.max, marge: o.marge, miroir: cote }) };
    /* on peut la faire tourner du doigt pour voir le mouvement de face ou de dos */
    if (o.tourne) { let x = null; cv.style.touchAction = 'pan-y'; cv.addEventListener('pointerdown', e => { x = e.clientX; cv.setPointerCapture(e.pointerId) }); cv.addEventListener('pointermove', e => { if (x === null) return; dv = (e.clientX - x) * .6; x = e.clientX; v = max(-20, min(170, v - dv)); const c = ge; if (!c['_' + v]) c['_' + v] = c['_' + ge.v] || cadre(ge, ge.v) }); cv.addEventListener('pointerup', () => { x = null }) }
    raf = requestAnimationFrame(image);
    return { fait(x, vite) { cote = false; id = G[x] ? x : 'souffle'; ge = G[id]; T = 0; n = 0; v = ge.v; vit = vite || 1; sig = '' }, vite(k) { vit = k }, pause(p) { stop = p }, cote(c) { cote = c }, reps: () => Math.floor(T / duree(ge) * (ge.n || 1)), fraction: () => T / duree(ge) * (ge.n || 1), stop() { cancelAnimationFrame(raf) } } }
  /* le rythme naturel : combien de secondes pour une répétition */
  const parRep = id => G[id] ? duree(G[id]) / (G[id].n || 1) : 0;
  return { G, modele, dessine, parRep, duree, tient: id => !!(G[id] || {}).tient };
})();
