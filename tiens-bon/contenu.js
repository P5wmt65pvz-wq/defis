/* Tout ce qui se lit : règles, défis, phrases, voix des personnages, rappels, conseils. Aucun calcul ici.
   Le ton (demande du 25/12/2026) : des phrases simples et posées, une idée à la fois, un conseil utile ou un fait. Ni maxime, ni ironie, ni reproche, ni argot. Voir LISEZ-MOI.md. */
const GROUPES = { laisse: 'J’évite', fais: 'Je fais', corps: 'Pour mon corps' };

/* id, nom, groupe, pictogramme, couleur, fois par semaine (7 = tous les jours), précision */
const REGLES = [
  ['soda', 'Pas de soda', 'laisse', 'pint-glass', '#7CC7F2', 7],
  ['table', 'Pas de téléphone à table', 'laisse', 'device-mobile-slash', '#7FE0D6', 7],
  ['ecran', 'Pas d’écran au lit', 'laisse', 'eye-slash', '#C9B8FF', 7],
  ['sport', 'Sport', 'fais', 'barbell', '#FF8F6E', 3],
  ['lire', '10 pages de lecture', 'fais', 'book-open', '#FFB86B', 7],
  ['dehors', '20 minutes dehors', 'fais', 'sun', '#FFD84D', 7],
  ['merci', 'Noter un bon moment', 'fais', 'heart', '#FF9EC4', 7, 'Une phrase suffit'],
  ['pas', '10 000 pas', 'corps', 'person-simple-walk', '#9BE3A8', 7],
  ['dodo', '8 heures de sommeil', 'corps', 'moon-stars', '#C9B8FF', 7, 'La nuit dernière'],
  /* les neuf premières sont proposées d’office ; les suivantes sont dans « Ajouter une règle » */
  ['reseaux', 'Une heure de réseaux au maximum', 'laisse', 'clock', '#FFC928', 7],
  ['fastfood', 'Pas de fast-food', 'laisse', 'hamburger', '#FFA173', 7],
  ['clope', 'Pas de cigarette ni de puff', 'laisse', 'cigarette-slash', '#FF8F6E', 7],
  ['alcool', 'Pas d’alcool', 'laisse', 'wine', '#FF9EC4', 7],
  ['raler', 'Ne pas râler', 'laisse', 'speaker-simple-slash', '#C9B8FF', 7],
  ['achat', 'Pas d’achat inutile', 'laisse', 'shopping-bag', '#8FE3C0', 7],
  ['jeux', 'Pas de jeux avant d’avoir travaillé', 'laisse', 'game-controller', '#7CC7F2', 7],
  ['episode', 'Un seul épisode par soir', 'laisse', 'television', '#C9B8FF', 7],
  ['reviser', '30 minutes de révisions', 'fais', 'student', '#7CC7F2', 5],
  ['projet', 'Avancer sur mon projet', 'fais', 'target', '#8FE3C0', 5],
  ['ranger', '10 minutes de rangement', 'fais', 'broom', '#9BE3A8', 7],
  ['courir', 'Courir', 'fais', 'person-simple-run', '#FFA173', 2],
  ['velo', 'Vélo', 'fais', 'bicycle', '#7FE0D6', 2],
  ['nager', 'Nager', 'fais', 'person-simple-swim', '#7CC7F2', 1],
  ['anglais', '10 mots d’anglais', 'fais', 'translate', '#7FE0D6', 7],
  ['musique', 'Jouer de la musique', 'fais', 'music-notes', '#C9B8FF', 5],
  ['dessin', 'Dessiner', 'fais', 'paint-brush', '#FF9EC4', 3],
  ['cuisine', 'Cuisiner moi-même', 'fais', 'cooking-pot', '#FFC928', 3],
  ['appel', 'Appeler un proche', 'fais', 'phone-call', '#FF9EC4', 1],
  ['service', 'Rendre un service', 'fais', 'hand-heart', '#FFB86B', 2],
  ['cote', 'Mettre de l’argent de côté', 'fais', 'piggy-bank', '#9BE3A8', 1],
  ['chien', 'Sortir le chien', 'fais', 'dog', '#FFD84D', 7],
  ['eau', 'Boire assez d’eau', 'corps', 'waves', '#7CC7F2', 7],
  ['couche', 'Au lit avant 23 h', 'corps', 'bed', '#C9B8FF', 7, 'Hier soir'],
  ['etirer', '5 minutes d’étirements', 'corps', 'person-simple-tai-chi', '#7FE0D6', 7],
  ['calme', '5 minutes au calme', 'corps', 'leaf', '#8FE3C0', 7],
  ['froid', 'Finir la douche à l’eau froide', 'corps', 'shower', '#7FE0D6', 7],
  ['fruits', 'Cinq fruits et légumes', 'corps', 'orange', '#FFA173', 7],
  ['matin', 'Un vrai petit-déjeuner', 'corps', 'coffee', '#FFC928', 7],
  ['dents', 'Me brosser les dents matin et soir', 'corps', 'tooth', '#9BE3A8', 7]
].map(([id, n, g, p, c, f, s]) => ({ id, n, g, p, c, f, s: s || '' }));
const DEPART = REGLES.slice(0, 9).map(r => r.id);
/* des listes toutes prêtes, selon ce qu’on veut améliorer : on garde, on retire, on ajoute ensuite. id, titre, ce qu’on y trouve, dessin, couleur, règles */
const PROGRAMMES = [
  ['tout', 'Un peu de tout', 'Écrans, sport, sommeil et lecture.', 'jar', '#FF8F6E', DEPART],
  ['forme', 'Être en forme', 'Bouger, dormir et bien manger.', 'barbell', '#FFA98F', ['sport', 'pas', 'dodo', 'etirer', 'soda', 'fruits', 'eau']],
  ['muscu', 'Me mettre à la musculation', 'Des séances régulières et du vrai repos.', 'hand-fist', '#FFB86B', ['sport', 'etirer', 'dodo', 'matin', 'fruits', 'eau']],
  ['course', 'Me mettre à courir', 'Deux sorties par semaine, et de quoi récupérer.', 'person-simple-run', '#FFA173', ['courir', 'etirer', 'dehors', 'dodo', 'eau', 'fruits']],
  ['etudes', 'Mieux travailler', 'Révisions, lecture et moins de téléphone.', 'student', '#7CC7F2', ['reviser', 'lire', 'table', 'jeux', 'couche', 'dehors']],
  ['ecrans', 'Passer moins de temps sur les écrans', 'Des moments sans téléphone, et de quoi les remplir.', 'device-mobile-slash', '#7FE0D6', ['table', 'ecran', 'episode', 'dehors', 'lire', 'appel']],
  ['sommeil', 'Mieux dormir', 'Des soirées plus calmes et des nuits plus longues.', 'moon-stars', '#C9B8FF', ['couche', 'ecran', 'dodo', 'calme', 'lire', 'dehors']],
  ['calme', 'Me sentir plus calme', 'Un peu d’air, de calme et de temps pour toi.', 'leaf', '#9BE3A8', ['calme', 'dehors', 'merci', 'appel', 'ecran', 'etirer']]
].map(([id, n, d, p, c, r]) => ({ id, n, d, p, c, r }));
const COULEURS = ['#FF8F6E', '#FFA173', '#FFB86B', '#FFC928', '#9BE3A8', '#8FE3C0', '#7FE0D6', '#7CC7F2', '#C9B8FF', '#FF9EC4'];

