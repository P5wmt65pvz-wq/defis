/* Mascottes du Défi Pompes : le catalogue et les images fixes (dossier persos/, dessinées par mascotte3d.js : node tests/images.cjs).
   Humeurs : '' (calme), joie, effort. La mascotte qui bouge est dans mascotte.js. */
const PERSOS = [
  { id: 'braise', nom: 'Braise', cond: 'Offert au départ', desc: 'Toujours chaud pour une série.', mots: ['Je pète le feu !', 'Ça chauffe, là !'] },
  { id: 'pepin', nom: 'Pépin', cond: '3 jours d\u2019affilée', desc: 'Petit, mais avec un sacré noyau.', mots: ['Je suis mûr pour ta série !', 'Pas en toast, s’il te plaît.'] },
  { id: 'bloc', nom: 'Bloc', cond: '7 jours d\u2019affilée', desc: 'La fonte, c\u2019est son truc.', mots: ['Je pèse lourd dans ce défi.', 'Soulève-moi si tu peux !'] },
  { id: 'patate', nom: 'Patate', cond: '100 pompes au total', desc: 'Une patate qui pousse.', mots: ['J’ai la patate !', 'Ceinture noire de purée.'] },
  { id: 'nuage', nom: 'Nuage', cond: 'Toutes les pompes du jour en une seule fois', desc: 'Léger, mais il pousse fort.', mots: ['Je suis sur un petit nuage.', 'Attention, coup de foudre !'] },
  { id: 'bulle', nom: 'Bulle', cond: '500 pompes au total', desc: 'Elle ne lâche jamais.', mots: ['Au tapis, les pompes !', 'Round suivant !'] },
  { id: 'glacon', nom: 'Glaçon', cond: '7 jours réussis à deux le même jour', desc: 'Garde la tête froide.', mots: ['Tu me fais fondre.', 'Reste cool, respire.'] },
  { id: 'roi', nom: 'Le Roi', cond: '30 jours d\u2019affilée', desc: 'Le plus rare de tous.', mots: ['Incline-toi… et remonte. Ça compte !', 'La jungle te regarde.'] }
];
/* couleurs, comme des tenues : gagnées au total de pompes, portées par n'importe quel perso */
const COULEURS = [{ nom: 'Origine', pts: 0, vue: '#ff5a1c,#ffd23c' }, { nom: 'Menthe', pts: 50, vue: '#1fcfa6,#ffd32a' }, { nom: 'Rubis', pts: 250, vue: '#ec1f3c,#ffcb2e' }, { nom: 'Cosmos', pts: 1000, vue: '#9a55ef,#4fdcff' }];
const persoImg = (id, h, t) => 'persos/' + id + (h === 'joie' || h === 'effort' ? '-' + h : '') + (t ? '-c' + t : '') + '.webp';
const persoSVG = (id, h, t) => '<img class="perso" src="' + persoImg(id, h, t) + '" alt="" width="280" height="280" draggable="false">';
