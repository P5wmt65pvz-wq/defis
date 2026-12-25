/* La version d’essai de « Tiens bon » : la vraie appli, plus le bouton « Essai » et des amis joués par l’ordinateur, dans un seul dossier à mettre en page privée.
   node construire.cjs <dossier vide>        (rien ici n’est servi par la vraie appli) */
const fs = require('fs'), path = require('path'), SITE = path.resolve(__dirname, '../../../tiens-bon'), S = process.argv[2] && path.resolve(process.argv[2]);
if (!S) { console.error('Donner le dossier de sortie.'); process.exit(1) }
if (fs.existsSync(S) && fs.readdirSync(S).length) { console.error('Ce dossier n’est pas vide : ' + S); process.exit(1) }

/* ce que le cadre d’une page privée refuse, ou ce qui ne sert qu’à l’installation */
const SANS = new Set(['LISEZ-MOI.md', 'sw.js', 'manifest.webmanifest', 'images/icone-512.png', 'images/icone-512-masque.png', 'lib/peerjs.min.js', 'lib/LICENSE-peerjs.txt']);
fs.cpSync(SITE, S, { recursive: true, filter: f => !SANS.has(path.relative(SITE, f)) }); fs.mkdirSync(S + '/essai');
for (const f of ['debut.js', 'fin.js']) fs.copyFileSync(__dirname + '/' + f, S + '/essai/' + f);

/* chaque morceau remplacé doit exister, une seule fois : si l’appli change, la construction s’arrête au lieu de mentir */
const change = (f, l) => { let t = fs.readFileSync(S + '/' + f, 'utf8'); for (const [a, b, plusieurs] of l) { const n = typeof a === 'string' ? t.split(a).length - 1 : (t.match(new RegExp(a.source, 'g')) || []).length; if (plusieurs ? !n : n !== 1) { console.error(f + ' : trouvé ' + n + ' fois → ' + a); process.exit(1) } t = typeof a === 'string' ? t.replace(a, () => b) : t.replace(new RegExp(a.source, 'g'), () => b) } fs.writeFileSync(S + '/' + f, t) };
change('index.html', [
  [',viewport-fit=cover', ''], [/\n<link rel="manifest"[^>]*>/, ''], [/\n<link rel="apple-touch-icon"[^>]*>/, ''], [/\n<meta name="apple-[^>]*>/, '', 1],
  ['<title>Tiens bon</title>', '<title>Tiens bon, version d’essai</title>\n<meta name="claude:search" content="Version d’essai privée de Tiens bon : tenir ses règles pendant 90 jours, seul ou avec des amis. On garde le doigt sur chaque règle tenue, une bille tombe dans le bocal de la semaine, une journée tenue donne un paquet de cartes. Six petites créatures animées, couleurs vives. Les amis sont joués par l’ordinateur, et un bouton Essai fait avancer le temps.">'],
  ['<script src="ciel.js"></script>', '<script src="essai/debut.js"></script>\n<script src="ciel.js"></script>'],
  ['<script>demarre()</script>', '<script src="essai/fin.js"></script>\n<script>demarre()</script>'],
]);
const L = (d, r = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? L(d + '/' + e.name, r + e.name + '/') : [r + e.name]), l = L(S);
console.log(l.length + ' fichiers, ' + (l.reduce((n, f) => n + fs.statSync(S + '/' + f).size, 0) / 1048576).toFixed(1) + ' Mio dans ' + S);
