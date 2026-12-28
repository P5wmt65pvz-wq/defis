#!/usr/bin/env node
/* essais.mjs : lance tous les essais d'un dossier, quatre à la fois, et n'affiche que ce qui rate.
   node essais.mjs <dossier ou fichiers…> [--ensemble=4] [--limite=600]
   Une première ligne « essais: a | b | PARTIE=3 390 » dans un fichier le découpe : il est lancé une fois par morceau (les longs essais finissent plus vite).
   NOM=valeur devient un réglage de l'environnement, le reste est donné comme mots. « essais: aucun » : un fichier que les autres partagent, pas un essai. */
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { cpus } from 'node:os';
import path from 'node:path';

const A = process.argv.slice(2), opt = (n, d) => +(A.find(a => a.startsWith('--' + n + '='))?.split('=')[1] || d);
const F = A.filter(a => !a.startsWith('--')).flatMap(f => statSync(f).isDirectory() ? readdirSync(f).filter(x => /\.(cjs|mjs)$/.test(x)).map(x => path.join(f, x)) : [f]);
if (!F.length) { console.log('Aucun essai. Usage : node essais.mjs <dossier ou fichiers…>'); process.exit(2) }
const L = F.flatMap(f => { const m = readFileSync(f, 'utf8').slice(0, 1500).match(/essais\s*:\s*([^\n*]+)/); return !m ? [[f]] : m[1].trim() === 'aucun' ? [] : m[1].split('|').map(x => [f, x.trim()]) });
const t0 = Date.now(), limite = opt('limite', 600) * 1000; let rates = 0, lignes = [];
const un = ([f, mot]) => new Promise(fin => {
  const nom = path.basename(f) + (mot ? ' ' + mot : ''), M = (mot || '').split(/\s+/).filter(Boolean), regle = x => /^[A-Z_]+=/.test(x), p = spawn(process.execPath, [f, ...M.filter(x => !regle(x))], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...Object.fromEntries(M.filter(regle).map(x => x.split('='))) } }), t = setTimeout(() => { sortie += '\ntrop long, arrêté'; p.kill('SIGKILL') }, limite); let sortie = '';
  for (const s of [p.stdout, p.stderr]) s.on('data', d => { sortie += d });
  p.on('close', code => { clearTimeout(t); const s = sortie.trim(); if (code) { rates++; console.log('✗ ' + nom + '\n  ' + s.split('\n').slice(-25).join('\n  ')) } else lignes.push(s.split('\n').pop()); fin() });
});
const n = L.length; await Promise.all(Array.from({ length: Math.min(opt('ensemble', Math.min(4, cpus().length)), n) }, async () => { for (let x; x = L.shift();) await un(x) }));
console.log(lignes.map(l => '  ' + l).join('\n') + '\n' + (rates ? 'RATÉ : ' + rates + ' sur ' + n : 'BON : ' + n + ' essais sur ' + n) + ', ' + Math.round((Date.now() - t0) / 1000) + ' s'); process.exitCode = rates ? 1 : 0;