/* ---------- écrire sa propre règle ---------- */
/* des exemples à toucher, selon ce qu’on veut changer ; aucun n’est déjà dans REGLES */
const EXEMPLES = {
  laisse: ['Pas de sucreries', 'Pas de grignotage', 'Pas de téléphone au réveil', 'Pas de vidéos courtes', 'Ne pas remettre à demain'],
  fais: ['Faire mon lit', 'Jouer de la guitare', 'Écrire cinq lignes', 'Préparer mon sac la veille', 'Faire mes devoirs avant 18 h'],
  corps: ['Boire un verre d’eau au réveil', 'Prendre les escaliers', 'Me coucher avant 22 h 30', 'Manger un fruit', 'Marcher 15 minutes']
};
/* les dessins au choix, avec leur nom. famille : [couleur, « pictogramme Nom »…] */
const DESSINS = {
  'Sport': ['#FF8F6E', 'barbell Haltère', 'person-simple-run Course', 'person-simple-walk Marche', 'bicycle Vélo', 'person-simple-swim Natation', 'person-simple-hike Randonnée', 'person-simple-tai-chi Étirements', 'soccer-ball Football', 'basketball Basket', 'volleyball Volley', 'tennis-ball Tennis', 'ping-pong Ping-pong', 'boxing-glove Boxe', 'hand-fist Force', 'steps Escaliers', 'sneaker Chaussure'],
  'École et travail': ['#7CC7F2', 'student Études', 'book-open Lecture', 'notebook Cahier', 'pencil-line Écriture', 'calculator Calcul', 'translate Langues', 'exam Devoirs', 'graduation-cap Diplôme', 'laptop Ordinateur', 'code Code', 'backpack Sac', 'target Objectif'],
  'Loisirs': ['#C9B8FF', 'music-notes Musique', 'guitar Guitare', 'piano-keys Piano', 'microphone-stage Chant', 'headphones Écoute', 'paint-brush Dessin', 'camera Photo', 'film-slate Cinéma', 'puzzle-piece Puzzle', 'dice-five Jeux', 'scissors Atelier', 'game-controller Console'],
  'Maison': ['#9BE3A8', 'house Maison', 'broom Ménage', 'bed Lit', 'washing-machine Linge', 't-shirt Habits', 'cooking-pot Cuisine', 'shopping-bag Courses', 'recycle Tri', 'dog Chien', 'cat Chat', 'potted-plant Plantes', 'piggy-bank Argent'],
  'Santé': ['#7FE0D6', 'drop Eau', 'orange Fruit', 'carrot Légumes', 'coffee Matin', 'moon-stars Sommeil', 'tooth Dents', 'shower Douche', 'hand-soap Soin', 'pill Traitement', 'heartbeat Forme', 'leaf Calme', 'sun Dehors'],
  'À éviter': ['#FFA173', 'prohibit Interdit', 'pint-glass Soda', 'hamburger Burger', 'cookie Sucre', 'popcorn Grignotage', 'wine Alcool', 'cigarette-slash Tabac', 'device-mobile-slash Téléphone', 'eye-slash Écran', 'television Télé', 'speaker-simple-slash Silence', 'hourglass Retard'],
  'Les autres et moi': ['#FF9EC4', 'phone-call Appel', 'chats Discussion', 'hand-heart Aide', 'users Famille', 'smiley Sourire', 'smiley-angry Colère', 'hands-praying Prière', 'heart Cœur', 'brain Réflexion', 'lightbulb Idée', 'clock Heure', 'star Étoile']
};
/* les mots d’une règle donnent son dessin : [mots sans accent, dessin, fois par semaine proposées, dessin si c’est une règle à éviter].
   Le mot placé le plus tôt dans la phrase l’emporte ; à égalité, le plus long. */
