/* Tout ce que l'appli raconte. Règle : une phrase de droit ou un numéro = une source officielle, vérifiée le 24/12/2026 (liste dans LISEZ-MOI.md). Aucun prix moyen inventé.
   Le ton (demandes d'Adrien, 24/12/2026 : d'abord « elles sonnent pas humaines », puis « trop familier, bizarre ») : on dit « vous », comme les services sérieux du même domaine. Des phrases entières, simples et posées, avec des mots de tous les jours.
   À éviter : le « tu », l'argot (appart, truc, pote), les blagues, les slogans, les bouts de phrases sans verbe, et le jargon non expliqué. Exception : les urgences, où l'on donne des ordres courts. */
const SPU = 'https://www.service-public.gouv.fr/particuliers/vosdroits/';

/* ---- s'installer. o = l'objet ; d = une phrase. Une étape à l'écran à la fois. Dans l'ordre où on en a besoin ----
   Dans les messages : {nom} {date} {adresse} {surface} {pieces} {lien} se remplissent une seule fois pour toute l'appli ; {lieu} et {autre} se remplissent sur place */
const ESSAIS = [
  { o: 'outils', t: 'Prendre les mesures', d: 'Quelques mesures évitent d’acheter un meuble qui ne passe pas la porte.', e: [['Mesurez les portes, l’escalier et l’ascenseur. C’est là que les meubles bloquent le plus souvent.', { n: 'Si vous n’avez pas encore les clés, demandez au propriétaire de passer quelques minutes.', m: 'Bonjour, serait-il possible de passer dix minutes avant mon emménagement pour prendre des mesures ? Si c’est plus simple, vous pouvez aussi m’envoyer le plan du logement. Merci, {nom}' }], ['Mesurez ensuite chaque mur, et notez où se trouvent les prises, les fenêtres et les radiateurs.', { n: 'Un dessin à la main suffit. Prenez-le en photo pour l’avoir avec vous en magasin.' }], ['Réunissez quelques outils pour monter les meubles.', { n: 'Avant d’en acheter, demandez à vos proches s’ils peuvent vous en prêter.', m: 'Un mètre, un marteau, des tournevis plat et cruciforme, des clés Allen, une pince, du ruban adhésif, un cutter.', copie: 'Copier la liste' }]] },
  { o: 'clefs', t: 'Organiser le transport', d: 'En voiture ou en camion, il vaut mieux s’en occuper deux à trois semaines avant.', e: [['Listez ce que vous emportez, pour savoir si une voiture suffit ou s’il faut un camion.', { n: 'Les gros meubles achetés neufs peuvent souvent être livrés directement dans le logement.' }], ['S’il faut un camion, comparez les prix et réservez deux à trois semaines avant.', { n: 'Vérifiez l’âge et le nombre d’années de permis demandés par le loueur. Si vous ne les avez pas, un parent peut louer et conduire.' }], ['Demandez à la mairie s’il est possible de réserver une place devant l’immeuble.', { n: 'Le délai dépend de la ville : renseignez-vous au moins deux semaines avant. Cherchez « stationnement déménagement » suivi du nom de la ville.' }], ['Demandez à deux ou trois personnes de vous aider à porter.', { m: 'Bonjour ! J’emménage le {date}. Est-ce que tu pourrais m’aider à porter mes affaires pendant deux ou trois heures ? Merci beaucoup, {nom}' }], ['Préparez un sac pour la première nuit et gardez-le avec vous.', { m: 'Draps, couette, serviette, savon, brosse à dents, papier toilette, vêtements de rechange, chargeur, multiprise, ampoule, repas, bouteille d’eau, couteau, sac poubelle, pièce d’identité, bail, attestation d’assurance.', copie: 'Copier la liste' }]] },
  { o: 'lit', t: 'Trouver un lit', d: 'C’est le premier meuble à prévoir.', e: [['Choisissez la taille à partir de vos mesures, en gardant la place de circuler et d’ouvrir la porte.', { n: 'Les deux tailles les plus courantes sont 90 × 190 cm pour une personne et 140 × 190 cm pour deux.' }], ['Pour le matelas, préférez un modèle neuf, ou celui que vous avez déjà.', { ev: 'Un matelas d’occasion. Il peut cacher des punaises de lit, et elles ne se voient pas toujours.', l: ['Les conseils de l’agence de santé', 'https://www.nouvelle-aquitaine.ars.sante.fr/les-punaises-de-lit-mieux-se-proteger-et-prevenir-leur-apparition'] }], ['Voici où acheter un matelas selon votre budget.', { achat: 'matelas' }], ['Le sommier peut être d’occasion. Avant de payer, examinez les fentes et les coins.', { n: 'Si vous voyez de petites taches noires, ne le prenez pas.', m: 'Bonjour, votre lit m’intéresse. Est-il toujours disponible ? Pouvez-vous me donner ses dimensions et me dire s’il se démonte ? Merci, {nom}' }], ['Voici où trouver un sommier ou un cadre de lit.', { achat: 'lit' }], 'Le jour de l’emménagement, montez le lit en premier. Le reste peut attendre le lendemain.'] },
  { o: 'frigo', t: 'Trouver un réfrigérateur', d: 'Un petit modèle d’occasion peut suffire, à condition de l’avoir vu fonctionner.', e: [['Mesurez l’emplacement et repérez la prise. Il faut aussi laisser un peu d’air autour de l’appareil.', { n: 'Pour une personne seule, un petit réfrigérateur avec un compartiment congélateur suffit en général.' }], ['Voici où trouver un réfrigérateur selon votre budget.', { achat: 'frigo' }], ['Pour une petite annonce, écrivez d’abord au vendeur.', { m: 'Bonjour, votre réfrigérateur m’intéresse. Est-il toujours disponible ? Pouvez-vous me donner ses dimensions, et me le montrer branché ? Merci, {nom}' }], 'Sur place, demandez à le voir branché. Il doit être froid, sans odeur, et la porte doit bien fermer.', ['Transportez-le debout si possible. S’il a voyagé couché, laissez-le debout 24 heures avant de le brancher.', { n: 'S’il est resté debout, quelques heures suffisent. En cas de doute, suivez la notice.' }]] },
  { o: 'casserole', t: 'Réunir la vaisselle', d: 'Vos proches en ont peut-être en double.', e: [['Voici le minimum pour une ou deux personnes.', { m: 'Deux assiettes, deux bols, deux verres, des couverts, une casserole, une poêle, un couteau de cuisine, une planche, une passoire, un ouvre-boîte, un torchon, une éponge.', copie: 'Copier la liste' }], ['Demandez à vos proches avant d’acheter.', { m: 'Bonjour ! J’emménage le {date} et je cherche de la vaisselle. En auriez-vous en trop ? Je peux passer la chercher. Merci, {nom}' }], ['Voici où acheter ce qui manque.', { achat: 'casserole' }]] },
  { o: 'miroir', t: 'Équiper la salle d’eau', d: 'Peu de choses sont nécessaires, mais elles servent dès le premier matin.', e: [['Regardez ce qui est déjà installé : rideau ou paroi de douche, miroir, éclairage.', { n: 'Avant d’acheter un rideau, mesurez la barre.' }], ['Complétez ensuite avec cette liste.', { m: 'Un rideau de douche, un tapis de bain, deux serviettes, du papier toilette, une petite poubelle, une balayette, une ventouse, une raclette.', copie: 'Copier la liste' }], ['Voici où acheter ce qui manque.', { achat: 'miroir' }], 'Pour accrocher sans percer, il existe des ventouses, des barres extensibles et des crochets de porte.'] },
  { o: 'table', t: 'Trouver une table et des chaises', d: 'Dans un petit logement, une table pliante peut aussi servir de bureau.', e: [['Tracez la table au sol avec du ruban adhésif, puis essayez de circuler autour.', { n: 'Si le passage est trop étroit, choisissez une table pliante ou fixée au mur.' }], ['Voici où trouver une table et des chaises.', { achat: 'table' }], ['Pour une petite annonce, demandez les dimensions avant de vous déplacer.', { m: 'Bonjour, votre table m’intéresse. Est-elle toujours disponible ? Pouvez-vous me donner ses dimensions et me dire si les pieds se démontent ? Merci, {nom}' }], 'Avant de payer, vérifiez que la table est stable et essayez chaque chaise.'] },
  { o: 'etagere', t: 'Prévoir des rangements', d: 'Commencez par vérifier ce qui existe déjà dans le logement.', e: ['Faites le tour des placards déjà présents. Ils suffisent peut-être.', ['S’il en faut davantage, choisissez des meubles hauts. Ils prennent peu de place au sol.', { n: 'Pour les vêtements, une tringle peut remplacer l’armoire au début.' }], ['Voici où trouver des rangements.', { achat: 'etagere' }], ['Fixez les meubles hauts au mur avec la pièce fournie, car ils peuvent basculer.', { n: 'Demandez l’accord du propriétaire avant de percer.', m: 'Bonjour, puis-je percer quelques trous pour fixer une étagère au mur ? Je les reboucherai avant mon départ. Merci, {nom}' }]] },
  { o: 'machine', t: 'Choisir entre machine et laverie', d: 'Le bon choix dépend de la place disponible et de la durée de votre séjour.', e: [['Vérifiez s’il y a un robinet et une évacuation prévus pour une machine.', { n: 'Ils se trouvent en général dans la salle d’eau ou près de l’évier. S’il n’y en a pas, la laverie est la solution la plus simple.' }], ['Comparez le prix d’une machine d’occasion avec celui d’une laverie chaque semaine.', { n: 'Pensez aussi au transport de la machine, à l’arrivée comme au départ.' }], ['Voici où trouver une machine à laver.', { achat: 'machine' }], ['Si vous achetez une machine, demandez à la voir fonctionner et venez à deux pour la porter.', { n: 'Sur une machine neuve, retirez les vis de transport à l’arrière avant de l’allumer. La notice l’explique.' }], 'Dans les deux cas, prévoyez un étendoir pliant.'] },
  { o: 'bureau', t: 'Installer un bureau', d: 'L’idéal est un endroit près d’une fenêtre et d’une prise.', e: ['Choisissez un endroit avec de la lumière sur le côté et une prise à proximité.', ['Une planche et deux tréteaux suffisent pour commencer.', { n: 'Si la place manque, la table des repas convient aussi.' }], ['Voici où trouver un bureau et une chaise.', { achat: 'bureau' }], 'Si vous y passez du temps, consacrez plutôt votre budget à une bonne chaise.', 'Ajoutez une lampe et une multiprise. Ne branchez jamais une multiprise sur une autre.'] },
  { o: 'tapis', t: 'Décorer le logement', d: 'Une lampe, un tapis ou une affiche suffisent pour commencer.', e: ['Commencez par la lumière. Une ou deux petites lampes rendent une pièce plus agréable.', ['Voici où trouver une lampe, un tapis ou un cadre.', { achat: 'tapis' }], ['Pour accrocher sans percer, utilisez de la pâte à fixer ou des crochets adhésifs.', { n: 'Faites d’abord un essai dans un coin discret, car certains abîment la peinture.' }], ['Si vous percez, gardez un pot d’enduit pour reboucher les trous.', { n: 'C’est au locataire de reboucher les trous des cadres et des miroirs avant de partir.', l: ['La règle officielle', SPU + 'F31697'] }]] },
  { o: 'canape', t: 'Trouver un canapé', d: 'Il peut attendre : ce n’est pas une urgence les premiers mois.', e: [['Mesurez le canapé, la porte et l’escalier avant de payer.', { n: 'Un modèle démontable passe plus facilement.' }], ['Voici où trouver un canapé.', { achat: 'canape' }], ['S’il est d’occasion, examinez les coutures et le dessous des coussins.', { n: 'De petites taches noires peuvent indiquer des punaises de lit. Dans ce cas, ne le prenez pas.', m: 'Bonjour, votre canapé m’intéresse. Est-il toujours disponible ? Pouvez-vous me donner ses dimensions et me dire s’il se démonte ? Merci, {nom}' }]] }
];
/* ---- OÙ ACHETER : pour chaque meuble, trois adresses au plus, selon le budget (0 serré, 1 moyen, 2 plus large), et la raison de chacune.
   Aucun prix : ils changent sans cesse, et nous ne pouvons pas les vérifier en direct. Adresses relevées le 24/12/2026. Aucune enseigne ne nous rémunère. ---- */
const LIEUX = {
  geev: ['Geev', 'https://www.geev.com/fr'], leboncoin: ['Leboncoin', 'https://www.leboncoin.fr/'], emmaus: ['Emmaüs', 'https://emmaus-france.org/'], carte: ['Ressourceries près de chez vous', 'https://agirpourlatransition.ademe.fr/particuliers/economiser/shopping-economies/carte-nationale-consommation-responsable'],
  envie: ['Envie', 'https://www.envie.org/'], darty: ['Darty, 2nde vie', 'https://www.darty.com/nav/achat/gros_electromenager/refrigerateurs/occasion.html'], darty2: ['Darty, 2nde vie', 'https://www.darty.com/achat/boutique/darty-occasion/index.html'], boulanger: ['Boulanger, 2nd Life', 'https://www.boulanger.com/partenaire/boulanger+2nd+life'],
  ikea2: ['IKEA, Seconde vie', 'https://www.ikea.com/fr/fr/second-hand/'], ikea: ['IKEA', 'https://www.ikea.com/fr/fr/'], ikeaM: ['IKEA, matelas', 'https://www.ikea.com/fr/fr/cat/matelas-bm002/'], ikeaL: ['IKEA, lits', 'https://www.ikea.com/fr/fr/cat/lits-bm003/'],
  but1: ['BUT, premiers prix', 'https://www.but.fr/themes/premier-prix/index-c10502.html'], but: ['BUT', 'https://www.but.fr/'], butP: ['BUT, petits espaces', 'https://www.but.fr/themes/solution-gain-de-place/index-c10527.html'], confo: ['Conforama', 'https://www.conforama.fr/'], confoM: ['Conforama, matelas', 'https://www.conforama.fr/chambre-literie/literie/tous-les-matelas/c/030106'],
  action: ['Action, cuisine', 'https://www.action.com/fr-fr/c/cuisine/'], action2: ['Action, linge de toilette', 'https://www.action.com/fr-fr/brand/hotel-royal/']
};
const BUDGETS = [['Serré', 'Surtout des dons et de l’occasion.'], ['Moyen', 'De l’occasion contrôlée et des premiers prix neufs.'], ['Plus large', 'Du neuf, avec un choix plus vaste.']];
const DON = ['geev', 'Des particuliers donnent leurs meubles. C’est à vous d’aller les chercher.'], EMM = ['emmaus', 'Meubles d’occasion en salle de vente. Vérifiez les horaires avant de vous déplacer.'], LBC = ['leboncoin', 'Le choix est large près de chez vous. Voyez le meuble avant de payer.'], RES = ['carte', 'La carte publique des lieux de seconde main.'], IK2 = ['ikea2', 'Modèles d’exposition et occasions vérifiées, à retirer en magasin.'];
const MEUBLES = [DON, EMM, LBC], ENVIE = ['envie', 'Appareils remis en état et garantis. La durée est souvent de deux ans : faites-la confirmer.'];
const ACHATS = {
  matelas: { t: 'Un matelas', b: [[['but1', 'Des matelas neufs parmi les premiers prix.'], ['ikeaM', 'Des modèles simples, vendus roulés.'], ['confoM', 'Un large choix, avec des promotions régulières.']], [['ikeaM', 'Comparez la mousse et les ressorts en magasin.'], ['confoM', 'Essayez plusieurs fermetés avant de choisir.']], [['ikeaM', 'Les gammes supérieures sont en exposition.'], ['confoM', 'Plusieurs grandes marques de literie.'], ['but', 'Demandez le prix de la livraison à l’étage.']]] },
  lit: { t: 'Un sommier ou un cadre de lit', b: [MEUBLES, [IK2, ['but1', 'Des cadres simples parmi les premiers prix.'], ['ikeaL', 'Vérifiez si le sommier est compris.']], [['ikeaL', 'Des lits avec rangement, utiles dans un studio.'], ['but', 'Des ensembles lit et sommier.'], ['confo', 'À comparer avec les deux autres.']]] },
  frigo: { t: 'Un réfrigérateur', b: [[ENVIE, LBC, EMM], [ENVIE, ['darty', 'Appareils d’occasion contrôlés. La garantie figure sur chaque fiche.'], ['boulanger', 'Appareils reconditionnés. Les défauts sont décrits.']], [['darty', 'Comparez avec le neuf : l’écart est parfois faible.'], ['but', 'Neuf, livraison possible.'], ['confo', 'Neuf, à comparer avec BUT.']]] },
  machine: { t: 'Une machine à laver', b: [[ENVIE, LBC, EMM], [ENVIE, ['darty2', 'Appareils d’occasion contrôlés. La garantie figure sur chaque fiche.'], ['boulanger', 'Appareils reconditionnés. Les défauts sont décrits.']], [['darty2', 'Comparez avec le neuf : l’écart est parfois faible.'], ['but', 'Demandez la livraison dans la pièce.'], ['confo', 'Neuf, à comparer avec BUT.']]] },
  table: { t: 'Une table et des chaises', b: [MEUBLES, [IK2, ['but1', 'Des tables et des chaises parmi les premiers prix.'], RES], [['butP', 'Des tables pliantes et extensibles.'], ['ikea', 'Des tables pliantes et des chaises empilables.'], ['confo', 'Des ensembles table et chaises.']]] },
  canape: { t: 'Un canapé', b: [MEUBLES, [IK2, ['but1', 'Des petits canapés parmi les premiers prix.'], EMM], [['ikea', 'Plusieurs modèles ont une housse lavable.'], ['but', 'Beaucoup de convertibles.'], ['confo', 'À essayer en magasin avant de choisir.']]] },
  etagere: { t: 'Des rangements', b: [MEUBLES, [IK2, ['but1', 'Des bibliothèques simples parmi les premiers prix.'], RES], [['ikea', 'Des éléments à combiner selon vos mesures.'], ['butP', 'Des meubles pour les petites surfaces.'], ['confo', 'Des armoires montées ou à monter.']]] },
  bureau: { t: 'Un bureau et une chaise', b: [MEUBLES, [IK2, ['but1', 'Des bureaux simples parmi les premiers prix.'], RES], [['ikea', 'Essayez les chaises en magasin.'], ['butP', 'Des bureaux pour les petites surfaces.'], ['confo', 'À comparer avec les deux autres.']]] },
  casserole: { t: 'De la vaisselle', b: [[DON, EMM, ['action', 'Pour compléter avec du neuf à petit prix.']], [['action', 'Assiettes, casseroles et ustensiles à petit prix.'], ['ikea', 'La vaisselle s’achète à la pièce ou par lot.'], EMM], [['ikea', 'Un large choix au même endroit.'], ['but', 'Des batteries de casseroles complètes.'], ['confo', 'À comparer avec BUT.']]] },
  miroir: { t: 'Le nécessaire de salle d’eau', b: [[['action2', 'Serviettes et tapis de bain à petit prix.'], EMM, DON], [['action2', 'Serviettes et tapis de bain à petit prix.'], ['ikea', 'Rideaux de douche, miroirs et rangements.'], IK2], [['ikea', 'Rideaux de douche, miroirs et rangements.'], ['but', 'De petits meubles de salle d’eau.'], ['confo', 'De petits meubles de salle d’eau.']]] },
  tapis: { t: 'Une lampe, un tapis, un cadre', b: [[DON, EMM, LBC], [IK2, ['ikea', 'Lampes, tapis et cadres au même endroit.'], RES], [['ikea', 'Lampes, tapis et cadres au même endroit.'], ['but', 'Un rayon décoration dans la plupart des magasins.'], ['confo', 'À comparer avec BUT.']]] }
};

