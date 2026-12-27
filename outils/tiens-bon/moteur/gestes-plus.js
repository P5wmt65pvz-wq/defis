  /* ---- les gestes en plus de « Stay Cold » : la traction, la course, la marche, la nuit, la douche, les dips jambes tendues et la chaise moins basse. Placés dans la boîte des gestes par monde.cjs ---- */
  const FER = ['#D5DAEE', '#B4BCD9', '#98A1C4'], DRAP = ['#FFFFFF', '#E9E4F4', '#D3CBE6'], LIT = ['#FFB86B', '#F09A45', '#D67F2C'], BARRE = 2.16, traits = (g, e, c, l = 1) => { g.lineWidth = e * l; g.strokeStyle = c; g.lineCap = 'round' };
  const PENDU = (y, q = {}) => P(DEBOUT, { h: [-.03, y, 0], t: -3, n: -6, m: deux(.05, BARRE, .27), p: deux(-.24, y - .74, .08), g: [[1, -.2, 0], [1, -.2, 0]], o: [-58, -58], c: [[-.5, -1, -.5], [-.5, -1, .5]], ...q });
  /* un pas de course : l'appui, le passage, la poussée, l'envol */
  const PAS = [
    [P(DEBOUT, { h: [0, .865, 0], t: 11, m: [[-.24, .98, -.23], [.3, 1.16, .2]], p: [[.3, .1, -.08], [-.42, .44, .1]], o: [16, -70], c: [[-1, -.2, -.3], [-1, -.5, .2]], g: [[1, .1, 0], [1, -.3, 0]] }), .15],
    [P(DEBOUT, { h: [0, .862, 0], t: 12, m: [[.02, .98, -.25], [.1, 1.02, .25]], p: [[-.04, .07, -.06], [-.18, .5, .1]], o: [0, -60], c: [[-1, -.2, -.3], [-1, -.2, .3]], g: [[1, .1, 0], [1, .2, 0]] }), .13],
    [P(DEBOUT, { h: [0, .9, 0], t: 13, m: [[.31, 1.2, -.19], [-.26, 1, .24]], p: [[-.42, .19, -.07], [.2, .46, .1]], o: [-62, -8], c: [[-1, -.5, -.2], [-1, -.2, .3]], g: [[1, 0, 0], [1, .5, 0]] }), .14],
    [P(DEBOUT, { h: [0, .945, 0], t: 12, m: [[.27, 1.2, -.19], [-.25, 1, .24]], p: [[-.5, .42, -.08], [.38, .32, .09]], o: [-74, 12], c: [[-1, -.5, -.2], [-1, -.2, .3]], g: [[1, -.2, 0], [1, .3, 0]] }), .12]
  ];
  /* un pas de marche : le talon se pose, le corps passe au-dessus du pied, l'autre pied s'avance */
  const MARCHEUR = [
    [P(DEBOUT, { h: [0, .885, 0], t: 4, m: [[.2, .93, -.24], [-.2, .9, .24]], p: [[-.3, .13, -.08], [.31, .1, .09]], o: [-40, 18], c: [[-1, -.4, -.2], [-1, -.4, .2]], g: [[1, .1, 0], [1, .1, 0]] }), .3],
    [P(DEBOUT, { h: [0, .912, 0], t: 4, m: [[.05, .88, -.25], [-.04, .87, .25]], p: [[-.02, .2, -.08], [.02, .07, .09]], o: [-14, 0], c: [[-1, -.3, -.2], [-1, -.3, .2]], g: [[1, .3, 0], [1, .1, 0]] }), .28]
  ];
  const DIP = y => P(DEBOUT, { h: [y > .3 ? .08 : .1, y, 0], t: 4, m: deux(-.12, .48, .22), p: deux(.86, .1, .1), o: [38, 38], g: [[0, 1, 0], [0, 1, 0]], c: [[-1, .1, 0], [-1, .1, 0]] }), HAUTE = (y, n) => P(DEBOUT, { h: [0, y, 0], n, m: deux(.1, y - .02, .24), p: deux(.34, .07, .12), g: [[1, .4, 0], [1, .4, 0]] });
  const COUCHE = k => ({ h: [.02, .47, 0], t: -90, n: 8, b: k, m: [[.12, .62, -.09], [-.12, .64 + k, .08]], p: deux(.86, .46, .1), g: [[0, 1, 0], [0, 1, 0]], o: [60, 60], c: [[.2, .2, -1], [.2, .2, 1]] });
  const FROID = d => P(DEBOUT, { h: [d, .89, 0], t: 5, n: 8, m: [[.17, 1.27, .13], [.19, 1.21, -.13]], p: deux(0, .07, .09), g: [[1, .1, -.1], [1, .1, .1]], c: [[.2, -1, -.35], [.2, -1, .35]] });
  const PRES = (g, V, T, e) => boite(g, V, [.03, .09, 0, BARRE + .03, .74, .8], e * .8, FER), PORTIQUE = [[.03, .09, 0, BARRE + .03, -.8, -.74, FER], [.03, .09, BARRE - .03, BARRE + .03, -.8, .8, FER]];
  Object.assign(G, {
    tractions: { v: 32, s: PORTIQUE, fin: PRES, k: [[PENDU(1.12), 1.3], [PENDU(1.12), .3], [PENDU(1.6, { t: -8, n: -10 }), .95], [PENDU(1.6, { t: -8, n: -10 }), .25]] },
    tractions_f: { v: 32, s: [...PORTIQUE, [-.5, -.02, .4, .46, -.25, .25], [-.5, -.45, 0, .4, -.25, -.2], [-.5, -.45, 0, .4, .2, .25], [-.07, -.02, 0, .4, -.25, -.2], [-.07, -.02, 0, .4, .2, .25]], fin: PRES, k: [[PENDU(1.12, { h: [-.1, 1.13, 0], p: deux(-.24, .53, .1), o: [0, 0] }), 1.3], [PENDU(1.12, { h: [-.1, 1.13, 0], p: deux(-.24, .53, .1), o: [0, 0] }), .3], [PENDU(1.5, { h: [-.06, 1.42, 0], p: deux(-.22, .6, .1), o: [-40, -40], n: -8 }), .95], [PENDU(1.5, { h: [-.06, 1.42, 0], p: deux(-.22, .6, .1), o: [-40, -40], n: -8 }), .25]] },
    course: { v: 20, tient: 1, k: alterne(PAS) },
    course_f: { v: 20, tient: 1, k: alterne(PAS.map(([q, s]) => [q, s * 1.55])) },
    balade: { v: 22, tient: 1, k: alterne(MARCHEUR) },
    dips_t: { v: 24, s: CHAISE, k: [[DIP(.44), .9], [DIP(.22), 1.2]] },
    chaise_f: { v: 26, tient: 1, s: mur(-.19, 1.6), k: [[HAUTE(.74, 0), 1.6], [HAUTE(.73, -4), 1.6]] },
    sommeil: { v: 24, tient: 1, s: [[-1.02, 1.12, .08, .26, -.46, .46, LIT], [-1, 1.1, .26, .38, -.44, .44, DRAP], [-.98, -.5, .38, .47, -.34, .34, ['#C9B8FF', '#AD98EE', '#957FDC']], [-1.1, -1.02, 0, .86, -.48, .48, LIT]], k: [[COUCHE(0), 1.9], [COUCHE(.02), 1.9]],
      fin(g, V, T, e) { /* la couette suit la respiration, trois « z » montent */
        const r = .02 * (.5 - .5 * cos(T / 3.8 * 2 * PI)), haut = [[-.2, .66 + r], [.2, .68 + r], [.62, .63], [1.08, .58]], a = haut.map(([x, y]) => V([x, y, .3])), d = haut.map(([x, y]) => V([x, y, -.36])), c = haut.map(([x]) => V([x, .3, .47]));
        const forme = l => { g.beginPath(); l.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath() }; g.lineJoin = 'round'; forme([...d, ...[...a].reverse()]); g.fillStyle = '#7CC7F2'; g.fill(); traits(g, e, ENCRE, .8); g.stroke(); forme([...a, ...[...c].reverse()]); g.fillStyle = '#4FA6DB'; g.fill(); g.stroke();
        const b = [a[0], V([-.06, .67 + r, .3]), V([-.06, .3, .47]), c[0]], b2 = [d[0], V([-.06, .67 + r, -.36]), V([-.06, .67 + r, .3]), a[0]]; g.fillStyle = '#FFF9EA'; forme(b2); g.fill(); g.stroke(); forme(b); g.fill(); g.stroke();
        for (let i = 0; i < 3; i++) { const k = (T / 3.8 + i / 3) % 1, z = V([-.52 + k * .66, .98 + k * .78, 0]), t = .04 + k * .06; g.globalAlpha = k < .15 ? k / .15 : k > .75 ? (1 - k) / .25 : 1; g.beginPath(); g.moveTo(z[0] - t, z[1] - t); g.lineTo(z[0] + t, z[1] - t); g.lineTo(z[0] - t, z[1] + t); g.lineTo(z[0] + t, z[1] + t); traits(g, e, ENCRE, 1.3); g.stroke() } g.globalAlpha = 1 } },
    douche: { v: 34, tient: 1, s: [[-.44, -.38, 0, 2.22, -.06, 0, FER], [-.44, .12, 2.16, 2.22, -.06, 0, FER], [-.14, .2, 2.06, 2.15, -.2, .14, FER]], k: [[FROID(-.012), .16], [FROID(.012), .16]],
      fin(g, V, T, e) { /* l’eau tombe devant et derrière, quelques gouttes rebondissent sur le sol */
        for (let i = 0; i < 20; i++) { const x = -.13 + (i % 4) * .11, z = -.19 + Math.floor(i / 4) * .095, k = (T * 1.4 + (i * 7 % 20) / 20) % 1, y = 2.02 - k * 1.9, a = V([x, y, z]), b = V([x, max(.04, y - .24), z]); if (y > 1.1 + .5 * (i % 2) || i % 3 === 0) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); traits(g, e, ENCRE, 2.5); g.stroke(); traits(g, e, '#BFE6FF', 1.35); g.stroke() } }
        for (let i = 0; i < 4; i++) { const k = (T * 1.7 + i / 4) % 1, s = i % 2 ? 1 : -1, p = V([.04 + s * (.2 + k * .2), .05 + sin(k * PI) * .14, .2 - i * .12]); g.beginPath(); g.arc(p[0], p[1], .032 * (1 - k * .5), 0, 7); g.fillStyle = '#BFE6FF'; g.fill(); traits(g, e, ENCRE, .6); g.stroke() } } }
  });