const MOTS = [
  ['cigarettes?|clopes?|fumer|tabac|puffs?|vapoter|vape|nicotine', 'cigarette-slash'],
  ['alcool|bieres?|vin|aperos?|aperitifs?|cocktails?', 'wine'],
  ['sodas?|coca|boissons? (?:sucrees?|energisantes?)|limonade|sirop', 'pint-glass'],
  ['fast.?food|burgers?|kebabs?|tacos|frites|pizzas?', 'hamburger'],
  ['sucre|sucreries?|bonbons?|gateaux?|desserts?|chocolat|biscuits?|glaces?|friandises?', 'cookie'],
  ['grignot\\w*|chips|pop.?corn', 'popcorn'],
  ['reseaux|tiktok|insta\\w*|snap\\w*|scroll\\w*|shorts|reels|notifications?|videos? courtes?', 'device-mobile-slash'],
  ['telephones?|portables?', 'phone-call', 7, 'device-mobile-slash'],
  ['ecrans?', 'laptop', 7, 'eye-slash'],
  ['tele|television|series?|episodes?|netflix', 'television'],
  ['jeux? videos?|console|gaming|manette', 'game-controller'],
  ['achats?|shopping|depens\\w*|(?:faire )?(?:les|mes|des) courses', 'shopping-bag', 1],
  ['gros mots?|insult\\w*|raler|me plaindre|critiquer|bruit|mentir', 'speaker-simple-slash'],
  ['m.?enerver|enervement|colere|crier|disput\\w*', 'smiley-angry'],
  ['remettre a|repousser|trainer|procrastin\\w*|(?:en )?retards?', 'hourglass'],
  ['muscu\\w*|halteres?|salle|gym|sports?|entrainements?|m.?entrainer|fitness|seances?', 'barbell', 3],
  ['pompes|abdos|gainage|squats?|tractions?', 'hand-fist'],
  ['courir|course|footing|jogging|running', 'person-simple-run', 2],
  ['bouger|march\\w+|\\d[\\d ]* pas|balades?|promen\\w*|me balader', 'person-simple-walk'],
  ['velo|vtt|cyclisme', 'bicycle', 2],
  ['nager|natation|piscine', 'person-simple-swim', 1],
  ['rando\\w*|montagne|escalade', 'person-simple-hike', 1],
  ['etirements?|m.?etirer|stretching|yoga|pilates|souplesse|posture|(?:me )?tenir droite?', 'person-simple-tai-chi'],
  ['foot|football|futsal', 'soccer-ball', 2],
  ['basket', 'basketball', 2],
  ['volley\\w*|hand|handball|rugby', 'volleyball', 2],
  ['ping.?pong|tennis de table', 'ping-pong', 1],
  ['tennis|padel|badminton', 'tennis-ball', 1],
  ['boxe|karate|judo|mma|arts martiaux|lutte', 'boxing-glove', 2],
  ['(?:prendre )?les? escaliers?', 'steps'],
  ['danse\\w*', 'music-notes', 2],
  ['anglais|espagnol|allemand|italien|japonais|coreen|chinois|arabe|langues?|vocabulaire', 'translate'],
  ['math\\w*|calcul|physique|chimie|comptes', 'calculator', 5],
  ['(?:faire )?(?:mes |les |des )?(?:devoirs?|exercices?|exos?)', 'exam', 5],
  ['revis\\w*|cours(?! d)|etudier|etudes|apprendre|lecons?|fiches?|travailler', 'student', 5],
  ['bac|brevet|examens?|concours|permis|code de la route', 'graduation-cap', 5],
  ['lire|lecture|livres?|romans?|bd|mangas?|pages?', 'book-open'],
  ['ecrire|ecriture|journal|poemes?', 'pencil-line'],
  ['agenda|planning|planifier|organis\\w*|cahier|noter', 'notebook'],
  ['coder|codage|programm\\w*|python|javascript', 'code', 5],
  ['ordinateur|ordi|mails?|montage', 'laptop', 5],
  ['(?:preparer )?(?:mon |le )?(?:sac|cartable)', 'backpack', 5],
  ['projets?|objectifs?|entreprise|avancer', 'target', 5],
  ['(?:cours de )?(?:guitare|ukulele|basse)', 'guitar', 5],
  ['(?:cours de )?(?:piano|synthe)', 'piano-keys', 5],
  ['chant|chanter|chorale|rapper', 'microphone-stage', 3],
  ['(?:cours de )?(?:musique|violon|batterie|flute|saxo\\w*|trompette|solfege|instrument)', 'music-notes', 5],
  ['podcasts?|ecouter', 'headphones'],
  ['dessin\\w*|peindre|peinture|croquis|aquarelle', 'paint-brush', 3],
  ['photos?|photographier', 'camera'],
  ['films?|cinema|videos?', 'film-slate', 1, 'television'],
  ['puzzles?|sudoku|mots croises|echecs|enigmes?', 'puzzle-piece'],
  ['jeux?(?: de societe)?|cartes|jouer avec', 'dice-five', 1, 'game-controller'],
  ['couture|coudre|tricot\\w*|brico\\w*|fabriquer|maquettes?|broderie', 'scissors', 1],
  ['(?:faire )?(?:mon|le) lit', 'bed'],
  ['ranger|rangement|menage|nettoy\\w*|aspirateur|balai|poussiere|vaisselle|chambre|bureau', 'broom'],
  ['linge|lessive|repasser|repassage', 'washing-machine', 1],
  ['habits?|vetements?|tenue', 't-shirt'],
  ['cuisin\\w*|recettes?|repas|diner|dejeuner|plats?', 'cooking-pot', 3],
  ['(?:sortir |descendre )?(?:les |la )?poubelles?|tri|trier|recycl\\w*|compost', 'recycle', 2],
  ['(?:promener |sortir )?(?:le |mon |ma )?chien(?:ne)?', 'dog'],
  ['(?:nourrir |soigner )?(?:le |mon )?(?:chat|chaton)|litiere', 'cat'],
  ['(?:arroser )?(?:les |mes )?plantes?|arros\\w*|jardin\\w*|potager|fleurs?', 'potted-plant', 2],
  ['argent|econom\\w*|epargn\\w*|(?:mettre )?de cote|budget', 'piggy-bank', 1],
  ['douches?|bain|me laver', 'shower'],
  ['(?:boire )?(?:\\w+ verres? )?d.?eau|eau|boire|m.?hydrater|gourde|litres?', 'drop'],
  ['legumes?|salade|soupe', 'carrot'],
  ['fruits?|pomme|(?:mieux )?manger|equilibr\\w*', 'orange'],
  ['petit.?dej\\w*|cafe|the|tisane|matin', 'coffee'],
  ['dormir|sommeil|(?:me )?coucher|au lit|nuits?|sieste', 'moon-stars'],
  ['(?:me )?lever|reveil', 'sun'],
  ['(?:me )?brosser|dents?|dentifrice', 'tooth'],
  ['creme|peau|visage|mains|ongles|cheveux|skincare', 'hand-soap'],
  ['medicaments?|traitement|cachets?|vitamines?|pilule', 'pill'],
  ['respir\\w*|medit\\w*|calme|pauses?|detente|me detendre|relax\\w*', 'leaf'],
  ['dehors|soleil|air|sortir|nature|parc', 'sun'],
  ['appel\\w*|telephoner', 'phone-call', 1],
  ['messages?|parler|discut\\w*|amie?s?|voir', 'chats', 1],
  ['aider|services?|benevol\\w*|gentil\\w*|compliments?', 'hand-heart', 2],
  ['famille|parents?|mere|pere|maman|papa|mamie|papi|grands?.parents|freres?|soeurs?', 'users', 1],
  ['souri\\w*|rire|humeur|positi\\w*|gratitude|remerci\\w*|merci', 'smiley'],
  ['prier|prieres?|mosquee|eglise|messe', 'hands-praying'],
  ['idees?|creer|invent\\w*|imaginer', 'lightbulb'],
  ['reflechir|memoire|concentr\\w*', 'brain'],
  ['a l.?heure|ponctuel\\w*|minuteur', 'clock']
];

