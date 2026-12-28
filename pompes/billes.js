/* Les billes de la récré : dessinées à la main sur un canvas, une fois par taille, puis réutilisées. */
const BILLES = [
  { id: 'coccinelle', nom: 'Coccinelle', c: '#F0322B', d: '#A50F1D', m: 'pois', x: '#2A1036' },
  { id: 'abeille', nom: 'Abeille', c: '#FFC21A', d: '#D98200', m: 'rayures', x: '#2A1036' },
  { id: 'grenouille', nom: 'Grenouille', c: '#3DBE4B', d: '#0F7A3C', m: 'oeil', x: '#F4FF8A' },
  { id: 'lagon', nom: 'Lagon', c: '#18B6D9', d: '#0868A8', m: 'vague', x: '#E8FFFB' },
  { id: 'galaxie', nom: 'Galaxie', c: '#4B2FC4', d: '#1C0F5E', m: 'etoiles', x: '#FFE9A8' },
  { id: 'fraise', nom: 'Chewing-gum', c: '#FF7DB6', d: '#D8327F', m: 'spirale', x: '#FFF3F8' },
  { id: 'clementine', nom: 'Clémentine', c: '#FF8A1F', d: '#D24A00', m: 'quartiers', x: '#FFE3B0' },
  { id: 'porcelaine', nom: 'Porcelaine', c: '#FFFDF6', d: '#B9B4D6', m: 'filets', x: '#2F63F0' },
  { id: 'reglisse', nom: 'Réglisse', c: '#3A3350', d: '#15101F', m: 'spirale', x: '#F7F2E8' },
  { id: 'raisin', nom: 'Raisin', c: '#9A4DE8', d: '#5A1AA8', m: 'oeil', x: '#FFC9F6' }
];
const billeDe = id => BILLES.find(b => b.id === id) || BILLES[0];
/* le motif, sans la lumière (c'est lui qui tourne quand la bille roule) */
function motif(g, b, R) {
  const f = g.createRadialGradient(-R * .3, -R * .35, R * .1, 0, 0, R * 1.05);
  f.addColorStop(0, b.c); f.addColorStop(.62, b.c); f.addColorStop(1, b.d);
  g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = f; g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip();
  g.fillStyle = g.strokeStyle = b.x; g.lineCap = 'round';
  if (b.m === 'pois') { for (const [x, y, r, e] of [[-.32, -.42, .19, .95], [.4, -.3, .2, .85], [-.02, .12, .22, 1], [-.62, .16, .16, .62], [.62, .3, .16, .62], [-.22, .66, .17, .72], [.34, .74, .13, .5], [.08, -.82, .15, .5]]) { g.save(); g.translate(x * R, y * R); g.rotate(Math.atan2(y, x)); g.scale(e, 1); g.beginPath(); g.arc(0, 0, r * R, 0, 7); g.fill(); g.restore(); } }
  if (b.m === 'rayures') { g.lineWidth = R * .26; for (const y of [-.52, .02, .56]) { g.beginPath(); g.moveTo(-R * 1.1, y * R - R * .06); g.quadraticCurveTo(0, y * R + R * .34 * (1 - Math.abs(y) * .4), R * 1.1, y * R - R * .06); g.stroke(); } }
  if (b.m === 'oeil') {
    g.globalAlpha = .95;
    for (const [a, l, w] of [[-.55, .92, .2], [.35, .92, .26], [1.25, .8, .16]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -l * R); g.quadraticCurveTo(w * 2.1 * R, 0, 0, l * R); g.quadraticCurveTo(-w * .5 * R, 0, 0, -l * R); g.fill(); g.restore(); }
    g.globalAlpha = .5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(R * .04, 0, R * .07, R * .6, .5, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  if (b.m === 'vague') { g.globalAlpha = .92; g.lineWidth = R * .17; for (const y of [-.45, 0, .45]) { g.beginPath(); g.moveTo(-R, y * R); g.bezierCurveTo(-R * .4, (y - .46) * R, R * .4, (y + .46) * R, R, y * R); g.stroke(); } g.globalAlpha = 1; }
  if (b.m === 'etoiles') {
    const n = g.createRadialGradient(R * .2, R * .1, 0, R * .2, R * .1, R * .9); n.addColorStop(0, 'rgba(255,120,220,.85)'); n.addColorStop(.5, 'rgba(120,90,255,.45)'); n.addColorStop(1, 'rgba(120,90,255,0)'); g.fillStyle = n; g.fillRect(-R, -R, 2 * R, 2 * R);
    g.fillStyle = b.x; for (const [x, y, r] of [[-.4, -.38, .13], [.36, -.5, .07], [.5, .12, .1], [-.55, .2, .07], [-.1, .52, .12], [.24, .7, .06], [-.02, -.1, .06]]) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = (i % 2 ? .36 : 1) * r * R; g.lineTo(x * R + Math.cos(a) * q, y * R + Math.sin(a) * q); } g.fill(); }
  }
  if (b.m === 'spirale') { g.lineWidth = R * .23; g.beginPath(); for (let t = 0; t < 13; t += .2) { const q = R * (.05 + t * .083); g.lineTo(Math.cos(t) * q, Math.sin(t) * q); } g.stroke(); }
  if (b.m === 'quartiers') { g.globalAlpha = .95; g.lineWidth = R * .085; g.beginPath(); g.arc(0, 0, R * .8, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(Math.cos(i * .785) * R * .12, Math.sin(i * .785) * R * .12); g.lineTo(Math.cos(i * .785) * R * .8, Math.sin(i * .785) * R * .8); g.stroke(); } g.globalAlpha = 1; }
  if (b.m === 'filets') { g.lineWidth = R * .11; for (const [a, k] of [[.35, .3], [.35, -.32], [-.75, .12]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-R, k * R); g.quadraticCurveTo(0, k * R + R * .3, R, k * R); g.stroke(); g.restore(); } g.strokeStyle = '#F0322B'; g.lineWidth = R * .07; g.save(); g.rotate(1.1); g.beginPath(); g.moveTo(-R, 0); g.quadraticCurveTo(0, R * .3, R, 0); g.stroke(); g.restore(); }
  g.restore();
}
/* la lumière (elle ne tourne pas) : bord assombri, reflet, goutte de lumière en bas */
function lumiere(g, b, R) {
  let f = g.createRadialGradient(-R * .28, -R * .34, R * .2, 0, 0, R);
  f.addColorStop(0, 'rgba(255,255,255,.16)'); f.addColorStop(.55, 'rgba(255,255,255,0)'); f.addColorStop(.82, 'rgba(30,10,70,.12)'); f.addColorStop(1, 'rgba(30,10,70,.44)');
  g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = f; g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, R * .99, 0, 7); g.clip();
  f = g.createRadialGradient(R * .3, R * .62, 0, R * .3, R * .62, R * .52); f.addColorStop(0, 'rgba(255,255,255,.62)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(-R, -R, 2 * R, 2 * R);
  g.restore();
  g.save(); g.rotate(-.72); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(0, -R * .6, R * .27, R * .135, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(-R * .66, -R * .17, R * .065, 0, 7); g.fill();
}
const _tampon = {};
function tampon(id, r, dpr, couche) {
  const k = id + '|' + r + '|' + dpr + '|' + couche; if (_tampon[k]) return _tampon[k];
  const c = document.createElement('canvas'), T = Math.ceil((r + 1.5) * 2 * dpr); c.width = c.height = T;
  const g = c.getContext('2d'); g.translate(T / 2, T / 2); g.scale(dpr, dpr);
  (couche ? lumiere : motif)(g, billeDe(id), r);
  return _tampon[k] = c;
}
/* une bille seule (choix, pastilles, listes) */
function peintBille(cv, id, taille) {
  const d = Math.min(3, window.devicePixelRatio || 1), T = taille || cv.clientWidth || 40; cv.width = cv.height = Math.round(T * d); cv.style.width = cv.style.height = T + 'px';
  const g = cv.getContext('2d'), R = T / 2 - 1; g.setTransform(d, 0, 0, d, T / 2 * d, T / 2 * d); motif(g, billeDe(id), R); lumiere(g, billeDe(id), R);
}
/* le bocal : de vraies billes qui tombent, roulent et se tassent.
   Une bille = { id: motif, r: rayon, o: à qui elle est, v: combien de pompes elle vaut }. */
function creeBocal(cv, forme) {
  const g = cv && cv.getContext('2d'); let W = 0, H = 0, D = 1; const B = [], attente = [];
  let marche = false, avant = 0, calme = 0, choc = () => { }, fin = () => { }, tombe = () => { }, gx = 0, gy = 1, doigt = null, pasN = 7, muet = false;
  const F = Object.assign({ x: 0, y: 0, w: 100, h: 100, rc: 30, col: 60, colH: 26 }, forme);
  /* F.L = largeur logique du dessin (le bocal peut être affiché plus grand) ; F.haut = marge au-dessus, d'où tombent les billes */
  const taille = () => { if (!cv) return; const d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; D = d * (F.L ? W / F.L : 1) || d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
  /* distance au verre : corps arrondi + col ouvert vers le haut */
  function paroi(b) {
    const cx = F.x + F.w / 2, hautCorps = F.y + F.colH;
    if (b.y < hautCorps + 4) { const m = F.col / 2 - b.r; if (Math.abs(b.x - cx) > m && b.y < hautCorps + b.r * .5) { const n = Math.sign(b.x - cx); b.x = cx + n * m; b.nx = -n; b.ny = 0; b.t = 1; } if (b.y < hautCorps) return; }
    const hh = F.h - F.colH, cy = hautCorps + hh / 2, qx = Math.abs(b.x - cx) - (F.w / 2 - F.rc), qy = Math.abs(b.y - cy) - (hh / 2 - F.rc);
    if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy), m = F.rc - b.r; if (l > m) { const ux = qx / l * Math.sign(b.x - cx), uy = qy / l * Math.sign(b.y - cy), e = l - m; if (b.y > cy || Math.abs(b.x - cx) > F.col / 2 - b.r) { b.x -= ux * e; b.y -= uy * e; b.nx = -ux; b.ny = -uy; b.t = 1; } } }
    else { const mx = F.w / 2 - b.r, my = hh / 2 - b.r; if (Math.abs(b.x - cx) > mx) { const n = Math.sign(b.x - cx); b.x = cx + n * mx; b.nx = -n; b.ny = 0; b.t = 1; } if (b.y - cy > my) { b.y = cy + my; b.nx = 0; b.ny = -1; b.t = 1; } }
  }
  let maille = 20; const grille = new Map(), cogne = (f, r) => { if (!muet) choc(f, r); };
  function pas(dt) {
    const G = 1900;
    for (const b of B) { b.px = b.x; b.py = b.y; b.vx += gx * G * dt; b.vy += gy * G * dt; b.vx *= .9985; b.vy *= .9985; b.x += b.vx * dt; b.y += b.vy * dt; b.t = 0; }
    grille.clear(); for (let i = 0; i < B.length; i++) { const b = B[i], k = (Math.floor(b.x / maille) + 500) * 4096 + Math.floor(b.y / maille) + 1000; let l = grille.get(k); if (!l) grille.set(k, l = []); l.push(i); b.k = k; }
    for (let i = 0; i < B.length; i++) {
      const a = B[i]; for (let ox = -1; ox < 2; ox++) for (let oy = -1; oy < 2; oy++) {
        const l = grille.get(a.k + ox * 4096 + oy); if (!l) continue;
        for (const j of l) { if (j <= i) continue; const b = B[j]; let dx = b.x - a.x, dy = b.y - a.y; const s = a.r + b.r, q = dx * dx + dy * dy; if (q >= s * s || q === 0) continue; const d = Math.sqrt(q), e = s - d; dx /= d; dy /= d; const ma = b.m / (a.m + b.m), mb = 1 - ma; a.x -= dx * e * ma; a.y -= dy * e * ma; b.x += dx * e * mb; b.y += dy * e * mb; a.t = b.t = 1; const vr = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy; if (vr < -90) cogne(Math.min(1, -vr / 900), Math.min(a.r, b.r)); const f = .06, tx = -dy, ty = dx, vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty; a.x += tx * vt * dt * f * ma; a.y += ty * vt * dt * f * ma; b.x -= tx * vt * dt * f * mb; b.y -= ty * vt * dt * f * mb; a.w += vt / a.r * .02; b.w += vt / b.r * .02; }
      }
    }
    for (const b of B) {
      if (doigt) { const dx = b.x - doigt.x, dy = b.y - doigt.y, s = b.r + 22, d = Math.hypot(dx, dy); if (d < s && d > 0) { b.x += dx / d * (s - d) * .5; b.y += dy / d * (s - d) * .5; } }
      const vy0 = b.vy, vx0 = b.vx; b.nx = b.ny = 0; paroi(b);
      let vx = (b.x - b.px) / dt, vy = (b.y - b.py) / dt;
      if (b.nx || b.ny) { const vn = vx0 * b.nx + vy0 * b.ny; if (vn < -110) { const re = .28; vx += b.nx * -vn * re; vy += b.ny * -vn * re; cogne(Math.min(1, -vn / 1000), b.r); } vx *= .996; }
      const v = Math.hypot(vx, vy), max = 1500; if (v > max) { vx *= max / v; vy *= max / v; } b.vx = vx; b.vy = vy; b.a += (b.w = b.w * .9 + vx / b.r * .1) * dt;
    }
  }
  /* peint les billes dans n'importe quel dessin (l'accueil, la vidéo filmée, la carte à partager) */
  function peins(c, dx, dy, d) { for (const b of B) { const r = b.r, a = tampon(b.id, r, d, 0), l = tampon(b.id, r, d, 1), T = a.width / d; c.save(); c.translate(dx + b.x, dy + b.y); c.rotate(b.a); c.drawImage(a, -T / 2, -T / 2, T, T); c.restore(); c.drawImage(l, dx + b.x - T / 2, dy + b.y - T / 2, T, T); } }
  function dessine() { if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(D, 0, 0, D, 0, 0); peins(g, 0, F.haut || 0, D); }
  let dernier = 0;
  function avance(dt) { dernier += dt * 1000; while (attente.length && dernier >= attente[0].d) { dernier = 0; const n = attente.shift(); B.push(n.b); tombe(n.b); calme = 0; } if (!attente.length && dernier > 1e3) dernier = 1e3; for (let i = 0; i < pasN; i++) pas(dt / pasN); }
  function image(t) {
    if (!marche) return; const dt = Math.min(.034, (t - avant) / 1000 || .016); avant = t; avance(dt);
    dessine(); let m = 0; for (const b of B) m = Math.max(m, Math.hypot(b.x - (b.ox || 0), b.y - (b.oy || 0))), b.ox = b.x, b.oy = b.y;
    calme = m < .22 && !attente.length && !doigt ? calme + 1 : 0; if (calme > 24) { marche = false; fin(); return; } requestAnimationFrame(image);
  }
  const reveille = () => { calme = 0; if (cv && !marche) { marche = true; avant = performance.now(); requestAnimationFrame(image); } };
  const neuve = (l, x, y) => ({ id: l.id, r: l.r, o: l.o, v: l.v || 1, m: l.r * l.r, x, y, vx: (Math.random() - .5) * 60, vy: 0, a: Math.random() * 6, w: 0 });
  const reMaille = l => { maille = Math.max(12, maille, ...l.map(b => b.r * 2.05)); };
  return {
    B, F, attente, taille, reveille, dessine, peins, avance, leger() { pasN = 4; },
    /* pose tout de suite un lot, rangé en quinconce puis tassé (sans animation) */
    remplis(liste) {
      B.length = 0; attente.length = 0; maille = 12; reMaille(liste); const cx = F.x + F.w / 2; let y = F.y + F.h, i = 0, rang = 0;
      const l = liste.slice().sort((a, b) => b.r - a.r + (Math.random() - .5) * .01);
      while (i < l.length) { const r = l[i].r, bas = F.y + F.h - (y - r), creux = bas < F.rc ? F.rc - Math.sqrt(Math.max(0, F.rc * F.rc - (F.rc - bas) * (F.rc - bas))) : 0, demi = Math.max(r, F.w / 2 - creux - r); y -= rang ? r * 1.78 : r + 1; const n = Math.max(1, Math.floor(demi * 2 / (r * 2.03)) + (rang % 2 ? 0 : 1)); for (let k = 0; k < n && i < l.length; k++, i++) B.push(neuve(l[i], cx + (k - (n - 1) / 2) * r * 2.03 + (Math.random() - .5), y)); rang++; if (y < F.y - 200) y = F.y + F.h - 20; }
      muet = true; for (let k = 0; k < 260; k++) pas(.004); for (const b of B) b.vx = b.vy = 0; muet = false; dessine(); reveille();
    },
    verse(liste, cadence = 70) { const cx = F.x + F.w / 2; reMaille(liste); for (const l of liste) attente.push({ d: cadence, b: Object.assign(neuve(l, cx + (Math.random() - .5) * Math.max(2, F.col - 2 * l.r - 6), (F.ciel === undefined ? -(F.haut || 0) : F.ciel) - l.r - 4), { vy: 260 }) }); reveille(); },
    /* enlève les k dernières billes qui répondent au test ; rend ce qu'il a enlevé */
    retire(test, k = 1e9) { const o = []; for (let i = attente.length - 1; i >= 0 && k > 0; i--) if (test(attente[i].b)) { o.push(attente.splice(i, 1)[0].b); k--; } for (let i = B.length - 1; i >= 0 && k > 0; i--) if (test(B[i])) { o.push(B.splice(i, 1)[0]); k--; } if (o.length) reveille(); return o; },
    secoue(f) { for (const b of B) { b.vx += (Math.random() - .5) * 700 * f; b.vy -= Math.random() * 620 * f; } reveille(); },
    gravite(x, y) { gx = x; gy = y; reveille(); },
    doigt(p) { doigt = p; reveille(); },
    quandChoc(f) { choc = f; }, quandFini(f) { fin = f; }, quandTombe(f) { tombe = f; }
  };
}
/* rayon d'une bille pour que l'objectif remplisse pile le bocal */
function rayonBille(F, objectif, plein = .92) { const aire = F.w * (F.h - F.colH) * plein - F.rc * F.rc * .86; return Math.sqrt(aire * .84 / Math.PI / Math.max(1, objectif)); }
/* au-delà de 170 pompes par semaine, des calots valent 10 ; au-delà de 1 700, des boulards valent 100 (comme dans la cour) */
const echelleBilles = objectif => objectif <= 170 ? 1 : objectif <= 1700 ? 10 : 100;
function jetons(n, ech) { const l = []; if (ech >= 100) { for (let i = Math.floor(n / 100); i > 0; i--) l.push(100); n %= 100; } if (ech >= 10) { for (let i = Math.floor(n / 10); i > 0; i--) l.push(10); n %= 10; } for (; n > 0; n--) l.push(1); return l; }
const billeHTML = (id, t) => '<canvas class="bil" data-b="' + billeDe(id).id + '" width="' + t * 2 + '" height="' + t * 2 + '" style="width:' + t + 'px;height:' + t + 'px" aria-hidden="true"></canvas>';
/* peint toutes les petites billes d'un morceau de page (rapide : tampons déjà prêts) */
function peintBilles(box) { box.querySelectorAll('canvas.bil:not([data-ok])').forEach(c => { const t = parseFloat(c.style.width), g = c.getContext('2d'), R = t / 2 - .6; c.dataset.ok = 1; g.setTransform(2, 0, 0, 2, t, t); for (const k of [0, 1]) { const m = tampon(c.dataset.b, R, 2, k), T = m.width / 2; g.drawImage(m, -T / 2, -T / 2, T, T); } }); }
