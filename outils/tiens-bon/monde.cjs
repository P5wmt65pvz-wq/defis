/* Fabrique ce que « Stay Cold » reprend de « Défis entre amis » : les six persos animés, les billes, le bocal, les gestes, la lumière du ciel.
   Rien n'est réécrit : les fichiers de pompes/ sont mis bout à bout dans une seule boîte (MONDE), pour que leurs noms ne gênent pas ceux de l'appli.
   À relancer après un changement dans pompes/ : node outils/tiens-bon/monde.cjs. Ne lit que pompes/, n'écrit que dans tiens-bon/. */
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..'), P = path.join(R, 'pompes'), T = path.join(R, 'tiens-bon');
/* « Stay Cold » a sa propre version des gestes (dossier moteur/) ; le reste vient de pompes/ tel quel */
const M = path.join(__dirname, 'moteur'), lit = f => fs.readFileSync(fs.existsSync(path.join(M, f)) ? path.join(M, f) : path.join(P, f), 'utf8').replace(/\r/g, '');
/* un seul dessin pour le panda, celui de la planche des six : l'autre (assis, trait épais) n'a pas le même style */
const UN_PANDA = "PEINTS['panda-1'] = PEINTS['panda-1d']; delete PEINTS['panda-1d'];\n";
const FICHIERS = ['persos.js', 'billes.js', 'pantin.js', 'peints.js', 'betes.js', 'eclats.js', 'peint.js', 'mascotte.js', 'gestes.js'];
const SORT = ['PERSOS', 'persoSur', 'persoImg', 'persoHumeur', 'persoSVG', 'tenue', 'teintDe', 'BILLES', 'billeDe', 'motif', 'lumiere', 'tampon', 'peintBille', 'creeBocal', 'rayonBille', 'billeHTML', 'peintBilles', 'GESTE'];
/* nos gestes en plus (moteur/gestes-plus.js) entrent dans la boîte des gestes ; un décor peut avoir ses couleurs, et un geste peut dessiner par-dessus la personne (l'eau, la couette) */
const pose = (t, de, vers) => { if (t.split(de).length !== 2) throw new Error('gestes.js a changé : ' + de.slice(0, 60)); return t.replace(de, () => vers) };
const avecPlus = t => [["  /* ---- d'une pose à l'autre ---- */", lit('gestes-plus.js') + "  /* ---- d'une pose à l'autre ---- */"], ["e * .8, b[3] > 1 ?", "e * .8, b[6] || (b[3] > 1 ?"], ["['#FFD98A', '#F0B95A', '#D99A3E']);", "['#FFD98A', '#F0B95A', '#D99A3E']));"], ["forEach(l => l[1]()); return S }", "forEach(l => l[1]()); if (ge.fin) ge.fin(g, V, T, e); return S }"]].reduce((s, [a, b]) => pose(s, a, b), t);
const code = '/* Fabriqué par outils/tiens-bon/monde.cjs à partir de pompes/ : ne pas modifier ici. */\nconst MONDE = (() => {\n'
  + FICHIERS.map(f => '/* ===== ' + f + ' ===== */\n' + (f === 'gestes.js' ? avecPlus(lit(f)) : lit(f)).trim() + '\n' + (f === 'peints.js' ? UN_PANDA : '')).join('\n')
  + '\nreturn { ' + SORT.join(', ') + ', COULEURS_PERSO: COULEURS, mascotte: (...a) => window.vieMascotte(...a) };\n})();\n';
new Function(code); if (process.env.MONDE) { fs.writeFileSync(process.env.MONDE, code); process.exit() } /* pour le banc d'essai : seulement le moteur, ailleurs */
fs.writeFileSync(path.join(T, 'monde.js'), code);
fs.writeFileSync(path.join(T, 'ciel.js'), lit('ciel.js').replace(/pompes\.lumiere/g, 'tiens-bon.lumiere'));
const copie = (de, vers, garde) => { fs.mkdirSync(vers, { recursive: true }); let n = 0, o = 0; for (const f of fs.readdirSync(de, { withFileTypes: true })) { const a = path.join(de, f.name), b = path.join(vers, f.name); if (f.isDirectory()) { const [x, y] = copie(a, b, garde); n += x; o += y; continue } if (garde && !garde(f.name)) continue; fs.copyFileSync(a, b); n++; o += fs.statSync(a).size } return [n, o] };
/* du décor, seulement ce qui sert (la marelle, les flèches, les tampons de jeu et le reste sont là-bas) */
const DECOR = /^(rond|soleil|lune|morpion|coeur|batons|chat|fusee|etoile|t-plein)\.webp$/;
/* et pas les autres coloris des persos : ici, on n’en change pas */
const PERSO = /^(?!.*-c\d)(?!panda)/; /* le panda : ses images fixes viennent de persos.cjs, avec le même dessin que lorsqu'il marche */
for (const [d, g] of [['persos', f => PERSO.test(f)], ['decor', f => DECOR.test(f)], ['polices', null]]) { const [n, o] = copie(path.join(P, d), path.join(T, d), g); console.log(d, n, 'fichiers', Math.round(o / 1024), 'Ko') }
fs.copyFileSync(path.join(P, 'persos/vif/panda-1d.webp'), path.join(T, 'persos/vif/panda-1.webp'));
console.log('monde.js', Math.round(code.length / 1024), 'Ko');
