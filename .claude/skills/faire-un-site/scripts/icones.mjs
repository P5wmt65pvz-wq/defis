#!/usr/bin/env node
/* icones.mjs : l'icône du site (onglet, écran d'accueil du téléphone), à partir d'un de ses pictogrammes et de sa couleur.
   node icones.mjs <site> --picto=basket [--fond="#2350E0"] [--trait="#FFFFFF"]
   Écrit icone.svg, icone-180.png (iPhone), icone-192.png et icone-512.png (Android). Pour une icône dessinée à la main : remplacer icone.svg puis relancer avec --garde. */
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export async function icones(site, { picto, fond, trait, garde } = {}) {
  const f = path.join(site, 'icone.svg');
  if (!garde || !existsSync(f)) {
    const P = JSON.parse(readFileSync(path.join(site, 'pictos.js'), 'utf8').match(/const PICTOS = (\{[\s\S]*?\});/)[1]), css = readFileSync(path.join(site, 'theme.css'), 'utf8'), lit = n => (css.match(new RegExp('--' + n + ': (?:light-dark\\()?(#[0-9A-Fa-f]{6})')) || [])[1];
    if (!P[picto]) throw new Error('Pictogramme absent de pictos.js : ' + picto); const [p, clair] = P[picto];
    writeFileSync(f, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${fond || lit('action-fond')}"/><g transform="translate(96 96) scale(1.25)" fill="${trait || lit('sur-action')}">${clair ? `<path d="${clair}" opacity=".3"/>` : ''}<path d="${p}"/></g></svg>\n`);
  }
  const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), svg = readFileSync(f, 'utf8');
  /* l'iPhone et Android arrondissent eux-mêmes : on leur donne un carré plein */
  for (const t of [180, 192, 512]) { const p = await b.newPage({ viewport: { width: t, height: t } }); await p.setContent('<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + svg.replace(/ rx="\d+"/, '')); await p.screenshot({ path: path.join(site, `icone-${t}.png`) }); await p.close() }
  await b.close();
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const A = process.argv.slice(2), site = A.find(a => !a.startsWith('--')), o = Object.fromEntries(A.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)] }));
  if (!site || !o.picto && !o.garde) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n')); process.exit(2) }
  await icones(site, o); console.log('Icône écrite : icone.svg, icone-180.png, icone-192.png, icone-512.png');
}
