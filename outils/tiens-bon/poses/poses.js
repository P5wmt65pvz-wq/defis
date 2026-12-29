/* L'animation par vrais dessins (28-29/12/2026) : huit poses dessinées par personnage (planche de monsieur), jouées l'une après l'autre comme un dessin animé. Rien n'est déformé.
   Le mouvement vient du choix des poses, de leur durée (on se prépare, on part vite, on tient) et de la place du dessin. mascotte.js garde la physique : tomber, revenir, sauter.
   Poses : 1 debout, 2 surpris, 3 ramassé, 4 en l'air, 5 il se reçoit, 6 il rit assis, 7 il salue assis (7b, 7c : le bras plus haut, plus bas), 8 assis ; 1c, 8c : yeux fermés. */
window.POSES = (function () {
  const F = window.POSES_FICHES, TAILLE = .31 * 1.19 /* un point de la planche, en points du moteur */, RD = Math.PI / 180, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = v => { v = borne(v, 0, 1); return v * v * (3 - 2 * v) };
  /* les gestes : [pose, jusqu'à quand]. La dernière tient jusqu'à la fin */
  const GESTES = {
    salut: { dure: 2.5, l: [['8c', .09], ['7', .22], ['7b', .36], ['7c', .52], ['7b', .68], ['7c', .84], ['7b', 1], ['7', 1.18], ['6', 1.85], ['8', 9]] },
    rire: { dure: 2.1, l: [['8c', .08], ['6', 1.6], ['8c', 1.7], ['8', 9]], bouge: T => ({ y: T > .1 && T < 1.35 ? Math.abs(Math.sin((T - .1) * 13)) * 3.4 * (1 - (T - .1) / 1.4) : 0 }) },
    surprise: { dure: 2.3, l: [['8c', .07], ['2', .72], ['1c', .8], ['6', 1.7], ['8', 9]], bouge: T => ({ y: T > .07 && T < .25 ? Math.sin((T - .07) / .18 * Math.PI) * 7 : 0 }) },
    bond: { dure: 2.6 }, /* suit la hauteur du saut, dans dessin() */
    debout: { dure: 9, l: [['8c', .1], ['1', 8.88], ['1c', 9]] }
  };
  function atelier(cv, id) {
    const f = F[id], im = new Image(); let pret = false, der = '', depuis = -9, tourne = 0, sautait = 0, sol = 0; const x = cv.getContext('2d');
    const quel = (l, T) => { for (const [p, t] of l) if (T < t) return p; return l[l.length - 1][0] };
    /* quel dessin, et où */
    function dessin(e) {
      const T = e.T, h = e.h; let p = '8', y = 0, r = 0, dx = 0;
      switch (e.etat) {
        case 'tenu': p = e.mal ? '2' : T < .16 ? '2' : '4'; r = p === '4' ? -52 + e.ang * -.5 : -14 + e.ang * -.5; break;
        case 'chute': p = T < .1 ? '4' : '5'; r = -46 * (1 - doux(T / .16)); break;
        case 'recu': p = T < .08 ? '5' : T < .3 ? '3' : T < .52 ? '1' : '1c'; break;
        case 'sonne': p = T < .5 ? '2' : '8c'; r = Math.sin(T * 5) * 4; break;
        /* il rentre par bonds : en l'air, il se reçoit, il se redresse */
        case 'course': case 'marche': { const long = e.etat === 'course' ? 74 : 42, u = (e.chemin / long + .62) % 1, vol = .6; p = u < vol ? '4' : u < .82 ? '5' : '1'; y = u < vol ? Math.sin(u / vol * Math.PI) * (e.etat === 'course' ? 11 : 6) : 0; r = u < vol ? -9 + 20 * u / vol : 0; if (e.etat === 'marche') p = u < vol ? '5' : '1', r = 0; break }
        case 'colere': p = '3'; dx = T < .9 ? Math.sin(T * 38) * 1.6 : 0; break;
        case 'bond': { if (h > 0) { p = e.vh > -150 ? '4' : '5'; r = p === '4' ? borne(-e.vh * .035, -12, 10) : 4; sautait = 1; sol = T } else if (!sautait) p = T < .07 ? '8c' : '3'; else { const u = T - sol; p = u < .07 ? '5' : u < .19 ? '3' : u < .4 ? '1' : u < 1.35 ? '6' : u < 1.44 ? '8c' : '8' } if (T < .05) sautait = 0; break }
        default: { const g = GESTES[e.etat]; if (g) { p = quel(g.l, T); if (g.bouge) y = g.bouge(T).y } if ((p === '8' || p === '1') && e.cil < .5) p += 'c' }
      }
      return { p, y, r, dx };
    }
    return {
      charge: suite => { im.onload = () => { pret = true; suite() }; im.src = 'persos/poses/' + id + '.webp' }, pret: () => pret,
      dessine(e) {
        const { p, y, r, dx } = dessin(e), q = f[p], t = e.t, k = TAILLE * cv.width / 248, base = p.replace(/[b-d]$/, ''); if (base !== der) { der = base; depuis = t }
        /* à chaque nouvelle pose, un très léger tassement qui se relâche en un dixième de seconde : il a un poids ; au calme, il respire */
        const u = (t - depuis) / 1000, choc = e.etat === 'tenu' || e.etat === 'chute' || e.h > 0 ? 0 : .045 * Math.exp(-u * 17), v = t / 1000 % 3.9 / 3.9, souffle = (doux(v / .36) - doux((v - .4) / .48)) * (e.calme ? .014 : 0), sy = 1 - choc + souffle, sx = 1 + choc * .7 - souffle * .25;
        const cx = (50 + 74 + dx) * cv.width / 248, cy = (104 + 92 - y) * cv.width / 248; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = 'high'; x.translate(cx, cy); x.scale(e.sens < 0 ? -1 : 1, 1);
        if (e.etat === 'tenu' || e.etat === 'chute') { /* il pend sous le doigt, par la peau du cou */ const px = p === '4' ? 112 : 128, py = p === '4' ? 78 : 62, monte = e.etat === 'tenu' ? 1 : 1 - doux(e.T / .16); const hx = 0, hy = -(e.prise) * cv.width / 248 * monte; if (monte > 0 && e.etat === 'tenu') { x.translate(hx, hy); x.rotate(r * RD); x.scale(k, k); x.drawImage(im, q[0], q[1], q[2], q[3], -px, -py, q[2], q[3]); return } x.translate(0, -q[3] * .45 * k); x.rotate(r * RD); x.scale(k, k); x.drawImage(im, q[0], q[1], q[2], q[3], -q[4], -q[5] + q[3] * .45, q[2], q[3]); return }
        if (r) { x.translate(0, -q[3] * .45 * k); x.rotate(r * RD); x.translate(0, q[3] * .45 * k) }
        x.scale(k * sx, k * sy); x.drawImage(im, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2], q[3])
      }
    };
  }
  return { a: id => !!(F && F[id]), atelier, GESTES };
})();