const MODES = {
  fond: { n: 'À fond', p: 'flame', d: 'Toutes tes règles dès le premier jour. Il faut toutes les valider pour réussir la journée.' },
  pas: { n: 'Pas à pas', p: 'path', d: 'Tu commences avec trois règles, puis tu en ajoutes une tous les deux jours.' },
  doux: { n: 'En douceur', p: 'leaf', d: 'Toutes tes règles dès le premier jour. Sept sur dix suffisent pour réussir la journée.' }
};

/* les défis de 30 jours. n : titre ; q : par jour ; m : au bout des 30 jours ; d : la phrase ; z : ce que ça travaille ; c : couleur ; g : la silhouette (gestes.js, gestes-plus.js) et t : le moment du geste où elle s’arrête sur les cartes ;
   e : trois conseils ; f : la version plus facile (l : ce qui change, en deux mots, puis ce qui remplace le reste) ; w : la précaution. Sources des conseils dans LISEZ-MOI.md. */
const DOULEUR = 'Si tu ressens une douleur, arrête-toi.', DEFIS = [
  { id: 'gainage', n: 'Gainage', q: '1 minute', m: '30 minutes', d: 'Une minute par jour en appui sur les avant-bras.', z: 'Ventre et dos', c: '#FFB86B', g: 'planche', t: 0, w: DOULEUR,
    e: ['Place les coudes juste sous les épaules.', 'Contracte le ventre et garde le corps bien droit.', 'Si ton dos se creuse, fais une pause, puis reprends.'], f: { l: 'genoux posés', d: 'Pose les genoux au sol et garde le dos droit.', g: 'planche_f' } },
  { id: 'chaise', n: 'La chaise', q: '1 minute', m: '30 minutes', d: 'Une minute par jour, le dos contre un mur.', z: 'Cuisses', c: '#FFC928', g: 'chaise', t: 0, w: DOULEUR,
    e: ['Colle ton dos au mur, les pieds écartés à la largeur des épaules.', 'Descends jusqu’à avoir les cuisses à l’horizontale, les genoux au-dessus des chevilles.', 'Respire normalement, sans bloquer ton souffle.'], f: { l: 'moins bas', d: 'Arrête-toi plus haut, sans aller jusqu’à l’horizontale.', g: 'chaise_f' } },
  { id: 'pompes', n: '50 pompes', q: '50 pompes', m: '1 500 pompes', d: 'En une seule fois ou réparties dans la journée.', z: 'Poitrine, épaules et bras', c: '#FF8F6E', g: 'pompes', t: .25, w: DOULEUR,
    e: ['Fais-les en plusieurs fois : 5 séries de 10 pour commencer.', 'Garde le corps bien droit et les coudes près du corps.', 'Descends jusqu’à frôler le sol, puis pousse.'], f: { l: 'genoux posés', d: 'Pose les genoux au sol. Tu peux aussi les faire debout, contre un mur.', g: 'pompes_f' } },
  { id: 'squats', n: '30 squats', q: '30 squats', m: '900 squats', d: 'Descends comme pour t’asseoir, puis remonte.', z: 'Cuisses et fessiers', c: '#FF9EC4', g: 'squats', t: .55, w: DOULEUR,
    e: ['Place les pieds à la largeur des épaules.', 'Descends le dos droit, les talons bien posés au sol.', 'Remonte en poussant dans les talons.'], f: { l: 'avec une chaise', d: 'Assieds-toi un instant sur une chaise, puis relève-toi.', g: 'squats_f' } },
  { id: 'burpees', n: '10 burpees', q: '10 burpees', m: '300 burpees', d: 'Accroupis-toi, passe en planche, reviens et saute.', z: 'Tout le corps', c: '#FFD84D', g: 'burpees', t: .75, w: DOULEUR,
    e: ['Accroupis-toi et pose les mains au sol.', 'Envoie les pieds en arrière, jusqu’à la planche.', 'Ramène les pieds, puis saute les bras en l’air.'], f: { l: 'sans saut', d: 'Recule un pied après l’autre et remonte sans sauter. C’est aussi moins bruyant.', g: 'burpees_f', t: .4 } },
  { id: 'lateral', n: 'Gainage de côté', q: '30 secondes par côté', j: '2 × 30 s', m: '30 minutes', d: 'Trente secondes par côté, le bassin levé.', z: 'Côtés du ventre', c: '#FF8F6E', g: 'cote', t: 0, w: DOULEUR,
    e: ['Place le coude juste sous l’épaule.', 'Lève le bassin pour former une ligne droite.', 'Tiens 30 secondes, puis change de côté.'], f: { l: 'genoux posés', d: 'Plie les jambes et garde le genou du bas au sol.', g: 'cote_f' } },
  { id: 'tractions', n: '10 tractions', q: '10 tractions', m: '300 tractions', d: 'Tire sur la barre jusqu’à passer le menton au-dessus.', z: 'Dos et bras', c: '#7FE0D6', g: 'tractions', t: .5, w: DOULEUR,
    e: ['Place les mains un peu plus écartées que les épaules.', 'Monte jusqu’à passer le menton au-dessus de la barre.', 'Redescends lentement, sans te laisser tomber.'], f: { l: 'avec un appui', d: 'Garde les pieds sur une chaise, ou passe un élastique sous les genoux.', g: 'tractions_f' } },
  { id: 'dips', n: '20 dips', q: '20 dips', m: '600 dips', d: 'Au bord d’une chaise stable ou d’un banc.', z: 'Arrière des bras', c: '#C9B8FF', g: 'dips_t', t: .55, w: DOULEUR,
    e: ['Cale la chaise contre un mur et pose les mains au bord.', 'Plie les coudes vers l’arrière, jusqu’à l’angle droit, pas plus bas.', 'Remonte en gardant les épaules basses.'], f: { l: 'genoux pliés', d: 'Plie les genoux et rapproche les pieds de la chaise.', g: 'dips' } },
  { id: 'marche', n: '10 000 pas', q: '10 000 pas', m: '300 000 pas', d: 'Prends les escaliers et descends un arrêt plus tôt.', z: 'Souffle et jambes', c: '#9BE3A8', g: 'balade', t: 0, w: '',
    e: ['Prends les escaliers au lieu de l’ascenseur.', 'Descends un arrêt plus tôt et finis à pied.', 'Fais un tour dehors après le repas.'], f: { n: '6 000 pas', q: '6 000 pas', m: '180 000 pas', d: 'Commence par 6 000 pas, puis augmente quand c’est devenu facile.' } },
  { id: 'course', n: '15 minutes de course', q: '15 minutes', m: '7 heures 30', d: 'À une allure où tu peux encore parler.', z: 'Souffle et jambes', c: '#FFA173', g: 'course', t: .25, w: DOULEUR,
    e: ['Commence par deux minutes de marche.', 'Cours à une allure où tu peux encore parler.', 'Si tu manques de souffle, marche un moment, puis reprends.'], f: { l: 'en marchant une minute sur deux', d: 'Alterne une minute de course et une minute de marche.', g: 'course_f' } },
  { id: 'douche', n: 'Douche froide', q: '30 secondes', m: '15 minutes', d: 'Trente secondes d’eau froide, à la fin de ta douche.', z: 'Habitude du jour', c: '#7CC7F2', g: 'douche', t: 0, w: 'Évite ce défi si tu as un problème au cœur ou de la fièvre.',
    e: ['Commence ta douche à l’eau tiède.', 'Baisse la température peu à peu, à la fin.', 'Respire lentement, et arrête si tu ne te sens pas bien.'], f: { q: '15 secondes', m: '7 minutes 30', d: 'Commence par 15 secondes, puis allonge quand tu te sens à l’aise.' } },
  { id: 'sommeil', n: '8 heures de sommeil', q: '8 heures', m: '240 heures', d: 'Choisis l’heure du coucher d’après celle du réveil.', z: 'Repos', c: '#C9B8FF', g: 'sommeil', t: .3, w: '',
    e: ['Compte 8 heures en arrière à partir de ton réveil : c’est l’heure du coucher.', 'Laisse ton téléphone dans une autre pièce.', 'Couche-toi à la même heure, le week-end aussi.'] }
];

