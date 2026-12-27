#!/usr/bin/env node
/* page-privee.mjs : prépare un site pour une page privée claude.ai (celle qu'on montre avant toute mise en ligne).
   node page-privee.mjs <site> <dossier vide> [--titre="…"] [--zero] [--avant=<dossier du dernier envoi>] [--sauf=dossier,fichier]
     --zero    la page repart de zéro à chaque ouverture (sites montés sur le socle : rien n'est lu ni gardé)
     --avant   ne liste que les fichiers qui ont changé depuis le dernier envoi
   Il copie le site sans les essais ni les notes, retire ce que la page privée refuse, signale ce qu'elle bloquera, et donne la liste à envoyer avec les empreintes. */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const A = process.argv.slice(2), [site, sortie] = A.filter(a => !a.startsWith('--')).map(x => path.resolve(x)), opt = n => { const a = A.find(a => a === '--' + n || a.startsWith('--' + n + '=')); return a && (a.includes('=') ? a.slice(a.indexOf('=') + 1) : true) };
if (!sortie) { console.log('Usage : node page-privee.mjs <site> <dossier vide> [--titre="…"] [--zero] [--avant=dossier] [--sauf=a,b]'); process.exit(2) }
if (existsSync(sortie) && readdirSync(sortie).length) { console.error('Ce dossier n’est pas vide : ' + sortie + ' (en prendre un neuf)'); process.exit(2) }
const SAUF = ['tests', 'essai', 'essais', 'sw.js', 'manifest.webmanifest', 'banc.json', 'composants.html', ...String(opt('sauf') || '').split(',').filter(Boolean)];
mkdirSync(sortie, { recursive: true });
cpSync(site, sortie, { recursive: true, filter: f => { const r = path.relative(site, f), n = path.basename(f); return !r || !(SAUF.includes(r) || SAUF.includes(n) || /\.md$|^\.|^icone-(192|512)/.test(n)) } });
const tous = d => readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? tous(path.join(d, x.name)) : [path.join(d, x.name)]), rel = f => path.relative(sortie, f).split(path.sep).join('/');

/* index.html : pas de manifeste (absent ici), pas de viewport-fit (la page privée a déjà ses marges) */
const index = path.join(sortie, 'index.html'); let h = readFileSync(index, 'utf8').replace(/,?\s*viewport-fit=cover/g, '').replace(/[ \t]*<link[^>]+rel="?manifest"?[^>]*>\n?/g, '').replace(/[ \t]*<link[^>]+apple-touch-icon[^>]*>\n?/g, '');
if (opt('titre')) h = h.replace(/<title>[^<]*<\/title>/, '<title>' + opt('titre') + '</title>'); if (opt('zero')) h = h.replace(/<html\b/, '<html data-essai="zero"'); writeFileSync(index, h);

/* ce que la page privée bloque sans rien dire : mieux vaut le savoir avant de l'envoyer */
const BLOQUE = [[/\b(?:window\.)?(alert|confirm|prompt)\s*\(/, 'fenêtre du navigateur (utiliser une feuille)'], [/\.download\s*=|<a[^>]+\bdownload\b/, 'téléchargement (proposer de copier)'], [/navigator\.share\b/, 'partage (proposer de copier)'], [/mailto:|tel:/, 'lien courriel ou téléphone'], [/new RTCPeerConnection|peerjs/i, 'liaison directe entre appareils'], [/getUserMedia/, 'micro ou caméra'], [/serviceWorker\.register/, 'hors connexion'], [/(?:src|href)="\/(?!\/)/, 'chemin qui commence par / (écrire un chemin relatif)'], [/(?:src|href)="https?:\/\/(?!www\.w3\.org)[^"]+\.(?:js|css|woff2?|png|jpg|webp)/, 'fichier pris sur un autre site']];
const F = tous(sortie), aVoir = []; for (const f of F.filter(f => /\.(html|js|mjs|css)$/.test(f))) { const t = readFileSync(f, 'utf8'), garde = /window\.claude|data-essai|PRIVEE/.test(t); for (const [r, quoi] of BLOQUE) { const m = t.match(r); if (m) aVoir.push(`${rel(f)} ligne ${t.slice(0, m.index).split('\n').length} : ${quoi}${garde ? ' (le fichier teste déjà la page privée, à vérifier)' : ''}`) } }
const poids = f => statSync(f).size, total = F.reduce((a, f) => a + poids(f), 0), sha = f => createHash('sha256').update(readFileSync(f)).digest('hex');
if (F.length > 256) aVoir.push(F.length + ' fichiers : 256 au plus par envoi, en faire plusieurs'); if (total > 64 * 2 ** 20) aVoir.push('plus de 64 Mo : en faire plusieurs envois'); for (const f of F) if (poids(f) > 32 * 2 ** 20) aVoir.push(rel(f) + ' pèse plus de 32 Mo : refusé');

const avant = opt('avant') && path.resolve(opt('avant')), change = avant ? F.filter(f => { const a = path.join(avant, rel(f)); return !existsSync(a) || sha(a) !== sha(f) }) : F, partis = avant ? tous(avant).map(f => path.relative(avant, f).split(path.sep).join('/')).filter(r => !existsSync(path.join(sortie, r))) : [];
console.log(`${F.length} fichiers, ${Math.round(total / 1024)} Ko, dans ${sortie}`); if (aVoir.length) console.log('À vérifier :\n  ' + aVoir.join('\n  '));
console.log((avant ? 'Ont changé' : 'À envoyer') + ' (à recopier dans « files » de publish_files) :\n' + JSON.stringify(change.map(f => ({ as: rel(f), path: f })))); if (partis.length) console.log('À retirer (« remove ») : ' + JSON.stringify(partis));
console.log('Empreintes, à comparer avec list_files après l’envoi :\n' + F.map(f => '  ' + sha(f).slice(0, 12) + '  ' + rel(f)).join('\n'));
