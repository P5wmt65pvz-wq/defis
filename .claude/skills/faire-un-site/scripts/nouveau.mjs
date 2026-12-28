#!/usr/bin/env node
/* nouveau.mjs : crée un site complet qui marche tout de suite, à partir du socle. Il reste à écrire son contenu et son dessin.
   node nouveau.mjs <dossier neuf> --nom="Arrosoir" --action="#1F7A5A" [options]
     --picto=plant           le pictogramme de la marque et de l'icône (pictos.mjs --cherche=mot pour en trouver)
     --phrase="…"            une phrase pour les moteurs de recherche et l'aperçu des liens
     --haut= --fond= --encre=   voir couleurs.mjs ; prendre les couleurs de la référence, pas des couleurs au hasard
     --titre="Police" --texte="Police"   voir polices.mjs
     --allure=doux|net|vif   doux : arrondi, ombres légères, dégradé ; net : traits fins, sans ombre ; vif : contours et boutons en relief, comme un jeu
   Ensuite : contenu.js (tous les textes), dessin.js (le dessin qui avance), theme.css (les mesures de la référence), puis le banc. */
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { ecris } from './couleurs.mjs';
import { icones } from './icones.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url)), A = process.argv.slice(2), dossier = A.find(a => !a.startsWith('--')), o = Object.fromEntries(A.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)] }));
const stop = t => { console.error(t); process.exit(2) };
if (!dossier || !o.nom || !o.action) stop(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n'));
if (existsSync(dossier) && readdirSync(dossier).length) stop('Ce dossier existe déjà et n’est pas vide : ' + dossier);

const ALLURES = {
  net: { 'r-grand': '16px', r: '12px', 'r-bouton': '12px', 'r-tuile': '10px', bord: '1px solid var(--trait)', ombre: '0 0 0 0 transparent', 'ombre-petite': '0 0 0 0 transparent', 'graisse-hero': '700', serre: '-.02em' },
  vif: { 'r-grand': '22px', r: '18px', 'r-bouton': '16px', 'r-tuile': '14px', bord: '2px solid var(--trait)', 'bord-option': '2px solid var(--trait)', ombre: '0 4px 0 var(--trait)', 'ombre-petite': '0 3px 0 var(--trait)', relief: '4px', 'graisse-titre': '800', 'graisse-hero': '900' },
  doux: {}
}, allure = o.allure || 'doux'; if (!ALLURES[allure]) stop('Allure inconnue : ' + allure + '. Choisir doux, net ou vif.');
const slug = o.nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), f = n => path.join(dossier, n);
const change = (n, L) => { let t = readFileSync(f(n), 'utf8'); for (const [a, b] of L) { const v = t.replace(a, () => b); if (v === t && !b) stop(n + ' : rien à remplacer pour ' + a); t = v } writeFileSync(f(n), t) };

cpSync(path.join(ICI, '../assets/socle'), dossier, { recursive: true });
/* l'allure, puis les couleurs : sans dégradé en haut, sauf si on en demande un */
change('theme.css', Object.entries(ALLURES[allure]).map(([k, v]) => [new RegExp(`--${k}: [^;]+;`), `--${k}: ${v};`]));
if (allure !== 'doux' && !o.haut) o.haut = 'rien'; if (o.haut === 'rien') change('theme.css', [[/--fond-page: [^;]+;/, '--fond-page: var(--fond);']]);
const { P, C } = ecris(f('theme.css'), Object.fromEntries(['action', 'haut', 'fond', 'encre', 'ok', 'alerte'].filter(k => o[k]).map(k => [k, o[k]]))), rates = C.filter(([, , c, m]) => c < m - .02);
if (o.titre || o.texte) execFileSync('node', [path.join(ICI, 'polices.mjs'), dossier, ...(o.titre ? ['--titre=' + o.titre] : []), ...(o.texte ? ['--texte=' + o.texte] : [])], { stdio: 'inherit' });
if (o.picto) execFileSync('node', [path.join(ICI, 'pictos.mjs'), dossier, o.picto], { stdio: 'inherit' });
/* le nom partout */
const phrase = o.phrase || o.nom, picto = o.picto?.split(':')[0] || 'basket', polices = [...readFileSync(f('theme.css'), 'utf8').matchAll(/polices\/[\w-]+\.woff2/g)].map(m => m[0]);
change('index.html', [[/<title>[^<]*/, '<title>' + o.nom], [/(?<=name="description" content=")[^"]*/, phrase], [/content="#[0-9A-F]{6}"(?= media="\(prefers-color-scheme: light)/i, `content="${P.haut[0]}"`], [/content="#[0-9A-F]{6}"(?= media="\(prefers-color-scheme: dark)/i, `content="${P.haut[1]}"`]]);
const m = JSON.parse(readFileSync(f('manifest.webmanifest'), 'utf8')); Object.assign(m, { name: o.nom, short_name: o.nom.slice(0, 12).trim(), description: phrase, background_color: P.haut[0], theme_color: P.haut[0] }); writeFileSync(f('manifest.webmanifest'), JSON.stringify(m, null, 2) + '\n');
change('sw.js', [["'pique-nique'", `'${slug}'`], [/'polices\/gabarito\.woff2', 'polices\/figtree\.woff2'/, [...new Set(polices)].map(p => `'${p}'`).join(', ')]]);
change('contenu.js', [["nom: 'Pique-nique'", `nom: '${o.nom.replace(/'/g, '’')}'`], ["cle: 'pique-nique.v1'", `cle: '${slug}.v1'`], ["picto: 'basket'", `picto: '${picto}'`]]);
change('LISEZ-MOI.md', [[/NOM/g, o.nom], [/CLE/g, slug + '.v1']]);
/* les essais savent où est le banc : par un chemin relatif dans ce dépôt, par un chemin complet ailleurs */
const banque = path.join(ICI, '../../verifier-et-livrer/scripts'), dehors = path.relative(path.join(ICI, '../../../..'), path.resolve(dossier)).startsWith('..');
change('tests/parcours.cjs', [['BANC_ICI', (dehors ? banque : path.relative(path.resolve(f('tests')), banque)).split(path.sep).join('/')], ['DATE_ICI', new Date().toISOString().slice(0, 10)]]);
await icones(dossier, { picto });

const ici = c => { const r = path.relative(process.cwd(), path.resolve(c)) || '.'; return r.startsWith('../..') ? path.resolve(c) : r }, d = ici(dossier), S = ici(ICI), V = ici(banque);
console.log(`${rates.length ? 'ATTENTION, se lit mal : ' + rates.map(r => r[0]).join(', ') : 'Couleurs lisibles de jour et de nuit (' + C.length + ' couples vérifiés).'}
Le site « ${o.nom} » est prêt dans ${d}. Dans l'ordre :
  1. régler l'allure sur la galerie, à côté de la référence :  node ${V}/banc.cjs ${d} --reglages=${d}/tests/composants.json
  2. écrire contenu.js, puis dessin.js et propre.css
  3. pictogrammes :  node ${S}/pictos.mjs ${d} nom nom
  4. contrôler :     node ${V}/banc.cjs ${d}   et   node ${d}/tests/parcours.cjs`);