/* une phrase par jour, du 1er au 90e. Celles marquées d’un ~ sont vraies n’importe quel jour : elles resservent après le 90e, ou sans parcours. */
const PHRASES_JOUR = `C’est ton premier jour. Commence par la règle la plus facile.
Deuxième jour. Ta nouvelle liste est prête.
~Choisis un moment fixe dans la journée pour chaque règle.
~Prépare tes affaires ce soir, ce sera plus simple demain.
Une règle est trop difficile ? Tu peux la modifier à tout moment.
Demain, tu termineras ta première semaine.
Une semaine déjà. Regarde ce que tu as mis dans ton bocal.
La deuxième semaine commence. Garde les mêmes horaires.
~Laisse ton téléphone dans une autre pièce pendant que tu travailles.
Dixième jour. Qu’est-ce qui t’aide le plus ?
~Fais une règle avant le dîner, il t’en restera moins le soir.
~Même un petit effort compte.
~Tu manques de temps ? Commence par cinq minutes.
Deux semaines. Quelle règle te demande encore le plus d’effort ?
~Prévois une solution pour les jours de pluie.
~Valide chaque règle dès qu’elle est faite, pour ne pas l’oublier.
~L’envie vient souvent une fois qu’on a commencé.
~Range ton bureau avant de te mettre au travail.
~Essaie de te coucher un peu plus tôt ce soir.
Vingtième jour. Raconte à quelqu’un où tu en es.
Trois semaines. Tu commences à trouver ton rythme.
~Quoi qu’il se soit passé hier, une nouvelle journée commence.
~Commence par la règle la plus difficile, la suite te semblera plus simple.
~Tu fais tout cela pour toi. Avance à ton rythme.
~Dix minutes de marche, c’est déjà bien.
~Tout le monde a des jours sans motivation.
~Si tu manques un jour, reprends simplement le lendemain.
Quatre semaines. Retourne voir ton premier bocal.
Demain, un tiers du parcours sera fait.
Trentième jour. Un tiers du parcours est fait.
Deuxième tiers du parcours. Garde les habitudes qui marchent.
~Bois un verre d’eau avant de commencer.
~Mets une musique que tu aimes pour te lancer.
~Sors au moins dix minutes aujourd’hui.
Cinq semaines. Tu as commencé il y a plus d’un mois.
~Aujourd’hui, fais ta liste, sans chercher à en faire plus.
~Pas envie aujourd’hui ? Choisis une seule règle et commence par elle.
~Associe une règle à un moment qui revient chaque jour, comme le petit-déjeuner.
~Fais une pause, respire, puis reprends ta liste.
Quarante jours. Certaines règles te semblent peut-être plus faciles.
Regarde ton parcours : on y voit tes progrès depuis le début.
Six semaines. Accorde-toi un moment qui te fait plaisir.
~Une règle après l’autre, sans te presser.
Demain, tu seras à la moitié du parcours.
Quarante-cinquième jour. Tu es à la moitié du parcours.
La deuxième moitié commence aujourd’hui.
~Envoie un message d’encouragement à un ami.
~Fais simple aujourd’hui.
Sept semaines. À quel moment de la journée est-ce le plus facile ?
Cinquantième jour. Parles-en à quelqu’un qui t’encourage.
~Certains jours sont plus difficiles que d’autres, c’est normal.
~Occupe-toi seulement de la journée d’aujourd’hui.
~Ce soir, laisse ton téléphone loin du lit.
Montre ton parcours à quelqu’un qui compte pour toi.
Fais le point : quelle règle est devenue facile ?
Huit semaines, presque deux mois.
~Si tu sens de la fatigue, accorde-toi une vraie nuit de repos.
~Commence un peu plus tôt que d’habitude, ta soirée sera libre.
Demain, les deux tiers du parcours seront faits.
Soixantième jour. Il te reste un tiers du parcours.
Il te reste trente jours, celui-ci compris.
Pense à ta première semaine. Qu’est-ce qui a changé ?
Neuf semaines. Garde le même rythme.
~Garde les mêmes horaires d’un jour à l’autre, c’est plus facile.
~Une journée manquée n’efface pas les autres.
Il faut en moyenne 66 jours pour prendre une habitude, selon une étude de Londres. Chacun avance à son rythme.
~Même le soir, il est encore temps de valider une règle.
~Rends service à quelqu’un aujourd’hui.
N’ajoute rien de plus : ta liste est bien comme elle est.
Dix semaines. Tous tes bocaux sont dans ton parcours.
Si la motivation baisse, relis ce que tu as signé le premier jour.
~Fais une règle pour le plaisir, sans penser au résultat.
Garde un souvenir d’aujourd’hui avec la photo du jour.
Encore seize jours après celui-ci.
Encore quinze jours. Tu en as déjà passé soixante-quinze.
~Un jour après l’autre, tu avances.
Onze semaines. Quelles règles voudras-tu garder ensuite ?
~Prépare la journée de demain dès ce soir.
Garde ton rythme jusqu’au bout.
Quatre-vingtième jour. La dernière dizaine commence demain.
Il te reste dix jours, celui-ci compris.
Tu approches de la fin du parcours.
Encore une semaine après aujourd’hui.
Douze semaines. Tu peux commencer à penser à la suite.
Encore cinq jours après celui-ci.
Compare ton premier bocal et celui de cette semaine.
Encore trois jours après celui-ci.
Encore deux jours. Fais-les comme les autres.
Demain, c’est le dernier jour. Tu y es presque.
C’est le dernier jour du parcours. Bravo à toi.`.split('\n'), PHRASES = PHRASES_JOUR.map(l => l.replace(/^~/, '')), PHRASES_LIBRES = PHRASES_JOUR.filter(l => l[0] === '~').map(l => l.slice(1));
/* la phrase du jour n d’un parcours de d jours (0 : sans fin). Ce qui se compte depuis la fin suit la vraie fin ; une phrase qui ne serait plus vraie est remplacée par une phrase sans date, prise au moins quinze jours plus loin. */
const DE_LA_FIN = /tiers|moitié|^Il te reste (?:trente|dix) jours|^Encore |jusqu’au bout|dizaine commence|fin du parcours|penser à la suite|garder ensuite|dernier jour/;
function phraseDuJour(n, d = 90) {
  if (d === 90) return PHRASES[n - 1]; const r = d - n, m = n - d / 2;
  if (d) { if (r < 10 && r !== 6) return PHRASES[89 - r]; if (!m) return 'Tu es à la moitié du parcours.'; if (m === -1 || m === 1) return PHRASES[44 + m] }
  const p = PHRASES[n - 1]; if (!DE_LA_FIN.test(p)) return p; const L = PHRASES_JOUR.filter((l, i) => l[0] === '~' && Math.abs(i + 1 - n) > 14); return L[n * 7 % L.length].slice(1);
}

