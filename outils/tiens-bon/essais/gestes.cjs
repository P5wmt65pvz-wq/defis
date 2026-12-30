/* node gestes.cjs [largeur] : la personne qui montre chaque exercice (elle bouge, le mot suit), et les cartes d'un paquet (la toucher la retourne, sans revenir au paquet).  essais: 390 | 320 */
const { lance, telephone, pose, att, ok, fini } = require('./pose.cjs'), L = +process.argv[2] || 390;
(async () => {
  const b = await lance(), p = await telephone(b, { l: L, h: L < 360 ? 568 : 844 }); await pose(p, { n: 12, paquets: 2 }, 'jour');
  const plein = () => p.evaluate(() => { const c = document.querySelector('#cvG'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, s = 0; for (let i = 3; i < d.length; i += 40) if (d[i] > 60) { n++; s = (s * 31 + d[i - 1] + d[i - 3] * 3 + i) % 1e9 } return { n, s, mot: document.querySelector('#motG b').textContent, r: (r => r.width > 200 && r.bottom <= innerHeight)(document.querySelector('.mouv').getBoundingClientRect()) } });
  const L1 = await p.evaluate(() => DEFIS.flatMap(d => [[d.id, 0, d.g], ...(d.f ? [[d.id, 1, d.f.g]] : [])]));
  for (const [id, f, g] of L1) {
    await p.evaluate(([i, f]) => { FACILE = f; A.defi({ dataset: { i } }) }, [id, f]); await p.waitForFunction(() => document.querySelector('#motG b')?.textContent && document.querySelector('#cvG').dataset.vit).catch(() => 0);
    const x = await plein(), vus = new Set([x.s]), mots = new Set([x.mot]); for (let i = 0; i < 14; i++) { await att(170); const y = await plein(); vus.add(y.s); mots.add(y.mot) }
    ok(x.n > 150, `${id} ${g} : la personne est là (${x.n})`); ok(x.r, `${id} ${g} : visible sans défiler`); ok(vus.size > (g === 'sommeil' ? 0 : 1), `${id} ${g} : elle bouge`); ok([...mots].every(Boolean), `${id} ${g} : un mot à chaque instant`); if (/^(pompes|squats|dips|tractions|burpees)/.test(g)) ok(mots.size > 1, `${id} ${g} : le mot suit le geste (${[...mots]})`)
  }
  await p.evaluate(() => { A.defis() }); await att(900); ok(await p.evaluate(() => [...document.querySelectorAll('#feuille canvas.fige')].every(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n > 200 })), 'une image par défi dans la liste');
  /* le paquet : cinq cartes, l'une après l'autre, dans la même scène */
  await p.reload(); await att(800); await p.evaluate(() => { E.vu.paquet = 'panda'; ouvrir() }); await p.click('#pr'); await att(600); await p.click('#un'); const pret = () => p.waitForFunction(() => { const x = document.querySelector('#su'); return x && getComputedStyle(x).visibility === 'visible' }, null, { timeout: 15000 });
  for (let k = 0; k < 5; k++) {
    await pret(); await att(350); ok(!(await p.locator('.paquet').count()), 'carte ' + (k + 1) + ' : le paquet ne revient pas'); const cote = () => p.evaluate(() => !!document.querySelector('.pile .c3d').envers), a = await cote(), c = await p.locator('.pile .t').boundingBox(); await p.mouse.click(c.x + c.width / 2, c.y + c.height / 2); await att(750);
    ok(await cote() !== a, 'carte ' + (k + 1) + ' : la toucher la retourne'); ok(await p.evaluate(() => { const d = document.querySelector('.dessous'), t = document.querySelector('.pile .t'); return !d.contains(t) && getComputedStyle(d).transformStyle !== 'preserve-3d' }), 'carte ' + (k + 1) + ' : la pile reste dans son plan'); await p.click('#su'); await att(300)
  }
  await att(600); ok(await p.locator('.scene h1').count() === 1, 'puis les cinq cartes ensemble'); ok(!p.err.length, 'aucune erreur : ' + p.err.slice(0, 3)); await b.close(); fini('gestes ' + L);
})();
