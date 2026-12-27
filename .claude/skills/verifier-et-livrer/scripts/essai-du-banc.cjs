/* essai-du-banc.cjs : une page où tout est faux, puis une page propre. Le banc doit tout voir sur la première et se taire sur la seconde.
   À relancer après chaque changement de banc.cjs : un contrôle qui ne voit plus rien rassure à tort. */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process'), { ok, fini } = require('./telephone.cjs');
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'essai-banc-')), page = (n, corps, css = '', regle) => { const x = path.join(d, n); fs.mkdirSync(x); fs.writeFileSync(path.join(x, 'index.html'), `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>x</title><link rel="icon" href="data:,"><style>body{margin:0;font:16px/1.5 sans-serif;color:#222;background:#fff}button{min-height:48px;min-width:48px}${css}</style></head><body>${corps}</body></html>`); fs.writeFileSync(path.join(x, 'banc.json'), JSON.stringify(regle || { bouton: '.fort', tailles: ['safari'], lumieres: ['jour'], parcours: { a: [{ ecran: 'un' }, { clic: '#feuille', ecran: 'deux' }] } })); return x };
const lance = (x, vu = 'vu', ...plus) => { const r = spawnSync(process.execPath, [path.join(__dirname, 'banc.cjs'), x, '--sortie=' + path.join(x, vu), ...plus], { encoding: 'utf8' }); return { code: r.status, dit: r.stdout + r.stderr } };

const faux = lance(page('faux', `<h1>Titre</h1><p style="color:#aaa">Un texte gris trop pâle</p><p style="width:600px">Un texte qui dépasse</p><p>L'apostrophe</p><p>Bravo 🎉</p><p>Bonjour {prenom}</p>
  <div style="width:80px;overflow:hidden;white-space:nowrap">Un texte bien trop long pour sa boîte</div><p style="font-size:10px">Tout petit</p><img src="absente.png" alt="x"><button><svg width="20" height="20"></svg></button><button style="min-height:20px;min-width:20px;padding:0;height:20px">ok</button>
  <button id="feuille">Ouvrir</button><div style="height:700px"></div><button class="fort">Continuer</button><dialog><p>Rien</p></dialog>
  <script>document.querySelector('#feuille').onclick = () => { setTimeout(() => document.querySelector('dialog').showModal(), 60); console.error('panne') }</script>`));
for (const m of ['déborde de', 'se lit mal, contraste', 'apostrophe droite', 'emoji', 'texte cassé', 'texte coupé', 'texte sous 12 px', 'image absente', 'sans nom pour un lecteur', 'petit pour un doigt', 'ne se voit pas sans défiler', 'erreur : panne', 'feuille sans nom']) ok(faux.dit.includes(m), 'la page fausse : « ' + m + ' » n’a pas été vu');
ok(faux.code === 1, 'la page fausse : le banc doit rendre 1, il a rendu ' + faux.code);

const propre = lance(page('propre', `<a href="#x" style="position:absolute;left:-999px">Aller au contenu</a><h1>Titre</h1><p>L’apostrophe est courbe, la phrase tient. Voici <a href="#x">un lien</a> dans une phrase !</p><button class="fort">Continuer</button> <button id="feuille">Ouvrir</button><dialog aria-label="Une feuille"><h2>Une feuille</h2><button>Fermer</button></dialog><script>document.querySelector('#feuille').onclick = () => setTimeout(() => document.querySelector('dialog').showModal(), 60)</script>`));
ok(propre.code === 0 && /^BON : 2 écrans, 0 problème, 0 à voir/m.test(propre.dit), 'la page propre : ' + propre.dit.slice(0, 600));

/* le robot pressé : il va au bout d'un chemin clair, et s'arrête là où une personne s'arrêterait */
const pas = L => `<main></main><script>const L = ${JSON.stringify(L)}; let i = 0; const m = document.querySelector('main'), va = () => { m.innerHTML = L[i]; for (const b of m.querySelectorAll('.option,.fort')) b.onclick = () => { if (!b.dataset.reste) i++; va() } }; va()</script>`, robot = { bouton: '.fort', tailles: ['safari'], lumieres: ['jour'], robot: { fin: '.ok' } };
const bien = lance(page('chemin', pas(['<h1>Bonjour</h1><button class="fort">Commencer</button>', '<h1>Une question</h1><button class="option">Oui</button><button class="option">Non</button>', '<h1 class="ok">Terminé</h1>']), '', robot));
ok(bien.code === 0 && /3 écrans/.test(bien.dit), 'le robot va au bout d’un chemin clair : ' + bien.dit.slice(0, 400));
const bloque = lance(page('bloque', pas(['<h1>Bonjour</h1><button class="fort">Commencer</button>', '<h1>Et maintenant ?</h1><p>Un texte, et rien à toucher.</p>']), '', robot));
ok(bloque.code === 1 && bloque.dit.includes('rien n’indique quoi faire') && bloque.dit.includes('Et maintenant ?'), 'le robot signale un écran sans suite : ' + bloque.dit.slice(0, 400));
const boucle = lance(page('boucle', pas(['<h1>Bonjour</h1><button class="fort" data-reste="1">Commencer</button>']), '', robot));
ok(boucle.code === 1 && boucle.dit.includes('tourne en rond'), 'le robot signale un bouton qui ne mène nulle part : ' + boucle.dit.slice(0, 400));

/* avant / après : rien ne change, puis une couleur, puis un écran en plus et un en moins */
const x = path.join(d, 'chemin'), f = path.join(x, 'index.html'), h = fs.readFileSync(f, 'utf8'), avant = '--avant=' + path.join(x, 'vu'); ok(lance(x, 'v2', avant).dit.includes('Aucun écran n’a changé'), 'deux passages sur le même site : aucun changement');
fs.writeFileSync(f, h.replace('color:#222', 'color:#00f')); const couleur = lance(x, 'v3', avant); ok(/A changé.*Bonjour.*Une question/.test(couleur.dit) && !couleur.dit.includes('nouveau'), 'une couleur changée se voit : ' + couleur.dit.slice(0, 300));
fs.writeFileSync(f, h.replace('Une question', 'Une autre question')); const autre = lance(x, 'v4', avant); ok(/Une autre question \(nouveau\)/.test(autre.dit) && /N’existe plus : .*Une question/.test(autre.dit), 'un écran remplacé se voit : ' + autre.dit.slice(0, 300));
fini('essai du banc');