/* les messages du rappel du soir, écrits par le téléphone : directs ou doux, toujours respectueux */
const RAPPELS = {
  direct: `Valide tes règles du jour.
Regarde ce qu’il te reste à faire.
Fais le point sur ta journée.
Termine ta liste avant de dormir.
Commence par la règle la plus courte.
Une règle maintenant, une autre ensuite.
Ouvre ta liste et valide ce qui est fait.
Cinq minutes suffisent pour une règle de plus.
Ta journée compte jusqu’à 3 heures du matin.
Valide ta journée, puis pose ton téléphone.
C’est le moment de finir ta liste.
Où en est ta liste ?
Vérifie ta liste avant d’aller au lit.
Encore un effort pour ce soir.
Fais d’abord la règle la plus difficile.
Tu as signé ton engagement. Continue ce soir.
As-tu validé ta journée ?
Prépare aussi la journée de demain.
Prends dix minutes pour finir ta liste.
Il est encore temps de réussir ta journée.
Réussis ta journée pour garder ta série.
Valide ta journée, puis repose-toi.
Reprends ta liste là où tu l’as laissée.
Un dernier regard à ta liste.
Il te reste des règles ? Commence maintenant.`.split('\n'),
  doux: `C’est le moment de faire le point sur ta journée.
Qu’as-tu fait aujourd’hui ? Pense à le valider.
Prends deux minutes pour regarder ta liste.
Ta liste t’attend pour ce soir.
Pense à valider tes règles avant de dormir.
Comment s’est passée ta journée ?
Il te reste peut-être une règle facile.
Une seule règle validée, c’est déjà bien.
Journée chargée ? Valide simplement ce qui est fait.
Tu en as peut-être fait plus que tu ne le penses.
La journée se termine. Pense à ton bocal.
Bonsoir. Ta liste est prête.
Un petit point avant d’aller dormir ?
Ce que tu as fait aujourd’hui compte. Pense à le valider.
Il est encore temps pour une dernière règle.
Prends un moment pour toi et regarde ta liste.
Quelle règle as-tu préférée aujourd’hui ?
La journée a été difficile ? Tu pourras reprendre demain.
Valide tes règles maintenant, ta soirée sera libre.
Et si tu préparais tes affaires pour demain ?
Viens voir où en est ton bocal de la semaine.
Bonne soirée. Pense à ta liste avant de dormir.
Où en es-tu aujourd’hui ?
Deux minutes suffisent pour valider ta journée.
Bravo pour tes efforts. Pense à les valider.`.split('\n')
};

