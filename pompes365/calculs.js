/* Les comptes du défi. e : les séries d'une personne, { moment: [jour, pompes, modifié le] }. Une série retirée vaut 0. */
const C = {
  JOURS: 365,
  jourDe: d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
  auj: () => C.jourDe(new Date()),
  plus: (j, n) => new Date(Date.parse(j + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10),
  ecart: (a, b) => Math.round((Date.parse(b + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / 864e5),
  /* le numéro du jour : 1 le premier jour, 0 ou moins avant le départ */
  num: (debut, j) => C.ecart(debut, j) + 1,
  /* jour n, n pompes */
  but: n => Math.max(0, Math.min(C.JOURS, n)),
  /* tableau des pompes par numéro de jour, case 0 vide */
  parJour(debut, e) { const t = new Array(C.JOURS + 1).fill(0); for (const k in e) { const n = C.num(debut, e[k][0]); if (n >= 1 && n <= C.JOURS) t[n] += e[k][1] } return t },
  total: t => t.reduce((a, b) => a + b, 0),
  /* les jours réussis de suite ; aujourd'hui ne casse rien tant qu'il n'est pas fini */
  serie(t, n) { let i = Math.min(n, C.JOURS), s = 0; if (i >= 1 && t[i] < i) i--; while (i >= 1 && t[i] >= i) { s++; i-- } return s },
  reussis: (t, n) => t.reduce((s, x, i) => s + (i >= 1 && i <= n && x >= i ? 1 : 0), 0),
  record: e => Object.values(e).reduce((m, x) => Math.max(m, x[1]), 0),
  /* deux copies du même carnet : pour chaque série, la version la plus récente gagne */
  fusionne(a, b) { const r = { ...a }; for (const k in b) if (!r[k] || (b[k][2] || 0) > (r[k][2] || 0)) r[k] = b[k]; return r },
  mot: (n, m) => n + ' ' + m + (n > 1 ? 's' : ''),

  /* le compteur : une pompe = le coude se plie nettement, puis se rouvre, le corps en position de pompe.
     Mesuré le 29/12/2026 : de trois quarts, un bras tendu ne fait que 130° à l'image. L'ancienne règle (plus de 150°) restait bloquée. On prend donc la moyenne
     de l'angle vu et de l'angle en profondeur, et on compare au point le plus haut et le plus bas de la pompe en cours. */
  angle(a, b, c) { const u = a.map((x, i) => x - b[i]), v = c.map((x, i) => x - b[i]), s = (p, q) => p.reduce((t, x, i) => t + x * q[i], 0), d = Math.sqrt(s(u, u) * s(v, v)) || 1; return Math.acos(Math.max(-1, Math.min(1, s(u, v) / d))) * 180 / Math.PI },
  compteur() { return { n: 0, etat: 'haut', ang: null, max: 0, min: 180 } },
  /* L : les 33 points du corps ; r : largeur / hauteur de l'image ; W : les mêmes points en mètres, avec la profondeur. Rend le conseil à afficher ; S.n monte quand une pompe est finie */
  voit(S, L, r = 1, W) {
    if (!L) return 'On ne te voit pas. Recule un peu.';
    const vis = i => L[i].visibility ?? 1, P = i => [L[i].x * r, L[i].y], g = vis(11) + vis(13) + vis(15), d = vis(12) + vis(14) + vis(16), [e, c, p, h] = g >= d ? [11, 13, 15, 23] : [12, 14, 16, 24];
    if (Math.min(vis(e), vis(c), vis(p)) < .5) return 'Ton bras est caché. Mets-toi de profil.';
    /* debout ou à genoux droit : la hanche est loin sous l'épaule. De face, c'est la largeur des épaules qui sert de repère */
    const E = P(e), H = P(h), large = Math.max(Math.abs(E[0] - H[0]), Math.min(vis(11), vis(12)) < .5 ? 0 : Math.abs(P(11)[0] - P(12)[0])); if (H[1] - E[1] >= large * 1.2 || P(p)[1] <= E[1]) { S.ang = null; S.max = 0; S.min = 180; S.etat = 'haut'; return 'Mets-toi en position de pompe.' }
    let a = C.angle(E, P(c), P(p)); if (W) { const M = i => [W[i].x, W[i].y, W[i].z]; a = (a + C.angle(M(e), M(c), M(p))) / 2 }
    a = S.ang = S.ang == null ? a : S.ang * .4 + a * .6;
    if (S.etat === 'haut') { S.max = Math.max(S.max, a); if (a < 100 && a < S.max - 25) { S.etat = 'bas'; S.min = a } }
    else { S.min = Math.min(S.min, a); if (a > 118 && a > S.min + 35) { S.etat = 'haut'; S.max = a; S.n++ } }
    return S.etat === 'haut' ? 'Descends' : 'Remonte';
  }
};
if (typeof module !== 'undefined') module.exports = C;
