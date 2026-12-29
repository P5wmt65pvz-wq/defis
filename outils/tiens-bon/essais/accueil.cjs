/* L’accueil doit tenir entièrement dans l’écran, sans défiler, sur téléphone (debout et couché), Chromebook et ordinateur :
   trois pages, plus le moment où la bille est lâchée. node accueil.cjs [390x664,1366x600…]   (CAPTURES=dossier) */
const { pw: { chromium }, U } = require('./pose.cjs'), SITE = process.env.SITE || U + '?lumiere=nuit';
const T = (process.argv[2] || '1366x600,1280x720,390x844,390x664,375x553,360x640,320x568,844x390,667x331,932x430,768x1024,600x640').split(',').map(t => t.split('x').map(Number));
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); let bon = 0, mal = 0; const note = (ok, t) => { ok ? bon++ : (mal++, console.log('RATÉ  ' + t)) };
  const un = async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(SITE); await p.waitForSelector('#emp'); await p.waitForTimeout(500);
    for (const n of ['1', 'bille', '2', '3']) {
      if (n === 'bille') { /* on appuie au milieu de la bille visible : rien ne doit la recouvrir */
        const q = await p.locator('#emp').boundingBox(), x = q.x + q.width / 2, y = q.y + q.height / 2; note(await p.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('#emp'), [x, y]), `${w}x${h} la bille est recouverte`);
        await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(1500); await p.mouse.up(); note(await p.waitForFunction(() => { const a = document.querySelector('#ap'); return a && !a.hidden }, null, { timeout: 5000 }).then(() => true, () => false), `${w}x${h} la bille ne tombe pas`); await p.waitForTimeout(400) }
      else if (n !== '1') { await p.click('#ap', { timeout: 3000 }).catch(() => note(false, `${w}x${h} pas de bouton avant la page ${n}`)); await p.waitForTimeout(450) }
      if (process.env.CAPTURES) await p.screenshot({ path: `${process.env.CAPTURES}/accueil-${w}x${h}-${n}.png` });
      const r = await p.evaluate(() => { const c = document.querySelector('#plein'), R = e => e.getBoundingClientRect(), vu = e => !e.hidden && R(e).height > 0, B = [...c.querySelectorAll('.p-bas button')].filter(vu).map(R), M = [...c.querySelectorAll('h1,p,.empreinte')].filter(vu).map(R), im = c.querySelector('.a-bocal,.eventail,.foule'); /* le bouton du bas ne recouvre aucun mot */
        const mots = [...c.querySelectorAll('h1,p:not(.p-bas p),.empreinte')].filter(vu).map(R), pied = [...c.querySelectorAll('.p-bas p')].filter(vu).map(R), G = [...c.querySelectorAll('.p-bas .gros')].filter(vu).map(R); /* sous le bouton, la petite phrase reste hors de son ombre (5 px) */ return { colle: pied.some(m => G.some(b => m.top < b.bottom + 6 && m.bottom > b.top && m.right > b.left && m.left < b.right)), sous: mots.some(m => B.some(b => m.bottom > b.top + 1 && m.right > b.left && m.left < b.right)), hors: [...B, ...M].some(r => r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth), glisse: c.scrollHeight - c.clientHeight, image: im ? Math.round(R(im).height) : 0 } });
      note(!r.sous, `${w}x${h} page ${n} : un mot passe sous le bouton`); note(!r.colle, `${w}x${h} page ${n} : la petite phrase touche le bouton`); note(!r.hors, `${w}x${h} page ${n} : quelque chose sort de l’écran`); note(r.glisse <= 0, `${w}x${h} page ${n} : la page défile de ${r.glisse}px`); note(r.image >= 120, `${w}x${h} page ${n} : dessin trop petit (${r.image}px)`) }
    await p.close() };
  for (let i = 0; i < T.length; i += 4) await Promise.all(T.slice(i, i + 4).map(un));
  await b.close(); console.log(`${mal ? 'RATÉ' : 'BON '} accueil : ${bon} sur ${bon + mal}`); process.exit(mal ? 1 : 0);
})();
