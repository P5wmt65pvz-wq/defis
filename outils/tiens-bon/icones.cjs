/* Les icônes de « Tiens bon » : le bocal et ses billes, dessinés par le site lui-même (cour.js, monde.js).
   Le site doit être servi en local :  python3 -m http.server 8131   puis   node outils/tiens-bon/icones.cjs [adresse]
   Écrit tiens-bon/images/icone-180.png, icone-192.png, icone-512.png et icone-512-masque.png. */
const GRAINE = +process.argv[3] || 42; /* l’arrangement des billes qu’on a gardé */
const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright') } catch { pw = require('/opt/node-tools/node_modules/playwright-core') }
const U = process.argv[2] || 'http://localhost:8131/tiens-bon/', OU = path.join(__dirname, '../../tiens-bon/images');
(async () => {
  const b = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await b.newPage(); await p.goto(U); await p.waitForTimeout(600);
  const peins = (T, marge) => p.evaluate(async ([T, marge, GRAINE]) => {
    const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), alea = Math.random; let n = GRAINE; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647; /* toujours le même tirage */
    g.fillStyle = '#3E7BF2'; g.fillRect(0, 0, S, S); g.fillStyle = '#6CA0FF'; g.beginPath(); g.arc(S / 2, S * .56, S * (.47 - marge * .35), 0, 7); g.fill();
    const F = COUR.FORME, k = (S * (1 - 2 * marge)) / 262, B = MONDE.creeBocal(null, F), l = ['coccinelle', 'lagon', 'abeille', 'coccinelle', 'grenouille', 'lagon', 'coccinelle'].map(id => ({ id, r: 31, v: 1 })); l.push({ id: 'calot', r: 40, v: 'k' });
    B.remplis(l); g.save(); g.translate(S / 2 - 118 * k, S / 2 - 158 * k); g.scale(k, k); const corps = new Path2D('M52 44C52 62 14 66 14 104V236C14 268 34 284 66 284H170C202 284 222 268 222 236V104C222 66 184 62 184 44Z');
    g.fillStyle = 'rgba(231,241,255,.72)'; g.fill(corps); B.peins(g, 0, 0, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#2B1660'; g.lineWidth = 10; g.stroke(new Path2D('M52 44C52 62 14 66 14 104V236C14 268 34 284 66 284H170C202 284 222 268 222 236V104C222 66 184 62 184 44')); g.strokeStyle = '#fff'; g.lineWidth = 9; g.stroke(new Path2D('M31 114C31 100 38 92 46 86M30 138V170'));
    g.fillStyle = '#FF6A2B'; g.strokeStyle = '#2B1660'; g.lineWidth = 9; g.beginPath(); g.roundRect(36, 26, 164, 25, 11); g.fill(); g.stroke(); g.restore(); Math.random = alea;
    const o = document.createElement('canvas'); o.width = o.height = T; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, T, T); return o.toDataURL('image/png');
  }, [T, marge, GRAINE]);
  for (const [nom, T, m] of [['icone-180', 180, .07], ['icone-192', 192, .07], ['icone-512', 512, .07], ['icone-512-masque', 512, .17]]) { const u = await peins(T, m); fs.writeFileSync(path.join(OU, nom + '.png'), Buffer.from(u.split(',')[1], 'base64')); console.log(nom, fs.statSync(path.join(OU, nom + '.png')).size) }
  await b.close();
})();