/* conseils selon la date (mois-jour) : un pour la période */
const CONSEILS = [
  ['12-20', '12-26', 'gift', 'Les fêtes', 'Pendant les fêtes, garde une ou deux règles faciles à suivre partout.'],
  ['12-27', '12-31', 'clock', 'Entre deux fêtes', 'Les horaires changent. Choisis un moment fixe pour tes règles, par exemple après le petit-déjeuner.'],
  ['01-01', '01-03', 'sparkle', 'Début d’année', 'Si la nuit a été courte, commence par les règles faciles et couche-toi tôt.'],
  ['01-04', '01-12', 'alarm', 'La reprise', 'Prépare tes affaires la veille pour gagner du temps le matin.'],
  ['01-13', '02-05', 'sun', 'Les jours courts', 'Il fait nuit tôt. Sors plutôt le midi pour profiter de la lumière.'],
  ['02-06', '03-08', 'snowflake', 'Les vacances d’hiver', 'En vacances, essaie de te lever à peu près à la même heure que d’habitude.'],
  ['03-09', '03-31', 'sun', 'Les jours rallongent', 'Il fait jour plus longtemps. Profites-en pour sortir en fin de journée.'],
  ['04-01', '04-30', 'plant', 'Le printemps', 'Les beaux jours reviennent. Fais une de tes règles dehors quand c’est possible.'],
  ['05-01', '06-20', 'student', 'Les examens approchent', 'Révise par petites séances, avec ton téléphone dans une autre pièce.'],
  ['06-21', '08-31', 'sun', 'Il fait chaud', 'Fais ton sport tôt le matin ou en soirée, et bois régulièrement.'],
  ['09-01', '10-15', 'calendar-blank', 'La rentrée', 'Ton emploi du temps change. Choisis un nouveau moment pour chaque règle.'],
  ['10-16', '11-30', 'cloud-lightning', 'L’automne', 'Garde une veste près de la porte pour sortir même quand il pleut.'],
  ['12-01', '12-19', 'moon', 'Il fait nuit tôt', 'Fais ton sport juste après les cours ou le travail, avant de rentrer.']
];
/* deux conseils par règle : on montre d’abord ceux des règles choisies (le second un jour sur deux) */
/* quand on s’occupe d’une règle : ce qu’on évite se valide le soir, la nuit se valide le matin. Le reste se fait dans la journée. */
const QUAND = { dodo: 'matin', couche: 'matin', matin: 'matin', froid: 'matin', etirer: 'matin', lire: 'soir', merci: 'soir', pas: 'soir', eau: 'soir', fruits: 'soir', dents: 'soir' };
const ASTUCES = {
  soda: ['Garde une bouteille d’eau fraîche au frigo, bien visible.', 'De l’eau pétillante avec une rondelle de citron peut remplacer un soda.'],
  table: ['Laisse ton téléphone dans une autre pièce pendant le repas.', 'Propose aux autres de ranger leur téléphone aussi.'],
  ecran: ['Branche ton téléphone dans une autre pièce et utilise un réveil.', 'Pose un livre près de ton lit, à la place du téléphone.'],
  sport: ['Prépare ton sac la veille.', 'Choisis tes jours de sport le dimanche, avec l’heure.'],
  lire: ['Pose ton livre sur l’oreiller, tu y penseras le soir.', 'Profite de tes trajets pour lire quelques pages.'],
  dehors: ['Descends un arrêt plus tôt et finis à pied.', 'Passe tes appels en marchant.'],
  merci: ['Un détail suffit : un repas, une discussion, une musique.', 'Garde un carnet près de ton lit pour y penser.'],
  pas: ['Prends les escaliers et descends un arrêt plus tôt.', 'Fais une promenade après le repas.'],
  dodo: ['Choisis l’heure du coucher d’après celle du réveil.', 'Baisse les lumières une heure avant de dormir.'],
  reseaux: ['Coupe les notifications des réseaux.', 'Fixe une limite de temps pour ces applis dans les réglages de ton téléphone.'],
  fastfood: ['Garde un plat au congélateur pour les soirs où tu n’as pas envie de cuisiner.', 'Prévois un en-cas si tu rentres tard.'],
  clope: ['Quand l’envie arrive, change de pièce et occupe-toi les mains quelques minutes.', 'Tabac info service peut t’accompagner, au 39 89 (service gratuit, prix d’un appel).'],
  alcool: ['En soirée, garde un verre sans alcool à la main.', 'Préviens quelqu’un avant la soirée, ce sera plus simple de refuser.'],
  raler: ['Dis ce que tu voudrais plutôt que ce qui t’agace.', 'Respire lentement avant de répondre.'],
  achat: ['Attends le lendemain avant de valider un panier.', 'N’enregistre pas ta carte sur les sites d’achat.'],
  jeux: ['Termine ce que tu dois rendre, puis joue l’esprit libre.', 'Fixe l’heure de fin avant de lancer une partie.'],
  episode: ['Désactive la lecture automatique.', 'Choisis ton épisode avant de t’installer.'],
  reviser: ['Mets un minuteur sur 30 minutes et éloigne ton téléphone.', 'Refais les exercices sans regarder la correction.'],
  projet: ['Note le soir ce que tu feras le lendemain.', 'Commence par une petite tâche de cinq minutes.'],
  ranger: ['Mets trois chansons et range jusqu’à la fin.', 'Occupe-toi d’une seule pièce à la fois.'],
  courir: ['Cours à une allure où tu peux encore parler.', 'Sors tes chaussures la veille.'],
  velo: ['Allume tes lumières devant et derrière, même pour un court trajet.', 'Vérifie tes pneus une fois par semaine.'],
  nager: ['Vérifie les horaires de la piscine avant de partir.', 'Prépare ton sac la veille, avec le bonnet.'],
  anglais: ['Mets ton téléphone en anglais.', 'Note tes dix mots sur une feuille et relis-les le soir.'],
  musique: ['Laisse ton instrument à portée de main.', 'Joue lentement d’abord, puis accélère.'],
  dessin: ['Garde un petit carnet dans ton sac.', 'Dessine ce que tu as sous les yeux : ta main, une tasse, la vue.'],
  cuisine: ['Prépare deux repas à la fois.', 'Choisis ta recette avant de faire les courses.'],
  appel: ['Profite d’un trajet à pied pour appeler.', 'Choisis tout de suite le jour et l’heure.'],
  service: ['Demande simplement : « Je peux t’aider ? »', 'Porter des courses ou garder un animal, ça compte.'],
  cote: ['Mets l’argent de côté le jour où tu le reçois.', 'Même deux euros suffisent pour prendre l’habitude.'],
  chien: ['Change de trajet de temps en temps.', 'Laisse ton téléphone à la maison pendant la promenade.'],
  eau: ['Bois un grand verre à chaque repas.', 'Garde une gourde sur ton bureau, bien visible.'],
  couche: ['Mets une alarme pour te rappeler d’aller au lit.', 'Brosse-toi les dents plus tôt dans la soirée.'],
  etirer: ['Fais-le toujours au même moment, par exemple au réveil.', 'Étire-toi doucement, sans jamais avoir mal.'],
  calme: ['Assieds-toi et respire lentement, sans rien faire d’autre.', 'Choisis un moment où personne ne te dérange.'],
  froid: ['Commence par les pieds, puis remonte doucement.', 'Respire lentement pendant les premières secondes.'],
  fruits: ['Les surgelés et les conserves comptent aussi.', 'Mets un fruit dans ton sac le matin.'],
  matin: ['Prépare la table la veille.', 'Si tu manques de temps, emporte du pain et un fruit.'],
  dents: ['Deux minutes à chaque brossage, c’est la durée conseillée.', 'Brosse-toi les dents juste après le dîner pour ne pas oublier.']
};
/* ce que dit ton personnage sur l’accueil ({r} = « 3 règles ») : des encouragements courts, avec un peu de son caractère. libre : quand il parle de lui. */
const VOIX = {
  panda: { matin: ['On commence par la plus facile ?', 'Prends ton temps, je t’attends.', 'Je t’accompagne aujourd’hui.'], reste: ['Encore {r}, tu avances bien.', 'Il te reste {r}.'], une: ['Plus qu’une règle, et on se repose.'], tenu: ['Bravo ! On a bien mérité une pause.', 'Journée réussie, bravo !'], tard: ['Il est tard. Valide tes règles et repose-toi.'], rate: ['Hier est passé. On reprend aujourd’hui.'], pause: ['Repose-toi bien cette semaine.'], bille: ['Une bille de plus !', 'Bien joué !'], libre: ['J’aime beaucoup le bambou.', 'Je ferais bien une petite sieste.', 'Content de te voir !'] },
  tortue: { matin: ['On y va, à ton rythme.', 'Une règle après l’autre.', 'Par quoi veux-tu commencer ?'], reste: ['Encore {r}. Avance tranquillement.', 'Il te reste {r}, sans te presser.'], une: ['La dernière. Prends ton temps.'], tenu: ['Bravo, tu as tout fini.', 'Bravo ! Pas à pas, tu y arrives.'], tard: ['Il est tard. Pense à dormir, toi aussi.'], rate: ['Un jour manqué, ce n’est pas grave. On continue.'], pause: ['C’est bien de faire une pause.'], bille: ['C’est bien.', 'Et une de plus.'], libre: ['J’avance doucement, mais j’avance.', 'Ma fleur aime le soleil.', 'Content de te voir.'] },
  fennec: { matin: ['Par quoi commences-tu ?', 'Je suis avec toi aujourd’hui.', 'Choisis une règle, et on y va !'], reste: ['Encore {r}, je compte avec toi.', 'Il te reste {r}. Courage !'], une: ['Plus qu’une ! Tu y es presque.'], tenu: ['Bravo, tu brilles aujourd’hui !', 'Quelle belle journée, bravo !'], tard: ['Les étoiles sont là. Pense à tes règles.'], rate: ['Aujourd’hui est un nouveau jour.'], pause: ['Profite de ta pause pour te reposer.'], bille: ['Super !', 'Une étoile pour toi !'], libre: ['J’entends tout avec ces oreilles.', 'Tu as déjà vu une étoile filante ?', 'Content de te voir !'] },
  mouton: { matin: ['Allez, on s’y met ensemble.', 'Tu commences par laquelle ?', 'Je t’attendais.'], reste: ['Encore {r}. Tu peux le faire.', 'Il te reste {r}. On continue.'], une: ['Encore une, et c’est fini.'], tenu: ['Bravo. Là, je suis content.', 'C’est fait. Je savais que tu y arriverais.'], tard: ['Il est tard. Finis ta liste et dors bien.'], rate: ['Hier, ça n’a pas marché. On réessaie aujourd’hui.'], pause: ['Une pause, c’est important. Repose-toi.'], bille: ['Pas mal !', 'Bien joué.'], libre: ['Je ne suis pas fâché, c’est mon visage.', 'Doucement avec ma laine.', 'J’aime bien les jours d’orage.'] },
  chat: { matin: ['On commence en douceur ?', 'Tu choisis la première règle ?', 'Commence quand tu veux.'], reste: ['Encore {r}. Tu t’en sors bien.', 'Il te reste {r}. Garde ton calme.'], une: ['Plus qu’une règle, tu y es presque.'], tenu: ['Bravo, c’est du beau travail !', 'Journée réussie ! Je suis fier de toi.'], tard: ['Il est tard. Termine tranquillement.'], rate: ['On recommence aujourd’hui, tranquillement.'], pause: ['Repos jusqu’à lundi. Profites-en.'], bille: ['Joli !', 'Et hop, dans le bocal.'], libre: ['J’aime quand il fait froid.', 'On est bien, ici.', 'Content de te voir !'] },
  cerbere: { matin: ['On est trois à t’encourager !', 'On y va ensemble ?', 'On commence par laquelle ?'], reste: ['Encore {r}. On reste avec toi.', 'Il te reste {r}. Courage !'], une: ['C’est la dernière. Allez !'], tenu: ['Bravo ! On est trois à t’applaudir.', 'Journée réussie ! Bravo à toi.'], tard: ['Il est tard. On t’attend pour finir.'], rate: ['Hier est passé. On repart ensemble.'], pause: ['Repose-toi, on garde la maison.'], bille: ['Bravo !', 'Continue comme ça !'], libre: ['À trois, on ne s’ennuie jamais.', 'Attention, nos flammes sont chaudes.', 'On est contents de te voir !'] }
};
/* la fin de la phrase « La première personne qui s’arrête… » */
const ENJEUX = ['offre un goûter', 'invite l’autre au cinéma', 'fait la vaisselle pendant une semaine', 'félicite l’autre'];