/* ---- les démarches : un titre, une phrase. Celles qui ne sont pas des cartons s'ouvrent depuis une question ---- */
const DEMARCHES = {
  budget: { t: 'Calculer votre budget', d: 'Indiquez vos revenus : nous calculons le loyer à chercher.' },
  dossier: { t: 'Préparer votre dossier', d: 'Photographiez vos documents : nous les réunissons en un seul fichier, prêt à envoyer.' },
  choix: { t: 'Choisir un type de logement', d: 'Répondez à trois questions : nous vous montrons les solutions qui vous correspondent.' },
  visale: { t: 'Trouver un garant', d: 'La garantie Visale est gratuite. Nous vérifions d’abord si elle est pour vous.' },
  logetu: { t: 'Demander un logement étudiant', d: 'Nous vous menons au site officiel des logements encore disponibles.' },
  foyer: { t: 'Contacter un foyer Habitat jeunes', d: 'Le message au foyer est déjà écrit. Il reste à l’envoyer.' },
  crous: { t: 'Préparer votre arrivée en résidence', d: 'Le message pour la résidence est déjà écrit. Il reste à l’envoyer.' },
  visite: { t: 'Préparer vos visites', d: 'Le message au propriétaire est déjà écrit, et la liste des points à vérifier est prête.' },
  arnaque: { t: 'Reconnaître une fausse annonce', d: 'Une demande d’argent avant la visite est le signe le plus fréquent.' },
  bail: { t: 'Vérifier le bail avant de signer', d: 'Nous vous montrons ce qu’il faut contrôler, une ligne après l’autre.' },
  locapass: { t: 'Payer le dépôt de garantie', d: 'Répondez à deux questions pour savoir si une avance sans intérêts est possible.' },
  assurance: { t: 'Assurer le logement', d: 'Nous écrivons votre demande de prix. Il reste à l’envoyer.' },
  elec: { t: 'Ouvrir un contrat d’électricité', d: 'Nous écrivons le message au propriétaire, puis nous vous menons au comparateur officiel.' },
  internet: { t: 'Choisir une offre internet', d: 'Nous vous menons au site officiel qui montre ce qui est disponible à votre adresse.' },
  adresse: { t: 'Déclarer votre nouvelle adresse', d: 'Un seul formulaire officiel à remplir. Nous vous y menons.' },
  edl: { t: 'Faire l’état des lieux d’entrée', d: 'Nous vous guidons pièce par pièce. Vous aurez un fichier avec vos photos.' },
  fourni: { t: 'Vérifier les meubles fournis', d: 'La liste officielle est prête. Il reste à faire le tour du logement.' },
  fumee: { t: 'Tester le détecteur de fumée', d: 'Il suffit d’appuyer sur un bouton. S’il ne sonne pas, le message au propriétaire est prêt.' },
  apl: { t: 'Demander l’aide au logement', d: 'Nous vous donnons la liste des documents, puis nous vous menons au site de la Caf.' },
  mobili: { t: 'Demander l’aide Mobili-Jeune', d: 'Une aide au loyer pour les alternants. Nous vérifions d’abord si elle est pour vous.' },
  papiers: { t: 'Mettre à jour vos autres papiers', d: 'Une question suffit pour vous montrer seulement ce qui vous concerne.' },
  double: { t: 'Confier un double des clés', d: 'Le message à une personne de confiance est déjà écrit.' }
};

/* ---- les guides : COMMENT faire, pas seulement quoi. Une étape à l'écran à la fois, 27 mots au plus dans la grande phrase.
   'phrase' ou ['phrase', { n: petite précision, l: [nom, adresse] (« Ouvrir… » = le gros bouton, sinon une source), m: message prêt à envoyer (q = la question pour {autre}), copie: c'est une liste, ev: ce qu'il faut éviter, avec la conséquence (encadré « À éviter », une phrase ou deux, seulement là où l'erreur coûte cher), va: page de l'appli, x ou f: une case à remplir sur place, oui / non: une question qui termine l'étape ou mène à la suite, b: le mot du bouton,
   si: s => … l'écran ne s'affiche que pour ces réponses (voir SOI plus bas) ; n peut aussi dépendre des réponses }] ---- */
