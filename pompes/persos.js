/* Les créatures de la bande : le catalogue et les images fixes (dossier persos/, fabriquées par node tests/images.cjs).
   La créature qui bouge est dans mascotte.js (la vie) et peint.js (le dessin).
   Une seule pour l'instant : Pandodo. Les huit premières sont rangées dans outils/creatures/rangees/. Une image = persos/<id>[-c1|-c2|-c3][-joie|-effort|-compte].webp.
   Partout, une « tenue » tient en un nombre : couleur + 10 × (forme − 1). */
/* noms : un par forme ; mots : ce qu'elle raconte quand on la touche ; voix : ce qu'elle dit pendant la série et juste après ({r} = ce qui reste, {n} = ce qu'on vient de faire) */
const DEPART = 'panda'; // celle que tout le monde a en arrivant
const PERSOS = [
  /* dessinée assise, une seule forme pour l'instant (moteur : peint.js) */
  { id: 'panda', noms: ['Pandodo'], max: 1, quoi: 'Panda gourmand', cond: 'Offert au départ', desc: 'Il mange, il dort, et entre les deux il te regarde bouger.', mots: ['Tu veux un bout de bambou ?', 'Je ne dors pas. Je recharge.'],
    voix: { debut: 'Vas-y, je tiens le bambou.', effort: ['Crounch. Pardon, continue.', 'Tout doux, tout rond.', 'Encore {r}, et c’est l’heure du goûter.', 'Tu bouges pour deux, là.'], moitie: 'La moitié. Je croque la mienne.', derniere: 'La dernière, et on s’assoit.', fini: 'Fini ! Viens, il y a de la place.', rab: '{n} de rab ? Même moi, je cale.', fete: 'Bambou pour tout le monde !', part: 'Encore {r}. Je te garde une feuille.' } }
];
for (const p of PERSOS) p.nom = p.noms[0];
/* ce qu'il faut pour passer à la forme suivante : des billes gagnées avec elle, et pour la dernière, une sortie entre amis */
const FORMES = [null, { billes: 0 }, { billes: 60 }, { billes: 200, sorties: 1 }];
/* couleurs, comme des tenues : gagnées au total de billes, portées par n'importe quelle créature */
const COULEURS = [{ nom: 'Origine', pts: 0 }, { nom: 'Menthe', pts: 50 }, { nom: 'Rubis', pts: 250 }, { nom: 'Cosmos', pts: 1000 }];
/* chaque couleur tourne les teintes du dessin : [degrés, vivacité, clarté] */
const TEINTES = {};
/* les créatures peintes changent de pelage : seul le gris foncé du dessin prend la couleur (rouge, vert, bleu), le reste ne bouge pas. Images : persos/<id>-c<couleur>… (tests/images.cjs) */
const PELAGES = { panda: [[34, 128, 104], [172, 44, 54], [98, 66, 168]] };
/* une créature qui n'existe plus (ancien enregistrement, ami pas à jour) devient celle du départ */
const persoSur = id => PERSOS.some(p => p.id === id) ? id : DEPART;
/* certaines créatures n'ont pas (encore) leurs trois formes */
const formeMax = id => (PERSOS.find(p => p.id === id) || {}).max || 3;
const couleurDe = t => (t || 0) % 10, formeDe = t => Math.min(3, Math.floor((t || 0) / 10) + 1), tenue = (couleur, forme) => (couleur || 0) + 10 * ((forme || 1) - 1);
const teintDe = (id, t) => { const c = couleurDe(t); return c && PELAGES[id] ? [0, 1, 1, PELAGES[id][c - 1]] : c && TEINTES[id] ? TEINTES[id][c - 1] : [0, 1, 1] };
const persoFiltre = (id, t) => { const [d, v, l] = teintDe(id, t); return d ? 'hue-rotate(' + d + 'deg) saturate(' + v + ') brightness(' + l + ')' : '' };
const persoImg = (id, h, t) => 'persos/' + id + (Math.min(formeDe(t), formeMax(id)) > 1 ? '-' + formeDe(t) : '') + (couleurDe(t) && PELAGES[id] ? '-c' + couleurDe(t) : '') + (h === 'joie' || h === 'effort' || h === 'compte' ? '-' + h : '') + '.webp';
/* la même créature, une autre humeur : à partir du chemin d'une image déjà là */
const persoHumeur = (src, h) => src.replace(/(-joie|-effort|-compte)?\.webp$/, (h ? '-' + h : '') + '.webp');
const persoSVG = (id, h, t) => '<img class="perso" src="' + persoImg(id, h, t) + '" alt="" width="320" height="320" draggable="false"' + (persoFiltre(id, t) ? ' style="filter:' + persoFiltre(id, t) + '"' : '') + '>';