/* les six personnages des cartes */
const PERSOS = { panda: 'Pandodo', tortue: 'Tortulotus', fennec: 'Fennétoile', mouton: 'Moutonnerre', chat: 'Glachaton', cerbere: 'Cerbraise' };
const TECHNIQUES = [
  { id: 'gravure', n: 'Gravures', un: 'Gravure', r: 'Commune', c: '#D9D2EC', forge: 40, fonte: 5 },
  { id: 'affiche', n: 'Affiches', un: 'Affiche', r: 'Peu commune', c: '#9BE3A8', forge: 80, fonte: 10 },
  { id: 'neon', n: 'Néons', un: 'Néon', r: 'Rare', c: '#7CC7F2', forge: 160, fonte: 25 },
  { id: 'vitrail', n: 'Vitraux', un: 'Vitrail', r: 'Très rare', c: '#C9B8FF', forge: 320, fonte: 60 },
  { id: 'toile', n: 'Tableaux', un: 'Tableau', r: 'Chef-d’œuvre', c: '#FFB86B', forge: 560, fonte: 120 },
  { id: 'or', n: 'Médailles', un: 'Médaille', r: 'Secrète', c: '#FFD84D', forge: 1000, fonte: 300 }
];
if (typeof module !== 'undefined') module.exports = { GROUPES, REGLES, COULEURS, EXEMPLES, DESSINS, MOTS, DEPART, PROGRAMMES, MODES, DEFIS, PHRASES, PHRASES_LIBRES, phraseDuJour, RAPPELS, CONSEILS, ASTUCES, QUAND, VOIX, ENJEUX, PERSOS, TECHNIQUES };