const GUIDES = {
  dossier: ['Photographiez vos documents, un par un.'], /* fabriqué par l'appli : voir papiers() dans app.js */
  visale: [
    ['Créez votre compte sur visale.fr, puis demandez un « visa ». C’est le nom de l’attestation.', { ev: 'Signer le bail avant d’avoir demandé la garantie. Ensuite, il est trop tard.', n: 'Parlez-en aussi au propriétaire dès la visite, car il doit accepter Visale. Le site n’était pas accessible lors de notre vérification du 24 décembre 2026 : s’il ne s’ouvre pas, réessayez plus tard.', l: ['Ouvrir Visale', 'https://www.visale.fr/'] }],
    ['La réponse arrive en quelques jours ouvrés. Téléchargez votre visa dès que vous le recevez.', { att: 'Je l’attends encore', j: 7, b: 'J’ai mon visa', n: 'Le loyer maximum est indiqué dessus. Le visa est valable 3 mois, ou 6 mois pour les étudiants et les alternants.' }],
    ['Remettez le visa au propriétaire. Il doit activer la garantie au plus tard le jour de la signature.', { n: 'Demandez-lui de vous le confirmer, car le visa seul ne suffit pas.', m: 'Bonjour, je bénéficie de la garantie Visale, qui est gratuite pour vous comme pour moi. Vous trouverez mon visa ci-joint. Pour l’activer, il faut créer un compte sur visale.fr et saisir mon nom et le numéro du visa, avant la signature du bail. Merci, {nom}' }]
  ],
  budget: ['Indiquez vos revenus.'], /* calculé par l'appli : voir budget() dans app.js */
  choix: ['Choisissez un type de logement.'], /* comparé par l'appli : voir ASSISTANT.choix */
  logetu: [
    ['Consultez les logements du Crous encore disponibles dans votre ville, et réservez en ligne.', { n: 'Depuis le 7 juillet 2026, ils sont ouverts à tous les étudiants, boursiers ou non.', l: ['Ouvrir le site du Crous', 'https://trouverunlogement.lescrous.fr/'] }],
    ['Si un logement vous est attribué, confirmez-le dans les 48 heures.', { att: 'J’attends la réponse du Crous', j: 7, b: 'J’ai compris, continuer', n: 'Il faut payer 70 € de frais de réservation. Cette somme est déduite du premier loyer.', l: ['La règle officielle', SPU + 'F31912'] }],
    ['Regardez aussi les logements que des particuliers louent à des étudiants.', { n: 'Ces offres sont réunies sur Lokaviz.', l: ['Ouvrir Lokaviz', SPU + 'R60503'] }],
    ['Pour la rentrée prochaine, remplissez votre dossier social étudiant au printemps.', { n: 'En 2026, il était ouvert du 1er mars au 31 mai. Les dates de 2027 ne figurent pas encore sur la page officielle.', l: ['Ouvrir Mes services étudiant', SPU + 'R16390'] }]
  ],
  foyer: [
    ['Trouvez les foyers de votre ville. La mairie peut vous donner leurs coordonnées.', { n: 'Ils accueillent les 16-25 ans, parfois jusqu’à 30 ans, et surtout les jeunes qui travaillent ou qui sont en insertion.', l: ['Ouvrir l’annuaire des mairies', 'https://lannuaire.service-public.gouv.fr/navigation/mairie'] }],
    ['Envoyez ce message au foyer.', { att: 'J’attends la réponse', j: 3, m: 'Bonjour, je cherche un logement dans votre foyer à partir du {date}. Avez-vous une place disponible ? Quelles sont les conditions d’admission, et quels documents faut-il fournir ? Merci, {nom}' }],
    ['Lisez le contrat et le règlement avant de signer.', { n: 'Le contrat dure un mois et se renouvelle automatiquement. Vérifiez la redevance, les services compris et le dépôt de garantie.', l: ['La règle officielle', SPU + 'F2018'] }]
  ],
  crous: [
    ['Envoyez ce message à la résidence.', { ev: 'Acheter des draps ou de la vaisselle avant d’avoir la réponse. Ils sont parfois fournis.', att: 'J’attends la réponse', j: 3, m: 'Bonjour, j’arrive le {date}. Pouvez-vous me dire ce qui est fourni (draps, vaisselle), si l’électricité et internet sont compris, et quels documents apporter le premier jour ? Une assurance habitation est-elle demandée ? Merci, {nom}' }],
    'Comparez la réponse avec ce que vous avez déjà, et notez ce qui manque.',
    'Avant d’acheter, montrez la liste à vos proches : ils ont peut-être ce qu’il vous faut.'
  ],
  visite: [
    ['Un logement vous intéresse ? Envoyez ce message au propriétaire ou à l’agence.', { att: 'J’attends la réponse', j: 3, n: 'Joignez le dossier que vous avez préparé.', m: 'Bonjour, votre logement situé à {lieu} m’intéresse. Est-il toujours disponible ? Je peux le visiter cette semaine, à l’heure qui vous convient. Mon dossier est prêt. Merci, {nom}' }],
    ['Ne versez jamais d’argent avant d’avoir visité le logement et signé le bail.', { ev: 'Payer un propriétaire « à l’étranger » qui propose d’envoyer les clés. C’est le signe d’une fausse annonce.', n: 'Une demande d’argent pour réserver une visite est interdite.', l: ['La règle officielle', SPU + 'F1169'] }],
    ['Pendant la visite, vérifiez ces points.', { m: 'Les robinets et la chasse d’eau, les fenêtres, les prises, les traces d’humidité dans les coins et derrière les meubles, le bruit dans la chambre, le réseau de votre téléphone.', copie: 'Copier la liste' }],
    ['Avant de partir, posez ces questions.', { m: 'Que comprennent les charges ? Le chauffage est-il électrique ou collectif ? Combien coûte l’électricité par mois ? Le logement a-t-il la fibre ? À partir de quand est-il disponible ? Quel est le montant du dépôt de garantie ?', copie: 'Copier les questions' }]
  ],
  arnaque: [
    ['Méfiez-vous d’un loyer très bas, ou d’un propriétaire qui refuse de vous rencontrer.', { n: 'La phrase la plus courante : « Je suis à l’étranger, je vous envoie les clés. »' }],
    'Si l’on vous demande de l’argent avant la visite ou la signature, arrêtez les échanges et ne payez rien.',
    ['Avant d’envoyer vos documents, inscrivez dessus « Pour la location d’un logement », avec la date.', { n: 'Ainsi, personne ne peut s’en servir pour autre chose. Cet outil gratuit de l’État le fait pour vous.', l: ['Ouvrir FiligraneFacile', 'https://filigrane.beta.gouv.fr/'] }],
    ['Si vous avez déjà payé, gardez tous les messages, appelez votre banque aussitôt, puis portez plainte.', { n: 'Vous pouvez aussi appeler Info Escroqueries au 0 805 805 817. L’appel est gratuit, en semaine.', l: ['La marche à suivre', 'https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/arnaques-location-immobiliere'] }]
  ],
  bail: [
    ['Avant 18 ans, c’est un parent ou un tuteur qui signe le bail. Prévenez-le dès maintenant.', { si: s => s.age === '16', b: 'C’est prévu, continuer', n: 'Il signe même s’il n’habite pas le logement. Un mineur émancipé peut signer lui-même.', l: ['La règle officielle', SPU + 'F1220'] }],
    ['Demandez à recevoir le bail quelques jours avant la signature, pour le lire à tête reposée.', { att: 'J’attends le bail', j: 3, m: 'Bonjour, pourriez-vous m’envoyer le bail avant la signature, afin que je puisse le lire ? Merci, {nom}' }],
    ['Recopiez le loyer écrit sur le bail. Nous calculons le dépôt de garantie maximum.', { x: 'depot', n: s => s.meuble ? 'Il est limité à deux mois de loyer sans les charges pour un meublé. Avec un bail mobilité, il est interdit d’en demander un.' : 'Il est limité à un mois de loyer sans les charges pour un logement vide.', l: ['La règle du dépôt', SPU + 'F31269'] }],
    ['En colocation, cherchez les mots « clause de solidarité » dans le bail.', { si: s => s.type === 'coloc', n: 'Avec cette clause, vous et votre garant pouvez devoir payer la part d’un colocataire. Si personne ne vous remplace, cela dure encore six mois après la fin de votre préavis. Avec un bail individuel, chacun ne paie que sa part.', l: ['Les règles de la colocation', SPU + 'F34661'] }],
    ['Vérifiez que la chambre respecte ces règles.', { si: s => s.type === 'hab', m: 'Au moins 9 m², une fenêtre, un chauffage, un lit avec sa literie, une table et un siège, des rangements, des lampes, le forfait de charges écrit dans le contrat.', copie: 'Copier la liste', l: ['La règle officielle', SPU + 'F34635'] }],
    ['Vérifiez ces lignes du bail.', { m: 'Les noms, l’adresse, la surface, le montant des charges, la date d’entrée, la durée du bail.', copie: 'Copier la liste' }],
    ['Assurez-vous que les diagnostics du logement et la notice d’information sont joints au bail.', { n: s => s.meuble ? 'La liste des meubles est établie le jour de la remise des clés, et signée par les deux parties.' : '', l: ['Ce que doit contenir un bail', SPU + 'F920'] }],
    ['Si une phrase n’est pas claire, demandez une explication avant de signer. Gardez ensuite votre exemplaire.', { n: 'L’ADIL de votre département vous renseigne gratuitement.', l: ['Trouver votre ADIL', 'https://www.anil.org/lanil-et-les-adil/votre-adil/'] }]
  ],
  locapass: [
    ['Faites la demande en ligne auprès d’Action Logement, au plus tard deux mois après votre entrée.', { n: 'Le bouton se trouve sur la page officielle. Il faut répondre à un court test, créer un compte, puis déposer vos justificatifs.', l: ['Ouvrir la page officielle', SPU + 'F18490'] }],
    ['Si la demande est acceptée, vous recevez une fiche, puis une offre de prêt. Signez chacune sous 15 jours.', { att: 'J’attends la réponse', j: 7, n: 'L’argent est versé dans les 10 jours qui suivent la signature de l’offre.' }],
    ['Prévoyez le remboursement : il commence trois mois après le versement.', { n: 'Le minimum est de 20 € par mois, sans intérêts ni frais. En cas de départ avant la fin du bail, vous avez trois mois pour rembourser le reste.' }]
  ],
  mobili: [
    ['Faites d’abord le test officiel. Il est obligatoire avant la demande.', { n: 'Il vérifie en quelques questions que votre logement et votre contrat remplissent les conditions.', l: ['Ouvrir le test officiel', SPU + 'R67516'] }],
    ['Créez votre compte, puis faites la demande en ligne.', { att: 'J’attends la réponse', j: 14, n: 'Joignez une quittance ou une preuve de paiement du loyer, et vos bulletins de salaire. La demande est possible jusqu’à cinq mois après le début du contrat, ou après sa date anniversaire.', l: ['Ouvrir la demande', SPU + 'R41686'] }]
  ],
  papiers: [
    ['Changez l’adresse de la carte grise dans le mois qui suit votre déménagement.', { si: s => s.vehicule !== 'non', ev: 'Dépasser ce délai. L’amende prévue est de 135 €.', n: 'La démarche se fait en ligne. Les trois premiers changements sont gratuits.', l: ['Ouvrir la page carte grise', SPU + 'F12118'] }],
    ['Inscrivez-vous sur la liste électorale de votre nouvelle commune.', { si: s => s.age !== '16' && s.sejour !== 'oui', n: 'Il faut un justificatif de domicile de moins de trois mois.', l: ['S’inscrire pour voter', SPU + 'F1367'] }],
    ['Si votre médecin est devenu trop loin, vous pouvez en choisir un autre.', { n: 'À partir de 16 ans, c’est vous qui choisissez. Le médecin peut faire la déclaration en ligne pendant le rendez-vous.', l: ['Le médecin traitant', SPU + 'F163'] }],
    ['Décidez avec vos parents si vous restez sur leur déclaration d’impôts.', { si: s => s.age !== '16' && s.age !== '30', n: 'Après 18 ans, c’est possible jusqu’à 21 ans, ou 25 ans pour les étudiants. Sinon, vous faites votre propre déclaration.', l: ['Le rattachement', SPU + 'F3085'] }],
    ['Avant 25 ans, signalez aussi votre déménagement au centre du service national.', { si: s => s.age !== '30' && s.sejour !== 'oui', n: 'C’est nécessaire pour la journée défense et citoyenneté.', l: ['Quitter le domicile de ses parents', SPU + 'F34635'] }],
    ['Faites modifier l’adresse de votre titre de séjour.', { si: s => s.sejour === 'oui', l: ['Quitter le domicile de ses parents', SPU + 'F34635'] }]
  ],
  assurance: [
    ['Demandez au propriétaire si son assurance couvre déjà votre chambre. Est-ce le cas ?', { si: s => s.type === 'hab', oui: 'Oui, elle la couvre', non: 'Non, ou il ne sait pas', n: 'Chez l’habitant, vous n’êtes pas obligé de vous assurer si le propriétaire a déjà une assurance complète.', l: ['La règle officielle', SPU + 'F34635'] }],
    ['Demandez un devis à votre banque, à l’assureur de vos parents et à un troisième assureur.', { att: 'J’attends les devis', j: 3, n: 'Un devis est gratuit et ne vous engage pas. La surface et le nombre de pièces sont écrits dans le bail.', m: 'Bonjour, je cherche une assurance habitation de locataire à partir du {date}, pour un logement de {surface} m² et {pieces} pièce(s), situé à {adresse}. Quel serait le prix par mois, en couvrant aussi mes affaires, le vol et les dégâts causés aux voisins ? Quel serait le montant de la franchise ? Merci, {nom}' }],
    ['Comparez les prix, mais aussi ce qui est remboursé.', { ev: 'Prendre seulement le minimum obligatoire, appelé « risques locatifs ». Il ne couvre ni vos affaires, ni les dégâts chez les voisins.', n: 'La franchise est la somme qui reste à votre charge.' }],
    ['Faites commencer le contrat le jour de la remise des clés.', { n: s => s.age === '16' ? 'Avant 18 ans, faites cette démarche avec un parent.' : 'L’assurance doit être prête avant votre emménagement.', l: ['L’assurance du locataire', SPU + 'F31321'] }],
    ['Téléchargez l’attestation et envoyez-la au propriétaire.', { n: 'Il peut vous la redemander chaque année.', m: 'Bonjour, vous trouverez ci-joint mon attestation d’assurance habitation, valable à partir du {date}. Bonne journée, {nom}', l: ['La règle officielle', SPU + 'F1349'] }]
  ],
  elec: [
    ['Demandez au propriétaire le numéro du compteur. Il comporte 14 chiffres.', { att: 'J’attends le numéro', j: 3, n: 'Ce numéro s’appelle PDL ou PRM. Il figure aussi sur une ancienne facture, ou sur l’écran d’un compteur Linky.', m: 'Bonjour, afin d’ouvrir le contrat d’électricité à mon nom, pourriez-vous m’envoyer le numéro du compteur (PDL ou PRM, 14 chiffres) ? Le logement est-il aussi raccordé au gaz ? Merci, {nom}' }],
    ['Comparez les offres sur le site du médiateur de l’énergie.', { n: 'Ce service public est gratuit et ne vend rien. Il ne démarche personne par téléphone.', l: ['Ouvrir le comparateur officiel', 'https://comparateur.energie-info.fr/'] }],
    ['Inscrivez-vous en ligne avec le numéro du compteur, l’adresse, la date d’entrée et votre RIB.', { ev: 'Attendre parce que l’électricité fonctionne déjà. Sans contrat à votre nom, le courant peut être coupé.', n: s => 'Faites-le ' + (s.date ? s.dans(-15) : 'environ 15 jours avant votre arrivée') + '. Une demande de dernière minute peut entraîner des frais.', l: ['Les démarches, par énergie-info', 'https://www.energie-info.fr/fiche_pratique/je-demenage-jemmenage-les-demarches-pour-lelectricite-et-le-gaz-naturel/'] }]
  ],
  internet: [
    ['Vérifiez si la fibre est disponible à votre adresse, et avec quels opérateurs.', { n: 'Sur le site officiel, choisissez « Débit à l’adresse ».', l: ['Ouvrir Ma connexion internet', 'https://maconnexioninternet.arcep.fr/'] }],
    ['Comparez le prix après la promotion, la durée d’engagement et les frais d’installation.', { n: 'Pour une personne seule, un forfait mobile avec partage de connexion peut suffire.' }],
    ['Demandez au propriétaire où se trouve la prise.', { m: 'Bonjour, le logement est-il déjà équipé d’une prise fibre ? Si oui, pouvez-vous me dire où elle se trouve et quel est son numéro ? Merci, {nom}' }],
    ['Commandez, puis choisissez un jour où vous pourrez accueillir le technicien.', { att: 'J’attends le technicien', j: 14, n: 'En attendant, vous pouvez utiliser le partage de connexion de votre téléphone.' }]
  ],
  adresse: [
    ['Remplissez le formulaire officiel de changement d’adresse. Il prévient plusieurs services en une seule fois.', { n: 'Il est gratuit. Préparez vos identifiants de l’Assurance maladie, de la Caf et des impôts.', l: ['Ouvrir le formulaire', SPU + 'R11193'] }],
    ['Prévenez vous-même votre banque, votre école ou votre employeur, et vos assurances.', { n: 'Le formulaire officiel ne s’en charge pas.', m: 'Bonjour, je change d’adresse à partir du {date}. Voici ma nouvelle adresse : {adresse}. Pourriez-vous mettre mon dossier à jour ? Merci, {nom}' }],
    ['Inscrivez votre nom sur la boîte aux lettres dès le premier jour.', { n: 'Sans nom, le courrier ne peut pas être distribué. Demandez aussi à vos parents de garder celui qui arrive encore chez eux.' }]
  ],
  edl: [
    ['Avant de signer, faites le tour du logement. Ouvrez les robinets, tirez la chasse d’eau et allumez chaque lampe.', { ev: 'Signer trop vite. Un défaut qui n’est pas écrit à l’entrée peut vous être facturé à votre départ.' }],
    'Photographiez les compteurs d’assez près pour que les chiffres soient lisibles.',
    ['Dans chaque pièce, notez les défauts et prenez-les en photo.', { va: ['Commencer l’état des lieux', 'etat-des-lieux'] }],
    'Demandez que chaque défaut soit écrit sur le document officiel, même les petits. Signez ensuite, et gardez votre exemplaire.'
  ],
  fourni: [
    ['Faites le tour du logement avec la liste officielle.', { m: 'Literie avec couette ou couverture, volets ou rideaux dans la chambre, plaques de cuisson, four ou micro-ondes, réfrigérateur, congélateur ou compartiment, vaisselle, ustensiles, table, sièges, étagères, luminaires, matériel d’entretien.', copie: 'Copier la liste', l: ['La règle officielle', SPU + 'F34769'] }],
    'Vérifiez que le réfrigérateur est froid, que les plaques chauffent et que le lit est stable.',
    ['Comparez avec l’inventaire à signer, et faites écrire ce qui manque ou ce qui est abîmé.', { n: 'Ce document servira de nouveau à votre départ.' }],
    ['S’il manque quelque chose, écrivez aussitôt au propriétaire.', { att: 'J’attends la réponse', j: 7, q: 'Que manque-t-il ?', m: 'Bonjour, il manque les éléments suivants dans le logement meublé : {autre}. Pourriez-vous les fournir rapidement ? Merci, {nom}' }]
  ],
  fumee: [
    'Repérez le détecteur : un petit boîtier rond, fixé au plafond.',
    ['Appuyez quelques secondes sur le bouton central. Est-ce qu’il sonne ?', { oui: 'Oui, il sonne', non: 'Non, ou il n’y en a pas' }],
    ['Changez la pile. Si rien ne change, ou s’il n’y a pas de détecteur, envoyez ce message au propriétaire.', { att: 'J’attends le détecteur', j: 7, n: 'L’installation est à sa charge. Dans un logement vide, la pile est à la vôtre. Dans un meublé, tout est à la charge du propriétaire. Pensez aussi à prévenir votre assurance que le logement est équipé.', m: 'Bonjour, le logement n’a pas de détecteur de fumée en état de marche. Pourriez-vous en faire installer un rapidement ? Merci, {nom}', l: ['La règle officielle', SPU + 'F19950'] }]
  ],
  apl: [
    ['Parlez-en d’abord avec vos parents.', { si: s => s.age !== '30', n: 'S’ils touchent des aides de la Caf pour vous, votre demande peut les arrêter. Comparez ensemble les deux solutions.' }],
    ['Faites la simulation sur caf.fr pour estimer le montant. Elle ne vous engage pas.', { l: ['Ouvrir caf.fr', 'https://www.caf.fr/'] }],
    ['Faites la demande en ligne dès que vous avez emménagé.', { ev: 'Attendre quelques semaines. L’aide commence le mois qui suit la demande, et les mois passés ne sont pas remboursés.', n: s => s.type === 'coloc' ? 'En colocation, chacun fait sa propre demande.' : '', l: ['Ouvrir caf.fr', 'https://www.caf.fr/'] }],
    ['Prévoyez de payer le loyer en entier au début.', { att: 'J’attends la réponse de la Caf', j: 30, n: s => 'La Caf met en moyenne 36,5 jours à traiter un dossier complet.' + (s.fais === 'etudes' ? ' Un numéro répond aux étudiants : 09 69 32 52 52, du lundi au vendredi, de 9 h à 16 h 30.' : ''), l: ['L’APL, page officielle', SPU + 'F12006'] }]
  ],
  reserve: [
    'Refaites le tour du logement après quelques jours. Certains défauts ne se voient qu’à l’usage.',
    ['Prenez chaque défaut en photo et notez-le.', { va: ['Ouvrir mon état des lieux', 'etat-des-lieux'] }],
    ['Envoyez votre demande au propriétaire avant la fin des 10 jours.', { n: 'La lettre est prête en bas de votre état des lieux. Envoyez-la en recommandé pour garder une preuve.' }]
  ],
  double: [
    'Faites faire un double chez un serrurier ou un cordonnier.',
    ['Confiez-le à une personne de confiance qui habite à proximité.', { m: 'Bonjour ! Est-ce que tu accepterais de garder un double de mes clés, au cas où ma porte claquerait ? Merci, {nom}' }],
    ['À qui l’avez-vous confié ? Son nom s’affichera dans « Urgences » si votre porte claque.', { f: 'double' }]
  ]
};

/* ---- L'ASSISTANT : quelques questions, puis une réponse faite pour la personne. Les réponses servent partout, on ne les redemande jamais ----
   Sources, lues en entier le 24/12/2026 : F1169 (papiers), F33453 (Visale), F18490 (Loca-Pass), F12006 et F1563 (aide au logement), F33173 (Mobili-Jeune), F1165 et F34759 (types de bail).
   Le troisième texte d'une question dit pourquoi on la pose. */
const MOI = {
  fais: ['Quelle est votre situation ?', [['etudes', 'Je fais des études'], ['alternance', 'Je suis en alternance'], ['travail', 'J’ai un emploi'], ['cherche', 'Je cherche un emploi'], ['autre', 'Une autre situation']], 'Les documents à fournir et les aides en dépendent.'],
  age: ['Quel âge avez-vous ?', [['16', 'Moins de 18 ans'], ['18', 'De 18 à 29 ans'], ['30', '30 ans ou plus']], 'Certaines aides s’arrêtent à 30 ans.'],
  bourse: ['Touchez-vous une bourse de l’État ?', [['oui', 'Oui'], ['non', 'Non']], 'Elle ouvre droit à d’autres aides.'],
  vit: ['Où habitez-vous aujourd’hui ?', [['parents', 'Chez mes parents ou un proche'], ['loue', 'Dans un logement que je loue']], 'Le justificatif de domicile n’est pas le même.'],
  garant: ['Un proche peut-il se porter garant ?', [['oui', 'Oui'], ['non', 'Non, ou je ne sais pas']], 'Un garant s’engage à payer le loyer si vous ne le pouvez pas.'],
  idf: ['Où cherchez-vous un logement ?', [['idf', 'En Île-de-France'], ['ailleurs', 'Dans une autre région']], 'Le loyer maximum accepté dépend de la région.'],
  sejour: ['Avez-vous un titre de séjour délivré pour vos études ?', [['non', 'Non'], ['oui', 'Oui']], 'Depuis le 1er juillet 2026, une règle particulière s’applique dans ce cas.'],
  vehicule: ['Avez-vous un véhicule à votre nom ?', [['oui', 'Oui'], ['non', 'Non']], 'Voiture, moto ou scooter : l’adresse de la carte grise est à changer.'],
  prive: ['Dans quel secteur travaillez-vous ?', [['prive', 'Une entreprise privée'], ['agri', 'Une entreprise agricole'], ['public', 'Le secteur public']], 'Cette aide ne concerne pas toutes les entreprises.'],
  duree: ['Combien de temps pensez-vous rester ?', [['court', 'Moins de dix mois'], ['long', 'Un an ou plus'], ['sais', 'Je ne sais pas encore']], 'Certains contrats sont prévus pour les séjours courts.'],
  meubles: ['Avez-vous déjà des meubles ?', [['oui', 'Oui, l’essentiel'], ['non', 'Non, ou très peu']], 'Un logement vide est à meubler entièrement.'],
  partage: ['Accepteriez-vous de partager un logement ?', [['oui', 'Oui'], ['non', 'Non, je préfère un logement à moi']], 'En colocation, le loyer est partagé.']
};
/* ---- les types de logement : ils servent au bilan et à la comparaison. type et meuble = ce que l'appli retient ; l = trois faits, sans avis ; plus = ce qui joue en sa faveur, d'après les réponses.
   Sources : F1165 et F34759 (vide, meublé, mobilité), F34661 (colocation), F34635 (chez l'habitant), F31912 (Crous), F2018 (foyers) ---- */
