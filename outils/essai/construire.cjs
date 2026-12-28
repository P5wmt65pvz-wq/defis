/* La version d'essai : le vrai site, plus trois amis joués par l'ordinateur, dans un seul dossier à publier en page privée.
   node construire.cjs <dossier de sortie>        (rien ici n'est servi par le vrai site) */
const fs = require('fs'), path = require('path'), SITE = path.resolve(__dirname, '../../pompes'), S = process.argv[2] && path.resolve(process.argv[2]);
if (!S) { console.error('Donner le dossier de sortie.'); process.exit(1) }
if (fs.existsSync(S) && fs.readdirSync(S).length) { if (!fs.existsSync(S + '/essai/amis.js')) { console.error('Ce dossier contient autre chose qu’un essai : ' + S); process.exit(1) } fs.rmSync(S, { recursive: true }) }

const SANS = new Set(['tests', 'LISEZ-MOI.md', 'sw.js', 'manifest.webmanifest', 'partage.jpg', 'icone-180.png', 'icone-512.png', 'icone-512-masque.png', 'lib/peerjs.min.js', 'lib/LICENSE-peerjs.txt', 'lib/lean-qr-nano.mjs', 'lib/LICENSE-lean-qr.txt']);
fs.cpSync(SITE, S, { recursive: true, filter: f => !SANS.has(path.relative(SITE, f)) }); fs.mkdirSync(S + '/essai');
for (const f of ['debut.js', 'amis.js', 'fin.js']) fs.copyFileSync(__dirname + '/' + f, S + '/essai/' + f);
for (const f of fs.readdirSync(__dirname + '/photos')) fs.copyFileSync(__dirname + '/photos/' + f, S + '/essai/' + f);

/* la page privée ne sert pas les fichiers « .task » : le modèle de la caméra voyage en texte */
fs.writeFileSync(S + '/lib/modele.json', JSON.stringify({ modele: fs.readFileSync(S + '/lib/pose_landmarker_lite.task').toString('base64') })); fs.rmSync(S + '/lib/pose_landmarker_lite.task');

/* chaque morceau remplacé doit exister, une seule fois : si le site change, la construction s'arrête au lieu de mentir */
const change = (f, l) => { let t = fs.readFileSync(S + '/' + f, 'utf8'); for (const [a, b] of l) { const n = typeof a === 'string' ? t.split(a).length - 1 : (t.match(new RegExp(a.source, a.flags.includes('g') ? a.flags : a.flags + 'g')) || []).length; if (n !== 1 && !(a.flags || '').includes('g')) { console.error(f + ' : trouvé ' + n + ' fois → ' + a); process.exit(1) } t = t.replace(a, () => b) } fs.writeFileSync(S + '/' + f, t) };
change('index.html', [
  [',viewport-fit=cover', ''], [/\n<link rel="manifest"[^>]*>/, ''], [/\n<link rel="apple-touch-icon"[^>]*>/, ''], [/\n<meta name="apple-[^>]*>/g, ''], [/\n<meta property="og:[^>]*>/g, ''], [/\?v=\d+(?=")/g, ''],
  ['<title>Défis entre amis</title>', '<title>Défis entre amis, version d’essai</title>\n<meta name="claude:search" content="Version d’essai privée du site Défis entre amis : tenir ses séances de sport ensemble, remplir un bocal de billes commun, gagner des sorties, garder les photos, faire grandir de petites créatures animées. Les trois amis de la bande sont joués par l’ordinateur.">'],
  ['<script src="ciel.js"></script>', '<script src="essai/bande.js"></script>\n<script src="essai/debut.js"></script>\n<script src="ciel.js"></script>'],
  ['<script src="jeux.js"></script>', '<script src="jeux.js"></script>\n<script src="essai/fin.js"></script>'],
]);
change('app.js', [["s.src='lib/peerjs.min.js'", "s.src='essai/amis.js'"], ["const opt=d=>({baseOptions:{modelAssetPath:new URL('lib/pose_landmarker_lite.task',location.href).href,", "const modele=await ESSAI.modele(),opt=d=>({baseOptions:{modelAssetBuffer:modele,"],
  ["import('./lib/lean-qr-nano.mjs')", "Promise.reject(new Error('essai'))"], ["const adresse=()=>location.href.split('#')[0].split('?')[0];", "const adresse=()=>'https://p5wmt65pvz-wq.github.io/defis/pompes/';"]]);
fs.writeFileSync(S + '/essai/bande.js', fs.readFileSync(SITE + '/tests/bande.js', 'utf8').replace(/, par: 'Adrien'/, ", par: 'Lucas'").replace(/o\.nom \|\| 'Adrien'/, "o.nom || ''").replace(/\nif \(typeof module[^\n]*/, ''));
if (/Adrien/.test(['index.html', 'app.js', 'essai/bande.js', 'essai/debut.js', 'essai/amis.js', 'essai/fin.js'].map(f => fs.readFileSync(S + '/' + f, 'utf8')).join(''))) console.log('attention : un prénom reste dans l’essai');
/* le moteur de la caméra : la version rapide suffit, tous les navigateurs récents la lisent */
for (const f of fs.readdirSync(S + '/lib/wasm')) if (/nosimd/.test(f)) fs.rmSync(S + '/lib/wasm/' + f);
const L = (d, r = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? L(d + '/' + e.name, r + e.name + '/') : [r + e.name]), l = L(S);
console.log(l.length + ' fichiers, ' + (l.reduce((n, f) => n + fs.statSync(S + '/' + f).size, 0) / 1048576).toFixed(1) + ' Mio dans ' + S);
