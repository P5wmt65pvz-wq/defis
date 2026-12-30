/* Le paquet qu’on déchire : la bande du haut se décolle sous le doigt, s’enroule et montre l’envers argenté ; dessous, les cartes attendent.
   PAQUET.monte(hote, espece) → { met(k, sens), envole(), stop } ; k va de 0 (fermé) à 1 (déchiré), sens vaut 1 (de gauche à droite) ou -1. */
const PAQUET = (() => {
  const L = 640, H = 980, Y = 92, PAS = 8, N = L / PAS, R = 74, GX = .75, GH = .62, GB = .28; /* tout est en pixels de l’image ; la toile déborde du paquet de GX, GH, GB */
  const hasard = g => () => { g = g * 16807 % 2147483647; return g / 2147483647 }, entre = (a, b, k) => a + (b - a) * k, borne = k => Math.max(0, Math.min(1, k)), freine = k => 1 - (1 - k) ** 3, elan = k => k * k * (2.2 * k - 1.2);
  function monte(hote, espece) {
    const T = document.createElement('canvas'), g = T.getContext('2d'), A = hasard(7919 + espece.length * 131 + espece.charCodeAt(0) * 17), image = new Image(), dos = new Image(); hote.prepend(T);
    /* la ligne de déchirure : de grandes ondulations, des accrocs, et une frange de matière étirée entre les deux bords */
    const bord = [], frange = []; let v = 0; for (let i = 0; i <= N * 2; i++) { v = v * .82 + (A() - .5) * 5; const a = A() < .07 ? (A() - .5) * 15 : 0; bord.push(Y + Math.sin(i * .13 + 1) * 4 + v + a); frange.push(2.5 + A() * 4 + (A() < .12 ? A() * 9 : 0)) }
    const yb = x => bord[Math.max(0, Math.min(N * 2, Math.round(x / PAS * 2)))], yf = x => frange[Math.max(0, Math.min(N * 2, Math.round(x / PAS * 2)))];
    let k = 0, sens = 1, vole = null, vif = true, u = 1, der = 0, prete = false, bouge = 0; const miettes = [];
    const taille = () => { const w = hote.clientWidth, p = Math.min(2, devicePixelRatio || 1); u = w / L * p; T.width = Math.round(L * (1 + 2 * GX) * u); T.height = Math.round(H * (1 + GH + GB) * u); T.style.cssText = `position:absolute;pointer-events:none;left:${-GX * 100}%;top:${-GH * 100}%;width:${(1 + 2 * GX) * 100}%;height:${(1 + GH + GB) * 100}%` }; taille(); addEventListener('resize', taille);
    const metal = (x0, x1, s = 1) => { const m = g.createLinearGradient(x0, 0, x1, 0); for (const [p, c] of [[0, 150], [.16, 214], [.3, 176], [.46, 246], [.6, 190], [.78, 232], [1, 158]]) m.addColorStop(p, `rgb(${c * s | 0},${c * s + 2 | 0},${Math.min(255, c * s + 14) | 0})`); return m };
    /* du bord du trou au bas du paquet, avec le bord déchiqueté */
    const contour = (a, b, dy = 0, fr = 0) => { g.beginPath(); for (let x = a; x < b; x += PAS / 2) g.lineTo(x, yb(x) + dy - fr * yf(x)); g.lineTo(b, yb(b) + dy - fr * yf(b)) };
    function corps(xa, xb) { /* xa..xb : la partie déjà ouverte */
      if (xb > xa) {
        /* le dos du sachet, un peu plus haut, puis l’ombre à l’intérieur */
        g.save(); xa = Math.max(9, xa); xb = Math.min(L - 9, xb); contour(xa, xb, -9, 1); g.lineTo(xb, Y + 26); g.lineTo(xa, Y + 26); g.closePath(); g.fillStyle = metal(0, L, .82); g.fill(); g.clip(); const o = g.createLinearGradient(0, Y - 12, 0, Y + 46); o.addColorStop(0, 'rgba(11,23,45,.25)'); o.addColorStop(1, 'rgba(6,14,30,.95)'); g.fillStyle = o; g.fillRect(0, 0, L, 230); g.restore();
      }
    }
    function devant(xa, xb, xt = sens > 0 ? L + 90 : -90) {
      g.save(); g.beginPath(); if (xa > 0) { g.moveTo(0, -4); g.lineTo(xa, -4) } for (let x = xa; x <= xb; x += PAS / 2) g.lineTo(x, yb(x)); if (xb < L) { g.lineTo(xb, -4); g.lineTo(L, -4) } g.lineTo(L, H + 4); g.lineTo(0, H + 4); g.closePath(); g.save(); g.clip(); g.drawImage(image, 0, 0, L, H); g.restore();
      if (xb > xa) { /* la tranche étirée : claire, avec ses fibres */
        contour(xa, xb, 1.5); for (let x = xb; x > xa; x -= PAS / 2) g.lineTo(x, yb(x) - yf(x)); g.closePath(); g.fillStyle = '#F3F1F8'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(54,72,106,.5)'; contour(xa, xb, 2.4); g.stroke();
        const l = g.createLinearGradient(0, Y, 0, Y + 60); l.addColorStop(0, 'rgba(255,214,120,.30)'); l.addColorStop(1, 'rgba(255,214,120,0)'); g.save(); contour(xa, xb); g.lineTo(xb, 200); g.lineTo(xa, 200); g.closePath(); g.clip(); g.globalCompositeOperation = 'screen'; g.fillStyle = l; for (let x = xa; x < xb; x += PAS) { g.globalAlpha = Math.min(1, (sens > 0 ? xt - x : x + PAS - xt) / 90, (x + 4) / 40, (L - x) / 40); if (g.globalAlpha > 0) g.fillRect(x, Y - 20, PAS + .3, 100) } g.restore() }
      g.restore();
    }
    /* la bande : chaque lamelle tourne autour d’un rouleau vertical ; de face on voit le dessin, de dos l’argent */
    function bande(xt, s0, dx, dy, rot, plein) { /* xt : là où elle tient encore ; s0 : longueur décollée */
      const F = []; let X = 0, Z = 0, th = 0; const ser = 1 + Math.min(1.1, s0 / 420) * .5, dt = PAS / R * ser * (plein ? .62 : 1);
      for (let s = 0; s < s0; s += PAS) { const f = Math.min(1, s / 60); th = Math.min(plein ? 4.4 : 5.3, th + dt * f); X += Math.cos(th) * PAS; Z += Math.sin(th) * PAS; F.push([s, X, Z, th]) }
      g.save(); g.translate(xt + dx, dy); if (rot) { g.translate(0, Y / 2); g.rotate(rot); g.translate(0, -Y / 2) } g.scale(-sens, 1); F.sort((a, b) => a[2] - b[2]);
      for (const [s, x, z, t] of F) {
        const c = Math.cos(t), src = xt - sens * s, x0 = sens > 0 ? src - PAS : src; if (x0 < -PAS || x0 > L) continue; const w = Math.max(1.1, Math.abs(c) * PAS + .9), e = 1 + z / 900, leve = -s * .16 - z * .10, lar = w * e, px = x * e - lar / 2, hh = yb(x0) + (c > 0 ? 0 : 1), lum = c > 0 ? .5 - .5 * c : 0;
        g.save(); g.translate(px, leve - (e - 1) * Y * .5); g.scale(1, e);
        if (c > 0) { if (sens > 0) { g.scale(-1, 1); g.translate(-lar, 0) } g.drawImage(image, Math.max(0, x0), 0, PAS, hh, 0, 0, lar, hh); if (lum > .03) { g.fillStyle = `rgba(9,19,37,${lum * .75})`; g.fillRect(0, 2, lar, hh - 2) } }
        else { const b = Math.pow(Math.abs(Math.sin(t * 1.15 + .55)), 2.4), q = 138 + 117 * b - (Math.floor(x0 / 11) % 2 ? 20 : 0); g.fillStyle = `rgb(${q | 0},${q + 2 | 0},${Math.min(255, q + 16) | 0})`; g.fillRect(0, 3, lar, hh - 3); if (b > .25) { g.fillStyle = `hsla(${(x0 * .9 + s) % 360},85%,70%,${(.34 * b).toFixed(2)})`; g.fillRect(0, 3, lar, hh - 3) } }
        g.fillStyle = '#F3F1F8'; g.fillRect(0, hh - 1, lar, yf(x0) * .8); g.restore();
      }
      g.restore();
    }
    const jette = (x, n) => { for (let i = 0; i < n; i++) miettes.push({ x: x + (Math.random() - .5) * 10, y: Y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 260 - sens * 60, vy: -120 - Math.random() * 260, r: 2 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - .5) * 16, t: 0, c: Math.random() < .5 ? '#F3F1F8' : ['#8FE3E0', '#AFCDFB', '#FFC9E3', '#FFE9A6'][Math.random() * 4 | 0] }) };
    function cartes(m) { /* m : 0 au fond du sachet, 1 sorties */
      const w = 524, h = w * 1.4, e = freine(m), y0 = entre(Y + 26, -H * .27, e); g.save(); g.translate(L / 2, y0 + h / 2); for (let i = 2; i >= 0; i--) { g.save(); g.translate([0, 9, -8][i] * (.4 + e), [0, -7, -13][i] * (.5 + .5 * e)); g.rotate([0, .034, -.04][i] * (.4 + .6 * e)); g.beginPath(); if (g.roundRect) g.roundRect(-w / 2, -h / 2, w, h, 30); else g.rect(-w / 2, -h / 2, w, h); g.save(); g.shadowColor = 'rgba(5,12,26,.45)'; g.shadowBlur = 16 * u; g.fillStyle = '#14244F'; g.fill(); g.restore(); g.clip(); g.drawImage(dos, -w / 2, -h / 2, w, h); if (i) { g.fillStyle = `rgba(9,19,37,${.16 * i})`; g.fillRect(-w / 2, -h / 2, w, h) } g.restore() } g.restore();
    }
    function dessine(t) {
      if (!vif || !T.isConnected) { removeEventListener('resize', taille); return } const dt = Math.min(.04, (t - (der || t)) / 1000); der = t; requestAnimationFrame(dessine); if (!prete) return;
      g.setTransform(u, 0, 0, u, L * GX * u, H * GH * u); g.clearRect(-L * GX, -H * GH, T.width / u, T.height / u);
      /* tant qu’on n’a pas touché, la bande se soulève un peu : elle montre où et dans quel sens tirer */
      if (!bouge) bouge = t; const a = t - bouge, aide = CALME || k > .02 || vole ? 0 : .13 * Math.max(0, Math.sin((a % 2600) / 2600 * Math.PI * 2 - .4)) ** 1.6, kk = Math.max(k, aide), xt = sens > 0 ? kk * L : L - kk * L, xa = sens > 0 ? 0 : xt, xb = sens > 0 ? xt : L, q = vole ? (t - vole.t) / 1000 : 0;
      if (vole) {
        const m = borne((q - .16) / .5), tombe = borne((q - .5) / .42), ch = elan(tombe) * H * 1.5; g.save(); g.translate(0, ch); g.globalAlpha = 1 - borne((tombe - .6) / .4); corps(0, L); g.restore();
        if (m < 1 || q < .74) { g.save(); if (tombe <= 0) { g.beginPath(); g.rect(-L, -H, L * 3, H + 300); g.clip() } cartes(m); g.restore() } else cartes(1);
        g.save(); g.translate(L / 2, H / 2 + ch); g.rotate(tombe * -.12); g.translate(-L / 2, -H / 2); g.globalAlpha = 1 - borne((tombe - .6) / .4); devant(0, L); g.restore();
        if (q < .9) { g.globalAlpha = 1 - borne((q - .5) / .4); bande(sens > 0 ? L : 0, L, sens * (vole.vx * q), -260 * q + 900 * q * q - 60 * q, sens * q * 1.9, true); g.globalAlpha = 1 }
        if (q >= .98) { vif = false; vole.fin() }
      } else { corps(xa, xb); if (kk > .02) { g.save(); g.beginPath(); g.rect(xa + 6, Y - 40, xb - xa - 12, 260); g.clip(); cartes(0); const o = g.createLinearGradient(0, Y, 0, Y + 60); o.addColorStop(0, 'rgba(6,14,30,.15)'); o.addColorStop(1, 'rgba(6,14,30,.85)'); g.fillStyle = o; g.fillRect(0, Y - 30, L, 260); g.restore() } devant(xa, xb, xt); if (kk > 0) bande(xt, sens > 0 ? xt : L - xt, 0, 0, 0, false) }
      for (let i = miettes.length; i--;) { const m = miettes[i]; m.t += dt; m.vy += 900 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.va * dt; if (m.t > 1.1) { miettes.splice(i, 1); continue } g.save(); g.globalAlpha = 1 - borne((m.t - .7) / .4); g.translate(m.x, m.y); g.rotate(m.a); g.scale(1, Math.abs(Math.cos(m.a * 1.3)) * .8 + .2); g.fillStyle = m.c; g.beginPath(); g.moveTo(-m.r, -m.r * .5); g.lineTo(m.r * .8, -m.r * .7); g.lineTo(m.r, m.r * .6); g.lineTo(-m.r * .6, m.r * .5); g.fill(); g.restore() }
    }
    image.src = 'paquets/' + espece + '.webp'; dos.src = 'images/dos.webp'; const pret = Promise.all([image.decode().catch(() => 0), dos.decode().catch(() => 0)]).then(() => { prete = true; hote.classList.add('pret') }); requestAnimationFrame(dessine);
    return {
      pret, stop: () => { vif = false },
      met(v, s) { if (s) sens = s; if (v > k + .012 && !CALME) jette(sens > 0 ? v * L : L - v * L, 1 + (Math.random() * 2 | 0)); k = v },
      /* la bande part, les cartes montent, le sachet tombe ; au bout, la place exacte des cartes à l’écran */
      envole: () => new Promise(ok => { const place = () => { const r = hote.getBoundingClientRect(), e = r.width / L; return { x: r.left + r.width / 2, y: r.top + (-H * .27 + 524 * .7) * e, l: 524 * e } }; if (CALME || !prete) return ok(place()); vole = { t: performance.now(), vx: 520, fin: () => ok(place()) }; jette(sens > 0 ? L * .9 : L * .1, 9) }),
    };
  }
  return { monte };
})();