const eleve = s => s.fais === 'etudes', MOBILITE = s => ['etudes', 'alternance', 'autre'].includes(s.fais);
const TYPES = {
  crous: { n: 'Logement du Crous', pic: ['toque', 'bleu'], type: 'res', meuble: true, l: ['De 200 à 500 € par mois en résidence traditionnelle', 'Meublé, avec l’eau, l’électricité et internet compris', 'Réservé aux étudiants, boursiers en priorité'], plus: s => eleve(s) ? [4, 'Un loyer modéré, pour les étudiants.'] : [-9] },
  foyer: { n: 'Foyer Habitat jeunes', pic: ['immeuble', 'corail'], type: 'res', meuble: true, l: ['De 16 à 25 ans, parfois jusqu’à 30 ans', 'Contrat d’un mois, renouvelé automatiquement', 'Surtout pour les jeunes qui travaillent ou en insertion'], plus: s => eleve(s) || s.age === '30' ? [-9] : [3, 'Prévu pour les jeunes qui commencent à travailler.'] },
  coloc: { n: 'Colocation', pic: ['personnes', 'mauve'], type: 'coloc', meuble: true, l: ['Le loyer et les charges sont partagés', 'Chacun peut demander sa propre aide au logement', 'Un point du bail à surveiller : la clause de solidarité'], plus: s => s.partage === 'oui' ? [4, 'Vous acceptez de partager un logement.'] : [-5] },
  meuble: { n: 'Logement meublé', pic: ['canape', 'vert'], type: 'loc', meuble: true, l: ['Bail d’un an, ou de neuf mois pour un étudiant', 'Dépôt de garantie : deux mois de loyer au maximum', 'Préavis d’un mois pour partir'], plus: s => s.duree === 'court' ? [4, MOBILITE(s) ? 'Un bail mobilité existe pour les séjours d’un à dix mois, sans dépôt de garantie.' : 'Vous pouvez partir avec un préavis d’un mois.'] : s.meubles === 'non' ? [3, 'Vous n’avez pas de meubles à acheter.'] : [1, 'Rien à transporter ni à acheter en arrivant.'] },
  hab: { n: 'Chambre chez l’habitant', pic: ['personne', 'jaune'], type: 'hab', meuble: true, l: ['Une chambre meublée d’au moins 9 m²', 'Un forfait de charges, écrit dans le contrat', 'Aide au logement possible si un bail est signé'], plus: s => (s.partage === 'oui' ? [2, 'Vous acceptez de partager, et la chambre est meublée.'] : [-1, 'La chambre est meublée.']) },
  vide: { n: 'Logement vide', pic: ['porte', 'bleu'], type: 'loc', meuble: false, l: ['Bail de trois ans, que vous pouvez quitter avant', 'Dépôt de garantie : un mois de loyer au maximum', 'Les meubles sont à prévoir'], plus: s => s.meubles === 'oui' && s.duree !== 'court' ? [4, 'Vous avez déjà l’essentiel des meubles.'] : s.duree === 'court' ? [-3] : [0, 'Le dépôt de garantie est moins élevé.'] }
};
const ASSISTANT = {
  /* les solutions de logement qui correspondent aux réponses : les trois premières d'abord, les autres repliées */
  choix: { q: () => ['duree', 'meubles', 'partage'], r: m => { const l = Object.entries(TYPES).map(([k, t]) => [k, ...t.plus(m)]).filter(x => x[1] > -9).sort((a, b) => b[1] - a[1]); return { t: 'Ces solutions correspondent à vos réponses', p: 'Choisissez celle que vous préférez : votre parcours s’adaptera. Vous pourrez changer d’avis.', types: l.slice(0, 3), autres: l.slice(3), l: [], s: ['Les trois types de bail', SPU + 'F1165'] } } },
  dossier: { q: m => ['fais', m.fais === 'etudes' && 'bourse', 'vit', 'garant'], r: m => ({
    t: 'Voici les documents à réunir', cases: 1, l: [
      'Une pièce d’identité : carte d’identité, passeport ou permis de conduire',
      m.vit === 'parents' ? ['Une attestation d’hébergement, signée par la personne qui vous loge', 'hebergement'] : 'Vos trois dernières quittances de loyer',
      ...({ etudes: ['Votre carte d’étudiant ou votre certificat de scolarité'], alternance: ['Votre contrat d’alternance', 'Vos trois dernières fiches de paie, si vous en avez déjà'], travail: ['Votre contrat de travail, ou une attestation de votre employeur', 'Vos trois dernières fiches de paie'], cherche: ['Le justificatif de vos allocations, si vous en touchez'], autre: ['Un document sur votre situation ou vos ressources'] }[m.fais] || []),
      ...(m.fais === 'etudes' && m.bourse === 'oui' ? ['Votre avis d’attribution de bourse'] : []),
      'Votre dernier avis d’imposition, si vous en avez un à votre nom',
      'Votre simulation d’aide au logement, faite sur caf.fr',
      ...(m.garant === 'oui' ? ['Pour votre garant : sa pièce d’identité, un justificatif de domicile, son contrat de travail, ses trois dernières fiches de paie et son dernier avis d’imposition'] : [])],
    n: m.garant === 'oui' ? 'Le propriétaire ne peut demander que des documents de la liste officielle. La carte Vitale et les relevés de compte n’en font pas partie.' : 'Pour le garant, consultez l’étape suivante : Visale est une solution gratuite.', s: ['La liste officielle', SPU + 'F1169'] }) },
  visale: { q: m => ['garant', ...(m.garant === 'non' ? ['age', 'fais', 'idf'] : [])], r: m => {
    const s = ['Les conditions officielles', SPU + 'F33453'], idf = m.idf === 'idf';
    if (m.garant === 'oui') return { t: 'Votre proche peut être votre garant', p: 'Il s’engage à payer le loyer si vous ne le pouvez pas. Demandez-lui les documents de votre liste. Visale reste utile si le propriétaire refuse ce garant.', l: [], s, fin: 1 };
    if (m.age === '30') return { t: 'Visale est possible dans certains cas', p: 'À partir de 30 ans, la garantie s’adresse surtout aux salariés du privé : embauche de moins de six mois, ou salaire net de 1 710 € par mois au maximum. Vérifiez votre cas sur la page officielle.', l: [], s };
    const debut = m.age === '16' ? 'À partir de 17 ans et 10 mois, ' : '', eleve = m.fais === 'etudes' || m.fais === 'alternance';
    return { t: m.age === '16' ? 'Visale est possible à partir de 17 ans et 10 mois' : eleve ? 'Vous pouvez demander Visale' : 'Vous pouvez demander Visale, selon le loyer', p: debut ? (eleve ? 'Ensuite, les conditions sont les mêmes que pour les étudiants majeurs. ' : '') + 'Avant cet âge, il faut un autre garant.' : '', l: eleve ? [idf ? 'Loyer jusqu’à 1 000 €, charges comprises : aucune condition de revenus' : 'Loyer jusqu’à 840 €, ou 680 € selon la commune, charges comprises : aucune condition de revenus', idf ? 'De 1 000 € à 1 940 € : il faut toucher plus de 2 000 € par mois' : 'Au-delà, et jusqu’à 1 575 € ou 1 365 € selon la commune : il faut justifier de revenus'] : [idf ? 'Le loyer ne doit pas dépasser 1 940 €, charges comprises' : 'Le loyer ne doit pas dépasser 1 575 €, ou 1 365 € selon la commune, charges comprises', 'Il ne doit pas non plus dépasser la moitié de ce que vous touchez par mois'], n: 'Le propriétaire ne doit pas être un membre de votre famille.', s } } },
  locapass: { q: m => ['fais', m.fais === 'etudes' && 'bourse', m.fais !== 'etudes' && 'age'], r: m => {
    const s = ['Les conditions officielles', SPU + 'F18490'], oui = m.fais === 'etudes' ? m.bourse === 'oui' : m.fais === 'alternance' || m.fais === 'cherche' ? m.age !== '30' : true;
    if (m.fais === 'autre' && m.age !== '30') return { t: 'Vérifiez votre situation', p: 'Avant 30 ans, l’avance s’adresse aux personnes en recherche d’emploi, en alternance, ou qui ont un emploi non permanent. Sinon, le fonds de solidarité pour le logement de votre département peut vous aider.', l: [], s };
    return oui ? { t: m.fais === 'travail' ? 'Vous y avez droit si vous travaillez dans le privé' : 'Vous pouvez demander l’avance Loca-Pass', p: m.fais === 'travail' ? 'Avant 30 ans, un contrat court dans le public convient aussi.' : '', l: ['Jusqu’à 1 200 € pour payer le dépôt de garantie', 'Sans intérêts ni frais de dossier', 'À rembourser à partir du troisième mois, 20 € par mois au minimum'], s } : { t: 'Vérifiez votre situation', p: m.fais === 'etudes' ? 'Sans bourse, il faut un CDD ou un stage d’au moins trois mois. Sinon, le fonds de solidarité pour le logement de votre département peut vous aider.' : 'À partir de 30 ans, cette avance est réservée aux salariés du privé. Sinon, le fonds de solidarité pour le logement de votre département peut vous aider.', l: [], s } } },
  apl: { q: m => ['age', m.fais === 'etudes' && 'sejour'], r: m => ({ t: 'Préparez ces documents', b: 'J’ai tout, continuer', p: m.fais === 'etudes' && m.sejour === 'oui' ? 'Avec un titre de séjour pour études, l’aide est possible dans trois cas seulement : une bourse sur critères sociaux, une activité professionnelle, ou un contrat d’apprentissage ou de professionnalisation.' : m.type === 'hab' ? 'Chez l’habitant, l’aide n’est possible que si vous avez signé un bail.' : '', l: ['Votre bail, ou l’attestation remise par la résidence', 'Un RIB à votre nom', 'Une adresse e-mail', 'Les coordonnées du propriétaire, ou le numéro Siret de l’agence'], n: m.age === '16' ? 'Il n’y a pas d’âge minimum. Vos parents signent le bail, mais la quittance de loyer peut être à votre nom.' : 'La demande se fait uniquement en ligne, en créant un compte sur caf.fr.', s: m.fais === 'etudes' ? ['L’aide au logement des étudiants', SPU + 'F1563'] : ['L’APL, page officielle', SPU + 'F12006'] }) },
  mobili: { q: () => ['prive'], r: m => { const s = ['Les conditions officielles', SPU + 'F33173'];
    if (m.prive === 'public') return { t: 'Cette aide ne s’applique pas au secteur public', p: 'Elle est réservée aux alternants des entreprises privées. L’aide au logement de la Caf reste possible.', l: [], s, fin: 1 };
    if (m.prive === 'agri') return { t: 'Une aide semblable existe dans l’agriculture', p: 'Elle s’appelle Agri-Mobili-Jeune. La page officielle explique comment vérifier vos droits.', l: [], s: ['Quitter le domicile de ses parents', SPU + 'F34635'], fin: 1 };
    return { t: 'Vous pouvez demander Mobili-Jeune, sous conditions', p: '', l: ['De 10 à 100 € par mois, pendant deux années de formation au maximum', 'Un salaire brut de 2 276,82 € par mois au maximum', 'Un logement pris pour vous rapprocher de l’école ou de l’entreprise, à plus de 70 km ou de 40 minutes de l’ancienne adresse'], n: 'Elle est aussi possible si vous payez deux loyers en même temps. Elle est versée dans la limite du budget disponible.', s } } },
  papiers: { q: () => ['vehicule'], r: m => ({ t: 'Voici ce qui vous concerne', b: 'Commencer', l: [...(m.vehicule === 'oui' ? ['La carte grise, à changer dans le mois'] : []), ...(m.age !== '16' && m.sejour !== 'oui' ? ['L’inscription sur la liste électorale'] : []), 'Le médecin, si le vôtre est devenu trop loin', ...(m.age === '18' ? ['La déclaration d’impôts, à décider avec vos parents'] : []), ...(m.age !== '30' && m.sejour !== 'oui' ? ['Le service national, avant 25 ans'] : []), ...(m.sejour === 'oui' ? ['Le titre de séjour, dont l’adresse est à modifier'] : [])], n: 'Vous n’êtes pas obligé de changer l’adresse de votre carte d’identité, de votre passeport ni de votre permis de conduire.', s: ['La page officielle', SPU + 'F34635'] }) }
};
/* les documents que l'appli rédige elle-même */
const LETTRES = { hebergement: { t: 'Attestation d’hébergement', champs: ['hote', 'hoteadresse', 'nom', 'ville'], c: 'Je soussigné(e) {hote}, demeurant au {hoteadresse}, atteste sur l’honneur que {nom} réside à mon domicile.\n\nFait à {ville}, le {jour}.\n\nSignature :' } };
const DEMANDES = { nom: 'Votre prénom et nom', date: 'Date de remise des clés', adresse: 'Adresse du logement', surface: 'Surface en m²', pieces: 'Nombre de pièces', lieu: 'Adresse ou quartier du logement' };
const CHAMPS = { nom: 'votre prénom et nom', date: 'la date d’entrée', adresse: 'l’adresse du logement', surface: 'surface', pieces: 'nombre', lien: 'le lien', lieu: 'adresse ou quartier', autre: 'à compléter', hote: 'Prénom et nom de la personne qui vous loge', hoteadresse: 'Son adresse complète', ville: 'Ville' };

/* ---- urgences. Ici, et ici seulement, des ordres courts : on n'a pas le temps de lire. Une étape à l'écran à la fois. g = grave ; tel = toujours visible ;
   {eau} {tableau} {proprio} {assurance} {gardien} viennent de la fiche ; q = à savoir, à la fin ; p = proposé tout de suite sur la page ---- */
