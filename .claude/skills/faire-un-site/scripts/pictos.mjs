#!/usr/bin/env node
/* pictos.mjs : prend des pictogrammes Phosphor (licence MIT) par leur nom et les écrit dans le pictos.js d'un site. Pas de police d'icônes, pas de requête : 0,5 Ko par dessin.
   node pictos.mjs <site> nom nom:style nom …      styles : duotone (par défaut), fill, bold, regular
   node pictos.mjs --cherche=water,plant            donne les noms qui correspondent (mots anglais)
   Les pictogrammes déjà dans le fichier sont gardés. Catalogue à regarder : https://phosphoricons.com */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const V = '2.1.1', cache = path.join(tmpdir(), 'phosphor-' + V), paquet = path.join(cache, 'package');
if (!existsSync(path.join(paquet, 'assets'))) { mkdirSync(cache, { recursive: true }); execFileSync('npm', ['pack', '@phosphor-icons/core@' + V, '--silent'], { cwd: cache }); execFileSync('tar', ['xzf', 'phosphor-icons-core-' + V + '.tgz'], { cwd: cache }) }
const A = process.argv.slice(2), cherche = A.find(a => a.startsWith('--cherche='));
if (cherche) {
  const { icons } = await import(path.join(paquet, 'dist/index.mjs')), mots = cherche.split('=')[1].toLowerCase().split(',');
  for (const m of mots) console.log(m + ' : ' + icons.filter(i => i.name.includes(m) || i.tags.some(t => t === m) || i.categories.some(c => String(c).toLowerCase() === m)).map(i => i.name).slice(0, 40).join(' ')); process.exit(0);
}
const [site, ...noms] = A; if (!site || !noms.length) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n')); process.exit(2) }
const f = path.join(site, 'pictos.js'), P = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8').match(/const PICTOS = (\{[\s\S]*?\});/)[1]) : {}, manque = [];
for (const x of noms) {
  const [nom, style = 'duotone'] = x.split(':'), s = path.join(paquet, 'assets', style, nom + (style === 'regular' ? '' : '-' + style) + '.svg'); if (!existsSync(s)) { manque.push(x); continue }
  /* p : le trait ; f : la surface claire derrière (duotone) */
  const T = [...readFileSync(s, 'utf8').matchAll(/<path d="([^"]+)"([^>]*)>/g)]; P[nom] = [T.filter(t => !/opacity/.test(t[2])).map(t => t[1]).join(''), T.filter(t => /opacity/.test(t[2])).map(t => t[1]).join('')].filter(Boolean);
}
writeFileSync(f, `/* Pictogrammes Phosphor ${V}, licence MIT, © Phosphor Icons (https://phosphoricons.com). Fabriqué par pictos.mjs : ne pas l'écrire à la main. */\nconst PICTOS = ${JSON.stringify(P).replace(/\],"/g, '],\n"')};\nconst P = (n, c = '') => { const [p, f] = PICTOS[n] || PICTOS['question'] || ['']; return '<svg class="pi ' + c + '" viewBox="0 0 256 256" aria-hidden="true">' + (f ? '<path d="' + f + '" opacity=".22"/>' : '') + '<path d="' + p + '"/></svg>' };\n`);
console.log(Object.keys(P).length + ' pictogrammes dans ' + f + (manque.length ? '. INTROUVABLES : ' + manque.join(' ') : '')); if (manque.length) process.exitCode = 1;
