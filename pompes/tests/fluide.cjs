/* Fluidité : processeur ralenti ×4, bande de quatre au milieu de sa semaine, 1366×768 puis 390×844.
   On change d'onglet, on fait défiler, on ouvre et on ferme deux fenêtres ; presque aucune image ne doit dépasser 50 ms.
   À lancer seul (rien d'autre en même temps, sinon la mesure ne vaut rien) : node fluide.cjs */
const { chromium } = require('playwright'), { bande } = require('./bande.js');
(async () => {
  const b = await chromium.launch(); let ko = 0;
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', locale: 'fr-FR', timezoneId: 'Europe/Paris' }), p = await c.newPage(), err = [];
    p.on('pageerror', e => err.push(e.message)); await p.addInitScript(bande, { amis: 3 });
    await p.goto('http://localhost:8131/pompes/?lumiere=jour'); await p.waitForTimeout(1800);
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => { window.__f = []; window.__q = 'repos'; let t0 = performance.now(); const f = t => { __f.push([t - t0, __q]); t0 = t; requestAnimationFrame(f) }; requestAnimationFrame(f) });
    const etape = async (nom, f, ms) => { await p.evaluate(n => { window.__q = n }, nom); if (f) await f(); await p.waitForTimeout(ms) };
    await etape('repos', null, 3000);
    for (const v of ['sorties', 'jeux', 'persos', 'progres', 'accueil']) await etape('onglet ' + v, () => p.click('nav button[data-v=' + v + ']'), 1500);
    await etape('défiler', async () => { for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 260); await p.waitForTimeout(90) } }, 500);
    await etape('fenêtre aide', () => p.evaluate(() => AIDE.ouvre('pas envie')), 1200); await etape('fermer', () => p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())), 700);
    await etape('fenêtre sortie', () => p.evaluate(() => SORTIES.ouvre(null, 'Patinoire')), 1200); await etape('fermer', () => p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())), 700);
    const f = (await p.evaluate(() => __f)).slice(3), l = f.filter(x => x[0] > 50.5), par = {}; for (const [, q] of l) par[q] = (par[q] || 0) + 1; // 50,0 ms = 3 images d'écran : arrondi toléré
    const t = f.map(x => x[0]).sort((a, z) => a - z), part = l.length / f.length;
    console.log(w + ' px : ' + f.length + ' images, médiane ' + Math.round(t[t.length >> 1]) + ' ms, 95 % sous ' + Math.round(t[Math.floor(t.length * .95)]) + ' ms, ' + l.length + ' au-delà de 50 ms (pire ' + Math.round(t[t.length - 1]) + ')', JSON.stringify(par), err.length ? 'ERREURS ' + err : '');
    if (part > .05 || err.length) ko++; await c.close();
  }
  console.log(ko ? ko + ' à corriger' : 'tout est bon'); await b.close(); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
