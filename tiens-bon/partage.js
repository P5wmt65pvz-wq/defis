/* Les images à partager (1080 × 1920), dessinées sur place : la journée, le parcours, une carte. Rien sur les amis : c’est à toi seul. */
const PARTAGE = (() => {
  const W = 1080, H = 1920, ENCRE = '#2B1660', CRAIE = '#FFF9EA', VIOLET = '#5D4B9A';
  const polices = () => Promise.all(['700 90px Bagel', '700 40px Rubik', '400 40px Ecole'].map(f => document.fonts.load(f, 'Éà9’').catch(() => 0)));
  async function mur(fond, clair, H = 1920) {
    await polices(); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = fond; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
    const r = await image('decor/rond.webp'), t = document.createElement('canvas'); t.width = t.height = 700; const p = t.getContext('2d'); p.drawImage(r, 0, 0, 700, 700); p.globalCompositeOperation = 'source-in'; p.fillStyle = clair; p.fillRect(0, 0, 700, 700); g.drawImage(t, W / 2 - 720, 300, 1440, 1440); return [c, g];
  }
  const craie = async (g, n, x, y, l, a = 0) => { const i = await image('decor/' + n + '.webp'), h = l * i.naturalHeight / i.naturalWidth; g.save(); g.globalAlpha = .62; g.translate(x, y); g.rotate(a * Math.PI / 180); g.drawImage(i, -l / 2, -h / 2, l, h); g.restore() };
  const coupe = (g, t, l) => { const o = []; let c = ''; for (const m of lie(t).split(' ')) { const e = c ? c + ' ' + m : m; if (g.measureText(e).width > l && c) { o.push(c); c = m } else c = e } if (c) o.push(c); return o };
  /* des lignes de longueur égale : on resserre tant que le nombre de lignes ne bouge pas (jamais un mot seul en bas) */
  const mots = (g, t, l) => { let o = coupe(g, t, l), a = l * .45, b = l; const n = o.length; if (n > 1) for (let i = 0; i < 8; i++) { const m = (a + b) / 2, x = coupe(g, t, m); if (x.length > n) a = m; else { b = m; o = x } } return o };
  const ecris = (g, t, x, y, police, coul = ENCRE, al = 'center') => { g.font = police; g.fillStyle = coul; g.textAlign = al; g.fillText(t, x, y) };
  /* un titre à la peinture blanche, avec son ombre d’encre, réduit s’il est trop long */
  const titre = (g, t, y, T, l = 960) => { g.save(); g.translate(W / 2, y); g.rotate(-2.5 * Math.PI / 180); g.font = `700 ${T}px Bagel`; const k = Math.min(1, l / g.measureText(t).width); g.scale(k, k); g.lineJoin = 'round'; g.textAlign = 'center'; g.fillStyle = ENCRE; g.fillText(t, 5, 12); g.fillStyle = CRAIE; g.fillText(t, 0, 0); g.restore() };
  /* un morceau de papier : contour d’encre, coins pas tout à fait pareils, ombre droite */
  const papier = (g, x, y, w, h, a = 0, c = CRAIE) => { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a * Math.PI / 180); const f = () => { g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, [14, 44, 18, 50]) }; g.save(); g.translate(5, 16); f(); g.fillStyle = ENCRE; g.fill(); g.restore(); f(); g.fillStyle = c; g.fill(); g.lineWidth = 8; g.strokeStyle = ENCRE; g.stroke(); g.restore() };
  const boule = (g, id, x, y, r) => { const b = billeDe(id); g.save(); g.translate(x, y); MONDE.motif(g, b, r); MONDE.lumiere(g, b, r); g.restore() };
  /* une journée : bille entière, petite bille, creux vide */
  const jourB = (g, x, y, r, j, o = {}) => { if (j && j.tenu && !o.futur) return boule(g, E.bille, x, y, r); g.save(); g.lineWidth = r * .13; g.strokeStyle = ENCRE; g.globalAlpha = o.futur ? .4 : .85; const part = !o.futur && j && !j.pause && !j.libre && j.part > .02; if (!part) g.setLineDash([r * .28, r * .24]); g.beginPath(); g.arc(x, y, r * .93, 0, 7); g.stroke(); g.setLineDash([]); if (!o.futur && j && j.pause) { g.fillStyle = ENCRE; g.fillRect(x - r * .34, y - r * .4, r * .22, r * .8); g.fillRect(x + r * .12, y - r * .4, r * .22, r * .8) } g.restore(); if (part) boule(g, E.bille, x, y, r * (.34 + Math.min(.86, j.part) * .5)) };
  const moi = async (g, x, y, l, h = '', miroir) => { const i = await image(persoImg(E.perso, h)); g.save(); g.translate(x, y); if (miroir) g.scale(-1, 1); g.drawImage(i, -l / 2, -l, l, l); g.restore() };
  async function pied(g, c = CRAIE) { const e = await image('images/icone-192.png'); g.save(); g.beginPath(); g.roundRect(W / 2 - 168, H - 132, 78, 78, 22); g.save(); g.clip(); g.drawImage(e, W / 2 - 168, H - 132, 78, 78); g.restore(); g.lineWidth = 6; g.strokeStyle = ENCRE; g.stroke(); g.restore(); ecris(g, 'Stay Cold', W / 2 - 70, H - 76, '700 54px Bagel', c, 'left') }
  const sort = c => new Promise((ok, ko) => c.toBlob(b => b ? ok(b) : ko(new Error('image')), 'image/jpeg', .92));
  const sol = (g, y, c) => { g.fillStyle = c; g.fillRect(0, y, W, H - y); g.fillStyle = ENCRE; g.fillRect(0, y - 4, W, 8) };

  /* la journée : mon bocal de la semaine, mon perso, et ma phrase */
  async function jour() {
    const c = D.auj(), S = E.saison, x = D.jour(E, c), n = S ? D.numero(S, c) : 0, l0 = D.lundi(c), b = D.bocal(E, l0), [cv, g] = await mur('#3E7BF2', '#5C95FF'); await craie(g, 'soleil', 130, 470, 190, -8); await craie(g, 'etoile', 960, 520, 150, 10); await craie(g, 'coeur', 116, 850, 100, 0); sol(g, 1252, '#FF7A59');
    titre(g, 'Jour ' + n, 260, 210); titre(g, x.tenu ? 'réussi !' : s_(x.n, 'règle') + ' sur ' + x.seuil, 420, 120);
    const k = 2.72, bx = W / 2 - 118 * k - 92, by = 1338 - 292 * k; g.save(); g.fillStyle = 'rgba(43,22,96,.28)'; g.beginPath(); g.ellipse(bx + 122 * k, by + 286 * k, 124 * k, 11 * k, 0, 0, 7); g.fill(); g.translate(bx, by); COUR.peint(g, k, 1, { gens: [{ bille: E.bille, n: b.n, o: b.but, k: COUR.tenusSem(l0, c) }] }); g.restore(); await moi(g, 846, 1370, 400, x.tenu ? 'joie' : '');
    papier(g, 90, 1386, 900, 170); for (let i = 0; i < 7; i++) { const q = D.plus(l0, i), y = D.jour(E, q), xx = W / 2 + (i - 3) * 118; ecris(g, 'LMMJVSD'[i], xx, 1438, '700 34px Rubik', q === c ? '#C81F36' : VIOLET); jourB(g, xx, 1496, 37, y, { futur: y.hors || q > c }) }
    let T = 40, L; do { g.font = `400 ${T}px Ecole`; L = mots(g, phrase(c), 900) } while (L.length > 2 && (T -= 2) > 26); L.forEach((t, i) => ecris(g, t, W / 2, 1652 + i * 76 + (L.length > 1 ? 0 : 36), g.font, ENCRE)); await pied(g); return sort(cv);
  }

  /* le parcours : l’étagère, un bocal par semaine, et trois chiffres */
  async function parcours() {
    const S = E.saison, a = D.auj(), f = D.fin(S), c = f && a > f ? f : a, b = D.bilan(E, c), n = D.numero(S, c), [cv, g] = await mur('#B9A2F5', '#CDBBFF'), B = D.bocaux(E, c).slice(-13); await craie(g, 'lune', 120, 420, 150, -8); await craie(g, 'fusee', 965, 430, 120, 12);
    titre(g, s_(b.tenus, 'jour réussi', 'jours réussis'), 236, 150); ecris(g, 'du ' + D.dit(S.debut) + ' au ' + D.dit(c, { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, 330, '700 38px Rubik', ENCRE);
    const rangs = [B.slice(0, 4), B.slice(4, 9), B.slice(9)]; if (B.length < 13) { rangs.length = 0; let i = 0; for (const q of { 5: [3, 2], 6: [3, 3], 9: [3, 3, 3], 10: [4, 3, 3] }[B.length] || [5, 5, 5]) rangs.push(B.slice(i, i += q)) } /* un parcours plus court : moins de bocaux, donc plus grands */ const [k, y0, dy, p] = B.length < 7 ? [1.08, 800, 440, 296] : B.length < 11 ? [.92, 690, 304, 236] : [.72, 690, 300, 194]; rangs.forEach((r, j) => { const y = y0 + j * dy, x0 = W / 2 - r.length * p / 2; g.fillStyle = ENCRE; g.fillRect(60, y + 12, 960, 26); g.fillStyle = '#F6C67C'; g.fillRect(64, y, 952, 24); g.strokeStyle = ENCRE; g.lineWidth = 7; g.strokeRect(64, y, 952, 24); r.forEach((q, i) => { const x = x0 + i * p + (p - 236 * k) / 2; g.save(); g.translate(x, y - 288 * k); if (q.etat === 'futur') { g.globalAlpha = .32; COUR.peint(g, k, 1, { gens: [] }) } else COUR.peint(g, k, 1, { gens: [{ bille: E.bille, n: q.n, o: q.but, k: COUR.tenusSem(q.l, c) }] }); g.restore() }) });
    papier(g, 70, 1410, 940, 230); [[b.record, 'meilleure série'], [Math.round(b.taux * 100) + ' %', 'règles validées'], [n, S.sansfin ? 'jours en tout' : 'jours sur ' + S.duree]].forEach(([v, t], i) => { const x = W / 2 + (i - 1) * 300 - 6; ecris(g, String(v), x, 1530, '700 104px Bagel', ENCRE); ecris(g, t, x, 1588, '600 29px Rubik', VIOLET) }); await moi(g, 900, 1428, 250, 'joie'); await pied(g, ENCRE); return sort(cv);
  }

  /* une carte, posée sur le mur rose */
  async function carte(d) {
    const c = CARTE[+d.n], t = TEC[c.t], [cv, g] = await mur('#FF9EC4', '#FFB8D4'), im = await image('cartes/' + c.n + '.webp'), w = 720, h = w * 7 / 5; await craie(g, 'etoile', 120, 300, 160, -10); await craie(g, 'soleil', 960, 250, 170, 8);
    g.save(); g.translate(W / 2, 170 + h / 2); g.rotate(-2 * Math.PI / 180); const q = () => { g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40) }; g.save(); g.translate(8, 24); q(); g.fillStyle = ENCRE; g.fill(); g.restore(); q(); g.save(); g.clip(); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); g.lineWidth = 12; g.strokeStyle = ENCRE; g.stroke(); g.restore();
    titre(g, PERSOS[c.p], 1360, 132); g.font = '400 42px Ecole'; const L = mots(g, c.c, 800).slice(0, 3); papier(g, 90, 1420, 900, 142 + L.length * 68, .5); const e = t.un + ', ' + t.r.toLowerCase(); g.font = '700 38px Rubik'; const l = g.measureText(e).width + 40; g.fillStyle = t.c; g.beginPath(); g.arc(W / 2 - l / 2 + 8, 1481, 15, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = ENCRE; g.stroke(); ecris(g, e, W / 2 + 18, 1494, '700 38px Rubik'); L.forEach((x, i) => ecris(g, x, W / 2, 1574 + i * 68, '400 42px Ecole', ENCRE)); await pied(g, ENCRE); return sort(cv);
  }
  /* les mêmes chiffres, sans l’affiche : sur sa photo, ou sans aucun fond (PNG transparent, à poser dans une story) */
  const cadre = (g, i, x, y, w, h) => { const k = Math.max(w / i.naturalWidth, h / i.naturalHeight), a = w / k, b = h / k; g.drawImage(i, (i.naturalWidth - a) / 2, (i.naturalHeight - b) / 2, a, b, x, y, w, h) };
  const charge = async b => { const u = URL.createObjectURL(b); try { const i = new Image(); i.src = u; await i.decode(); return i } finally { setTimeout(() => URL.revokeObjectURL(u), 4000) } };
  async function colle(t, photo) {
    await polices(); const a = D.auj(), S = E.saison, f = D.fin(S), c = f && a > f ? f : a, x = D.jour(E, c), b = D.bilan(E, c), n = D.numero(S, c), y0 = photo ? 1180 : 210, cv = document.createElement('canvas'); cv.width = W; cv.height = photo ? H : 900; const g = cv.getContext('2d');
    if (photo) { cadre(g, await charge(photo), 0, 0, W, H); const d = g.createLinearGradient(0, 900, 0, H); d.addColorStop(0, 'rgba(43,22,96,0)'); d.addColorStop(1, 'rgba(43,22,96,.72)'); g.fillStyle = d; g.fillRect(0, 900, W, H - 900) }
    titre(g, 'Jour ' + n + (S.sansfin ? '' : ' sur ' + S.duree), y0, 170); titre(g, t === 'jour' ? x.tenu ? 'Journée réussie' : s_(x.n, 'règle') + ' sur ' + x.seuil : s_(b.tenus, 'jour réussi', 'jours réussis'), y0 + 140, 96);
    papier(g, 90, y0 + 200, 900, 190); if (t === 'jour') { const l0 = D.lundi(c); for (let i = 0; i < 7; i++) { const q = D.plus(l0, i), y = D.jour(E, q), xx = W / 2 + (i - 3) * 118; ecris(g, 'LMMJVSD'[i], xx, y0 + 258, '700 34px Rubik', q === c ? '#C81F36' : VIOLET); jourB(g, xx, y0 + 322, 38, y, { futur: y.hors || q > c }) } } else [[b.record, 'meilleure série'], [Math.round(b.taux * 100) + ' %', 'règles validées'], [D.flammeSem(E, c).n, D.flammeSem(E, c).n > 1 ? 'semaines de suite' : 'semaine de suite']].forEach(([v, k], i) => { const xx = W / 2 + (i - 1) * 290; ecris(g, String(v), xx, y0 + 306, '700 92px Bagel', ENCRE); ecris(g, k, xx, y0 + 358, '600 28px Rubik', VIOLET) });
    const py = y0 + 420; papier(g, W / 2 - 200, py, 400, 104, -1); const e = await image('images/icone-192.png'); g.save(); g.beginPath(); g.roundRect(W / 2 - 168, py + 20, 64, 64, 18); g.clip(); g.drawImage(e, W / 2 - 168, py + 20, 64, 64); g.restore(); ecris(g, 'Stay Cold', W / 2 - 86, py + 70, '700 50px Bagel', ENCRE, 'left');
    return photo ? sort(cv) : new Promise((ok, ko) => cv.toBlob(q => q ? ok(q) : ko(new Error('image')), 'image/png'));
  }
  /* le jour 1 et le dernier, côte à côte */
  async function avantapres() {
    const S = E.saison, L = photosDe(), P2 = [L[0], L[L.length - 1]], I = await Promise.all(P2.map(async j => charge(await IMG.lit(j)))), [cv, g] = await mur('#3E7BF2', '#5C95FF'); await craie(g, 'soleil', 130, 250, 170, -8); await craie(g, 'etoile', 960, 240, 140, 10); titre(g, 'Le chemin', 250, 150); titre(g, 'parcouru', 390, 150);
    I.forEach((i, k) => { const x = 60 + k * 490, y = 520 + k * 40; papier(g, x, y, 470, 760, k ? 1.4 : -1.4, '#fff'); g.save(); g.translate(x + 235, y + 380); g.rotate((k ? 1.4 : -1.4) * Math.PI / 180); cadre(g, i, -211, -356, 422, 592); g.restore(); ecris(g, 'Jour ' + D.numero(S, P2[k]), x + 235, y + 700, '700 60px Bagel', ENCRE) });
    const b = D.bilan(E, D.auj()); papier(g, 90, 1430, 900, 190); ecris(g, s_(b.tenus, 'jour réussi', 'jours réussis'), W / 2, 1520, '700 74px Bagel', ENCRE); ecris(g, 'Meilleure série : ' + s_(b.record, 'jour') + ' de suite', W / 2, 1580, '600 36px Rubik', VIOLET); await pied(g); return sort(cv);
  }
  /* le fond d’écran : une bille par jour, sous l’heure du téléphone */
  async function fond() {
    const h = 2340, S = E.saison, a = D.auj(), f = D.fin(S), c = f && a > f ? f : a, n = D.numero(S, c), [cv, g] = await mur('#33208A', '#40299F', h), N = S.sansfin ? 90 : S.duree, d0 = Math.max(0, n - N), [cl, pas, ray] = N === 30 ? [6, 150, 56] : N === 60 ? [10, 96, 36] : [10, 92, 34], haut = 1130 + (736 - (Math.ceil(N / cl) - 1) * pas) / 2; await craie(g, 'lune', 900, 300, 150, 8); await craie(g, 'etoile', 150, 420, 130, -8);
    titre(g, 'Jour ' + n, 1000, 190); for (let i = 0; i < N; i++) { const q = D.plus(S.debut, d0 + i), x = W / 2 + (i % cl - (cl - 1) / 2) * pas, y = haut + Math.floor(i / cl) * pas, z = D.jour(E, q), v = q > c; if (v || !z.tenu) { g.save(); g.globalAlpha = v ? .34 : .6; g.strokeStyle = CRAIE; g.lineWidth = 5; g.beginPath(); g.arc(x, y, ray - 3, 0, 7); g.stroke(); g.restore(); if (!v && z.part > .02 && !z.pause) boule(g, E.bille, x, y, ray * (.38 + .3 * Math.min(1, z.part))) } else boule(g, E.bille, x, y, ray); if (q === c) { g.strokeStyle = '#FFC928'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, ray + 7, 0, 7); g.stroke() } }
    g.font = '400 42px Ecole'; mots(g, phrase(c), 860).slice(0, 2).forEach((t, i) => ecris(g, t, W / 2, 2050 + i * 66, '400 42px Ecole', CRAIE)); return sort(cv);
  }
  return { jour, parcours, carte, colle, avantapres, fond };
})();