const SECOURS = [
  { id: 'feu', g: 1, p: 1, t: 'Un feu se déclare', tel: [['18', 'Pompiers'], ['114', 'Par SMS, si vous ne pouvez pas parler']], e: ['Casserole en feu : coupez la plaque et posez un couvercle dessus. Ne versez jamais d’eau.', 'Autre feu, ou feu qui continue : sortez et fermez la porte derrière vous. Ne prenez pas l’ascenseur.', 'Une fois dehors, appelez le 18. Donnez l’adresse et l’étage.', 'S’il y a de la fumée dans l’escalier, restez chez vous, porte fermée, avec un linge mouillé en bas. Montrez-vous à la fenêtre.'] },
  { id: 'gaz', g: 1, p: 1, t: 'Il y a une odeur de gaz', tard: 1, tel: [['0 800 47 33 33', 'Urgence gaz, gratuit, jour et nuit']], e: ['Ne touchez à aucun interrupteur, n’allumez rien, et ne téléphonez pas d’ici.', 'Ouvrez les fenêtres.', 'Sortez.', 'Une fois dehors, appelez.'] },
  { id: 'co', g: 1, t: 'Mal de tête ou nausée près d’un chauffage', tel: [['18', 'Pompiers'], ['15', 'Samu']], e: ['Ouvrez tout et sortez. Il peut s’agir d’un gaz sans odeur.', 'Appelez depuis l’extérieur, même si vous vous sentez déjà mieux.', 'Ne rentrez pas avant l’accord des secours.'] },
  { id: 'eau', p: 1, t: 'Il y a une fuite d’eau', e: ['Fermez l’arrivée d’eau. {eau}', 'Si l’eau approche d’une prise, coupez le courant au tableau, sans marcher dans l’eau. {tableau}', 'Prenez des photos, puis épongez.', 'Prévenez le voisin du dessous et votre propriétaire. {proprio}', 'Appelez votre assurance. Vous avez 5 jours ouvrés pour le faire. {assurance}'], q: 'Un joint usé est à la charge du locataire. Une canalisation trop vieille est en principe à la charge du propriétaire.' },
  { id: 'courant', p: 1, t: 'Il n’y a plus de courant', e: ['Regardez dehors. Si tout le quartier est éteint, il faut attendre. Pour vous renseigner : 09 72 67 50, suivi du numéro de votre département.', 'Sinon, allez au tableau et relevez la manette qui est tombée. {tableau}', 'Si elle retombe, débranchez tout, relevez-la, puis rebranchez les appareils un par un pour trouver celui en cause.', 'Si elle retombe alors que rien n’est branché, n’insistez pas et appelez votre propriétaire. {proprio}'] },
  { id: 'cles', p: 1, t: 'La porte a claqué', e: ['Cherchez qui possède un double. {double} {proprio} {gardien}', 'Si personne n’en a, appelez votre assurance. Certaines paient le serrurier. {assurance}', 'N’appelez pas un numéro trouvé sur une carte dans l’entrée. Demandez un devis écrit avant toute intervention.', 'Payez à la fin, et demandez une facture.'], q: 'Une porte simplement claquée s’ouvre souvent sans dégât. Si le serrurier veut percer tout de suite, refusez.' },
  { id: 'wc', p: 1, t: 'Les toilettes sont bouchées', e: ['Ne tirez plus la chasse d’eau.', 'Versez du liquide vaisselle, puis un seau d’eau chaude mais pas bouillante. Attendez un quart d’heure.', 'Avec une ventouse, poussez doucement et tirez fort, une dizaine de fois.', 'Demandez aux voisins. S’ils ont le même problème, il vient de l’immeuble et il faut appeler. {gardien} {proprio}'] },
  { id: 'froid', t: 'Il n’y a plus de chauffage ou d’eau chaude', e: ['Vérifiez d’abord le thermostat, les piles et le disjoncteur.', 'Demandez aux voisins. S’ils n’en ont plus non plus, le problème vient de l’immeuble.', ['Écrivez au propriétaire, avec la date et une photo. {proprio}', { m: 'Bonjour, depuis le {autre}, je n’ai plus de chauffage ou d’eau chaude. J’ai vérifié le thermostat et le disjoncteur. Pourriez-vous faire intervenir quelqu’un rapidement, et m’indiquer la date ? Merci, {nom}' }], 'S’il ne répond pas, appelez l’ADIL de votre département. Ses conseils sont gratuits.'], q: 'Continuez à payer votre loyer pendant ce temps.', l: ['Trouver votre ADIL', 'https://www.anil.org/lanil-et-les-adil/votre-adil/'] },
  { id: 'moisi', t: 'Des taches noires apparaissent sur un mur', e: ['Prenez-les en photo, avec la date.', 'Ouvrez les fenêtres 5 à 10 minutes par jour, et ne bouchez jamais les aérations.', ['Si elles reviennent, écrivez au propriétaire en recommandé. {proprio}', { m: 'Bonjour, des moisissures sont apparues à cet endroit du logement : {autre}. J’aère tous les jours et elles reviennent malgré tout. Vous trouverez les photos ci-jointes. Pourriez-vous faire vérifier l’humidité et la ventilation, et m’indiquer la date ? Merci, {nom}' }]] }
];

/* ---- LA MAISON : tout tourne autour d'elle. Trois moments. Le cœur, ce sont les démarches ; l'installation vient autour.
   Une étape = l'action tout de suite, déjà préparée par l'appli ; ce qu'il faut retenir vient après, et se range dans le carnet. Quand elle est faite, la maison avance.
   id ; n = le mot écrit sur le carton ; p = la pièce où il est posé ; x, y = l'endroit préféré ; si = pour qui (d'après les réponses) ; des = le moment où l'étape apparaît, j = le dernier où elle a un sens (0 je cherche, 1 j'ai trouvé, 2 j'ai signé, 3 j'habite ; sans rien : 3) ;
   a = ce qui apparaît (rien : la pièce se peint) ; t, d = le titre et une phrase ;
   e = comment faire ; r = ce qu'on retient ; ok = le mot du bouton quand c'est déjà réglé ; m = 1 : meuble, pas démarche ---- */
const de = o => ({ ...ESSAIS.find(e => e.o === o), m: 1 }), dem = id => ({ ...DEMARCHES[id], e: GUIDES[id] });
const enLocation = s => s.type !== 'res', contrats = s => s.type === 'loc' || s.type === 'coloc', nu = s => !s.meuble && contrats(s);
const MAISON = [
  { t: 'Je cherche', fini: 'Votre recherche est terminée', suite: 'Vous pouvez passer à la préparation de votre arrivée.', l: [
    { id: 'budget', des: 0, j: 0, n: 'Budget', p: 'cuisine', x: 8.6, y: 2.2, ...dem('budget'), r: 'Le loyer n’est qu’une partie des dépenses. Ajoutez les charges, l’électricité, internet, l’assurance, les transports et les courses avant d’accepter.' },
    { id: 'choix', des: 0, j: 0, si: s => s.sais === false, n: 'Logement', p: 'sejour', x: 4.6, y: 6.6, ...dem('choix'), ok: 'Je sais déjà ce que je cherche', r: 'Un logement vide demande des meubles et un dépôt d’un mois de loyer au maximum. Un meublé demande jusqu’à deux mois de dépôt, mais rien à acheter.' },
    { id: 'dossier', des: 0, j: 0, n: 'Dossier', p: 'chambre', x: 1.5, y: 1.4, ...dem('dossier'), r: 'La loi fixe la liste des documents qu’un propriétaire peut demander. Les relevés de compte et la carte Vitale n’en font pas partie : vous pouvez refuser.' },
    { id: 'visale', des: 0, j: 1, si: s => s.garant !== 'oui', n: 'Garant', p: 'eau', x: 5.4, y: 2.2, ...dem('visale'), ok: 'J’ai déjà un garant', r: 'Visale est un garant gratuit, accessible avant 30 ans sous certaines conditions. La demande se fait avant la signature du bail.' },
    { id: 'logetu', des: 0, j: 0, si: s => s.type === 'res' && eleve(s), n: 'Résidence', p: 'cuisine', x: 8.8, y: 2.4, ...dem('logetu'), ok: 'J’ai trouvé une place', r: 'Quand le Crous vous attribue un logement, vous avez 48 heures pour confirmer.' },
    { id: 'foyer', des: 0, j: 0, si: s => s.type === 'res' && !eleve(s), n: 'Foyer', p: 'cuisine', x: 8.8, y: 2.4, ...dem('foyer'), ok: 'J’ai trouvé une place', r: 'On contacte directement le foyer de son choix. La mairie peut donner les coordonnées.' },
    { id: 'crous', des: 2, j: 2, si: s => s.type === 'res', n: 'Arrivée', p: 'sejour', x: 2.6, y: 5.5, ...dem('crous'), r: 'Dans une résidence, les draps et la vaisselle ne sont pas toujours fournis. Demandez la liste avant d’acheter.' },
    { id: 'visite', des: 0, j: 0, si: enLocation, n: 'Visites', p: 'sejour', x: 2.6, y: 5.5, ...dem('visite'), ok: 'J’ai trouvé un logement', r: 'On ne verse jamais d’argent avant d’avoir visité le logement et signé le bail.' },
    { id: 'bail', des: 1, j: 1, si: enLocation, n: 'Bail', p: 'entree', x: 8.5, y: 6, ...dem('bail'), ok: 'Le bail est signé', r: 'Le dépôt de garantie est limité à un mois de loyer sans les charges pour un logement vide, et à deux mois pour un meublé.' },
    { id: 'locapass', des: 1, si: s => s.arrive !== 'plus', n: 'Dépôt', p: 'cuisine', x: 9.2, y: 2.8, ...dem('locapass'), ok: 'Je n’en ai pas besoin', r: 'L’avance Loca-Pass finance le dépôt de garantie jusqu’à 1 200 €, sans intérêts. Elle se demande au plus tard deux mois après l’entrée dans le logement.' }
  ] },
  { t: 'J’emménage', fini: 'Vous êtes dans votre logement', suite: 'L’essentiel est fait. Il reste quelques démarches, puis l’aménagement.', l: [
    { id: 'assurance', des: 2, j: 2, n: 'Assurance', p: 'entree', x: 9.3, y: 6.6, a: ['parapluie'], ...dem('assurance'), r: 'L’assurance habitation est obligatoire pour un locataire. Sans elle, le propriétaire peut mettre fin au bail.' },
    { id: 'elec', des: 2, j: 2, si: contrats, n: 'Électricité', p: 'chambre', x: 2.2, y: .8, a: ['chevet'], ...dem('elec'), r: 'Il faut un contrat à votre nom, même si l’électricité fonctionne déjà. Sinon, le courant peut être coupé.' },
    { id: 'internet', des: 2, j: 2, si: contrats, n: 'Internet', p: 'sejour', x: 4.4, y: 5, a: ['box'], ...dem('internet'), r: 'Le prix affiché est souvent celui de la promotion. Vérifiez le prix qui s’applique ensuite, et la durée d’engagement.' },
    { id: 'adresse', n: 'Adresse', p: 'entree', x: 7.9, y: 4.6, a: ['boite'], ...dem('adresse'), r: 'Un seul formulaire officiel et gratuit prévient les impôts, la Caf et l’Assurance maladie. Votre banque et votre école sont à prévenir vous-même.' },
    { id: 'transport', des: 2, j: 2, n: 'Transport', p: 'cuisine', x: 8.6, y: 2.4, a: ['velo'], ...de('clefs'), r: 'Pour louer un camion, il faut un certain âge et un certain nombre d’années de permis. Vérifiez ces conditions avant de réserver.' },
    { id: 'edl', si: s => s.ou !== 'habite' || s.arrive === '10j' && (s.entre || enLocation(s)), n: 'État des lieux', p: 'sejour', x: 1.3, y: 6.7, a: ['cadre'], ...dem('edl'), r: 'Un défaut qui n’est pas écrit à l’entrée peut vous être facturé à la sortie. Vous avez dix jours après sa date pour en faire ajouter un.' },
    { id: 'fourni', si: s => s.meuble && contrats(s) && s.arrive !== 'plus', n: 'Meubles fournis', p: 'cuisine', x: 9.2, y: 2.8, a: ['plante'], ...dem('fourni'), r: 'Un meublé doit permettre de dormir, cuisiner, manger et ranger. S’il manque un élément de la liste officielle, vous pouvez le réclamer.' },
    { id: 'fumee', n: 'Fumée', p: 'chambre', x: .7, y: 2.7, a: ['fumee'], ...dem('fumee'), r: 'C’est au propriétaire d’installer le détecteur de fumée. Vérifiez dès le premier jour qu’il sonne.' }
  ] },
  { t: 'Je m’installe', fini: 'Votre logement est prêt', suite: 'Toutes les étapes sont terminées. Vos fiches restent disponibles dans l’aide.', l: [
    { id: 'apl', n: 'Aide au loyer', p: 'sejour', x: 5.2, y: 5.2, a: ['tirelire'], ...dem('apl'), r: 'L’aide au logement commence le mois qui suit la demande. Les mois écoulés avant sont perdus.' },
    { id: 'mobili', si: s => s.fais === 'alternance' && s.age !== '30', n: 'Mobili-Jeune', p: 'sejour', x: 4.6, y: 6.4, a: [], ...dem('mobili'), r: 'Mobili-Jeune aide les alternants de moins de 30 ans à payer leur loyer. La demande se fait au plus tard cinq mois après le début du contrat.' },
    { id: 'papiers', n: 'Papiers', p: 'entree', x: 7.9, y: 5.2, a: [], ...dem('papiers'), r: 'Vous avez un mois pour changer l’adresse de votre carte grise. C’est gratuit les trois premières fois, et l’oubli peut coûter 135 € d’amende.' },
    { id: 'double', si: contrats, n: 'Double des clés', p: 'entree', x: 8.4, y: 5.4, a: ['clefs'], ...dem('double'), r: 'Certaines assurances paient le serrurier : appelez la vôtre en premier. Demandez toujours un devis écrit avant l’intervention.' },
    { id: 'outils', n: 'Mesures', p: 'cuisine', x: 7.7, y: 3, a: ['outils'], ...de('outils'), r: 'Mesurez la porte et l’escalier avant d’acheter un gros meuble, et pas seulement son futur emplacement.' },
    { id: 'lit', si: nu, n: 'Lit', p: 'chambre', x: .9, y: 1.3, a: ['lit'], ...de('lit'), ok: 'J’ai déjà un lit', r: 'Un matelas d’occasion peut cacher des punaises de lit. Un sommier d’occasion convient, si vous en examinez bien les fentes.' },
    { id: 'frigo', si: nu, n: 'Réfrigérateur', p: 'cuisine', x: 8.7, y: 1.6, a: ['frigo'], ...de('frigo'), ok: 'J’en ai déjà un', r: 'Un réfrigérateur transporté couché doit rester debout 24 heures avant d’être branché.' },
    { id: 'casserole', n: 'Vaisselle', p: 'cuisine', x: 9.4, y: 2.9, a: ['casserole'], ...de('casserole'), ok: 'J’ai ce qu’il faut', r: 'Si une casserole prend feu, ne versez jamais d’eau. Coupez la plaque et posez un couvercle. Si le feu continue, sortez, fermez la porte et appelez le 18.' },
    { id: 'miroir', n: 'Salle d’eau', p: 'eau', x: 5.4, y: 2, a: ['miroir'], ...de('miroir'), ok: 'J’ai ce qu’il faut', r: 'Aérez 5 à 10 minutes par jour et ne bouchez jamais les aérations. Sinon, l’humidité provoque des taches noires.' },
    { id: 'table', si: nu, n: 'Table', p: 'sejour', x: 5.2, y: 5.3, a: ['table', 'plante'], ...de('table'), ok: 'J’ai déjà une table', r: 'Tracer un meuble au sol avec du ruban adhésif permet de vérifier qu’il ne gênera pas le passage.' },
    { id: 'etagere', n: 'Rangement', p: 'chambre', x: 3.2, y: 1, a: ['etagere', 'armoire'], ...de('etagere'), ok: 'J’ai ce qu’il faut', r: 'Un meuble haut peut basculer. Il faut le fixer au mur, avec l’accord du propriétaire pour percer.' },
    { id: 'machine', n: 'Linge', p: 'eau', x: 4.9, y: 2.7, a: ['machine', 'etendoir'], ...de('machine'), r: 'En cas de fuite : l’eau d’abord, le courant ensuite, sans marcher dans l’eau. Vous avez 5 jours ouvrés pour prévenir votre assurance.' },
    { id: 'bureau', n: 'Bureau', p: 'chambre', x: 3.2, y: 2.8, a: ['bureau'], ...de('bureau'), ok: 'J’ai déjà un bureau', r: 'Il ne faut jamais brancher une multiprise sur une autre.' },
    { id: 'tapis', n: 'Décoration', p: 'sejour', x: 2.6, y: 5.7, a: ['tapis'], ...de('tapis'), r: 'Un locataire peut percer pour un cadre ou un miroir. Il doit reboucher les trous avant de rendre le logement.' },
    { id: 'canape', n: 'Canapé', p: 'sejour', x: .8, y: 5.6, a: ['canape', 'basse', 'enceinte'], ...de('canape'), ok: 'J’en ai déjà un', r: 'Avant d’acheter un canapé d’occasion, examinez les coutures. De petites taches noires peuvent indiquer des punaises de lit.' }
  ] }
];
/* ---- LES SITUATIONS : une courte mise en situation, dans le carnet, pour se tester. Jamais avant l'action. Rien d'inventé : chaque règle est déjà sourcée plus haut ou dans questions.js.
   s = la situation ; b = le bon choix dans c. Autres formes : trouve = des lignes à lire, celles qui posent problème portent leur explication ; tri = des papiers à donner (1) ou à refuser (0) ;
   ordre = des gestes, écrits dans le bon ordre ; defauts = des choses à repérer dans la maison, avec leur nom ---- */
