/* Tout ce que l'appli raconte. Règle : une phrase de droit ou un numéro = une source officielle, vérifiée le 24/12/2026 (liste dans LISEZ-MOI.md). Aucun prix moyen inventé. */

/* ---- installer l'appart : chaque meuble dessiné est un vrai meuble à trouver. Une étape à l'écran à la fois, comme les guides plus bas.
   o = le meuble qui apparaît ; avec = ceux qui viennent en même temps ; d = une phrase. Dans l'ordre où on en a besoin ---- */
const ESSAIS = [
  { o: 'outils', t: 'Mesurer avant d’acheter', d: 'Un meuble qui ne passe pas la porte, on s’en rend compte trop tard.', e: [['Prends un mètre. Mesure les portes, l’escalier et l’ascenseur : c’est là que ça coince.', { n: 'Tu n’as pas encore les clés ? Demande une visite de dix minutes, ou les mesures au propriétaire.', m: 'Bonjour, avant d’emménager, pourrais-je passer dix minutes pour prendre des mesures ? Ou pouvez-vous m’envoyer le plan ? Merci, …' }], ['Mesure chaque mur, et note où sont les prises, les fenêtres et les radiateurs.', { n: 'Un croquis à la main suffit. Prends-le en photo.' }], ['Réunis de quoi monter des meubles.', { n: 'Demande autour de toi avant d’acheter.', m: 'Un mètre, un marteau, des tournevis plat et cruciforme, des clés Allen, une pince, du ruban adhésif, un cutter.', copie: 'Copier la liste' }]] },
  { o: 'clefs', avec: ['velo'], t: 'Organiser le transport', d: 'Voiture, camion, copains : ça se prépare deux ou trois semaines avant.', e: [['Fais la liste de ce qui doit voyager. Tout tient dans une voiture ? Pas besoin de camion.', { n: 'Un gros meuble peut aussi être livré chez toi après les clés.' }], ['Il faut un camion ? Compare et réserve deux ou trois semaines avant.', { n: 'Regarde l’âge et l’ancienneté de permis demandés. Si ça ne passe pas, c’est un parent qui loue et qui conduit.' }], ['Demande à la mairie si tu peux réserver une place devant l’immeuble.', { n: 'Les délais changent selon la ville. Deux semaines avant, tu es large. Cherche « stationnement déménagement » et ta ville.' }], ['Trouve deux ou trois personnes pour porter.', { m: 'Salut ! J’emménage le {date}. Tu pourrais venir m’aider à porter, deux ou trois heures ? Je m’occupe des pizzas.' }], 'Écris la pièce sur chaque carton. Les livres dans des petits, le léger dans des grands.'] },
  { o: 'lit', avec: ['chevet'], t: 'Trouver un lit', d: 'Le premier meuble. Un matelas suffit pour commencer.', e: [['Choisis la taille avec tes mesures : tu dois pouvoir passer à côté et ouvrir la porte.', { n: 'Deux tailles courantes : 90 × 190 pour une personne, 140 × 190 pour deux.' }], ['Prends le matelas neuf, ou celui de ta chambre.', { n: 'Un matelas d’occasion peut cacher des punaises de lit, et ça ne se voit pas toujours.', l: ['Ce qu’en dit l’agence de santé', 'https://www.nouvelle-aquitaine.ars.sante.fr/les-punaises-de-lit-mieux-se-proteger-et-prevenir-leur-apparition'] }], ['Le sommier peut être d’occasion. Regarde les fentes et les coins avant de payer.', { n: 'Des petites taches noires ? Laisse-le.', m: 'Bonjour, votre lit m’intéresse. Il est toujours disponible ? Quelles sont ses dimensions ? Il se démonte ? Je peux venir le chercher le … Merci, …' }], 'Fais livrer ou monter le lit en premier. Le jour J, tout le reste peut attendre le lendemain.'] },
  { o: 'frigo', t: 'Trouver un frigo', d: 'Petit, d’occasion, et vu en marche.', e: [['Mesure la place, et trouve la prise. Compte un peu d’air autour.', { n: 'Seul ? Un petit frigo suffit. S’il a un coin congélateur, c’est encore mieux.' }], ['Cherche d’abord en ressourcerie, chez un reconditionneur, ou en petites annonces.', { m: 'Bonjour, votre frigo m’intéresse. Il est toujours disponible ? Quelles sont ses dimensions, et est-ce que je peux le voir branché ? Merci, …' }], 'Demande à le voir branché. Il doit être froid, sans odeur, et les joints doivent bien coller.', ['Transporte-le debout. S’il a voyagé couché, laisse-le debout 24 heures avant de le brancher.', { n: 'Debout tout du long ? Quelques heures suffisent. La notice de ton modèle passe avant tout.' }]] },
  { o: 'casserole', t: 'Réunir la vaisselle', d: 'Presque tout existe déjà dans les placards de la famille.', e: [['Voilà le minimum pour une ou deux personnes.', { m: 'Deux assiettes, deux bols, deux verres, des couverts, une casserole, une poêle, un couteau qui coupe, une planche, une passoire, un ouvre-boîte, un torchon, une éponge.', copie: 'Copier la liste' }], ['Envoie la liste à la famille avant d’acheter.', { m: 'Coucou ! J’emménage le {date} et je cherche de la vaisselle. Vous auriez ça en trop ? Je passe le chercher. Merci !' }], 'Complète en ressourcerie ou en vide-grenier. N’achète que ce qui manque vraiment.'] },
  { o: 'miroir', t: 'Équiper la salle d’eau', d: 'Peu de choses, mais il les faut dès le premier matin.', e: [['Regarde ce qui est déjà là : rideau ou paroi de douche, miroir, lumière.', { n: 'Mesure la barre du rideau avant d’en acheter un.' }], ['Prends le reste.', { m: 'Un rideau de douche, un tapis de bain, deux serviettes, du papier toilette, une petite poubelle, une balayette, une ventouse, une raclette.', copie: 'Copier la liste' }], 'Accroche sans percer : ventouses, barre à coincer, crochets de porte.'] },
  { o: 'table', avec: ['plante'], t: 'Trouver une table et des chaises', d: 'Pliante si c’est petit. Elle peut aussi servir de bureau.', e: [['Reporte la table sur le sol avec du ruban adhésif, puis essaie de passer autour.', { n: 'Ça bloque ? Prends une table pliante ou fixée au mur.' }], ['Cherche d’occasion, et demande les dimensions.', { m: 'Bonjour, votre table m’intéresse. Elle est toujours disponible ? Quelles sont ses dimensions, et est-ce que les pieds se démontent ? Merci, …' }], 'Avant de payer, appuie sur les coins et assieds-toi sur chaque chaise. Rien ne doit bouger.'] },
  { o: 'etagere', avec: ['armoire'], t: 'Prévoir où ranger', d: 'Des étagères avant l’armoire : moins cher, plus facile à monter.', e: ['Regarde les placards qui existent déjà. Tu en as peut-être assez.', ['Il en manque ? Choisis en hauteur : une étagère haute prend peu de place au sol.', { n: 'Une tringle à vêtements remplace une armoire pour commencer.' }], ['Fixe les meubles hauts au mur, avec la pièce fournie.', { n: 'Un meuble haut peut basculer. Demande au propriétaire avant de percer.', m: 'Bonjour, puis-je percer quelques trous pour fixer une étagère au mur ? Je les reboucherai en partant. Merci, …' }]] },
  { o: 'machine', avec: ['etendoir'], t: 'Choisir : machine ou laverie', d: 'La machine n’est pas toujours le bon calcul.', e: [['Cherche un robinet et une évacuation prévus pour une machine, dans la salle d’eau ou près de l’évier.', { n: 'Il n’y en a pas ? Ce sera la laverie, et c’est réglé.' }], ['Compare le prix d’une machine d’occasion avec un tour de laverie par semaine.', { n: 'Tu restes peu de temps ? La laverie t’évite d’en porter une dans l’escalier.' }], ['Tu prends une machine ? Mesure, demande à la voir tourner, et viens à deux. C’est très lourd.', { n: 'Elle est neuve ? Retire les vis de transport à l’arrière avant de l’allumer. C’est dans la notice.' }], 'Dans les deux cas, prends un étendoir pliant.'] },
  { o: 'bureau', t: 'Installer un coin pour travailler', d: 'Près d’une fenêtre et d’une prise.', e: ['Trouve la place : de la lumière sur le côté, une prise pas loin.', ['Un plateau et deux tréteaux suffisent.', { n: 'La table à manger fait aussi l’affaire, si tu n’as pas la place.' }], ['Mets plus d’argent dans la chaise que dans le bureau.', { n: 'C’est elle que tu sentiras après deux heures.' }], 'Ajoute une lampe et une multiprise. N’en branche jamais une sur une autre.'] },
  { o: 'tapis', avec: ['cadre'], t: 'Rendre ça chez toi', d: 'Un tapis, une lampe, une affiche. Sans abîmer les murs.', e: ['Commence par la lumière : une ou deux lampes douces changent tout, plus que n’importe quel meuble.', ['Accroche sans trou : pâte à fixer, crochets adhésifs, cadres posés.', { n: 'Teste dans un coin caché : certains arrachent la peinture.' }], ['Tu perces quand même ? Garde de l’enduit.', { n: 'Reboucher les trous des cadres et des miroirs avant de partir, c’est pour toi.', l: ['La règle officielle', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31697'] }], 'Vis un mois dedans avant d’acheter le reste. Tu sauras ce qui te manque vraiment.'] },
  { o: 'canape', avec: ['basse', 'enceinte'], t: 'Trouver de quoi s’asseoir', d: 'En dernier. On peut s’en passer les premiers mois.', e: [['Regarde si tu as vraiment la place, et le budget.', { va: ['Voir mon argent', 'argent'] }], ['Mesure le canapé, puis la porte et l’escalier. Dans cet ordre, avant de payer.', { n: 'Les modèles démontables passent partout.' }], ['D’occasion ? Regarde les coutures et sous les coussins.', { n: 'Des petites taches noires ? Laisse-le : ce sont peut-être des punaises de lit.', m: 'Bonjour, votre canapé m’intéresse. Il est toujours disponible ? Quelles sont ses dimensions, et est-ce qu’il se démonte ? Merci, …' }], 'En attendant, un gros coussin au sol et une caisse retournée font très bien l’affaire.'] }
];
/* ce qui est déjà là quand on arrive : la liste légale pour un meublé (service-public F34769), le plus courant pour une résidence */
const FOURNI = { meuble: ['lit', 'chevet', 'frigo', 'casserole', 'table', 'etagere', 'armoire'], res: ['lit', 'chevet', 'frigo', 'table', 'etagere', 'armoire', 'bureau', 'machine', 'etendoir', 'canape', 'basse', 'enceinte', 'outils'] };

/* ---- le compte à rebours. j = jours par rapport à l'emménagement ; pour : 'loc' (vide ou meublé), 'res' (résidence, internat, Crous), rien = tout le monde ---- */
const DEMARCHES = [
  { id: 'budget', j: -90, t: 'Voir ce qu’il te restera par jour', d: 'Essaie un loyer. Tu sauras tout de suite si ça passe.', va: 'argent' },
  { id: 'dossier', j: -75, pour: 'loc', t: 'Faire ton dossier', d: 'Gratuit, fait par l’État : tu déposes tes papiers une fois, tu envoies un lien.' },
  { id: 'visale', j: -75, pour: 'loc', t: 'Demander un garant gratuit : Visale', d: 'Tes parents ne peuvent pas être garants ? Visale peut, gratuitement. À demander avant de signer.' },
  { id: 'crous', j: -75, pour: 'res', t: 'Demander ce qui est fourni', d: 'Draps, vaisselle, internet, laverie : demande la liste écrite.' },
  { id: 'visite', j: -60, pour: 'loc', t: 'Visiter avec les bonnes questions', d: 'Ouvre un robinet. Regarde ton réseau. Cherche l’humidité dans les coins.' },
  { id: 'arnaque', j: -60, pour: 'loc', t: 'Repérer une fausse annonce', d: 'De l’argent demandé avant la visite ? C’est une arnaque. On ne paie rien avant d’avoir visité et signé.' },
  { id: 'bail', j: -30, pour: 'loc', t: 'Lire le bail avant de signer', d: 'On regarde ensemble ce qui compte. Dix minutes, et tu sais ce que tu signes.' },
  { id: 'locapass', j: -25, pour: 'loc', t: 'Pas l’argent du dépôt ? Emprunte-le sans intérêts', d: 'L’avance Loca-Pass prête jusqu’à 1 200 €. Tu n’en as pas besoin ? Coche, et passe.' },
  { id: 'assurance', j: -15, t: 'Prendre une assurance habitation', d: 'On te demandera l’attestation le jour des clés. Ça se fait en ligne.' },
  { id: 'elec', j: -15, pour: 'loc', t: 'Mettre l’électricité à ton nom', d: 'Sinon il peut être coupé. À faire 15 jours avant.' },
  { id: 'internet', j: -15, pour: 'loc', t: 'Lancer internet', d: 'Il faut parfois attendre un technicien. D’ici là, partage de connexion.' },
  { id: 'adresse', j: -7, t: 'Prévenir du changement d’adresse', d: 'Un seul formulaire officiel prévient plusieurs organismes d’un coup.' },
  { id: 'sac', j: -2, t: 'Faire le sac de la première nuit', d: 'Draps, serviette, papier toilette, chargeur, ampoule, à manger. Garde-le avec toi, pas dans le camion.' },
  { id: 'edl', j: 0, t: 'Tout photographier avant de signer', d: 'Prends tout en photo avant de signer. C’est ce qui te rendra ton dépôt.', va: 'etat-des-lieux' },
  { id: 'fiche', j: 0, t: 'Coller tes étiquettes', d: 'Quatre étiquettes à coller chez toi. Le jour où ça tourne mal, la réponse est déjà sur le mur.', va: 'etiquettes' },
  { id: 'fourni', j: 0, pour: 'loc', si: 'meuble', t: 'Vérifier les meubles fournis', d: 'Un meublé doit avoir un lit, un frigo, une table, de la vaisselle… La liste est dans la loi.' },
  { id: 'fumee', j: 0, t: 'Tester le détecteur de fumée', d: 'Appuie sur le bouton : il doit sonner.' },
  { id: 'boite', j: 1, t: 'Mettre ton nom sur la boîte aux lettres', d: 'Pas de nom, pas de courrier. Un bout de papier suffit pour commencer.' },
  { id: 'apl', j: 1, t: 'Demander l’aide au logement, tout de suite', d: 'Chaque mois de retard est un mois perdu. Vois d’abord avec tes parents : leurs aides à eux peuvent changer.' },
  { id: 'reserve', j: 9, t: 'Relire ton état des lieux, dernier jour ou presque', d: 'Tu as 10 jours pour faire ajouter un défaut que tu n’avais pas vu.', va: 'etat-des-lieux' },
  { id: 'papiers', j: 11, t: 'Mettre tes autres papiers à jour', d: 'Carte grise, vote, médecin, impôts, journée défense : on regarde ce qui te concerne.' },
  { id: 'double', j: 14, t: 'Confier un double des clés', d: 'À quelqu’un de confiance, pas trop loin.' }
];

/* ---- les guides : COMMENT faire, pas seulement quoi. Une étape à l'écran à la fois, 27 mots au plus dans la grande phrase.
   'phrase' ou ['phrase', { n: petite précision, l: [nom, adresse], m: message prêt à copier, va: page de l'appli }]
   {date} et {logement} sont remplis tout seuls ; les points de suspension sont à compléter ---- */
const GUIDES = {
  dossier: [
    ['Rassemble tes papiers : pièce d’identité, justificatif de domicile, carte étudiante ou contrat de travail, et de quoi prouver tes revenus.', { n: 'Chez tes parents ? Demande-leur une attestation d’hébergement. Pas d’avis d’impôt à ton nom ? Le site propose « rattaché à mes parents ».' }],
    ['Un parent se porte garant ? Demande-lui les mêmes papiers, plus son dernier avis d’impôt.', { n: 'Personne ne peut ? Passe, l’étape Visale est faite pour ça.' }],
    ['Crée ton dossier sur DossierFacile et dépose tout.', { n: 'C’est gratuit, c’est l’État. Le dossier est vérifié avant d’être validé.', l: ['Ouvrir DossierFacile', 'https://www.dossierfacile.logement.gouv.fr/'] }],
    ['Envoie le lien de ton dossier avec chaque demande de visite.', { n: 'On ne peut pas te réclamer ta carte Vitale ni tes relevés de compte.', m: 'Bonjour, votre logement m’intéresse. Est-il toujours disponible ? Je peux le visiter cette semaine. Voici mon dossier complet : … Merci, …' }]
  ],
  visale: [
    ['Fais-le avant de signer le bail. Après, c’est trop tard.', { n: 'Avant 30 ans, études, travail ou rien encore : tu peux le demander. Le loyer ne doit pas dépasser un maximum.' }],
    ['Crée ton espace sur visale.fr, puis demande un « visa ».', { n: 'Un code d’activation arrive par mail. Regarde aussi dans les indésirables.', l: ['Ouvrir Visale', 'https://www.visale.fr/'] }],
    ['Attends la réponse, quelques jours, puis télécharge ton visa.', { n: 'Il dure 3 mois, 6 si tu es en études ou en alternance. Le loyer maximum est écrit dessus.' }],
    ['Donne le visa au propriétaire. C’est lui qui doit activer la garantie, au plus tard le jour de la signature.', { n: 'Le visa seul ne suffit pas : demande-lui la confirmation.', m: 'Bonjour, j’ai la garantie Visale, gratuite pour vous comme pour moi. Voici mon visa. Pour l’activer, il suffit de créer un compte sur visale.fr et d’entrer mon nom et le numéro du visa, avant la signature du bail. Merci, …' }]
  ],
  crous: [
    ['Envoie ce message à la résidence.', { m: 'Bonjour, j’arrive le {date}. Pouvez-vous me dire ce qui est fourni dans la chambre (draps, vaisselle, internet), comment marche la laverie, et quels papiers apporter le premier jour ? L’assurance habitation est-elle demandée ? Merci, …' }],
    'Compare la réponse avec ce que tu as déjà. Ce qui manque, c’est ta liste d’achats.',
    'Demande à tes parents avant d’acheter : il y a souvent une casserole en trop.'
  ],
  visite: [
    ['Demande la visite avec ce message.', { m: 'Bonjour, votre annonce pour le logement à … m’intéresse. Est-il toujours libre ? Je peux visiter cette semaine, quand vous voulez. Mon dossier est prêt. Merci, …' }],
    ['Sur place, touche à tout : robinets, chasse d’eau, fenêtres, prises.', { n: 'Vas-y à deux si tu peux : l’un parle, l’autre regarde.' }],
    'Cherche l’humidité : les coins, derrière les meubles, autour des fenêtres. Taches ou odeur de cave, méfie-toi.',
    ['Pose ces questions.', { m: 'Les charges comprennent quoi ? Le chauffage est électrique ou collectif ? Combien coûte l’électricité par mois ? Il y a la fibre ? Quand est-ce que je peux entrer ? Le dépôt est de combien ?', copie: 'Copier dans mes notes' }],
    ['Regarde ton réseau et le bruit dans la pièce où tu dormiras.', { n: 'Prends des photos, avec l’accord de la personne. Après trois visites, on mélange tout.' }]
  ],
  arnaque: [
    ['Méfie-toi si le loyer est trop bas, ou si le propriétaire refuse de te rencontrer.', { n: '« Je suis à l’étranger, je vous envoie les clés » : c’est un classique.' }],
    'On te demande de l’argent avant la visite ou avant la signature ? Arrête tout. Ne paie rien.',
    ['Barre tes papiers avant de les envoyer : « Pour la location de tel logement », avec la date.', { n: 'Cet outil gratuit de l’État le fait pour toi.', l: ['Ouvrir FiligraneFacile', 'https://filigrane.beta.gouv.fr/'] }],
    ['Trop tard ? Garde les messages, préviens ta banque tout de suite, puis porte plainte.', { n: 'Info Escroqueries te conseille gratuitement, en semaine : 0 805 805 817.', l: ['La marche à suivre', 'https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/arnaques-location-immobiliere'] }]
  ],
  bail: [
    ['Demande le bail quelques jours avant, pour le lire au calme.', { m: 'Bonjour, pouvez-vous m’envoyer le bail avant la signature, pour que je le lise tranquillement ? Merci, …' }],
    ['Vérifie les chiffres : le loyer, les charges, la surface et le dépôt.', { n: 'Le dépôt : un mois de loyer sans charges au plus pour un logement vide, deux pour un meublé.', l: ['La règle du dépôt', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31269'] }],
    'Vérifie les noms, l’adresse, la date d’entrée et la durée.',
    ['Vérifie ce qui doit être joint : les diagnostics du logement et la notice d’information.', { n: 'Meublé ? La liste des meubles se fait et se signe le jour des clés.', l: ['Ce qu’un bail doit contenir', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F920'] }],
    ['Une phrase t’échappe ? Demande avant de signer. Ensuite, garde ton exemplaire.', { n: 'L’ADIL de ton département répond gratuitement. Avant 18 ans, fais-le avec un parent.', l: ['Trouver ton ADIL', 'https://www.anil.org/lanil-et-les-adil/votre-adil/'] }]
  ],
  locapass: [
    ['Regarde si tu y as droit.', { n: 'Par exemple : moins de 30 ans et en recherche d’emploi, en alternance ou en contrat court ; étudiant boursier ; salarié du privé. La liste complète est sur la page officielle.', l: ['Voir la liste', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F18490'] }],
    ['Fais la demande en ligne à Action Logement, au plus tard deux mois après ton entrée.', { n: 'Le bouton est sur la même page. Il y a un petit test, puis tes papiers à déposer. Avant 18 ans, fais-le avec un parent.', l: ['Ouvrir la page officielle', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F18490'] }],
    ['Prévois de le rendre petit à petit.', { n: 'C’est un prêt, sans intérêts ni frais de dossier. La durée dépend de ton bail. Tu pars avant la fin ? Tu as trois mois pour rendre le reste.' }]
  ],
  papiers: [
    ['Une voiture ou un scooter à ton nom ? Change l’adresse de la carte grise.', { n: 'Tu as un mois. Les trois premières fois sont gratuites.', l: ['La carte grise', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F12118'] }],
    ['Tu as 18 ans ? Inscris-toi pour voter dans ta nouvelle commune.', { n: 'Il faut un justificatif de domicile de moins de trois mois.', l: ['S’inscrire pour voter', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1367'] }],
    ['Trop loin de ton médecin ? Choisis-en un près de chez toi.', { n: 'À partir de 16 ans, c’est toi qui choisis. Il peut le déclarer en ligne pendant le rendez-vous.', l: ['Le médecin traitant', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F163'] }],
    ['Parle des impôts avec tes parents.', { n: 'Majeur, tu peux rester sur leur déclaration avant 21 ans, ou 25 ans si tu étudies. Sinon, tu fais la tienne.', l: ['Le rattachement', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F3085'] }],
    ['Moins de 25 ans ? Préviens ton centre du service national.', { n: 'C’est pour la journée défense et citoyenneté. Chaque déménagement se signale.', l: ['Je pars de chez mes parents', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34635'] }]
  ],
  assurance: [
    ['Prépare ça : l’adresse, la surface, le nombre de pièces, la date des clés et ton RIB.', { n: 'L’adresse et la surface sont dans le bail.' }],
    ['Demande un prix à ta banque, à l’assurance de tes parents, et à une troisième en ligne.', { n: 'Un devis est gratuit et ne t’engage à rien.', m: 'Bonjour, je cherche une assurance habitation de locataire à partir du {date}, pour {logement} de … m², … pièces, à … Quel est le prix par mois, avec mes affaires, le vol et les dégâts chez les voisins ? Et la franchise ? Merci, …' }],
    ['Compare ce qui est couvert, pas seulement le prix.', { n: 'Le minimum obligatoire, « risques locatifs », ne paie que le logement. Demande aussi tes affaires et les voisins : une fuite chez toi coule chez eux. La franchise, c’est ce qui reste à ta charge.' }],
    ['Choisis, et fais démarrer le contrat le jour où tu as les clés.', { n: 'Avant 18 ans, fais-le avec un parent.' }],
    ['Télécharge l’attestation et envoie-la au propriétaire.', { n: 'Il peut te la redemander chaque année.', m: 'Bonjour, voici mon attestation d’assurance habitation pour le logement, valable à partir du {date}. Bonne journée, …', l: ['La règle officielle', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1349'] }]
  ],
  elec: [
    ['Demande le numéro du compteur au propriétaire. Il a 14 chiffres.', { n: 'Il s’appelle PDL ou PRM. Il est aussi sur une ancienne facture, et sur l’écran d’un compteur Linky.', m: 'Bonjour, pour mettre l’électricité à mon nom, pouvez-vous m’envoyer le numéro du compteur (PDL ou PRM, 14 chiffres) ? Y a-t-il aussi le gaz ? Merci, …' }],
    ['Compare les offres sur le site du médiateur de l’énergie.', { n: 'Il est gratuit et indépendant. Quelqu’un t’appelle en son nom ? Raccroche, il ne démarche pas.', l: ['Ouvrir le comparateur officiel', 'https://comparateur.energie-info.fr/'] }],
    ['Choisis une offre et inscris-toi en ligne, avec le numéro, l’adresse, ta date d’entrée et ton RIB.', { n: 'Le mieux : 15 jours avant. En urgence, sous deux jours, on peut te facturer des frais.' }],
    ['Fais-le même s’il y a déjà du courant.', { n: 'Sans contrat à ton nom, il peut être coupé sans prévenir.', l: ['Les démarches, sur énergie-info', 'https://www.energie-info.fr/fiche_pratique/je-demenage-jemmenage-les-demarches-pour-lelectricite-et-le-gaz-naturel/'] }]
  ],
  internet: [
    ['Regarde ce qui passe à ton adresse : fibre ou pas, et avec quels opérateurs.', { n: 'C’est l’outil officiel. Clique sur « Débit à l’adresse ».', l: ['Ouvrir Ma connexion internet', 'https://maconnexioninternet.arcep.fr/'] }],
    ['Regarde trois choses avant de choisir : le prix après la promo, la durée d’engagement, les frais d’installation.', { n: 'Seul dans un petit logement ? Un gros forfait mobile en partage peut suffire.' }],
    ['Demande au propriétaire où est la prise.', { m: 'Bonjour, le logement a-t-il déjà une prise fibre ? Si oui, où est-elle, et avez-vous son numéro ? Merci, …' }],
    ['Commande, et prends le rendez-vous du technicien pour un jour où tu es là.', { n: 'En attendant, partage la connexion de ton téléphone.' }]
  ],
  adresse: [
    ['Fais le changement d’adresse officiel. Un seul formulaire prévient plusieurs services d’un coup.', { n: 'C’est gratuit. Garde sous la main tes identifiants : Sécu, Caf, impôts.', l: ['Ouvrir le formulaire', 'https://www.service-public.gouv.fr/particuliers/vosdroits/R11193'] }],
    ['Préviens toi-même ta banque, ton école ou ton employeur, et tes assurances.', { n: 'Le formulaire ne le fait pas pour eux.', m: 'Bonjour, je change d’adresse à partir du {date}. Ma nouvelle adresse : … Pouvez-vous mettre mon dossier à jour ? Merci, …' }],
    'Demande à tes parents de te garder le courrier qui arrive encore chez eux.'
  ],
  sac: [
    ['Prends un vrai sac, pas un carton. Il voyage avec toi.', { n: 'Le premier soir, tu ne retrouveras rien dans les cartons.' }],
    'Pour dormir et te laver : draps, couette, serviette, savon, brosse à dents, papier toilette, rechange.',
    'Pour tenir la soirée : chargeur, multiprise, ampoule, à manger, une bouteille d’eau, un couteau, un sac poubelle.',
    'Tes papiers : pièce d’identité, bail et attestation d’assurance.'
  ],
  edl: [
    ['Avant de signer quoi que ce soit, fais le tour. Ouvre les robinets, tire la chasse, allume chaque lampe.', { n: 'Prends ton temps. C’est ce papier qui décide si on te rend ton dépôt.' }],
    'Photographie les compteurs, avec les chiffres lisibles.',
    ['Pièce par pièce, note chaque défaut et prends-le en photo.', { va: ['Commencer les photos', 'etat-des-lieux'] }],
    'Fais écrire chaque défaut sur le document officiel, même petit. Puis signe, et garde ton exemplaire.'
  ],
  fourni: [
    ['Fais le tour avec la liste officielle.', { m: 'Literie avec couette ou couverture, volets ou rideaux dans la chambre, plaques, four ou micro-ondes, frigo, congélateur ou compartiment, vaisselle, ustensiles, table, sièges, étagères, luminaires, de quoi faire le ménage.', copie: 'Copier la liste', l: ['La règle officielle', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34769'] }],
    'Essaie tout : le frigo est froid, les plaques chauffent, le lit tient debout.',
    ['Compare avec l’inventaire que tu signes. Fais écrire ce qui manque ou ce qui est abîmé.', { n: 'Ce papier sert aussi à la sortie, comme l’état des lieux.' }],
    ['Il manque quelque chose ? Écris-le tout de suite.', { m: 'Bonjour, il manque dans le logement meublé : … Pouvez-vous l’ajouter rapidement ? Merci, …' }]
  ],
  fumee: [
    'Trouve-le : un petit boîtier rond, au plafond.',
    'Appuie sur le bouton du milieu, quelques secondes. Il doit sonner fort.',
    ['Rien ? Change la pile. Toujours rien, ou pas de détecteur ? Écris au propriétaire.', { n: 'C’est à lui de l’installer. Logement vide : la pile, c’est pour toi. Meublé : tout est pour lui. Préviens aussi ton assurance qu’il y en a un.', m: 'Bonjour, il n’y a pas de détecteur de fumée qui marche dans le logement. Pouvez-vous en installer un rapidement ? Merci, …', l: ['La règle officielle', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F19950'] }]
  ],
  boite: [
    'Écris ton nom de famille en gros, sur un bout de papier. Scotche-le ce soir.',
    ['Demande s’il faut une étiquette spéciale, et le nom à mettre sur l’interphone.', { m: 'Bonjour, comment faire mettre mon nom sur la boîte aux lettres et sur l’interphone ? Merci, …' }],
    'En colocation, mets tous les noms.'
  ],
  apl: [
    ['Parles-en d’abord à tes parents.', { n: 'S’ils touchent des aides de la Caf pour toi, ta demande peut les arrêter. Comparez ce qui rapporte le plus.' }],
    ['Fais la simulation. Elle te dit combien, sans t’engager.', { l: ['Ouvrir caf.fr', 'https://www.caf.fr/'] }],
    ['Prépare ton bail, un RIB à ton nom, une adresse mail et les coordonnées du propriétaire.', { n: 'C’est une agence ? Demande son numéro Siret. En résidence du Crous, prends plutôt l’attestation que donne le Crous.' }],
    ['Fais la demande dès que tu as emménagé.', { n: 'Le droit commence le mois suivant ton arrivée. Si tu demandes plus tard, les mois d’avant sont perdus.' }],
    ['Prévois de tenir deux mois sans : c’est souvent le temps du premier versement.', { va: ['Voir mon argent', 'argent'] }]
  ],
  reserve: [
    'Refais le tour maintenant que tu vis dedans : une prise morte, une fuite, une fenêtre qui ferme mal.',
    ['Prends chaque défaut en photo et note-le.', { va: ['Ouvrir mon état des lieux', 'etat-des-lieux'] }],
    ['Envoie la demande au propriétaire avant la fin des 10 jours.', { n: 'La lettre se prépare toute seule en bas de ton état des lieux. En recommandé, tu as une preuve.' }]
  ],
  double: [
    'Fais faire un double chez un serrurier ou un cordonnier.',
    ['Donne-le à quelqu’un qui peut venir vite.', { m: 'Salut ! Tu voudrais bien garder un double de mes clés, au cas où je reste dehors ?' }],
    ['Note son prénom ici. « Au secours » te le ressortira si la porte claque.', { va: ['Ouvrir mes infos', 'fiche'] }]
  ]
};
DEMARCHES.forEach(d => { if (GUIDES[d.id]) d.e = GUIDES[d.id] });

/* ---- au secours. Une étape à l'écran à la fois, dans l'ordre où on les fait. g = grave ; tel = toujours visible ;
   {eau} {tableau} {proprio} {assurance} {gardien} viennent de la fiche ; q = à savoir, à la fin ; p = proposé tout de suite sur la page ---- */
const SECOURS = [
  { id: 'feu', g: 1, p: 1, t: 'Ça brûle', tel: [['18', 'Pompiers'], ['114', 'Par SMS, si tu ne peux pas parler']], e: ['Une casserole ? Coupe la plaque, pose un couvercle. Jamais d’eau.', 'Autre chose, ou ça continue ? Sors et ferme la porte derrière toi. Pas d’ascenseur.', 'Dehors, appelle le 18. Donne l’adresse et l’étage.', 'De la fumée dans l’escalier ? Reste chez toi, porte fermée, linge mouillé en bas. Montre-toi à la fenêtre.'] },
  { id: 'gaz', g: 1, p: 1, t: 'Ça sent le gaz', tard: 1, tel: [['0 800 47 33 33', 'Urgence gaz, gratuit, jour et nuit']], e: ['Ne touche à aucun interrupteur. Pas de flamme, et pas d’appel ici.', 'Ouvre les fenêtres.', 'Sors.', 'Maintenant que tu es dehors, appelle.'] },
  { id: 'co', g: 1, t: 'Mal de tête, nausée, près d’un chauffage', tel: [['18', 'Pompiers'], ['15', 'Samu']], e: ['Ouvre tout et sors. C’est peut-être un gaz qu’on ne sent pas.', 'Appelle depuis dehors, même si tu te sens déjà mieux.', 'Ne rentre pas avant qu’on te dise que tu peux.'] },
  { id: 'eau', p: 1, t: 'L’eau coule', e: ['Ferme l’arrivée d’eau. {eau}', 'L’eau approche d’une prise ? Coupe le courant au tableau, sans marcher dans l’eau. {tableau}', 'Prends des photos, puis éponge.', 'Préviens le voisin du dessous et ton propriétaire. {proprio}', 'Appelle ton assurance. Tu as 5 jours ouvrés. {assurance}'], q: 'Un joint usé, c’est pour toi. Une canalisation trop vieille, c’est en principe pour le propriétaire.' },
  { id: 'courant', p: 1, t: 'Plus de courant', e: ['Tout est noir dehors aussi ? C’est le quartier : on attend. Le numéro : 09 72 67 50, puis ton département.', 'Sinon, va au tableau et relève la manette tombée. {tableau}', 'Elle retombe ? Débranche tout, relève, rebranche un par un. Celui qui fait sauter est le coupable.', 'Elle retombe sans rien de branché ? N’insiste pas. Appelle ton propriétaire. {proprio}'] },
  { id: 'cles', p: 1, t: 'La porte a claqué', e: ['Qui a un double ? {double} {proprio} {gardien}', 'Personne ? Appelle ton assurance, certaines paient le serrurier. {assurance}', 'Pas de carte trouvée dans l’entrée, et un devis écrit avant qu’il touche à la porte.', 'Paie à la fin, contre une facture.'], q: 'Une porte juste claquée s’ouvre souvent sans rien casser. S’il veut percer tout de suite, dis non.' },
  { id: 'wc', p: 1, t: 'Toilettes bouchées', e: ['Ne tire plus la chasse.', 'Liquide vaisselle, puis un seau d’eau chaude, pas bouillante. Attends un quart d’heure.', 'Ventouse : pousse doucement, tire fort, dix fois.', 'Pareil chez les voisins ? C’est l’immeuble : appelle. {gardien} {proprio}'] },
  { id: 'froid', t: 'Plus de chauffage ou d’eau chaude', e: ['Regarde le plus bête : thermostat, piles, disjoncteur.', 'Pareil chez les voisins ? C’est l’immeuble.', ['Écris au propriétaire, avec la date et une photo. {proprio}', { m: 'Bonjour, depuis le …, je n’ai plus de chauffage ou d’eau chaude. J’ai vérifié le thermostat et le disjoncteur. Pouvez-vous faire venir quelqu’un rapidement, et me dire quand ? Merci, …' }], 'Rien ne bouge ? L’ADIL de ton département t’aide gratuitement.'], q: 'Continue de payer ton loyer pendant ce temps.', l: ['Trouver ton ADIL', 'https://www.anil.org/lanil-et-les-adil/votre-adil/'] },
  { id: 'moisi', t: 'Des taches noires au mur', e: ['Prends-les en photo, avec la date.', 'Aère 5 à 10 minutes par jour, et ne bouche jamais les aérations.', ['Ça revient ? Écris au propriétaire en recommandé. {proprio}', { m: 'Bonjour, des moisissures sont apparues le … dans … J’aère tous les jours et elles reviennent. Voici les photos. Pouvez-vous faire vérifier l’humidité et la ventilation ? Merci de me dire quand, …' }]] }
];

/* ---- les étiquettes : l'info est collée là où ça arrive, plus besoin de se souvenir de l'appli ----
   g = le gros mot, s = quoi faire, ou = où la coller, f = la question posée avant (va dans la fiche) */
const ETIQUETTES = [
  { id: 'eau', ou: 'sur le robinet d’arrêt', g: 'FUITE ?', s: 'Ferme ici.', f: 'eau', q: 'Où se ferme l’eau ?' },
  { id: 'courant', ou: 'sur le tableau électrique', g: 'NOIR ?', s: 'Relève la manette tombée. Elle retombe ? Débranche tout, puis recommence.', f: 'tableau', q: 'Où est le tableau électrique ?' },
  { id: 'porte', ou: 'à l’intérieur de la porte', g: 'TES CLÉS ?', s: 'Regarde ta poche avant de claquer.', f: 'double', q: 'Qui aura ton double des clés ?' },
  { id: 'frigo', ou: 'sur le frigo', g: 'ÇA VA MAL ?', s: 'Pompiers 18, Samu 15, gaz 0 800 47 33 33.', f: 'proprio', q: 'Le numéro de ton propriétaire ou de l’agence ?' }
];

/* ---- l'état des lieux ---- */
const EDL_POINTS = { base: ['Porte et serrure', 'Sol', 'Murs', 'Plafond', 'Fenêtre et volets', 'Prises et interrupteurs', 'Lumière', 'Chauffage'], 'Cuisine': ['Évier et robinet', 'Plaques et four', 'Frigo', 'Meubles et plan de travail', 'Aération'], 'Salle d’eau': ['Lavabo et robinet', 'Douche ou baignoire', 'Joints', 'Toilettes', 'Aération'] };
const EDL_PIECES = ['Entrée', 'Séjour', 'Chambre', 'Cuisine', 'Salle d’eau'];

const FICHE = [
  { id: 'eau', t: 'Où se ferme l’eau', ex: 'sous l’évier, à gauche', ph: 'C’est ici : ' },
  { id: 'tableau', t: 'Où est le tableau électrique', ex: 'dans l’entrée, derrière la porte', ph: 'C’est ici : ' },
  { id: 'proprio', t: 'Propriétaire ou agence', ex: 'nom et téléphone', ph: 'À joindre : ' },
  { id: 'gardien', t: 'Gardien ou syndic', ex: 'nom et téléphone', ph: 'Gardien : ' },
  { id: 'assurance', t: 'Assurance habitation', ex: 'numéro de contrat et téléphone', ph: 'Ton assurance : ' },
  { id: 'double', t: 'Qui a ton double des clés', ex: 'un prénom', ph: 'Ton double : ' }
];

/* ---- celui qui habite avec toi (un petit plus, on peut le retirer dans les réglages) ---- */
const COLOCS = [['panda', 'Pandodo'], ['tortue', 'Tortulotus'], ['fennec', 'Fennétoile'], ['mouton', 'Moutonnerre'], ['chat', 'Glachaton'], ['cerbere', 'Cerbraise']];

/* ---- d'où viennent les règles (en plus des liens déjà donnés plus haut) ---- */
const VERIFIE = '24 décembre 2026';
const SOURCES = [
  ['Assurance multirisque, DGCCRF', 'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/assurance-multirisque-habitation-renseignez-vous'],
  ['Visale, questions des locataires', 'https://www.visale.fr/vos-questions/faq-locataires/ma-demande-de-visa/'],
  ['État des lieux', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31270'],
  ['Papiers qu’un propriétaire peut demander', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1169'],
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
