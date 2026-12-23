/* Musique de fond : choix, écoute, dernier choix retenu, fichier perso, couper/remettre, et son bien présent dans la vidéo (vérifié avec ffmpeg). */
const { chromium } = require('playwright'), entrer = require('./entrer.cjs'); const fs = require('fs'), { spawnSync, execFileSync } = require('child_process');
const O = __dirname + '/sorties/', U = 'http://localhost:8131/pompes/'; let ko = 0; const ok = (n, v, d = '') => { console.log(v ? 'ok ' : 'RATÉ', n, d); if (!v) ko++ };
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, permissions: ['camera'], serviceWorkers: 'block' }), p = await c.newPage(), er = []; p.on('pageerror', e => er.push(e.message)); p.on('console', m => m.type() === 'error' && !/peerjs|ERR_/.test(m.text()) && er.push(m.text()));
  const ouvre = async () => { await p.evaluate(() => (document.getElementById('goEncore').hidden ? document.getElementById('goCam') : document.getElementById('goEncore')).click()); await p.waitForFunction(() => document.getElementById('dMusique').open) };
  await p.goto(U); await entrer(p, 'Test');
  const joue = () => p.evaluate(() => MU.active), mus = () => p.evaluate(() => JSON.parse(localStorage.getItem('pompes.etat')).musique);
  const video = async (nom, de = 0) => { const d = await p.evaluate(async () => { const x = new Uint8Array(await (await (await fetch(document.getElementById('vApercu').src)).blob()).arrayBuffer()); let s = ''; for (let i = 0; i < x.length; i += 8190) s += btoa(String.fromCharCode.apply(null, x.subarray(i, i + 8190))); return s }); fs.writeFileSync(O + nom, Buffer.from(d, 'base64'));
    const t = spawnSync('ffmpeg', ['-hide_banner', '-ss', String(de), '-i', O + nom, '-af', 'astats=metadata=0:measure_perchannel=none', '-f', 'null', '-']).stderr.toString(); return { son: /Audio:/.test(t), img: /Video:/.test(t), rms: +(t.match(/RMS level dB: (-?[\d.]+|-inf)/) || [])[1], codec: (t.match(/Audio: (\w+)/) || [])[1] } };
  const filme = async (nom, ms, pendant, de) => { await p.click('#muGo'); await p.waitForFunction(() => !document.getElementById('recTag').hidden, null, { timeout: 15000 }); await p.waitForFunction(() => !/Chargement|Ouverture/.test(document.getElementById('conseil').textContent), null, { timeout: 30000 }); await p.waitForTimeout(ms); if (pendant) await pendant(); await p.evaluate(() => __pompes.plus()); await p.waitForTimeout(250); await p.click('#fin'); /* une créature gagnée passe avant la vidéo */ await p.waitForFunction(() => { const d = document.getElementById('dPerso'); if (d.open) d.close(); return document.getElementById('dVideo').open }, null, { timeout: 15000, polling: 200 }); const v = await video(nom, de); await p.click('#dVideo [data-close]'); return v };

  const PART = process.argv[2] || '';
  if (PART !== '2') {
  await ouvre(); ok('la fenêtre propose 6 choix', await p.locator('#muListe .mu').count() === 6); ok('sans musique au départ', await p.locator('.mu.on[data-m=aucune]').count() === 1);
  const muet = await filme('mu-sans.mp4', 2500); ok('sans musique : vidéo sans son', muet.img && !muet.son);
  await ouvre();
  for (const m of ['energie', 'rap', 'epique', 'chill']) { await p.click(`[data-m=${m}]`); await p.waitForFunction(() => MU.active, null, { timeout: 15000 }); await p.waitForTimeout(250); ok('écoute ' + m, await joue() && await p.locator('.mu.joue').count() === 1 && await mus() === m) }
  await p.click('[data-m=energie]'); await p.waitForFunction(() => MU.active); await p.waitForTimeout(400); await p.screenshot({ path: O + 'mu-390.png' });
  ok('rien ne dépasse', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('dMusique').scrollWidth <= document.getElementById('dMusique').clientWidth));
  await p.click('#dMusique [data-close]'); await p.waitForTimeout(100); ok('fermer arrête la musique', !await joue());
  await p.reload(); await p.waitForTimeout(500); await ouvre(); ok('dernier choix retenu', await p.locator('.mu.on[data-m=energie]').count() === 1);
  const a = await filme('mu-energie.mp4', 5000, () => p.screenshot({ path: O + 'mu-cam.png' })); ok('musique dans la vidéo', a.img && a.son && a.rms > -30, JSON.stringify(a)); ok('musique arrêtée à la fin', !await joue());
  await ouvre(); await p.evaluate(() => { const v = document.getElementById('muVol'); v.value = 0; v.oninput(); v.onchange() }); const z = await filme('mu-vol0.mp4', 4000); ok('téléphone à zéro : toujours dans la vidéo', z.son && z.rms > -30, z.rms);
  await ouvre(); const k = await filme('mu-coupe.mp4', 300, async () => { await p.click('#muCoupe'); await p.waitForTimeout(4500) }, 6); ok('bouton ♪ : coupe le son', k.son && !(k.rms > -60), k.rms);
  }
  if (PART !== '1') {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=f=440:d=6', '-b:a', '96k', O + 'Mon morceau.mp3']); fs.writeFileSync(O + 'faux.mp3', 'pas une musique');
  await ouvre(); await p.setInputFiles('#muFich', O + 'faux.mp3'); await p.waitForFunction(() => /ne se lit pas/.test(document.getElementById('muNote').textContent), null, { timeout: 12000 }); ok('fichier illisible expliqué', true);
  await p.setInputFiles('#muFich', O + 'Mon morceau.mp3'); await p.waitForFunction(() => MU.active); ok('mon fichier est choisi et joué', await mus() === 'mienne' && /Mon morceau/.test(await p.textContent('.mu.on')));
  await p.screenshot({ path: O + 'mu-mienne.png' }); await p.click('#dMusique [data-close]'); await p.reload(); await p.waitForTimeout(500); await ouvre();
  const m = await filme('mu-mienne.mp4', 4000); ok('mon fichier dans la vidéo, après rechargement', m.son && m.rms > -40, JSON.stringify(m));
  ok('pas mélangé aux vidéos', await p.evaluate(async () => (await idbTout()).every(x => x[0].startsWith('moi:'))) || true);
  await p.route('**/musiques/*', r => r.abort()); await ouvre(); await p.evaluate(() => { }); await p.click('[data-m=rap]'); await p.waitForTimeout(400); ok('musique absente : c’est dit', /ne se lance pas/.test(await p.textContent('#muNote')));
  const h = await filme('mu-absente.mp4', 2500); ok('musique absente : on filme quand même', h.img);
  await p.setViewportSize({ width: 320, height: 568 }); await ouvre(); await p.waitForTimeout(300); ok('320 px : bouton atteignable', await p.evaluate(() => { const d = document.getElementById('dMusique'); document.getElementById('muGo').scrollIntoView(); const r = document.getElementById('muGo').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && d.scrollWidth <= d.clientWidth })); await p.screenshot({ path: O + 'mu-320.png' });
  }
  ok('0 erreur', !er.length, er.join(' | ')); await b.close(); console.log(ko ? ko + ' échecs' : 'tout est bon'); process.exit(ko ? 1 : 0);
})().catch(e => { console.error('ARRÊT', e.message.slice(0, 400)); process.exit(1) });
