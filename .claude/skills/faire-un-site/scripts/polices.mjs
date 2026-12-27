#!/usr/bin/env node
/* polices.mjs : prend une ou deux polices libres (Google Fonts, via le paquet npm Fontsource), les range dans le site et règle theme.css. Aucune requête vers Google quand on ouvre le site.
   node polices.mjs <site> --titre="Bricolage Grotesque" [--texte="Figtree"]
   Prendre des polices proches de celles de la référence. Deux familles au plus : une pour les titres, une pour le texte. Les anciennes polices du site qui ne servent plus sont signalées. */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const A = process.argv.slice(2), site = A.find(a => !a.startsWith('--')), o = Object.fromEntries(A.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
if (!site || !o.titre && !o.texte) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n')); process.exit(2) }
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), P = path.join(site, 'polices'), css = path.join(site, 'theme.css'); mkdirSync(P, { recursive: true });
function prends(nom) {
  const d = mkdtempSync(path.join(tmpdir(), 'police-')), s = slug(nom), essaie = p => { try { execFileSync('npm', ['pack', p, '--silent'], { cwd: d, stdio: ['ignore', 'pipe', 'ignore'] }); execFileSync('tar', ['xzf', readdirSync(d).find(f => f.endsWith('.tgz'))], { cwd: d }); return true } catch { return false } };
  const variable = essaie('@fontsource-variable/' + s); if (!variable && !essaie('@fontsource/' + s)) { console.error('Police introuvable : ' + nom + '. Vérifier son nom exact sur https://fontsource.org'); process.exit(1) }
  const F = path.join(d, 'package/files'), L = path.join(d, 'package/LICENSE'), T = readdirSync(F), faces = [];
  if (variable) { const f = [s + '-latin-wght-normal.woff2', s + '-latin-standard-normal.woff2', s + '-latin-full-normal.woff2'].find(x => T.includes(x)) || T.find(x => /latin-.*normal\.woff2$/.test(x) && !/latin-ext/.test(x)); copyFileSync(path.join(F, f), path.join(P, s + '.woff2')); const m = readFileSync(path.join(d, 'package/index.css'), 'utf8').match(/font-weight:\s*([\d ]+)/); faces.push([s + '.woff2', m ? m[1].trim() : '100 900']) }
  else for (const g of ['400', '600', '700', '800']) { const f = `${s}-latin-${g}-normal.woff2`; if (T.includes(f)) { copyFileSync(path.join(F, f), path.join(P, `${s}-${g}.woff2`)); faces.push([`${s}-${g}.woff2`, g]) } }
  copyFileSync(L, path.join(P, 'LICENCE-' + s + '.txt')); console.log(nom + ' : ' + faces.map(([f]) => f + ' ' + Math.round(statSync(path.join(P, f)).size / 1024) + ' Ko').join(', ') + (variable ? ' (toutes les graisses)' : ''));
  return faces.map(([f, g]) => `@font-face { font-family: "${nom}"; src: url(polices/${f}) format("woff2"); font-weight: ${g}; font-display: swap; }`);
}
const t = readFileSync(css, 'utf8'), [a, b] = ['/* polices:début */', '/* polices:fin */'], i = t.indexOf(a), j = t.indexOf(b), bloc = t.slice(i, j), garde = n => (bloc.match(new RegExp('--' + n + ': "([^"]+)"')) || [])[1];
const titre = o.titre || garde('titre'), texte = o.texte || garde('texte'), faces = [...new Set([titre, texte])].flatMap(n => { const deja = bloc.split('\n').filter(l => l.startsWith('@font-face') && l.includes('"' + n + '"')); return n !== o.titre && n !== o.texte && deja.length ? deja : prends(n) });
writeFileSync(css, t.slice(0, i) + a + '\n' + faces.join('\n') + `\n:root { --titre: "${titre}", "Trebuchet MS", sans-serif; --texte: "${texte}", system-ui, sans-serif; }\n` + t.slice(j));
const sert = faces.join(); const reste = readdirSync(P).filter(f => f.endsWith('.woff2') && !sert.includes(f)); if (reste.length) console.log('Ne servent plus : ' + reste.join(', '));