const SITUATIONS = {
  budget: { s: 'Vous touchez 900 € par mois. On vous propose un studio à 600 €, charges comprises. Est-ce raisonnable ?', c: ['Oui, il reste 300 €', 'Non, le budget est trop serré'], b: 1, v: 'Il resterait 300 €, soit environ 10 € par jour pour tout le reste.' },
  dossier: { s: 'L’agence vous demande ces documents. Lesquels acceptez-vous de donner ?', tri: [['Votre pièce d’identité', 1], ['Vos relevés de compte', 0], ['Un justificatif de domicile', 1], ['Votre carte Vitale', 0], ['Votre carte d’étudiant', 1]] },
  choix: { s: 'Vous partez six mois pour un stage et vous n’avez aucun meuble. Quel logement est le plus adapté ?', c: ['Un logement vide', 'Un logement meublé'], b: 1 },
  logetu: { s: 'Vous êtes étudiant et vous n’avez pas de bourse. Pouvez-vous demander un logement du Crous ?', c: ['Non, il faut une bourse', 'Oui, les logements restants sont ouverts à tous les étudiants'], b: 1 },
  foyer: { s: 'Vous avez 19 ans et un contrat de travail. Comment demander une place dans un foyer Habitat jeunes ?', c: ['Je contacte directement le foyer', 'Je m’adresse à la Caf'], b: 0 },
  mobili: { s: 'Vous commencez une alternance dans une entreprise privée. Quand demander Mobili-Jeune ?', c: ['Au plus tard cinq mois après le début du contrat', 'À la fin du contrat'], b: 0 },
  visale: { s: 'Le propriétaire demande un garant, mais aucun proche ne peut l’être. Que faites-vous ?', c: ['Je renonce à ce logement', 'Je demande la garantie Visale'], b: 1 },
  crous: { s: 'Vous arrivez en résidence dans une semaine. Achetez-vous déjà des draps et de la vaisselle ?', c: ['Oui, par précaution', 'Non, je demande d’abord ce qui est fourni'], b: 1 },
  visite: { s: 'Lisez cette annonce. Trois éléments doivent vous alerter : touchez-les.', trouve: [['Studio meublé de 25 m², proche du centre'], ['Deux fois moins cher que les autres du quartier', 'Un prix très bas sert souvent à attirer les victimes.'], ['Libre immédiatement'], ['Je suis à l’étranger, la visite est impossible', 'On ne loue jamais un logement sans l’avoir vu.'], ['Cuisine équipée, troisième étage'], ['Envoyez 200 € pour réserver', 'Il est interdit de demander de l’argent avant la signature du bail.']] },
  bail: { s: 'Voici le bail d’un logement vide. Trois lignes posent problème : touchez-les.', trouve: [['Loyer : 500 €, plus 40 € de charges'], ['Dépôt de garantie : 1 000 €', 'Pour un logement vide, il est limité à un mois de loyer sans les charges, donc 500 €.'], ['Surface : 24 m²'], ['Durée : trois ans'], ['Le locataire paie toutes les réparations, même les plus importantes', 'Les grosses réparations sont à la charge du propriétaire.'], ['Diagnostics du logement : à demander plus tard', 'Ils doivent être joints au bail.']] },
  locapass: { s: 'Votre dossier est accepté, mais il vous manque 500 € pour le dépôt de garantie. Que faites-vous ?', c: ['Je refuse le logement', 'Je demande l’avance Loca-Pass'], b: 1 },

  assurance: { s: 'Vous recevez les clés demain et vous n’avez pas encore d’assurance habitation. Que faites-vous ?', c: ['J’en prends une aujourd’hui, en ligne', 'Je m’en occuperai plus tard'], b: 0 },
  elec: { s: 'À votre arrivée, l’électricité fonctionne déjà. Que faites-vous ?', c: ['Rien, puisqu’elle fonctionne', 'Je prends un contrat à mon nom'], b: 1 },
  internet: { s: 'Une offre internet est affichée à petit prix, « offre de bienvenue ». Que vérifiez-vous en premier ?', c: ['Le débit maximum', 'Le prix après la promotion'], b: 1 },
  adresse: { s: 'Vous devez prévenir les impôts, la Caf et l’Assurance maladie. Comment faites-vous ?', c: ['Je remplis un seul formulaire en ligne', 'J’écris à chaque organisme'], b: 0 },
  transport: { s: 'Vous avez le permis depuis six mois et vous voulez louer un camion. Par quoi commencez-vous ?', c: ['Je vérifie les conditions du loueur', 'Je me présente directement le jour même'], b: 0 },
  edl: { s: 'Le propriétaire est pressé et vous demande de signer. Trouvez d’abord les quatre défauts du logement.', defauts: { moisi: 'Des traces d’humidité sur le mur du séjour', vitre: 'La fenêtre de la chambre est fêlée', flaque: 'Une fuite d’eau dans la cuisine', carreau: 'Des carreaux cassés dans l’entrée' } },
  fourni: { s: 'Vous louez un meublé, mais il n’y a pas de plaques de cuisson. Est-ce normal ?', c: ['Oui, c’est à moi d’en acheter', 'Non, elles doivent être fournies'], b: 1 },
  fumee: { s: 'Le logement n’a pas de détecteur de fumée. Qui doit l’installer ?', c: ['Le locataire', 'Le propriétaire'], b: 1 },

  apl: { s: 'Vous venez d’emménager. Quand demandez-vous l’aide au logement ?', c: ['Tout de suite', 'Dans quelques mois'], b: 0 },
  papiers: { s: 'Vous avez un scooter à votre nom et vous venez de déménager. Faut-il changer quelque chose ?', c: ['Non, c’est le même scooter', 'Oui, l’adresse sur la carte grise'], b: 1 },
  double: { s: 'Votre porte a claqué, les clés sont à l’intérieur. Une carte de serrurier est affichée dans l’entrée. Qui appelez-vous ?', c: ['Ce serrurier', 'Mon assurance'], b: 1 },
  outils: { s: 'Un canapé a exactement la bonne taille pour votre mur. L’achetez-vous tout de suite ?', c: ['Oui, il convient', 'Non, je mesure d’abord la porte et l’escalier'], b: 1 },
  lit: { s: 'On vous propose gratuitement un matelas d’occasion. L’acceptez-vous ?', c: ['Oui, il est gratuit', 'Non, je préfère un matelas neuf ou le mien'], b: 1 },
  frigo: { s: 'Votre réfrigérateur a voyagé couché. Le branchez-vous dès l’arrivée ?', c: ['Non, j’attends le lendemain', 'Oui, pour ranger les courses'], b: 0 },
  casserole: { s: 'L’huile prend feu dans une casserole. Que faites-vous ?', c: ['Je verse de l’eau', 'Je coupe la plaque et je pose un couvercle'], b: 1 },
  miroir: { s: 'De petites taches noires apparaissent dans la salle d’eau, et l’aération laisse passer de l’air froid. Que faites-vous ?', c: ['Je bouche l’aération', 'J’ouvre la fenêtre chaque jour'], b: 1 },
  table: { s: 'Vous hésitez sur la taille d’une table. Comment vérifier qu’elle ne gênera pas ?', c: ['Je trace sa taille au sol avec du ruban adhésif', 'Je l’achète et je verrai'], b: 0 },
  etagere: { s: 'Vous venez de monter une grande étagère, mais elle bouge un peu. Que faites-vous ?', c: ['Je place les livres en bas', 'Je la fixe au mur'], b: 1 },
  machine: { s: 'De l’eau coule sous la machine à laver et approche d’une prise. Touchez les gestes dans le bon ordre.', ordre: ['Fermer l’arrivée d’eau', 'Couper le courant au tableau', 'Prendre des photos et éponger', 'Appeler l’assurance'] },
  bureau: { s: 'Il vous manque deux prises pour votre bureau. Que faites-vous ?', c: ['Je branche une seconde multiprise sur la première', 'Je choisis une multiprise plus grande'], b: 1 },
  tapis: { s: 'Vous voulez accrocher un cadre, mais il faut percer le mur. En avez-vous le droit ?', c: ['Non, c’est interdit aux locataires', 'Oui, en rebouchant le trou avant de partir'], b: 1 },
  canape: { s: 'Un canapé d’occasion vous plaît, mais ses coutures portent de petites taches noires. Que faites-vous ?', c: ['Je le nettoie', 'Je ne le prends pas'], b: 1 }
};
/* le gros bouton de chaque étape : il dit exactement ce qui va se passer */
const BOUTONS = { choix: 'Comparer les logements', logetu: 'Voir les logements', foyer: 'Contacter un foyer', mobili: 'Vérifier mes droits', budget: 'Calculer mon loyer', dossier: 'Préparer mon dossier', visale: 'Trouver mon garant', crous: 'Écrire à la résidence', visite: 'Préparer mes visites', bail: 'Vérifier mon bail', locapass: 'Voir si j’y ai droit', assurance: 'Demander un prix', elec: 'Ouvrir mon contrat', internet: 'Vérifier mon adresse', adresse: 'Déclarer mon adresse', transport: 'Organiser mon transport', edl: 'Faire mon état des lieux', fourni: 'Voir la liste', fumee: 'Tester le détecteur', apl: 'Demander mon aide', papiers: 'Mettre à jour mes papiers', double: 'Confier un double', outils: 'Prendre mes mesures', lit: 'Trouver mon lit', frigo: 'Trouver un réfrigérateur', casserole: 'Réunir ma vaisselle', miroir: 'Équiper ma salle d’eau', table: 'Trouver ma table', etagere: 'Prévoir mes rangements', machine: 'Choisir une solution', bureau: 'Installer mon bureau', tapis: 'Décorer mon logement', canape: 'Trouver un canapé' };
/* le pictogramme et la couleur de chaque étape (voir pictos.js) */
const PICS = { budget: ['euro', 'vert'], choix: ['boussole', 'bleu'], dossier: ['document', 'bleu'], visale: ['bouclier', 'mauve'], logetu: ['toque', 'bleu'], foyer: ['immeuble', 'corail'], crous: ['immeuble', 'corail'], visite: ['loupe', 'corail'], bail: ['stylo', 'mauve'], locapass: ['billet', 'vert'], assurance: ['parapluie', 'bleu'], elec: ['eclair', 'jaune'], internet: ['wifi', 'mauve'], transport: ['camion', 'corail'], edl: ['liste', 'bleu'], fourni: ['canape', 'vert'], fumee: ['fumee', 'corail'], apl: ['euro', 'vert'], mobili: ['alternance', 'mauve'], adresse: ['enveloppe', 'bleu'], papiers: ['document', 'jaune'], lit: ['lit', 'mauve'], frigo: ['frigo', 'bleu'], table: ['table', 'jaune'], double: ['cle', 'vert'], outils: ['outils', 'gris'], canape: ['canape', 'mauve'] };
MAISON.forEach(m => m.l.forEach(x => Object.assign(x, SITUATIONS[x.id], { go: BOUTONS[x.id], pic: PICS[x.id] || ['carton', 'gris'] })));
const CHOSES = MAISON.flatMap((m, i) => m.l.map(x => ({ ...x, quand: i })));
/* une étape qui change de forme : pour qui habite déjà là (entre = les clés viennent d'être reçues, l'appli était là), l'état des lieux ne se fait plus, il se complète */
const VARIANTES = { edl: s => s.ou === 'habite' && !s.entre && { t: 'Compléter votre état des lieux', d: 'Vous avez dix jours pour faire ajouter un défaut oublié. La demande est déjà écrite.', go: 'Voir mes défauts', e: GUIDES.reserve } || s.type === 'res' && { r: 'Un défaut qui n’est pas écrit à l’entrée peut vous être facturé à la sortie. Gardez vos photos jusqu’à votre départ.' }, fourni: s => s.type === 'coloc' && { ok: 'Le logement n’est pas meublé' } };

/* ---- LE PARCOURS : six objectifs, dans l'ordre. C'est la colonne vertébrale de l'appli, mais on n'en montre qu'un à la fois.
   l = les étapes ; p = à quoi sert l'objectif ; fini = ce qu'on a obtenu ; piece et lot = ce qu'il aménage dans la maison (gain = la phrase qui le dit) ;
   res, hab = les mêmes textes pour une résidence ou une chambre chez l'habitant ; trouve = pour qui a déjà trouvé en arrivant ; equipe = quand les meubles sont fournis ; verifie = quand l'état des lieux n'est plus à faire.
   Quand la maison est entièrement aménagée, on est installé. Les autres essais (canapé, rangements…) sont des conseils, rangés dans l'aide. ---- */
const BUTS = [
  { t: 'Constituer votre dossier', p: 'Pour répondre à une annonce sans attendre.', fini: 'Votre dossier est prêt à être envoyé.', gain: 'La chambre est aménagée.', piece: 'chambre', lot: ['armoire', 'chevet', 'bureau', 'cadre'], l: ['budget', 'choix', 'dossier', 'visale'] },
  { t: 'Trouver et signer', p: 'Pour visiter, vérifier et signer sans erreur.', fini: 'Votre bail est vérifié et signé.', gain: 'La cuisine est aménagée.', piece: 'cuisine', lot: ['casserole', 'plante'], l: ['logetu', 'foyer', 'visite', 'bail', 'locapass'],
    trouve: { t: 'Signer votre bail', p: 'Pour signer sans erreur et payer le dépôt de garantie.' },
    res: { t: 'Obtenir votre place', p: 'Pour réserver une place et payer le dépôt de garantie.', fini: 'Votre place est réservée.' } },
  { t: 'Ouvrir vos contrats', p: 'Pour être assuré, avec l’électricité et internet à votre nom.', fini: 'Le logement est assuré et vos contrats sont ouverts.', gain: 'La salle d’eau est aménagée.', piece: 'eau', lot: ['machine', 'miroir', 'etendoir'], l: ['crous', 'assurance', 'elec', 'internet', 'transport'],
    res: { t: 'Préparer votre arrivée', p: 'Pour savoir quoi apporter, et être assuré dès le premier jour.', fini: 'Vous savez quoi apporter, et votre logement est assuré.' },
    hab: { t: 'Préparer votre arrivée', p: 'Pour être en règle dès le premier jour.', fini: 'Votre arrivée est prête.' } },
  { t: 'Entrer dans le logement', p: 'Pour garder une preuve de son état et protéger votre dépôt de garantie.', fini: 'L’état du logement est constaté par écrit. Conservez ce document jusqu’à votre départ.', gain: 'L’entrée est aménagée.', piece: 'entree', lot: ['parapluie', 'velo', 'boite'], l: ['edl', 'fourni', 'fumee'],
    verifie: { t: 'Vérifier le logement', p: 'Pour signaler au propriétaire ce qui manque ou ne fonctionne pas.', fini: 'Le logement est vérifié.' } },
  { t: 'Effectuer vos démarches d’arrivée', p: 'Pour demander vos aides et mettre votre adresse à jour.', fini: 'Vos demandes sont envoyées et votre adresse est à jour.', gain: 'Le séjour est aménagé.', piece: 'sejour', lot: ['canape', 'tapis', 'basse', 'tirelire', 'box'], l: ['apl', 'mobili', 'adresse', 'papiers'] },
  { t: 'Vous installer', p: 'Pour avoir l’essentiel, et savoir où l’acheter selon votre budget.', fini: 'Votre installation est terminée.', gain: 'Votre maison est entièrement aménagée.', piece: '', lot: ['outils', 'lit', 'frigo', 'table', 'etagere', 'enceinte', 'clefs', 'fumee'],
    equipe: { p: 'Pour garder une solution si votre porte claque.' },
    pose: { lit: ['lit'], frigo: ['frigo'], table: ['table', 'etagere', 'enceinte'], double: ['clefs', 'outils'] }, /* ici, chaque étape terminée ajoute aussitôt son meuble */
    l: ['lit', 'frigo', 'table', 'double'] }
];

/* ---- LE BILAN : six questions, une par écran, puis un parcours calculé d'après les réponses (demande d'Adrien, 24/12/2026 : « un accompagnement personnalisé, en posant des questions »).
   Méthode (GOV.UK, question pages) : une question par page, on dit pourquoi on la pose, « je ne sais pas » est une réponse, on peut revenir, on ne redemande jamais.
   k = la réponse gardée ; t = la question ; p = pourquoi ; c = [valeur, libellé, précision, pictogramme ou petit mot, couleur] ; grille = deux colonnes ; date = une date à saisir, sans = la sortie quand on ne sait pas.
   t, c et si peuvent dépendre des réponses déjà données. ---- */
