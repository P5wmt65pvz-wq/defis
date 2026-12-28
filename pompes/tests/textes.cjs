/* Les textes : plus un mot de l'ancien thème d'école, rien de vide ou de cassé, et sans le défi pompes le site n'en réclame pas.
   Servir la racine du dépôt sur 8131, puis node textes.cjs */
const { chromium } = require('playwright'), { bande } = require('./bande.js'), fs = require('fs'), path = require('path');
const VIEUX = /\b(la|ta|une|de) cour\b|créature|\bcafter|\bpouce !|dit pouce|la cloche|cahier d.appel|en rang\b|la grille|soussigné|professeur|camarades?\b|tamponn|pour du beurre|\babs\.|\bexc\.|\bdisp\.|récré/i, CASSE = /undefined|NaN|\[object|null\b|\b1 (billes|pompes|jours|séances)\b| ,|\.\.(?!\.)|\s\./;
let ko = 0; const vrai = (c, t, d = '') => { console.log((c ? 'ok   ' : 'RATÉ ') + t + (c ? '' : ' : ' + d)); if (!c) ko++ };
(async () => {
  /* dans le code : les phrases entre guillemets et le texte de la page */
  const R = path.join(__dirname, '..'), sans = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/(^|[^:])\/\/ .*$/gm, '$1').replace(/\\u2019/g, '’').replace(/\\u00a0/g, ' '), trouve = [];
  for (const f of fs.readdirSync(R).filter(f => /\.(js|html)$/.test(f))) { const s = sans(fs.readFileSync(path.join(R, f), 'utf8')).replace(/\u00a0/g, ' ').replace(/<(script|style)[\s\S]*?<\/\1>/g, ''); for (const m of f.endsWith('.html') ? s.matchAll(/>([^<>]{4,})</g) : s.matchAll(/'((?:[^'\\\n]|\\.){4,})'|`([^`]{4,})`/g)) { const t = m[1] || m[2]; if (/ /.test(t) && VIEUX.test(t) && !/^\s*[\w-]+( [\w-]+)*$/.test(t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) ) trouve.push(f + ' : ' + t.slice(0, 90)) } }
  vrai(!trouve.length, 'aucun mot de l’ancien thème dans le code', trouve.join(' | '));
  const b = await chromium.launch(), err = [], URL = 'http://localhost:8131/pompes/?lumiere=jour';
  for (const [nom, o] of [['seul avec les pompes', { amis: 0 }], ['trois amis', { amis: 3 }], ['un ami, sans les pompes', { amis: 1, sp: 1 }], ['seul sans les pompes', { amis: 0, sp: 1 }]]) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'fr-FR', serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => err.push(e.message)); await p.addInitScript(bande, o); await p.goto(URL); await p.waitForTimeout(900); let tout = '';
    for (const v of ['accueil', 'sorties', 'jeux', 'persos', 'progres', 'reglages']) { await p.evaluate(v => vaVers(v), v); await p.waitForTimeout(250); const t = (await p.evaluate(v => document.getElementById('v-' + v).innerText + '\n' + [...document.querySelectorAll('#v-' + v + ' [aria-label]')].map(x => x.getAttribute('aria-label')).join('\n'), v)).replace(/\u00a0/g, ' '); tout += t; const x = t.split('\n').filter(l => VIEUX.test(l) || CASSE.test(l)); vrai(!x.length, nom + ', ' + v, x.slice(0, 4).join(' | ')); if (process.env.SORTIE) await p.screenshot({ path: process.env.SORTIE + '/' + (o.sp ? 'sp' : 'p') + o.amis + '-' + v + '.png', fullPage: true }) }
    if (o.sp) { await p.evaluate(() => vaVers('progres')); const t = await p.innerText('#v-progres'); vrai(!/66 795|sur 365|jour raté|Pompes en tout/i.test(t.replace(/\u00a0|\u202f/g, ' ')), nom + ' : le bulletin parle de sport, pas de pompes', t.slice(0, 200)) }
    await c.close() }
  vrai(!err.length, '0 erreur', err.join(' | ')); await b.close(); console.log(ko ? ko + ' raté(s)' : 'tout est bon'); process.exit(ko ? 1 : 0) })();
