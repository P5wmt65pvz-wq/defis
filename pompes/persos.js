/* Les créatures de la bande : le catalogue et les images fixes (dossier persos/, fabriquées par node tests/images.cjs).
   La créature qui bouge est dans mascotte.js (la vie) et peint.js (le dessin).
   Six : celles de la planche de monsieur. Les huit premières sont rangées dans outils/creatures/rangees/. Une image = persos/<id>[-c1|-c2|-c3][-joie|-effort|-compte].webp.
   Partout, une « tenue » tient en un nombre : couleur + 10 × (forme − 1). */
/* noms : un par forme ; mots : ce qu'elle raconte quand on la touche ; voix : ce qu'elle dit pendant la série et juste après ({r} = ce qui reste, {n} = ce qu'on vient de faire) */
const DEPART = 'panda'; // celle que tout le monde a en arrivant
const PERSOS = [
  /* deux dessins : assis (peint.js) et debout (betes.js). Une seule forme pour l'instant, pour toutes */
  { id: 'panda', noms: ['Pandodo'], max: 1, quoi: 'Panda gourmand', cond: 'Offert au départ', desc: 'Il mange, il dort, et entre les deux il te regarde bouger.', mots: ['Tu veux un bout de bambou ?', 'Je ne dors pas. Je recharge.'],
    voix: { debut: 'Vas-y, je tiens le bambou.', effort: ['Crounch. Pardon, continue.', 'Tout doux, tout rond.', 'Encore {r}, et on goûte.', 'Tu bouges pour deux, là.'], moitie: 'La moitié. Je croque la mienne.', derniere: 'La dernière, et on s’assoit.', fini: 'Fini ! Viens, il y a de la place.', rab: '{n} de rab ? Même moi, je cale.', fete: 'Bambou pour tout le monde !', part: 'Encore {r}. Je te garde une feuille.' } },
  /* les cinq autres : dessinées sur quatre pattes (moteur : betes.js), sauf Fennétoile, assis. Même planche, dessinée pour nous : outils/creatures/peints/planche-six.jpg */
  { id: 'tortue', noms: ['Tortulotus'], max: 1, quoi: 'Tortue au lotus', cond: 'Tiens 3 jours d’affilée, en pompes ou en sport', desc: 'Il porte un étang sur son dos. Personne ne l’a jamais vu courir.', mots: ['J’arrive. J’arrive.', 'Attention à la fleur.'],
    voix: { debut: 'On y va. Doucement.', effort: ['Rien ne presse.', 'Un. Puis un autre.', 'Encore {r}. On a la journée.', 'Respire comme un étang.'], moitie: 'La moitié. Déjà ? Bien.', derniere: 'La dernière. Prends ton temps.', fini: 'Voilà. Arrivés ensemble.', rab: '{n} de plus. Quelle vitesse.', fete: 'La fleur s’est ouverte.', part: 'Encore {r}. Je n’ai pas bougé.' } },
  { id: 'fennec', noms: ['Fennétoile'], max: 1, quoi: 'Fennec des étoiles', cond: 'Fais une première sortie avec ta bande', desc: 'Il a décroché une étoile. Il te la prête, si tu fais attention.', mots: ['Tu as fait un vœu ?', 'J’entends tout, tu sais.'],
    voix: { debut: 'Fais un vœu, et c’est parti.', effort: ['Tu brilles.', 'J’entends ton cœur d’ici !', 'Encore {r}, je compte avec toi.', 'Plus haut que la lune !'], moitie: 'Mi-chemin vers la lune !', derniere: 'La dernière. Vise l’étoile.', fini: 'Celle-là, je l’accroche au ciel.', rab: '{n} de plus ? Pluie d’étoiles !', fete: 'Ce soir, tout le ciel te regarde.', part: 'Encore {r}. La nuit est longue.' } },
  { id: 'mouton', noms: ['Moutonnerre'], max: 1, quoi: 'Mouton d’orage', cond: 'Gagne 100 billes en tout', desc: 'Il râle, il gronde, et il vient quand même.', mots: ['Quoi ?', 'Touche pas la laine. Ça pique.'],
    voix: { debut: 'Bon. On s’y met ?', effort: ['Mouais. Pas mal.', 'Ça gronde, là.', 'Encore {r}. Je ne bêlerai pas deux fois.', 'Tu fais des étincelles. C’est ma laine.'], moitie: 'Moitié. Ne souris pas.', derniere: 'La dernière. Tonnerre !', fini: 'C’est fait. Je n’ai pas pleuré.', rab: '{n} de rab. Tu m’énerves. Bravo.', fete: 'D’accord. Là, je suis content.', part: 'Il en reste {r}. Je boude en attendant.' } },
  { id: 'chat', noms: ['Glachaton'], max: 1, quoi: 'Chaton de glace', cond: 'Bouge 7 jours en même temps qu’un ami', desc: 'Un cœur tendre dans un glaçon. À garder loin du soleil.', mots: ['Je ne fonds pas. Je transpire.', 'Caresse vite, ça gèle.'],
    voix: { debut: 'Glisse-toi dans la série.', effort: ['Frais, net, propre.', 'Tu chauffes, je goutte.', 'Encore {r}, avant que je fonde.', 'Doucement, ça glisse.'], moitie: 'Moitié. À moitié fondu, aussi.', derniere: 'La dernière, et on se refroidit.', fini: 'Miaou. C’est dans la glace.', rab: '{n} de plus ? J’en ai la queue qui goutte.', fete: 'Je fonds. Vraiment. Une serpillière ?', part: 'Encore {r}. Je reste au frais.' } },
  { id: 'cerbere', noms: ['Cerbraise'], max: 1, quoi: 'Chien à trois têtes', cond: 'Tiens 30 jours d’affilée, ou fais 3 sorties', desc: 'Trois têtes, un seul avis : tu peux en faire une de plus.', mots: ['Ouaf. Ouaf. Ouaf.', 'On n’est jamais seul, à trois.'],
    voix: { debut: 'Trois, deux, un… chacun son chiffre.', effort: ['Ça chauffe !', 'Six yeux sur toi. Continue.', 'Encore {r}. On a voté.', 'La tête de gauche est épatée.'], moitie: 'La moitié. On se partage le reste ?', derniere: 'La dernière. Tous ensemble !', fini: 'Fini ! Triple ouaf.', rab: '{n} de rab. Même celle du milieu applaudit.', fete: 'Trois têtes, un seul hurlement !', part: 'Encore {r}. On garde la porte.' } }
];
for (const p of PERSOS) p.nom = p.noms[0];
/* ce qu'il faut pour passer à la forme suivante : des billes gagnées avec elle, et pour la dernière, une sortie entre amis */
const FORMES = [null, { billes: 0 }, { billes: 60 }, { billes: 200, sorties: 1 }];
/* couleurs, comme des tenues : gagnées au total de billes, portées par n'importe quelle créature */
const COULEURS = [{ nom: 'Origine', pts: 0 }, { nom: 'Menthe', pts: 50 }, { nom: 'Rubis', pts: 250 }, { nom: 'Cosmos', pts: 1000 }];
/* chaque couleur tourne les teintes du dessin : [degrés, vivacité, clarté] */
const TEINTES = {};
/* les créatures peintes changent de pelage : seul le gris foncé du dessin prend la couleur (rouge, vert, bleu), le reste ne bouge pas. Images : persos/<id>-c<couleur>… (tests/images.cjs).
   Pour les autres, une seule famille de couleurs du dessin tourne (le lotus, les flammes, la laine…) : [teinte de, à, vivacité de, à, puis degrés, vivacité ×, clarté ×] */
const TOURNE = (z, l) => l.map(c => [...z, ...c]);
const PELAGES = { panda: [[34, 128, 104], [172, 44, 54], [98, 66, 168]],
  tortue: TOURNE([318, 372, .2, 1], [[-175, 1.05, 1], [14, 1.5, .88], [-78, .95, 1]]), fennec: TOURNE([14, 42, .06, .64], [[118, .75, 1], [-26, 1.25, .95], [228, .75, 1]]),
  cerbere: TOURNE([338, 418, .5, 1], [[135, .9, 1], [-38, 1, 1], [240, .85, 1]]), mouton: TOURNE([195, 262, .06, .5], [[-58, 1.7, 1.04], [135, 1.9, 1], [50, 1.9, 1.02]]), chat: TOURNE([165, 235, .03, 1], [[-42, 1.1, 1], [152, .9, 1], [68, .9, 1]]) };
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
