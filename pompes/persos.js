/* Mascottes du Défi Pompes : le catalogue et les images fixes (dossier persos/, dessinées par mascotte3d.js : node tests/images.cjs).
   Humeurs : '' (calme), joie, effort. La mascotte qui bouge est dans mascotte.js. */
const PERSOS = [
  { id: 'braise', nom: 'Braise', cond: 'Offert au départ', desc: 'Toujours chaud pour une série.' },
  { id: 'pepin', nom: 'Pépin', cond: '3 jours d\u2019affilée', desc: 'Petit, mais avec un sacré noyau.' },
  { id: 'bloc', nom: 'Bloc', cond: '7 jours d\u2019affilée', desc: 'La fonte, c\u2019est son truc.' },
  { id: 'patate', nom: 'Patate', cond: '100 pompes au total', desc: 'Une patate qui pousse.' },
  { id: 'nuage', nom: 'Nuage', cond: 'Toutes les pompes du jour en une seule fois', desc: 'Léger, mais il pousse fort.' },
  { id: 'bulle', nom: 'Bulle', cond: '500 pompes au total', desc: 'Elle ne lâche jamais.' },
  { id: 'glacon', nom: 'Glaçon', cond: '7 jours réussis à deux le même jour', desc: 'Garde la tête froide.' },
  { id: 'roi', nom: 'Le Roi', cond: '30 jours d\u2019affilée', desc: 'Le plus rare de tous.' }
];
/* couleurs, comme des tenues : gagnées au total de pompes, portées par n'importe quel perso */
const COULEURS = [{ nom: 'Origine', pts: 0, vue: '#ff5a1c,#ffd23c' }, { nom: 'Menthe', pts: 50, vue: '#1fcfa6,#ffd32a' }, { nom: 'Rubis', pts: 250, vue: '#ec1f3c,#ffcb2e' }, { nom: 'Cosmos', pts: 1000, vue: '#9a55ef,#4fdcff' }];
const persoImg = (id, h, t) => 'persos/' + id + (h === 'joie' || h === 'effort' ? '-' + h : '') + (t ? '-c' + t : '') + '.webp';
const persoSVG = (id, h, t) => '<img class="perso" src="' + persoImg(id, h, t) + '" alt="" width="280" height="280" draggable="false">';
