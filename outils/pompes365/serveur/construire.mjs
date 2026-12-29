/* Prépare le dossier à envoyer chez Netlify : le site (pompes365/), les fonctions du serveur et leurs réglages, tout au même endroit.
   node construire.mjs <dossier neuf>   puis, dans ce dossier, la commande donnée par Netlify */
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const ici = fileURLToPath(new URL('.', import.meta.url)), la = process.argv[2] && path.resolve(process.argv[2]);
if (!la || (existsSync(la) && readdirSync(la).length)) { console.log('Donner un dossier neuf ou vide.'); process.exit(2) }
mkdirSync(la, { recursive: true }); cpSync(ici + '../../../pompes365', la + '/site', { recursive: true, filter: f => !/LISEZ-MOI\.md$|\/tests(\/|$)/.test(f) });
for (const f of ['netlify', 'netlify.toml', 'package.json', 'package-lock.json', 'commun.mjs', 'heures.mjs']) cpSync(ici + f, la + '/' + f, { recursive: true });
console.log('prêt : ' + la);
