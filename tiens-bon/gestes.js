/* La personne qui montre les exercices. Ses images viennent d’outils/tiens-bon/gestes/ (un corps en trois dimensions, filmé une fois pour toutes) ; ici on les fait défiler au bon rythme et on dit quoi faire au bon moment.
   gestes/x.webp : toutes les images d’un exercice, en grille ; gestes/p-x.webp : les mêmes en petit ; gestes/vignettes.webp : une image par exercice. Leurs mesures sont dans gestes-vues.js (POSES_G). */
const GESTE = (() => {
  /* aller et retour : [ce qu’on fait, le sens de la flèche, secondes], un arrêt en bas et en haut */
  const deux = (a, fa, da, b, fb, db, bas = .3, haut = .45) => ({ pas: [[a, fa, 0, 1, da], [a, fa, 1, 1, bas], [b, fb, 1, 0, db], [b, fb, 0, 0, haut]] });
  const tient = mot => ({ tient: 1, mot }), suite = (s, L) => ({ boucle: s, L }), tourne = (mot, s) => ({ boucle: s, mot });
  const G = {
    pompes: deux('Descends', 'bas', 1.25, 'Pousse', 'haut', .85), pompes_f: deux('Descends', 'bas', 1.25, 'Pousse', 'haut', .85),
    squats: deux('Descends', 'bas', 1.3, 'Remonte', 'haut', .95), squats_f: deux('Assieds-toi', 'bas', 1.4, 'Relève-toi', 'haut', 1.05, .5),
    tractions: deux('Tire', 'haut', 1.1, 'Redescends', 'bas', 1.6), tractions_f: deux('Tire', 'haut', 1.2, 'Redescends', 'bas', 1.6), dips_t: deux('Descends', 'bas', 1.25, 'Pousse', 'haut', .9), dips: deux('Descends', 'bas', 1.25, 'Pousse', 'haut', .9),
    planche: tient('Tiens, bien droit'), planche_f: tient('Tiens, bien droit'), chaise: tient('Tiens, dos au mur'), chaise_f: tient('Tiens, dos au mur'), cote: tient('Tiens, bassin levé'), cote_f: tient('Tiens, bassin levé'),
    /* une suite : à partir de quelle part du tour on dit quoi */
    burpees: suite(4.4, [[0, 'Accroupis-toi', 'bas'], [.2, 'Jambes en arrière'], [.42, 'Ramène les pieds'], [.63, 'Saute', 'haut'], [.9, 'Accroupis-toi', 'bas']]),
    burpees_f: suite(5.6, [[0, 'Accroupis-toi', 'bas'], [.19, 'Recule un pied'], [.34, 'Puis l’autre'], [.55, 'Avance un pied'], [.7, 'Puis l’autre'], [.84, 'Relève-toi', 'haut']]),
    balade: tourne('Marche d’un bon pas', 1.12), course: tourne('Cours sans te presser', .72), course_f: { ...tourne('Cours une minute, marche une minute', .72), de: 'course' }, douche: tourne('Respire calmement', .5), sommeil: { tient: 1, mot: 'Repose-toi' },
  };
  const IMAGES = {}, doux = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, calme = matchMedia('(prefers-reduced-motion: reduce)');
  const charge = u => IMAGES[u] = IMAGES[u] || new Promise(ok => { const i = new Image(); i.onload = () => { i.prete = 1; const f = () => ok(i); i.decode ? i.decode().then(f, f) : f() }; i.onerror = () => { delete IMAGES[u]; ok(null) }; i.src = u });
  const de = id => (G[id] || {}).de || id, duree = ge => ge.pas ? ge.pas.reduce((s, p) => s + p[4], 0) : ge.boucle || 4.6;
  /* à l’instant T : quelle image (de 0 à 1 du geste, ou une part du tour), quel mot, quelle flèche */
  function instant(ge, T) {
    const D = duree(ge); let t = T % D; if (ge.pas) { for (const [mot, fleche, a, b, d] of ge.pas) { if (t < d) return { k: a + (b - a) * doux(t / d), mot, fleche }; t -= d } }
    if (ge.tient) return { k: .5 - .5 * Math.cos(t / D * 2 * Math.PI), mot: ge.mot }; const q = t / D; let m = [0, ge.mot]; for (const x of ge.L || []) if (q >= x[0]) m = x; return { q, mot: m[1], fleche: m[2] };
  }
  const image = (v, x) => x.q === undefined ? Math.round(x.k * (v.n - 1)) : Math.floor(x.q * v.n) % v.n;
  /* une image de la grille, posée au milieu du bas de la toile */
  function peint(cv, im, v, i, petit = 1, marge = .03) { const g = cv.getContext('2d'), W = cv.width, H = cv.height, w = v.w * petit, h = v.h * petit, m = marge * Math.min(W, H), e = Math.min((W - 2 * m) / w, (H - 2 * m) / h), x = (W - w * e) / 2, y = Math.min(H - h * e - m, (H - h * e) / 2 + H * .06); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.drawImage(im, i % v.c * w, Math.floor(i / v.c) * h, w, h, x, y, w * e, h * e) }
  const mesure = cv => { const k = Math.min(3, devicePixelRatio || 1), w = Math.round(cv.offsetWidth * k), h = Math.round(cv.offsetHeight * k); if (!w || !h) return false; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } return true };
  /* une vignette : la personne arrêtée au moment qui dit le mieux l’exercice */
  const fige = (cv, id) => { const v = POSES_G._.L[de(id)]; cv.dataset.g = id; if (v && mesure(cv)) charge('gestes/vignettes.webp').then(im => { if (!im || cv.dataset.g !== id || cv.dataset.vit) return; const g = cv.getContext('2d'), e = Math.min(cv.width * .97 / v[2], cv.height * .97 / v[3]); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, v[0], v[1], v[2], v[3], (cv.width - v[2] * e) / 2, (cv.height - v[3] * e) * .6, v[2] * e, v[3] * e) }) };
  /* la personne en mouvement ; o.petit : dans une petite carte ; o.dit(mot, fleche, tours, secondes) : appelé à chaque changement */
  function modele(cv, id0, o = {}) {
    let id = '', ge, v, im = null, pt = 1, T = 0, av = performance.now(), raf = 0, der = '', dit = '', fini = false, sans = false;
    const prend = x => { id = x; ge = G[x]; v = POSES_G[de(x)]; T = 0; der = dit = ''; im = null; sans = false; if (!ge || !v) return; delete cv.dataset.vit; fige(cv, x); /* l’image arrêtée, déjà sur le téléphone, le temps que le reste arrive (ou s’il n’y a pas de réseau) */ const moi = x, met = (p, k) => i => { if (!i && id === moi && !im) sans = true; if (i && id === moi && !fini && (k === 1 || !im)) { im = i; pt = k; der = '' } }; charge(`gestes/p-${de(x)}.webp`).then(met(0, v.p)); if (!o.petit) charge(`gestes/${de(x)}.webp`).then(met(1, 1)) };
    const tour = t => { if (fini) return; raf = requestAnimationFrame(tour); if (document.hidden || !ge || !v) { av = t; return } const dt = Math.max(0, Math.min(.06, (t - av) / 1000)); av = t; if (!im && !sans) return; T += dt; const D = duree(ge), x = instant(ge, calme.matches ? Math.floor(T / 1.6) % 2 * (ge.pas ? ge.pas[0][4] : D / 2) + .001 : T), i = image(v, x), s = i + ':' + cv.offsetWidth + ':' + cv.offsetHeight; if (im && s !== der && mesure(cv)) { der = s; cv.dataset.vit = 1; peint(cv, im, v, i, pt) } if (o.dit) { const n = Math.floor(T / D), sec = Math.floor(T), d = x.mot + (ge.tient ? sec : n); if (d !== dit) { dit = d; o.dit(x.mot, x.fleche, ge.pas || ge.L ? n + 1 : 0, ge.tient && id !== 'sommeil' ? sec : null) } } };
    prend(id0); raf = requestAnimationFrame(tour); return { fait: prend, stop() { fini = true; cancelAnimationFrame(raf) } };
  }
  return { G, modele, fige, duree, instant };
})();