const STADES = ['cherche', 'trouve', 'signe', 'habite'];
const BILAN = [
  { k: 'ou', t: 'Où en êtes-vous ?', p: 'Votre parcours commencera là où vous en êtes.', c: () => [
    ['cherche', 'Je cherche un logement', 'Budget, dossier, visites', 'loupe', 'bleu'],
    ['trouve', 'J’ai trouvé, je vais signer', 'Garant, bail, dépôt de garantie', 'stylo', 'mauve'],
    ['signe', 'J’ai signé, j’emménage bientôt', 'Assurance, contrats, état des lieux', 'cle', 'jaune'],
    ['habite', 'J’habite déjà dans mon logement', 'Aide au logement, adresse, papiers', 'maison', 'vert']] },
  { k: 'fais', t: 'Quelle est votre situation ?', p: 'Les documents à fournir et les aides en dépendent.', c: () => [
    ['etudes', 'Je fais des études', 'Lycée, école ou université', 'toque', 'bleu'],
    ['alternance', 'Je suis en alternance', 'Apprentissage ou professionnalisation', 'alternance', 'mauve'],
    ['travail', 'J’ai un emploi', 'CDI, CDD ou intérim', 'mallette', 'vert'],
    ['cherche', 'Je cherche un emploi', 'Avec ou sans allocations', 'boussole', 'jaune'],
    ['autre', 'Une autre situation', 'Service civique, année de césure', 'personne', 'gris']] },
  { k: 'age', t: 'Quel âge avez-vous ?', p: 'Avant 18 ans, un parent ou un tuteur signe le bail. Certaines aides s’arrêtent à 30 ans.', c: () => [
    ['16', 'Moins de 18 ans', '', '−18', 'corail'],
    ['18', 'De 18 à 29 ans', '', '18+', 'bleu'],
    ['30', '30 ans ou plus', '', '30+', 'mauve']] },
  { k: 'logement', grille: 1, t: s => s.ou === 'cherche' ? 'Quel logement recherchez-vous ?' : 'Quel est votre logement ?', p: 'Les règles et les démarches ne sont pas les mêmes.', c: s => [
    ['vide', 'Logement vide', '', 'porte', 'bleu'],
    ['meuble', 'Logement meublé', '', 'canape', 'vert'],
    ['coloc', 'Colocation', '', 'personnes', 'mauve'],
    !(s.ou === 'cherche' && s.age === '30' && !eleve(s)) && ['res', eleve(s) ? 'Résidence étudiante' : 'Foyer ou résidence', '', 'immeuble', 'corail'],
    ['hab', 'Chambre chez l’habitant', '', 'personne', 'jaune'],
    s.ou === 'cherche' && ['sais', 'Je ne sais pas encore', '', 'question', 'gris']] },
  { k: 'garant', si: s => s.ou === 'cherche' || s.ou === 'trouve', t: 'Un proche peut-il se porter garant ?', p: 'Un garant s’engage à payer le loyer si vous ne le pouvez pas. Le propriétaire peut en demander un.', c: () => [
    ['oui', 'Oui, un parent ou un proche', '', 'personnes', 'vert'],
    ['non', 'Non, ou je ne sais pas', 'Une garantie gratuite existe', 'bouclier', 'mauve']] },
  { k: 'date', si: s => s.ou === 'signe', t: s => s.ou === 'habite' ? 'Quand avez-vous reçu les clés ?' : 'Quand recevez-vous les clés ?', p: 'Vos échéances sont calculées à partir de cette date.', date: 'Date de remise des clés', sans: s => s.ou === 'habite' ? 'Je ne m’en souviens pas' : 'Je ne connais pas encore la date' },
  { k: 'arrive', si: s => s.ou === 'habite', t: 'Depuis quand habitez-vous votre logement ?', p: s => enLocation(s) ? 'Deux délais comptent : dix jours pour compléter l’état des lieux, deux mois pour demander l’avance Loca-Pass.' : 'L’avance Loca-Pass se demande au plus tard deux mois après l’entrée.', c: () => [
    ['10j', 'Moins de dix jours', '', 'sablier', 'corail'],
    ['2m', 'Entre dix jours et deux mois', '', 'calendrier', 'jaune'],
    ['plus', 'Plus de deux mois', '', 'maison', 'vert']] },
  { k: 'prio', t: 'Sur quoi souhaitez-vous de l’aide en premier ?', p: 'Cette étape passera en tête de votre parcours.', c: s => [
    ...({ cherche: [
      s.sais === false && ['choix', 'Choisir un type de logement', 'Trois questions pour comparer', 'boussole', 'bleu'],
      ['budget', 'Savoir quel loyer je peux payer', 'Un calcul simple et immédiat', 'euro', 'vert'],
      ['dossier', 'Préparer mon dossier', 'Tous vos documents en un seul fichier', 'document', 'bleu'],
      s.garant === 'non' && ['visale', 'Trouver un garant', 'La garantie gratuite Visale', 'bouclier', 'mauve'],
      s.type !== 'res' ? ['visite', 'Réussir mes visites', 'Et reconnaître une fausse annonce', 'loupe', 'corail'] : eleve(s) ? ['logetu', 'Trouver une place en résidence', 'Les logements du Crous disponibles', 'toque', 'corail'] : ['foyer', 'Trouver une place en foyer', 'Le message est déjà écrit', 'immeuble', 'corail']],
    trouve: [
      s.type !== 'res' && ['bail', 'Vérifier le bail', 'Ligne par ligne, avant de signer', 'stylo', 'mauve'],
      s.garant === 'non' && ['visale', 'Trouver un garant', 'À faire avant la signature', 'bouclier', 'bleu'],
      ['locapass', 'Payer le dépôt de garantie', 'Une avance sans intérêts existe', 'billet', 'vert'],
      s.type === 'res' && ['crous', 'Préparer mon arrivée', 'Ce qui est fourni, ce qu’il faut apporter', 'immeuble', 'corail']],
    signe: [
      ['assurance', 'Assurer mon logement', 'Obligatoire pour un locataire', 'parapluie', 'bleu'],
      contrats(s) && ['elec', 'Avoir l’électricité', 'Un contrat à ouvrir avant d’arriver', 'eclair', 'jaune'],
      s.type === 'res' && ['crous', 'Savoir quoi apporter', 'Le message est déjà écrit', 'immeuble', 'corail'],
      ['transport', 'Organiser mon déménagement', 'Le transport, l’aide, la première nuit', 'camion', 'corail'],
      ['locapass', 'Payer le dépôt de garantie', 'Une avance sans intérêts existe', 'billet', 'vert']],
    habite: [
      ['apl', 'Demander l’aide au logement', 'Les mois passés sont perdus', 'euro', 'vert'],
      s.arrive === '10j' && enLocation(s) && ['edl', 'Compléter l’état des lieux', 'Le délai est de dix jours', 'liste', 'bleu'],
      s.arrive !== 'plus' && ['locapass', 'Payer le dépôt de garantie', 'Une avance sans intérêts existe', 'billet', 'mauve'],
      ['adresse', 'Changer mon adresse', 'Un seul formulaire officiel', 'enveloppe', 'jaune'],
      nu(s) && ['lit', 'M’équiper à petit prix', 'Où acheter, selon votre budget', 'canape', 'corail']] }[s.ou] || []),
    ['ordre', 'Tout, dans l’ordre', 'Nous vous guidons du début à la fin', 'liste', 'gris']] }
];
/* entre deux moments, une question : le parcours n'avance que quand la personne avance. [titre, phrase, bouton, moment suivant] */
const PASSAGES = {
  cherche: ['Avez-vous trouvé un logement ?', 'La suite de votre parcours s’ouvrira à ce moment : le garant, le bail et le dépôt de garantie.', 'J’ai trouvé un logement', 'trouve'],
  trouve: ['Avez-vous signé ?', 'Une fois le contrat signé, nous préparerons votre arrivée : l’assurance, les contrats et le déménagement.', 'J’ai signé', 'signe'],
  signe: ['Tout est prêt pour votre arrivée', 'Le jour où vous recevez les clés, nous vous guiderons pour l’état des lieux, puis pour vos aides.', 'J’ai reçu les clés', 'habite']
};
/* les outils de la page « Questions » : de = à partir de quel moment ils sont proposés d'abord ; a = jusqu'à quand */
const OUTILS = [
  { h: 'argent', de: 0, a: 1, pic: ['euro', 'vert'], t: 'Mon budget', d: 'Ce qu’il reste par jour après le loyer' },
  { h: 'dates', de: 2, a: 3, pic: ['calendrier', 'bleu'], t: 'Mes dates', d: 'Vos échéances, à ajouter à votre agenda' },
  { h: 'etat-des-lieux', de: 2, a: 3, pic: ['liste', 'vert'], t: 'Mon état des lieux', d: 'Vos notes et vos photos, pièce par pièce' },
  { h: 'ou-acheter', de: 2, a: 3, si: s => contrats(s), pic: ['canape', 'mauve'], t: 'Où acheter mes meubles', d: 'Des adresses selon votre budget' },
  { h: 'au-secours', de: 3, a: 3, pic: ['alerte', 'corail'], t: 'Un problème dans le logement', d: 'Fuite, panne, porte claquée : les gestes à suivre' },
  { h: 'etiquettes', de: 9, a: 9, pic: ['document', 'jaune'], t: 'Étiquettes d’urgence', d: 'Les consignes à afficher chez vous' },
  { h: 'questions', de: 9, a: 9, pic: ['bulle', 'gris'], t: 'Toutes les questions', d: 'Chaque réponse avec sa source officielle' }
];
const FREQUENTES = { cherche: ['garant', 'dossier', 'arnaque', 'logetu'], trouve: ['bail', 'depot', 'agence'], signe: ['assurance', 'elec', 'edl'], habite: ['apl', 'adresse', 'reparation'] };
/* ce que les réponses changent : les trois premières lignes qui concernent la personne s'affichent à la fin du bilan */
const avantSignature = s => s.ou === 'cherche' || s.ou === 'trouve';
const CHANGE = [
  { si: s => s.age === '16' && avantSignature(s), pic: ['stylo', 'corail'], t: 'Un parent ou un tuteur signera le bail', d: 'C’est la règle avant 18 ans, même s’il n’habite pas le logement.' },
  { si: s => s.ou === 'habite' && s.arrive === '10j' && enLocation(s), pic: ['liste', 'corail'], t: 'L’état des lieux peut encore être complété', d: 'Vous avez dix jours après sa date pour faire ajouter un défaut.' },
  { si: s => avantSignature(s) && s.garant === 'non' && s.age !== '30', pic: ['bouclier', 'mauve'], t: 'Sans garant, vous pouvez demander Visale', d: s => s.age === '16' ? 'Cette garantie est gratuite. Elle est ouverte à partir de 17 ans et 10 mois.' : 'Cette garantie est gratuite. Elle se demande avant de signer le bail.' },
  { si: s => s.ou === 'habite', pic: ['euro', 'vert'], t: 'L’aide au logement se demande sans attendre', d: 'Les mois écoulés avant la demande sont perdus.' },
  { si: s => s.fais === 'alternance' && s.age !== '30', pic: ['alternance', 'mauve'], t: 'Une aide au loyer existe pour les alternants', d: 'Mobili-Jeune verse de 10 à 100 € par mois, sous conditions.' },
  { si: s => s.ou === 'habite' && s.arrive !== 'plus', pic: ['billet', 'bleu'], t: 'L’avance Loca-Pass est encore possible', d: 'Elle se demande au plus tard deux mois après l’entrée.' },
  { si: s => s.sais === false, pic: ['boussole', 'bleu'], t: 'Nous comparerons les logements ensemble', d: 'Trois questions suffisent pour voir ceux qui vous correspondent.' },
  { si: s => s.ou === 'cherche' && eleve(s) && (s.type === 'res' || s.sais === false), pic: ['toque', 'jaune'], t: 'Le Crous est ouvert à tous les étudiants', d: 'Les boursiers sont prioritaires, puis les logements restants sont proposés à tous.' },
  { si: s => s.type === 'res' && !eleve(s) && s.ou === 'cherche', pic: ['immeuble', 'corail'], t: 'On contacte directement le foyer', d: 'Le contrat dure un mois et se renouvelle automatiquement.' },
  { si: s => s.type === 'res' && !eleve(s) && s.ou === 'trouve', pic: ['immeuble', 'corail'], t: 'Votre contrat durera un mois', d: 'C’est la règle dans un foyer. Il se renouvelle ensuite automatiquement.' },
  { si: s => s.type === 'res' && eleve(s) && s.ou !== 'cherche', pic: ['immeuble', 'corail'], t: 'Vous aurez moins de contrats à ouvrir', d: 'Au Crous, l’eau, l’électricité et internet sont compris dans le loyer.' },
  { si: s => s.type === 'coloc' && avantSignature(s), pic: ['personnes', 'mauve'], t: 'Un point du bail est à surveiller', d: 'La clause de solidarité peut vous faire payer la part des autres.' },
  { si: s => s.type === 'hab' && s.ou !== 'habite', pic: ['personne', 'jaune'], t: 'Vous aurez moins de contrats à ouvrir', d: 'Chez l’habitant, un forfait de charges est écrit dans le contrat.' },
  { si: s => s.type === 'loc' && avantSignature(s) && s.sais !== false, pic: ['billet', 'vert'], t: s => s.meuble ? 'Le dépôt sera de deux mois au maximum' : 'Le dépôt sera d’un mois au maximum', d: s => s.meuble ? 'C’est la règle pour un logement meublé, sans compter les charges.' : 'C’est la règle pour un logement vide, sans compter les charges.' },
  { si: s => s.ou === 'signe' && s.date, pic: ['calendrier', 'bleu'], t: 'Vos échéances sont calculées', d: s => 'Elles partent de la remise des clés, le ' + s.le(0) + '. Vous pourrez les ajouter à votre agenda.' },
  { si: s => s.ou === 'signe' && contrats(s), pic: ['eclair', 'jaune'], t: s => s.date ? 'L’électricité se prépare ' + s.dans(-15) : 'L’électricité se prépare quinze jours avant', d: 'Il faut un contrat à votre nom, même si le courant fonctionne déjà.' },
  { si: s => s.ou === 'signe', pic: ['euro', 'vert'], t: 'L’aide au logement se demande dès l’arrivée', d: 'Cette étape s’ouvrira quand vous aurez les clés.' },
  { si: s => s.ou === 'signe', pic: ['parapluie', 'bleu'], t: 'L’assurance doit être prête avant votre arrivée', d: 'Elle est obligatoire pour un locataire.' },
  { si: s => s.garant === 'oui' && avantSignature(s), pic: ['document', 'bleu'], t: 'Le dossier de votre garant est à préparer', d: 'La liste de ses documents est fixée par la loi.' }
];

/* ---- VOS DATES : un calendrier calculé depuis la remise des clés (idée tirée de Flashring, qui calcule toute la matinée à partir du premier cours).
   Seulement des délais écrits sur une page officielle ; le camion est un conseil, et la phrase le dit. Aucune date inventée.
   id = l'étape du parcours : sa date disparaît quand elle est faite ; j = jours à compter des clés (négatif : avant), m = mois, mois = avant la fin du mois, fixe = une date officielle ;
   q = le mot devant la date ; av = le rappel de l'agenda, en jours avant (0 : le jour même) ; si = pour qui ; perdu = après cette date, il est trop tard (la ligne disparaît ; sinon elle devient « Dès maintenant ») ;
   parti = quand l'étape est en attente, la demande est déjà envoyée : plus d'échéance ; pour = l'étape dont la carte affiche cette date ; h ou aide = où mène la ligne, quand ce n'est pas une étape.
   Sources : energie-info (15 jours), F31321 (assurance avant l'emménagement), F31270 (10 jours), F12006 (mois suivant la demande), F12118 (un mois), F18490 (deux mois), F34643 (15 janvier 2027) ---- */
