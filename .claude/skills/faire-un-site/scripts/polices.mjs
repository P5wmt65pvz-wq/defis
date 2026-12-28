#!/usr/bin/env node
/* polices.mjs : prend une ou deux polices libres (Google Fonts, via le paquet npm Fontsource), les range dans le site et règle theme.css. Aucune requête vers Google quand on ouvre le site.
   node polices.mjs <site> --titre="Bricolage Grotesque" [--texte="Figtree"]
   node polices.mjs --compare="Figtree,Albert Sans,Nunito" [--modele=capture.png --zone=x,y,l,h --phrase="les mots de la zone"] [--graisse=700] [--sortie=polices.png]
       une image où chaque police écrit la même phrase, à la même largeur, sous le morceau du modèle : on choisit en regardant la forme des lettres, pas de mémoire
   Prendre des polices proches de celles de la référence. Deux familles au plus : une pour les titres, une pour le texte. Les anciennes polices du site qui ne servent plus sont signalées. */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const A = process.argv.slice(2), site = A.find(a => !a.startsWith('--')), o = Object.fromEntries(A.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), ''] : [a.slice(2, i), a.slice(i + 1)] }));
if (o.compare !== undefined ? !o.compare : !site || !o.titre && !o.texte) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n')); process.exit(2) }
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-');
/* le paquet d'une police : ses fichiers en alphabet latin, et leurs graisses */
function paquet(nom) {
  const d = mkdtempSync(path.join(tmpdir(), 'police-')), s = slug(nom), essaie = p => { try { execFileSync('npm', ['pack', p, '--silent'], { cwd: d, stdio: ['ignore', 'pipe', 'ignore'] }); execFileSync('tar', ['xzf', readdirSync(d).find(f => f.endsWith('.tgz'))], { cwd: d }); return true } catch { return false } };
  const variable = essaie('@fontsource-variable/' + s); if (!variable && !essaie('@fontsource/' + s)) { console.error('Police introuvable : ' + nom + '. Vérifier son nom exact sur https://fontsource.org'); process.exit(1) }
  const F = path.join(d, 'package/files'), T = readdirSync(F), L = [];
  if (variable) { const f = [s + '-latin-wght-normal.woff2', s + '-latin-standard-normal.woff2', s + '-latin-full-normal.woff2'].find(x => T.includes(x)) || T.find(x => /latin-.*normal\.woff2$/.test(x) && !/latin-ext/.test(x)), m = readFileSync(path.join(d, 'package/index.css'), 'utf8').match(/font-weight:\s*([\d ]+)/); L.push([path.join(F, f), s + '.woff2', m ? m[1].trim() : '100 900']) }
  else for (const g of ['400', '600', '700', '800']) { const f = `${s}-latin-${g}-normal.woff2`; if (T.includes(f)) L.push([path.join(F, f), `${s}-${g}.woff2`, g]) }
  return { s, L, variable, licence: path.join(d, 'package/LICENSE') };
}

if (o.compare) {
  const { lance } = createRequire(import.meta.url)('../../verifier-et-livrer/scripts/telephone.cjs'), N = o.compare.split(',').map(n => n.trim()).filter(Boolean), G = N.map(paquet), b64 = f => readFileSync(f).toString('base64'), l = 860;
  const [x, y, w, h] = (o.zone || '').split(',').map(Number), e = l / w, phrase = o.phrase || 'Chaque jour, une étape de plus : 1234567890', T = t => t.replace(/[&<]/g, c => c === '&' ? '&amp;' : '&lt;'), b = await lance(), p = await b.newPage({ viewport: { width: l + 40, height: 600 } });
  await p.setContent(`<style>${G.flatMap((g, i) => g.L.map(([f, , k]) => `@font-face{font-family:P${i};src:url(data:font/woff2;base64,${b64(f)});font-weight:${k}}`)).join('')}body{margin:20px;width:${l}px;background:#fff;color:#111}small{display:block;font:600 14px sans-serif;color:#666;margin:22px 0 2px}b{display:inline-block;white-space:nowrap;font-weight:${o.graisse || 700};font-size:40px;line-height:1.15}p{margin:4px 0 0;font-size:17px;line-height:1.45}</style>`
    + (o.modele && w ? `<small>le modèle</small><div style="width:${l}px;height:${h * e}px;overflow:hidden"><img src="data:image/png;base64,${b64(o.modele)}" style="transform-origin:0 0;transform:scale(${e}) translate(${-x}px,${-y}px)"></div>` : '')
    + N.map((n, i) => `<small>${T(n)}${G[i].variable ? '' : ', graisses ' + G[i].L.map(f => f[2]).join(' ')}</small><b style="font-family:P${i}">${T(phrase)}</b><p style="font-family:P${i}">${T(phrase)} · Il gèle déjà, où est passée ma garçonne ? Àâéèêëîïôùûüç 0123456789 €</p>`).join(''));
  await p.evaluate(async l => { await document.fonts.ready; for (const b of document.querySelectorAll('b')) b.style.fontSize = Math.min(170, 40 * l / b.getBoundingClientRect().width) + 'px' }, l); const sortie = o.sortie || 'polices.png'; await p.screenshot({ path: sortie, fullPage: true }); await b.close();
  console.log('À regarder : ' + sortie + '\nComparer la forme du a, du g, du e, des chiffres et l’écart entre les lettres, puis : node polices.mjs <site> --titre="…"'); process.exit(0);
}

const P = path.join(site, 'polices'), css = path.join(site, 'theme.css'); mkdirSync(P, { recursive: true });
function prends(nom) {
  const { s, L, variable, licence } = paquet(nom), faces = L.map(([de, a, g]) => { copyFileSync(de, path.join(P, a)); return [a, g] });
  copyFileSync(licence, path.join(P, 'LICENCE-' + s + '.txt')); console.log(nom + ' : ' + faces.map(([f]) => f + ' ' + Math.round(statSync(path.join(P, f)).size / 1024) + ' Ko').join(', ') + (variable ? ' (toutes les graisses)' : ''));
  return faces.map(([f, g]) => `@font-face { font-family: "${nom}"; src: url(polices/${f}) format("woff2"); font-weight: ${g}; font-display: swap; }`);
}
const t = readFileSync(css, 'utf8'), [a, b] = ['/* polices:début */', '/* polices:fin */'], i = t.indexOf(a), j = t.indexOf(b), bloc = t.slice(i, j), garde = n => (bloc.match(new RegExp('--' + n + ': "([^"]+)"')) || [])[1];
const titre = o.titre || garde('titre'), texte = o.texte || garde('texte'), faces = [...new Set([titre, texte])].flatMap(n => { const deja = bloc.split('\n').filter(l => l.startsWith('@font-face') && l.includes('"' + n + '"')); return n !== o.titre && n !== o.texte && deja.length ? deja : prends(n) });
writeFileSync(css, t.slice(0, i) + a + '\n' + faces.join('\n') + `\n:root { --titre: "${titre}", "Trebuchet MS", sans-serif; --texte: "${texte}", system-ui, sans-serif; }\n` + t.slice(j));
const sert = faces.join(); const reste = readdirSync(P).filter(f => f.endsWith('.woff2') && !sert.includes(f)); if (reste.length) console.log('Ne servent plus : ' + reste.join(', '));
