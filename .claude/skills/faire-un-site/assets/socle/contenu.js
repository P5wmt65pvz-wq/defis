/* contenu.js : tout ce que la personne lit, et l'ordre dans lequel on l'accompagne.
   Pour faire un nouveau site, on réécrit ce fichier et dessin.js. app.js, outils.js et style.css ne bougent pas.
   L'exemple : organiser un pique-nique. Il montre chaque possibilité une fois. */
const SITE = {
  nom: 'Pique-nique',
  cle: 'pique-nique.v1', /* la mémoire du site dans le navigateur. Ne jamais la renommer une fois le site montré : les gens perdraient tout. */
  picto: 'basket',

  /* l'arrivée : une promesse, une phrase, un bouton. Rien d'autre au-dessus. */
  accueil: {
    titre: 'Organisez votre pique-nique <b>sans rien oublier</b>.',
    texte: 'Répondez à quelques questions. Nous préparons ensuite les messages et la liste, une étape à la fois.',
    bouton: 'Commencer',
    rassure: ['Gratuit', 'Sans inscription', 'Vos réponses restent sur cet appareil'],
    comment: [
      ['chat-circle-text', 'bleu', 'Vous répondez à quatre questions', 'Vos réponses nous permettent de vous montrer seulement ce qui vous concerne.'],
      ['path', 'vert', 'Nous vous disons par où commencer', 'Vous avancez à votre rythme, une seule étape à la fois.'],
      ['paper-plane-tilt', 'mauve', 'Les messages sont déjà écrits', 'Vous n’avez plus qu’à les relire et à les envoyer.']
    ]
  },

  /* les questions : une par écran, seulement si la réponse change quelque chose ensuite.
     choix : [valeur, titre, précision, pictogramme, teinte] ; plusieurs, grille, si (réponses => vrai ou faux) ; ou type : 'date', 'texte', 'nombre'. */
  questions: [
    { id: 'qui', titre: 'Avec qui partez-vous ?', aide: 'Nous adaptons les messages et les quantités.', choix: [
      ['amis', 'Entre amis', '', 'users-three', 'mauve'], ['famille', 'En famille', 'Avec ou sans enfants', 'house', 'vert'], ['deux', 'À deux', '', 'heart', 'corail']] },
    { id: 'combien', titre: 'Combien serez-vous ?', aide: 'Un nombre approximatif suffit.', si: r => r.qui !== 'deux', grille: true, choix: [
      ['5', '5 ou moins', '', '≤5', 'bleu'], ['10', 'De 6 à 10', '', '10', 'vert'], ['20', 'Plus de 10', '', '10+', 'jaune'], ['?', 'Je ne sais pas', '', 'question', 'gris']] },
    { id: 'date', titre: 'Quelle est la date du pique-nique ?', aide: 'Vous pourrez la changer à tout moment.', type: 'date', passe: 'Je ne sais pas encore' },
    { id: 'menu', titre: 'Que voulez-vous manger ?', aide: 'Choisissez tout ce qui vous fait envie.', plusieurs: true, grille: true, choix: [
      ['salades', 'Des salades', '', 'bowl-food', 'vert'], ['sandwichs', 'Des sandwichs', '', 'bread', 'jaune'], ['fromage', 'Du fromage', '', 'cheese', 'corail'], ['dessert', 'Un dessert', '', 'cookie', 'mauve']] }
  ],

  /* comment une réponse s'écrit dans un message ou dans les réglages */
  dit: { date: v => DATE.belle(DATE.lis(v)) },
  /* ce qu'on demande une seule fois, au moment où un message en a besoin : [question, exemple] */
  champs: { lieu: ['Où a lieu le pique-nique ?', 'Parc du Château'], heure: ['À quelle heure vous retrouvez-vous ?', '12 h 30'], date: ['Quelle est la date ?', '', 'date'] },

  /* les étapes, dans l'ordre. titre : un verbe et un objet ; pourquoi : ce que la personne y gagne, en une phrase ; si : r => pour ne pas la montrer.
     actions : une par écran. t : quoi faire ; n : une précision ; m : un message prêt, avec ses trous {lieu} ; l : [bouton, lien] ; c : des cases à cocher ; q : un champ de SITE.champs. */
  etapes: [
    { id: 'lieu', pic: ['map-pin', 'corail'], titre: 'Choisir le lieu', pourquoi: 'Vos invités sauront où venir, et vous saurez quoi emporter.', bouton: 'Choisir le lieu', gain: 'La couverture est posée.', actions: [
      { t: 'Choisissez un endroit avec de l’ombre et de la place pour s’asseoir.', n: 'Un parc, un jardin ou le bord d’une rivière conviennent bien. Vérifiez les horaires d’ouverture.' },
      { t: 'Notez l’endroit choisi.', n: 'Nous l’écrirons dans vos messages.', q: 'lieu' }] },
    { id: 'inviter', pic: ['paper-plane-tilt', 'bleu'], titre: 'Prévenir tout le monde', pourquoi: 'Le message est déjà écrit. Il vous reste à l’envoyer.', bouton: 'Voir le message', gain: 'Les coussins sont installés.', actions: [
      { t: 'Envoyez ce message à vos invités.', m: r => r.qui === 'deux' ? 'Que dirais-tu d’un pique-nique {date}, à {heure} ? Je pensais à cet endroit : {lieu}.' : 'Bonjour à tous ! Je vous propose un pique-nique {date}, à {heure}. Rendez-vous ici : {lieu}. Dites-moi si vous venez.' }] },
    { id: 'repas', pic: ['fork-knife', 'vert'], titre: 'Répartir le repas', pourquoi: 'Chacun apporte une chose, et personne ne porte tout.', bouton: 'Répartir le repas', gain: 'Le repas est servi.', si: r => r.qui !== 'deux', actions: [
      { t: 'Demandez à chacun d’apporter une chose.', m: r => 'Pour le pique-nique, il nous faut : ' + menuDe(r).join(', ').toLowerCase() + '. Qui apporte quoi ?' },
      { t: 'Notez ce que vous apportez, vous.', n: 'Votre liste vous attend dans l’onglet « Ma liste ».' }] },
    { id: 'veille', pic: ['basket', 'jaune'], titre: 'Préparer le panier', pourquoi: 'Tout est prêt la veille : le jour même, vous n’avez plus qu’à partir.', bouton: 'Préparer le panier', gain: 'Le panier est prêt.', actions: [
      { t: 'Rassemblez ces affaires.', c: ['Une grande couverture', 'Des couverts et des gobelets', 'Un sac pour les déchets', 'De l’eau'] },
      { t: 'Regardez la météo de demain.', n: 'Prévoyez un endroit abrité en cas de pluie, et prévenez vos invités si le lieu change.' }] }
  ],
  fin: { titre: 'Tout est prêt', texte: 'Vous n’avez plus qu’à profiter de la journée. Bon pique-nique !', bouton: 'Voir ma liste', va: 'liste' },

  onglets: [['parcours', 'Mon parcours', 'path'], ['liste', 'Ma liste', 'list-checks']],
  liste: { titre: 'Ma liste', texte: 'Cochez ce qui est prêt. Ajoutez ce qui manque.', ajoute: 'Ajouter une chose à emporter', exemple: 'Autre chose', groupes: r => [['À manger', menuDe(r)], ['À emporter', ['Une couverture', 'Des couverts', 'Des gobelets', 'De l’eau', 'Un sac pour les déchets']]] },
  mentions: 'Ce site n’envoie rien : vos réponses restent dans ce navigateur. Il n’utilise aucun traceur. Pictogrammes : Phosphor (licence MIT). Polices : Gabarito et Figtree (licence OFL).'
};
const MENU = { salades: 'Une salade', sandwichs: 'Des sandwichs', fromage: 'Du fromage', dessert: 'Un dessert' };
const menuDe = r => [...(r.menu?.length ? r.menu : Object.keys(MENU)).map(k => MENU[k]), 'Des fruits', 'Des boissons'];