const DATES = [
  { id: 'transport', j: -21, q: 'Vers le', av: 0, t: 'Organiser le transport', d: 'Un camion se réserve deux à trois semaines avant.' },
  { id: 'elec', j: -15, q: 'Vers le', av: 0, t: 'Ouvrir votre contrat d’électricité', d: 'Une demande de dernière minute peut entraîner des frais.' },
  { id: 'assurance', j: -1, q: 'Au plus tard le', av: 7, t: 'Assurer votre logement', d: 'Il doit être couvert dès le premier jour.' },
  { id: 'edl', j: 0, perdu: 1, si: s => s.ou === 'signe', q: 'Le', av: 1, t: 'Recevoir vos clés', d: 'L’état des lieux se fait le même jour.' },
  { id: 'reserve', pour: 'edl', h: 'etat-des-lieux', j: 10, perdu: 1, si: enLocation, q: 'Au plus tard le', av: 5, t: 'Compléter l’état des lieux', d: 'Un défaut oublié peut être ajouté pendant dix jours.' },
  { id: 'apl', mois: 1, parti: 1, q: 'Au plus tard le', av: 7, t: 'Demander l’aide au logement', d: 'Elle commence le mois qui suit la demande.' },
  { id: 'papiers', m: 1, si: s => s.vehicule === 'oui', q: 'Au plus tard le', av: 7, t: 'Changer l’adresse de la carte grise', d: 'Le délai est d’un mois après le déménagement.' },
  { id: 'locapass', m: 2, perdu: 1, parti: 1, si: s => !(eleve(s) && s.bourse === 'non') && !(s.age === '30' && s.fais !== 'travail'), q: 'Au plus tard le', av: 14, t: 'Demander l’avance Loca-Pass', d: 'La demande est possible pendant deux mois après l’entrée.' },
  { id: 'parcoursup', aide: 1, fixe: '2027-01-15', perdu: 1, si: s => eleve(s) && s.age !== '30' && s.bourse === 'oui', q: 'Au plus tard le', av: 7, t: 'Demander l’aide à la mobilité Parcoursup', d: '500 €, si votre vœu accepté était hors de votre académie.' }
];
/* une réponse n'arrive pas : au deuxième « Pas encore », la relance est déjà écrite. {jour} = la date du premier message */
const RELANCES = {
  foyer: 'Bonjour, je vous ai écrit le {jour} pour demander une place dans votre foyer. Avez-vous pu regarder ma demande ? Merci, {nom}',
  crous: 'Bonjour, je vous ai écrit le {jour} pour préparer mon arrivée dans la résidence. Avez-vous pu regarder mes questions ? Merci, {nom}',
  visite: 'Bonjour, je vous ai écrit le {jour} au sujet de votre logement. Il m’intéresse toujours. Est-il encore disponible ? Merci, {nom}',
  bail: 'Bonjour, je vous ai demandé le {jour} de m’envoyer le bail avant la signature. Pourriez-vous me le transmettre, afin que je puisse le lire ? Merci, {nom}',
  assurance: 'Bonjour, je vous ai demandé un devis d’assurance habitation le {jour}. Pourriez-vous me l’envoyer ? Merci, {nom}',
  elec: 'Bonjour, je vous ai demandé le {jour} le numéro du compteur électrique du logement (PDL ou PRM, 14 chiffres). Pourriez-vous me l’envoyer ? J’en ai besoin pour ouvrir le contrat. Merci, {nom}',
  fourni: 'Bonjour, je vous ai signalé le {jour} des équipements manquants dans le logement meublé. Quand pourrez-vous les fournir ? Merci, {nom}',
  fumee: 'Bonjour, je vous ai écrit le {jour} au sujet du détecteur de fumée du logement. Quand pourrez-vous le faire installer ? Merci, {nom}'
};
/* ---- LES REPÈRES : comment se servir de l'appli, une phrase à la fois, au moment où elle sert, et une seule fois chacune.
   Flashring présente son écran en sept arrêts à la suite. Une étude de NN/g (70 personnes, 2020, lue en résumé seulement) trouve que les tutoriels lus d'avance n'aident pas et font paraître l'appli plus compliquée : d'où ce choix.
   si = quand la montrer ; x = { n: étapes terminées, dates: échéances à venir, stade: le moment } ---- */
const REPERES = [
  { id: 'etape', si: x => !x.n, t: 'Votre étape du moment est toujours dans ce cadre. Quand elle est terminée, la suivante s’affiche.' },
  { id: 'dates', si: x => x.dates > 1, t: 'Vos échéances sont déjà calculées, dans « Vos dates ». Ajoutez-les à votre agenda pour ne pas avoir à les retenir.' },
  { id: 'maison', si: x => x.n > 0, t: 'La maison s’aménage à mesure que vous avancez. Quand elle est complète, votre installation est terminée.' },
  { id: 'change', si: x => x.n > 2 && x.stade < 3, t: 'Un logement trouvé, un bail signé, les clés en main ? Touchez « Ma situation a changé » : la suite s’ouvre.' }
];

/* ---- MES AIDES : ce à quoi la personne pourrait avoir droit, d'après ses réponses. On n'affirme jamais un droit : seul l'organisme décide.
   m = le montant ; dit = à quoi elle sert ; l = les conditions principales ; etat = [quand, la phrase] avec quand = 'oui' (à demander maintenant), 'plus' (plus tard) ou 'non' (pourquoi elle ne correspond pas) ;
   g = l'étape du parcours qui la prépare ; o = sinon, l'adresse à ouvrir ; s = la page officielle. Toutes lues le 24/12/2026. ---- */
const AIDES = [
  { id: 'apl', g: 'apl', pic: ['euro', 'vert'], t: 'L’aide au logement', m: 'Montant calculé par la Caf', dit: 'L’APL ou l’ALS réduit chaque mois la part du loyer que vous payez.', l: s => ['Vos ressources sont prises en compte', 'Le propriétaire ne doit pas être un membre de votre famille', s.type === 'coloc' && 'En colocation, chacun fait sa propre demande', s.type === 'hab' && 'Chez l’habitant, un bail doit être signé', eleve(s) && 'Avec un titre de séjour pour études, il faut aussi une bourse sur critères sociaux, une activité professionnelle ou une alternance'], etat: s => s.ou === 'habite' ? ['oui', 'Les mois passés sont perdus'] : ['plus', s.date ? 'Dès votre arrivée, le ' + s.le(0) : 'Dès votre arrivée dans le logement'], s: ['L’APL, page officielle', SPU + 'F12006'] },
  { id: 'visale', g: 'visale', pic: ['bouclier', 'mauve'], t: 'La garantie Visale', m: 'Gratuite', dit: 'Action Logement se porte garant pour vous auprès du propriétaire.', l: s => ['De 17 ans et 10 mois à moins de 30 ans, ou après 30 ans pour certains salariés du privé', 'Le loyer ne doit pas dépasser un maximum', 'Le propriétaire doit accepter cette garantie'], etat: s => !avantSignature(s) ? ['non', 'Elle se demande avant la signature du bail.'] : s.garant === 'oui' ? ['non', 'Un proche peut déjà être votre garant.'] : ['oui', 'Avant de signer le bail'], s: ['Visale, page officielle', SPU + 'F33453'] },
  { id: 'locapass', g: 'locapass', pic: ['billet', 'bleu'], t: 'L’avance Loca-Pass', m: 'Jusqu’à 1 200 €, à rembourser', dit: 'Ce prêt sans intérêts ni frais sert à payer le dépôt de garantie.', l: s => [eleve(s) ? 'Il faut une bourse d’État, ou un CDD ou un stage d’au moins trois mois' : s.fais === 'travail' ? 'Il faut travailler dans le privé, ou avoir moins de 30 ans et un emploi non permanent' : 'Il faut avoir moins de 30 ans', 'Le remboursement commence trois mois après le versement', 'Le minimum est de 20 € par mois'], etat: s => s.ou === 'habite' && s.arrive === 'plus' ? ['non', 'Elle se demande au plus tard deux mois après l’entrée.'] : s.age === '30' && !eleve(s) && s.fais !== 'travail' ? ['non', 'Après 30 ans, elle est réservée aux salariés du privé.'] : s.ou === 'cherche' ? ['plus', 'Une fois le logement trouvé'] : ['oui', s.date ? 'Au plus tard le ' + s.le(0, 2) : 'Au plus tard deux mois après l’entrée'], s: ['Loca-Pass, page officielle', SPU + 'F18490'] },
  { id: 'mobili', g: 'mobili', pic: ['alternance', 'mauve'], t: 'L’aide Mobili-Jeune', m: 'De 10 à 100 € par mois', dit: 'Elle paie une partie du loyer pendant votre alternance.', l: s => ['Avoir moins de 30 ans et travailler dans le privé non agricole', 'Gagner 2 276,82 € brut par mois au maximum', 'Avoir pris ce logement pour vous rapprocher de l’école ou de l’entreprise'], etat: s => s.fais !== 'alternance' ? ['non', 'Elle est réservée aux alternants.'] : s.age === '30' ? ['non', 'Elle s’arrête à 30 ans.'] : s.ou === 'habite' ? ['oui', 'Au plus tard cinq mois après le début du contrat'] : ['plus', 'Dès que vous payez un loyer'], s: ['Mobili-Jeune, page officielle', SPU + 'F33173'] },
  { id: 'crous', g: 'logetu', pic: ['toque', 'bleu'], t: 'Un logement du Crous', m: 'De 200 à 500 € par mois', dit: 'Ces résidences sont meublées, avec l’eau, l’électricité et internet compris.', l: s => ['Être étudiant', 'Confirmer dans les 48 heures quand un logement est attribué', 'Fournir une caution : Visale est acceptée'], etat: s => !eleve(s) ? ['non', 'Il est réservé aux étudiants.'] : s.ou !== 'cherche' ? ['non', 'Vous avez déjà trouvé un logement.'] : ['oui', 'Les logements restants sont ouverts à tous'], o: ['Ouvrir le site du Crous', 'https://trouverunlogement.lescrous.fr/'], s: ['Le logement du Crous, page officielle', SPU + 'F31912'] },
  { id: 'parcoursup', pic: ['etincelle', 'jaune'], t: 'L’aide à la mobilité Parcoursup', m: '500 €, en une fois', dit: 'Elle aide les nouveaux étudiants qui partent loin de chez eux.', l: s => ['Avoir eu une bourse de lycée l’année précédente', 'Avoir accepté un vœu Parcoursup hors de votre académie'], etat: s => !eleve(s) || s.age === '30' ? ['non', 'Elle est réservée aux nouveaux étudiants.'] : s.jour > '2027-01-15' ? ['non', 'La demande était possible jusqu’au 15 janvier 2027.'] : ['oui', 'Jusqu’au 15 janvier 2027'], o: ['Ouvrir la page de la demande', SPU + 'F34643'], s: ['Aide Parcoursup, page officielle', SPU + 'F34643'] },
  { id: 'master', pic: ['etincelle', 'mauve'], t: 'L’aide à la mobilité en master', m: '1 000 €, en une fois', dit: 'Elle aide les étudiants boursiers qui changent de région pour leur première année de master.', l: s => ['Avoir obtenu une licence l’année précédente, hors licence professionnelle', 'Avoir une bourse sur critères sociaux', 'Envoyer votre attestation de licence et votre certificat d’inscription'], etat: s => !eleve(s) || s.age === '16' ? ['non', 'Elle est réservée aux étudiants qui entrent en master.'] : s.bourse === 'non' ? ['non', 'Elle est réservée aux étudiants boursiers.'] : ['oui', 'Si vous entrez en master'], o: ['Ouvrir la page officielle', SPU + 'F34343'], s: ['Aide en master, page officielle', SPU + 'F34343'] },
  { id: 'fsl', pic: ['soutien', 'corail'], t: 'Le fonds de solidarité pour le logement', m: 'Prêt, ou aide sans remboursement', dit: 'Il peut payer le dépôt de garantie, le premier loyer, le déménagement, l’assurance ou un réfrigérateur.', l: s => ['Chaque département fixe ses propres conditions', 'La demande est faite avec une assistante sociale', 'Adressez-vous à la Caf si elle vous verse une aide, sinon à la mairie'], etat: s => s.ou === 'cherche' ? ['plus', 'Une fois le logement trouvé'] : ['oui', 'Si vous n’arrivez pas à payer'], o: ['Ouvrir l’annuaire des mairies', 'https://lannuaire.service-public.gouv.fr/navigation/mairie'], s: ['Le FSL, page officielle', SPU + 'F1334'] }
];

/* ---- les étiquettes : l’info est collée là où ça arrive ----
   g = le gros mot, s = quoi faire, ou = où la coller, f = la question posée avant (va dans la fiche) */
const ETIQUETTES = [
  { id: 'eau', ou: 'sur le robinet d’arrêt', g: 'FUITE D’EAU', s: 'Fermer ici.', f: 'eau', q: 'Où se ferme l’arrivée d’eau ?' },
  { id: 'courant', ou: 'sur le tableau électrique', g: 'PLUS DE COURANT', s: 'Relever la manette tombée. Si elle retombe : tout débrancher, puis recommencer.', f: 'tableau', q: 'Où se trouve le tableau électrique ?' },
  { id: 'porte', ou: 'à l’intérieur de la porte', g: 'VOS CLÉS ?', s: 'Vérifiez votre poche avant de fermer.', f: 'double', q: 'Qui garde un double de vos clés ?' },
  { id: 'frigo', ou: 'sur le réfrigérateur', g: 'URGENCES', s: 'Pompiers 18, Samu 15, gaz 0 800 47 33 33.', f: 'proprio', q: 'Quel est le numéro du propriétaire ou de l’agence ?' }
];

/* ---- l'état des lieux ---- */
const EDL_POINTS = { base: ['Porte et serrure', 'Sol', 'Murs', 'Plafond', 'Fenêtre et volets', 'Prises et interrupteurs', 'Lumière', 'Chauffage'], 'Cuisine': ['Évier et robinet', 'Plaques et four', 'Réfrigérateur', 'Meubles et plan de travail', 'Aération'], 'Salle d’eau': ['Lavabo et robinet', 'Douche ou baignoire', 'Joints', 'Toilettes', 'Aération'] };
const EDL_PIECES = ['Entrée', 'Séjour', 'Chambre', 'Cuisine', 'Salle d’eau'];

const FICHE = [
  { id: 'eau', t: 'Où se ferme l’eau', ex: 'sous l’évier, à gauche', ph: 'C’est ici : ' },
  { id: 'tableau', t: 'Où est le tableau électrique', ex: 'dans l’entrée, derrière la porte', ph: 'C’est ici : ' },
  { id: 'proprio', t: 'Propriétaire ou agence', ex: 'nom et téléphone', ph: 'À joindre : ' },
  { id: 'gardien', t: 'Gardien ou syndic', ex: 'nom et téléphone', ph: 'Gardien : ' },
  { id: 'assurance', t: 'Assurance habitation', ex: 'numéro de contrat et téléphone', ph: 'Votre assurance : ' },
  { id: 'double', t: 'Qui garde un double des clés', ex: 'prénom et téléphone', ph: 'Votre double : ' }
];

/* ---- le personnage de la maison (un petit plus, on peut le retirer dans les réglages) ---- */
const COLOCS = [['panda', 'Pandodo'], ['tortue', 'Tortulotus'], ['fennec', 'Fennétoile'], ['mouton', 'Moutonnerre'], ['chat', 'Glachaton'], ['cerbere', 'Cerbraise']];

/* ---- d'où viennent les règles (en plus des liens déjà donnés plus haut) ---- */
const VERIFIE = '24 décembre 2026';
const SOURCES = [
  ['Le tiers des revenus : un usage, pas une loi (PAP)', 'https://www.pap.fr/locataire/constituer-dossier/location-faut-il-vraiment-gagner-3-fois-le-loyer-pour-louer/a28159'],
  ['DossierFacile', 'https://www.dossierfacile.logement.gouv.fr/'],
  ['Assurance multirisque, DGCCRF', 'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/assurance-multirisque-habitation-renseignez-vous'],
  ['Visale, questions des locataires', 'https://www.visale.fr/vos-questions/faq-locataires/ma-demande-de-visa/'],
  ['État des lieux', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31270'],
  ['Papiers qu’un propriétaire peut demander', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1169'],
  ['Vide, meublé, bail mobilité', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1165'],
  ['Colocation', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34661'],
  ['Logement du Crous', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31912'],
  ['Foyers de jeunes travailleurs', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2018'],
  ['Mobili-Jeune', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F33173'],
  ['Aide au logement des étudiants', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1563'],
  ['Fonds de solidarité pour le logement', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1334'],
  ['Aide à la mobilité Parcoursup', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34643'],
  ['Aide à la mobilité en master', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34343'],
  ['Ce qu’un meublé doit contenir', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34769'],
  ['Transporter un frigo, Liebherr', 'https://www.liebherr.com/fr-fr/refrigerateurs-congelateurs/comment-demenager-refrigerateur-congelateur-8294694'],
  ['Qui paie les réparations', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31697'],
  ['Dégât des eaux', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1352'],
  ['Panne d’électricité, Enedis', 'https://www.enedis.fr/disjoncteur-de-branchement'],
  ['Odeur de gaz, GRDF', 'https://www.grdf.fr/'],
  ['Incendie domestique, Sécurité civile', 'https://www.securite-civile.interieur.gouv.fr/reagir/risques-de-vie-courante/incendie-domestique'],
  ['Monoxyde de carbone, ministère de la Santé', 'https://sante.gouv.fr/sante-et-environnement/batiments/article/intoxications-au-monoxyde-de-carbone'],
  ['Dépannage à domicile, ministère de l’Économie', 'https://www.economie.gouv.fr/particuliers/eviter-les-arnaques/depannage-domicile-quoi-devez-vous-faire-attention'],
  ['Contrôles des dépanneurs en 2024, DGCCRF', 'https://presse.economie.gouv.fr/presentation-du-bilan-2024-de-la-dgccrf/'],
  ['Aérer son logement, Ademe', 'https://agirpourlatransition.ademe.fr/particuliers/proteger-sante/eviter-polluants/aeration-quotidienne-logement'],
  ['Chauffage en location, Anil', 'https://www.anil.org/parole-expert-logement-location-regles-temperature-chauffage/']
];
