/* telephone.cjs : ce que tous les essais partagent. Un petit serveur, un navigateur, un téléphone neuf, des vérifications.

   const { sert, lance, telephone, ok, fini } = require('…/telephone.cjs');
   (async () => {
     const s = await sert(dossier), b = await lance(), p = await telephone(b);
     await p.goto(s.url); ok(await p.locator('h1').isVisible(), 'le titre se voit');
     await b.close(); s.ferme(); fini('mon essai');
   })(); */
const http = require('http'), fs = require('fs'), path = require('path');

const pw = (() => {
  for (const m of ['playwright', 'playwright-core', '/opt/node-tools/node_modules/playwright-core']) try { return require(m) } catch { }
  console.error('Playwright est introuvable. Dans une session Claude Code en ligne il est déjà là ; ailleurs : npm i -D playwright && npx playwright install chromium');
  process.exit(3);
})();

const TYPES = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8',
  json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', txt: 'text/plain; charset=utf-8',
  mp3: 'audio/mpeg', flac: 'audio/flac', mp4: 'video/mp4', webm: 'video/webm', wasm: 'application/wasm', glb: 'model/gltf-binary'
};

/* sert un dossier sur un port libre : aucun autre serveur à lancer, aucun conflit entre deux essais */
function serveur(dossier) {
  const racine = path.resolve(dossier);
  return http.createServer((q, r) => {
    let f = path.join(racine, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(racine)) { r.writeHead(403); return r.end() }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html') } catch { }
    fs.readFile(f, (e, d) => {
      if (e) { r.writeHead(404, { 'content-type': 'text/plain' }); return r.end('absent') }
      r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
      r.end(d);
    });
  });
}
const sert = dossier => { const s = serveur(dossier); return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ url: 'http://127.0.0.1:' + s.address().port + '/', ferme: () => { s.closeAllConnections?.(); s.close() } }))) };
/* la même chose sans attendre, pour un essai qui a besoin de l'adresse dès sa première ligne. S'arrête tout seul avec le programme */
const sertVite = dossier => { const s = serveur(dossier); s.listen(0); s.unref(); return { url: 'http://localhost:' + s.address().port + '/', ferme: () => { s.closeAllConnections?.(); s.close() } } };

async function lance(options = {}) {
  options = { env: { ...process.env, LANGUAGE: 'fr' }, ...options }; /* les champs de date se montrent dans l'ordre français, comme chez les gens */
  try { return await pw.chromium.launch(options) }
  catch { return pw.chromium.launch({ ...options, executablePath: '/opt/pw-browsers/chromium' }) }
}

/* un appareil neuf, mémoire vide. p.erreurs : ce que la console a signalé ; p.dehors : ce qui est parti vers un autre site.
   donnees : { cle: objet } posé dans localStorage avant l'ouverture (une fois, un rechargement ne l'efface pas).
   date : l'horloge du site est arrêtée à ce jour (les essais ne doivent pas dépendre du jour où on les lance), 10 h si l'heure n'est pas dite.
   JOUR=2027-03-28 ou JOUR=2027-01-31T21:30 devant la commande passe avant : le même essai, ou le même banc, comme si on était ce jour-là. */
const aParis = t => { if (typeof t !== 'string') return new Date(t); if (!t.includes('T')) t += 'T10:00'; if (/(Z|[+-]\d\d:?\d\d)$/.test(t)) return new Date(t); const d = new Date(t + 'Z'); return new Date(2 * d - new Date(d.toLocaleString('en-US', { timeZone: 'Europe/Paris' }) + ' UTC')) };
async function telephone(b, { l = 390, h = 664, lumiere = 'light', calme = true, net = 1, donnees, date, hors = false, ...plus } = {}) {
  const mobile = l < 900;
  const c = await b.newContext({
    viewport: { width: l, height: h }, deviceScaleFactor: net, isMobile: mobile, hasTouch: mobile, locale: 'fr-FR', timezoneId: 'Europe/Paris',
    colorScheme: lumiere === 'nuit' ? 'dark' : lumiere === 'jour' ? 'light' : lumiere, reducedMotion: calme ? 'reduce' : 'no-preference',
    serviceWorkers: hors ? 'allow' : 'block', acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...plus
  });
  c.setDefaultTimeout(8000);
  if (donnees) await c.addInitScript(d => { if (!sessionStorage.getItem('__pose')) { sessionStorage.setItem('__pose', 1); for (const k in d) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])) } }, donnees);
  const p = await c.newPage(); p.erreurs = []; p.dehors = [];
  const quand = process.env.JOUR || date; if (quand) await p.clock.setFixedTime(aParis(quand));
  p.on('pageerror', e => p.erreurs.push(e.message.split('\n')[0]));
  p.on('console', m => m.type() === 'error' && p.erreurs.push(m.text().slice(0, 300) + (m.location().url ? ' [' + m.location().url.split('/').slice(3).join('/') + ']' : '')));
  let chez = ''; p.on('request', r => { const u = r.url(); if (/^(data|blob|about):/.test(u)) return; const o = new URL(u).origin; chez ||= o; if (o !== chez) p.dehors.push(u) });
  /* le texte d'un endroit, espaces insécables ramenées à des espaces */
  p.lit = async s => (await p.locator(s).first().textContent() || '').replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2060\u00ad]/g, '').replace(/\s+/g, ' ').trim();
  /* attend un texte à l'écran plutôt qu'une durée : un essai qui attend « 300 ms » finit toujours par mentir */
  p.voit = (s, texte, ms = 5000) => p.waitForFunction(([s, t]) => [...document.querySelectorAll(s)].some(e => e.getClientRects().length && (!t || e.textContent.replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2060\u00ad]/g, '').includes(t))), [s, texte || ''], { timeout: ms }).then(() => true, () => false);
  /* garde le doigt appuyé */
  p.tient = async (s, ms = 800) => { const e = p.locator(s).first(); await e.scrollIntoViewIfNeeded(); const r = await e.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up() };
  p.memoire = cle => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), cle);
  return p;
}

/* les vérifications : on n'imprime que ce qui rate */
const bilan = { n: 0, rates: 0 };
const ok = (vrai, texte) => { bilan.n++; if (!vrai) { bilan.rates++; console.log('RATÉ  ' + texte) } return !!vrai };
const propre = (p, ou = '') => { ok(!p.erreurs.length, ou + ' erreurs : ' + [...new Set(p.erreurs)].slice(0, 4).join(' | ')); ok(!p.dehors.length, ou + ' parti vers un autre site : ' + [...new Set(p.dehors)].slice(0, 3).join(' ')) };
const fini = nom => { console.log((bilan.rates ? 'RATÉ' : 'BON ') + '  ' + nom + ' : ' + (bilan.n - bilan.rates) + ' sur ' + bilan.n); process.exitCode = bilan.rates ? 1 : 0 };
/* un essai qui casse doit se voir : à mettre autour du programme */
const essai = (nom, f) => f().then(() => fini(nom)).catch(e => { console.log('ARRÊT ' + nom + ' : ' + e.message.split('\n').slice(0, 5).join(' ')); process.exit(2) });

module.exports = { pw, sert, sertVite, lance, telephone, ok, propre, fini, essai, bilan };
