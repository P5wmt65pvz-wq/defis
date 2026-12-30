/* Le site dans le moteur de Safari (WebKitGTK), pour voir ce que Chromium ne montre pas.
   node safari.cjs <dossier du site ou adresse> [--sortie=dossier] [--avant=fichier.js] [--vues=fichier.js]
   --avant : du code joué dans la page avant de la recharger (poser une mémoire). --vues : un fichier qui exporte [[nom, 'code à jouer', attente en ms]…].
   Demande WebKitWebDriver, MiniBrowser et Xvfb (paquets webkit2gtk-driver, xvfb). Ce n'est pas un iPhone : la mise en page, les scripts et les images sont ceux du moteur ; les notifications, l'écran d'accueil et le son ne s'y vérifient pas. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { sertVite } = require('./telephone.cjs');
const A = process.argv.slice(2), opt = n => (A.find(a => a.startsWith('--' + n + '=')) || '').slice(n.length + 3), cible = A.find(a => !a.startsWith('--')) || '.', S = opt('sortie') || 'safari', att = ms => new Promise(r => setTimeout(r, ms));
const MINI = ['/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', '/usr/lib/x86_64-linux-gnu/webkitgtk-6.0/MiniBrowser', '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.0/MiniBrowser'].find(f => fs.existsSync(f));
(async () => {
  if (!MINI) { console.log('MiniBrowser introuvable : installer webkit2gtk-driver.'); process.exit(2) } fs.mkdirSync(S, { recursive: true });
  const U = /^https?:/.test(cible) ? cible : sertVite(process.cwd()).url + path.relative(process.cwd(), path.resolve(cible)) + '/', port = 4500 + process.pid % 400, ecran = ':' + (90 + process.pid % 9), env = { ...process.env, DISPLAY: ecran, NO_PROXY: 'localhost,127.0.0.1', no_proxy: 'localhost,127.0.0.1', LIBGL_ALWAYS_SOFTWARE: '1' };
  const x = spawn('Xvfb', [ecran, '-screen', '0', '1300x1000x24'], { stdio: 'ignore' }); await att(900); const d = spawn('/usr/bin/WebKitWebDriver', ['--port=' + port], { stdio: 'ignore', env }); await att(900); let id = '';
  const q = async (m, u, c) => { const r = await fetch('http://127.0.0.1:' + port + u, { method: m, body: c ? JSON.stringify(c) : undefined }), j = await r.json(); if (j.value && j.value.error) throw new Error(j.value.error + ' : ' + j.value.message); return j.value }, js = (s, ...args) => q('POST', `/session/${id}/execute/sync`, { script: s, args });
  let code = 0; try {
    const s = await q('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: MINI, args: ['--automation'] } } } }); id = s.sessionId; console.log(s.capabilities.browserName, s.capabilities.browserVersion);
    await q('POST', `/session/${id}/window/rect`, { width: 420, height: 940 }); const va = async () => { await q('POST', `/session/${id}/url`, { url: U }); await js("window.__err=[];addEventListener('error',e=>__err.push(e.message+' '+(e.filename||'')+':'+(e.lineno||'')));addEventListener('unhandledrejection',e=>__err.push('promesse : '+(e.reason&&e.reason.message||e.reason)))") };
    await va(); await att(1500); if (opt('avant')) { await js(fs.readFileSync(opt('avant'), 'utf8')); await va(); await att(1800) }
    const cliche = async n => { fs.writeFileSync(path.join(S, n + '.png'), Buffer.from(await q('GET', `/session/${id}/screenshot`), 'base64')) }; await cliche('00-page'); console.log('page', JSON.stringify(await js("return {l:innerWidth,h:innerHeight,texte:document.body.innerText.length,large:document.documentElement.scrollWidth}")));
    for (const [n, c, ms] of opt('vues') ? require(path.resolve(opt('vues'))) : []) { const r = await js('try{' + c + '}catch(e){return "ERREUR "+e.message}'); await att(ms || 1200); await cliche(n); if (r) console.log(n, r) }
    const e = await js('return __err'); console.log(e.length ? 'ERREURS\n' + e.join('\n') : 'aucune erreur'); code = e.length ? 1 : 0;
  } catch (e) { console.log('échec : ' + e.message); code = 2 } if (id) await q('DELETE', '/session/' + id).catch(() => 0); d.kill(); x.kill(); process.exit(code);
})();
