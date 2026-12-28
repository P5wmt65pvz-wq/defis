/* Les images fixes du panda, avec le même dessin et le même moteur que lorsqu'il bouge (moteur/betes.js) : quatre humeurs, 320 px.
   node outils/tiens-bon/persos.cjs ; il faut le dépôt servi sur 8131. Écrit tiens-bon/persos/panda*.webp. */
const { chromium } = require('/opt/node-tools/node_modules/playwright-core'), fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.log(e.message));
  await p.route('**/pompes/betes.js', r => r.fulfill({ path: path.join(__dirname, 'moteur/betes.js'), contentType: 'text/javascript' })); await p.goto('http://localhost:8131/pompes/mentions-legales.html');
  for (const f of ['persos.js', 'pantin.js', 'peints.js', 'betes.js', 'peint.js']) await p.addScriptTag({ url: f });
  const u = await p.evaluate(async () => {
    const T = 320, R = PANTIN.REPOS, H = { '': {}, joie: { r: -3 }, effort: { r: 5, cy: 62, sx: 1.04, sy: .96 }, compte: { r: 3, cy: 60 } }, r = {}, c = {};
    const peint = h => { const g = document.createElement('canvas'); g.width = g.height = 1600; const a = PANTIN.atelier(g, 1); return new Promise(ok => a.prepare('panda-1d', () => { a.colore(teintDe('panda', 0)); a.peau('panda-1d'); a.dessine(Object.assign({}, R, H[h]), h, 1, [-50, -50, 200], { pose: 1 }); const c = document.createElement('canvas'); c.width = c.height = 1600; c.getContext('2d').drawImage(g, 0, 0); a.gl.getExtension('WEBGL_lose_context')?.loseContext(); ok(c) })) };
    const boite = c => { const d = c.getContext('2d').getImageData(0, 0, 1600, 1600).data; let x0 = 1600, y0 = 1600, x1 = 0, y1 = 0; for (let y = 0; y < 1600; y += 2) for (let x = 0; x < 1600; x += 2) if (d[(y * 1600 + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } return [x0, y0, x1, y1] };
    for (const h in H) c[h] = await peint(h); const B = Object.values(c).map(boite), k = Math.min((T - 6) / Math.max(...B.map(b => b[3] - b[1])), (T - 4) / Math.max(...B.map(b => b[2] - b[0])));
    for (const h in H) { const b = boite(c[h]), v = document.createElement('canvas'); v.width = v.height = T; const g = v.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c[h], T / 2 - (b[0] + b[2]) / 2 * k, T - 3 - b[3] * k, 1600 * k, 1600 * k); r[h] = v.toDataURL('image/webp', .9) } return r });
  for (const h in u) fs.writeFileSync(R + '/tiens-bon/persos/panda' + (h && '-' + h) + '.webp', Buffer.from(u[h].split(',')[1], 'base64')); console.log(Object.keys(u).length, 'images'); await b.close()
})();
