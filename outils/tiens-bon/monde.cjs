/* Fabrique ce que « Tiens bon » reprend de « Défis entre amis » : les six persos animés, les billes, le bocal, les gestes, la lumière du ciel.
   Rien n'est réécrit : les fichiers de pompes/ sont mis bout à bout dans une seule boîte (MONDE), pour que leurs noms ne gênent pas ceux de l'appli.
   À relancer après un changement dans pompes/ : node outils/tiens-bon/monde.cjs. Ne lit que pompes/, n'écrit que dans tiens-bon/. */
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..'), P = path.join(R, 'pompes'), T = path.join(R, 'tiens-bon');
const lit = f => fs.readFileSync(path.join(P, f), 'utf8').replace(/\r/g, '');
const FICHIERS = ['persos.js', 'billes.js', 'pantin.js', 'peints.js', 'betes.js', 'eclats.js', 'peint.js', 'mascotte.js', 'gestes.js'];
const SORT = ['PERSOS', 'persoSur', 'persoImg', 'persoHumeur', 'persoSVG', 'tenue', 'teintDe', 'BILLES', 'billeDe', 'motif', 'lumiere', 'tampon', 'peintBille', 'creeBocal', 'rayonBille', 'billeHTML', 'peintBilles', 'GESTE'];
const code = '/* Fabriqué par outils/tiens-bon/monde.cjs à partir de pompes/ : ne pas modifier ici. */\nconst MONDE = (() => {\n'
  + FICHIERS.map(f => '/* ===== ' + f + ' ===== */\n' + lit(f).trim() + '\n').join('\n')
  + '\nreturn { ' + SORT.join(', ') + ', COULEURS_PERSO: COULEURS, mascotte: (...a) => window.vieMascotte(...a) };\n})();\n';
new Function(code); fs.writeFileSync(path.join(T, 'monde.js'), code);
fs.writeFileSync(path.join(T, 'ciel.js'), lit('ciel.js').replace(/pompes\.lumiere/g, 'tiens-bon.lumiere'));
const copie = (de, vers, garde) => { fs.mkdirSync(vers, { recursive: true }); let n = 0, o = 0; for (const f of fs.readdirSync(de, { withFileTypes: true })) { const a = path.join(de, f.name), b = path.join(vers, f.name); if (f.isDirectory()) { const [x, y] = copie(a, b, garde); n += x; o += y; continue } if (garde && !garde(f.name)) continue; fs.copyFileSync(a, b); n++; o += fs.statSync(a).size } return [n, o] };
/* du décor, seulement ce qui sert (la marelle, les flèches, les tampons de jeu et le reste sont là-bas) */
const DECOR = /^(rond|soleil|lune|morpion|coeur|batons|chat|fusee|etoile|t-plein)\.webp$/;
/* et pas les autres coloris des persos : ici, on n’en change pas */
const PERSO = /^(?!.*-c\d)/;
for (const [d, g] of [['persos', f => PERSO.test(f)], ['decor', f => DECOR.test(f)], ['polices', null]]) { const [n, o] = copie(path.join(P, d), path.join(T, d), g); console.log(d, n, 'fichiers', Math.round(o / 1024), 'Ko') }
console.log('monde.js', Math.round(code.length / 1024), 'Ko');
