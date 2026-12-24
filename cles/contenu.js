/* Tout ce que l'appli raconte. Règle : une phrase de droit ou un numéro = une source officielle, vérifiée le 24/12/2026 (liste dans LISEZ-MOI.md). Aucun prix moyen inventé. */

/* ---- 12 choses à savoir faire. Une étape à l'écran à la fois : on fait, on ne retient pas.
   o = le meuble gagné ; avec = ceux qui viennent en même temps ; d = le temps ; a = la seule chose à savoir en plus ---- */
const ESSAIS = [
  { o: 'outils', nom: 'La boîte à outils', t: 'Couper l’eau', d: '5 min', e: [['Cherche le robinet d’arrêt : sous l’évier, dans les toilettes ou près du compteur.', { n: 'Tu ne le trouves pas ? Demande à un adulte de la maison.' }], 'Préviens tout le monde, puis ferme-le.', 'Ouvre un robinet. Rien ne coule ? Gagné. Rouvre doucement.'] },
  { o: 'machine', nom: 'La machine à laver', avec: ['etendoir'], t: 'Laver ton linge', d: '20 min', e: ['Trie : foncé d’un côté, clair de l’autre. Vide tes poches.', ['Remplis sans tasser : ta main doit encore passer au-dessus du linge.', { n: 'Lessive : suis la dose écrite sur le paquet.' }], ['Lis l’étiquette : le chiffre dans le bac, c’est la température maximum.', { n: 'Tu hésites ? 30 degrés.' }], 'Étends dès que c’est fini, en secouant bien. Sinon ça sent.'] },
  { o: 'casserole', nom: 'La casserole', t: 'Cuisiner un plat sans aide', d: '30 min', e: [['On fait des pâtes à la tomate. Sors une casserole, une poêle, et ça :', { m: 'Pâtes, un oignon, une boîte de tomates concassées, de l’huile d’olive, du sel, du fromage râpé.', copie: 'Copier la liste' }], 'Fais bouillir une grande casserole d’eau, puis sale-la.', 'Pendant ce temps, coupe l’oignon. À la poêle avec un peu d’huile, feu moyen, jusqu’à ce qu’il soit mou.', 'Verse les tomates sur l’oignon. Feu doux, en remuant de temps en temps.', ['Mets les pâtes dans l’eau. Le temps est écrit sur le paquet.', { n: 'Goûte-en une avant d’égoutter.' }], 'Égoutte, mélange avec la sauce, ajoute le fromage. Éteins les plaques. C’est toi qui l’as fait.'] },
  { o: 'bureau', nom: 'Le bureau', avec: ['lit', 'chevet'], t: 'Ranger tes papiers', d: '20 min', e: ['Crée un dossier « Papiers » sur ton téléphone.', ['Prends en photo ou télécharge ta pièce d’identité, ton RIB et ton attestation de Sécu.', { n: 'Le RIB est dans l’appli de ta banque. L’attestation est sur ton compte Ameli.' }], 'Donne-leur un nom clair : « RIB », « Identité », « Sécu ».', 'Fais une copie ailleurs que sur ton téléphone.'] },
  { o: 'tapis', nom: 'Le tapis', avec: ['cadre'], t: 'Remettre le courant', d: '5 min', e: ['Trouve le tableau électrique, avec un adulte.', 'Abaisse la manette de ta chambre. La lumière s’éteint ?', 'Relève-la. C’est tout. On ne démonte jamais rien.'] },
  { o: 'frigo', nom: 'Le frigo', t: 'Faire les courses', d: '1 h', e: ['Fixe une somme, et regarde ce qu’il reste dans les placards.', ['Choisis trois repas simples, puis écris la liste.', { n: 'Une base pour démarrer :', m: 'Pâtes, riz, œufs, tomates en boîte, oignons, lait, pain, fromage, pommes, carottes, yaourts, huile, sel.', copie: 'Copier la liste' }], 'Mange avant d’y aller. Le ventre vide, on achète n’importe quoi.', ['N’achète que la liste, et compare les prix au kilo.', { n: 'C’est le petit chiffre sur l’étiquette du rayon.' }]] },
  { o: 'clefs', nom: 'Le meuble de l’entrée', avec: ['velo'], t: 'Prendre un rendez-vous par téléphone', d: '5 min', e: [['Prépare ce que tu vas dire. Tu peux le lire mot à mot.', { m: 'Bonjour, je vous appelle pour prendre un rendez-vous. Je m’appelle … C’est pour … Je suis libre le … ou le …', copie: 'Copier' }], ['Mets-toi au calme, un stylo à la main, et appelle.', { n: 'Le cœur bat un peu ? C’est normal, ça passe après la première phrase.' }], ['Répète la date et l’heure avant de raccrocher.', { m: 'Je récapitule : le … à … heures, à l’adresse … C’est bien ça ? Merci, au revoir.', copie: 'Copier' }], 'Note-le tout de suite dans ton agenda.'] },
  { o: 'miroir', nom: 'Le miroir', t: 'Nettoyer la salle de bains', d: '20 min', e: ['Ouvre la fenêtre. Un seul produit, jamais deux mélangés : la Javel avec autre chose dégage un gaz toxique.', 'Va du haut vers le bas : miroir, lavabo, douche, toilettes, sol.', 'Rince et sèche les robinets. C’est ça qui brille.'] },
  { o: 'etagere', nom: 'L’étagère', avec: ['armoire'], t: 'Lire une facture', d: '10 min', e: ['Prends une facture d’internet ou d’électricité à la maison.', ['Trouve le total à payer et la date.', { n: 'Ils sont presque toujours en gros sur la première page.' }], ['Trouve le prix de l’abonnement, celui que tu paies même sans rien consommer.', { n: 'Le reste, c’est ce qui a été utilisé.' }], 'Trouve le numéro de client et le service à appeler. C’est ce qu’on te demandera en cas de souci.'] },
  { o: 'table', nom: 'La table', avec: ['plante'], t: 'Inviter des amis à manger', d: 'une soirée', e: [['Invite deux ou trois personnes, pas plus.', { m: 'Salut ! Je fais à manger samedi à 19 h 30 chez moi. Tu viens ? Dis-moi s’il y a un truc que tu ne manges pas.' }], ['Un seul plat, que tu as déjà réussi. Les pâtes à la tomate, c’est très bien.', { n: 'Demande à quelqu’un d’apporter le dessert.' }], 'Fais tout ce que tu peux avant qu’ils arrivent.', 'Fais la vaisselle le soir même. C’est ça, l’épreuve.'] },
  { o: 'basse', nom: 'La table basse', t: 'Savoir où part ton argent', d: 'une semaine', e: ['Ouvre une note « Dépenses » sur ton téléphone.', 'Pendant une semaine, note chaque dépense. Même 1 €.', 'Entoure ce qui n’était pas obligé.', ['Additionne. Voilà ce que tu peux garder.', { va: ['Voir mon argent', 'argent'] }]] },
  { o: 'canape', nom: 'Le canapé', avec: ['enceinte'], t: 'Tenir un week-end sans tes parents', d: '2 jours', e: [['Choisis un week-end et préviens tes parents.', { m: 'Ce week-end, je fais tout sans vous : repas, courses, lessive, réveil. Vous ne m’aidez que si je demande.' }], 'La veille, choisis tes repas et fais tes courses.', ['Pendant deux jours, note chaque fois que tu as envie de demander.', { n: 'Ce n’est pas un échec, c’est ta liste.' }], 'Regarde ta liste. C’est ce qu’il te reste à apprendre.'] }
];

/* ---- le compte à rebours. j = jours par rapport à l'emménagement ; pour : 'loc' (vide ou meublé), 'res' (résidence, internat, Crous), rien = tout le monde ---- */
const DEMARCHES = [
  { id: 'budget', j: -90, t: 'Voir ce qu’il te restera par jour', d: 'Essaie un loyer. Tu sauras tout de suite si ça passe.', va: 'argent' },
  { id: 'dossier', j: -75, pour: 'loc', t: 'Faire ton dossier', d: 'Gratuit, fait par l’État : tu déposes tes papiers une fois, tu envoies un lien.' },
  { id: 'visale', j: -75, pour: 'loc', t: 'Demander un garant gratuit : Visale', d: 'Tes parents ne peuvent pas être garants ? Visale peut, gratuitement. À demander avant de signer.' },
  { id: 'crous', j: -75, pour: 'res', t: 'Demander ce qui est fourni', d: 'Draps, vaisselle, internet, laverie : demande la liste écrite.' },
  { id: 'visite', j: -60, pour: 'loc', t: 'Visiter avec les bonnes questions', d: 'Ouvre un robinet. Regarde ton réseau. Cherche l’humidité dans les coins.' },
  { id: 'arnaque', j: -60, pour: 'loc', t: 'Repérer une fausse annonce', d: 'De l’argent demandé avant la visite ? C’est une arnaque. On ne paie rien avant d’avoir visité et signé.' },
  { id: 'bail', j: -30, pour: 'loc', t: 'Lire le bail avant de signer', d: 'On regarde ensemble ce qui compte. Dix minutes, et tu sais ce que tu signes.' },
  { id: 'assurance', j: -15, t: 'Prendre une assurance habitation', d: 'On te demandera l’attestation le jour des clés. Ça se fait en ligne.' },
  { id: 'elec', j: -15, pour: 'loc', t: 'Mettre l’électricité à ton nom', d: 'Sinon il peut être coupé. À faire 15 jours avant.' },
  { id: 'internet', j: -15, pour: 'loc', t: 'Lancer internet', d: 'Il faut parfois attendre un technicien. D’ici là, partage de connexion.' },
  { id: 'adresse', j: -7, t: 'Prévenir du changement d’adresse', d: 'Un seul formulaire officiel prévient plusieurs organismes d’un coup.' },
  { id: 'sac', j: -2, t: 'Faire le sac de la première nuit', d: 'Draps, serviette, papier toilette, chargeur, ampoule, à manger. Garde-le avec toi, pas dans le camion.' },
  { id: 'edl', j: 0, t: 'Tout photographier avant de signer', d: 'Prends tout en photo avant de signer. C’est ce qui te rendra ton dépôt.', va: 'etat-des-lieux' },
  { id: 'fiche', j: 0, t: 'Coller tes étiquettes', d: 'Quatre étiquettes à coller chez toi. Le jour où ça tourne mal, la réponse est déjà sur le mur.', va: 'etiquettes' },
  { id: 'fumee', j: 0, t: 'Tester le détecteur de fumée', d: 'Appuie sur le bouton : il doit sonner.' },
  { id: 'boite', j: 1, t: 'Mettre ton nom sur la boîte aux lettres', d: 'Pas de nom, pas de courrier. Un bout de papier suffit pour commencer.' },
  { id: 'apl', j: 1, t: 'Demander l’aide au logement, tout de suite', d: 'Chaque mois de retard est un mois perdu. Vois d’abord avec tes parents : leurs aides à eux peuvent changer.' },
  { id: 'voisin', j: 5, t: 'Dire bonjour à un voisin', d: '« Bonjour, je viens d’arriver. » Ça suffit.' },
  { id: 'reserve', j: 9, t: 'Relire ton état des lieux, dernier jour ou presque', d: 'Tu as 10 jours pour faire ajouter un défaut que tu n’avais pas vu.', va: 'etat-des-lieux' },
  { id: 'double', j: 14, t: 'Confier un double des clés', d: 'À quelqu’un de confiance, pas trop loin.' },
  { id: 'point', j: 30, t: 'Refaire tes comptes après un mois', d: 'Maintenant tu as de vrais chiffres.', va: 'argent' }
];

/* ---- ce qui fait tourner la maison. n = tous les combien de jours ---- */
const ROUTINES = [
  { id: 'aerer', t: 'Ouvrir les fenêtres', d: '5 à 10 minutes, chauffage coupé. Même en hiver.', n: 1 },
  { id: 'vaisselle', t: 'Faire la vaisselle', d: 'Le soir même, c’est cinq minutes. Trois jours après, c’est un chantier.', n: 1, souci: 'vaisselle' },
  { id: 'poubelle', t: 'Sortir les poubelles', d: 'Regarde les jours de passage et le tri dans ta commune.', n: 3, souci: 'poubelle' },
  { id: 'lessive', t: 'Faire une lessive', d: 'Et l’étendre dès qu’elle est finie.', n: 7, souci: 'linge' },
  { id: 'plante', t: 'Arroser la plante', d: 'Seulement si la terre est sèche au doigt.', n: 7, souci: 'plante', si: 'plante' },
  { id: 'sols', t: 'Passer un coup au sol', d: 'Aspirateur ou balai, et la cuisine en dernier.', n: 7 },
  { id: 'sdb', t: 'Nettoyer la salle d’eau', d: 'Lavabo, douche, toilettes. Un seul produit à la fois.', n: 7 },
  { id: 'draps', t: 'Changer les draps', d: 'Et retourner l’oreiller entre-temps, on ne dira rien.', n: 14 },
  { id: 'frigo', t: 'Vider et essuyer le frigo', d: 'Juste avant les courses : c’est là qu’il est le plus vide.', n: 30 },
  { id: 'fumee', t: 'Tester le détecteur de fumée', d: 'Un appui sur le bouton.', n: 30 },
  { id: 'bouches', t: 'Dépoussiérer les bouches d’aération', d: 'Sans jamais les boucher : c’est comme ça que viennent les moisissures.', n: 90 }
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
  voisin: [
    ['Quand tu croises quelqu’un, dis juste ça.', { m: 'Bonjour, je viens d’arriver, j’habite au … Moi c’est … Bonne journée !', copie: 'Copier' }],
    ['Tu fais du bruit un soir ? Un mot dans l’entrée, la veille, et tout se passe mieux.', { m: 'Bonjour, je reçois quelques amis samedi soir. Si ça fait trop de bruit, sonnez ou appelez-moi : … Merci ! …' }]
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

/* la maison : comment on fait, pour qui ne l'a jamais fait */
const GUIDES_MAISON = {
  aerer: ['Coupe le chauffage de la pièce.', 'Ouvre la fenêtre en grand, 5 à 10 minutes.', 'Referme, puis rallume.'],
  vaisselle: ['Vide les restes à la poubelle, pas dans l’évier.', 'Eau chaude, une goutte de liquide vaisselle. D’abord les verres, à la fin les casseroles.', 'Une casserole a brûlé ? Eau chaude et liquide vaisselle, laisse tremper, puis frotte.', 'Laisse sécher à l’air et essuie l’évier.'],
  poubelle: [['Cherche les jours et les règles de tri de ta commune, une seule fois.', { n: 'Tape « collecte des déchets » et le nom de ta ville.', va: ['Noter le jour', 'fiche'] }], 'Ferme le sac et sors-le la veille au soir.', 'Mets tout de suite un sac neuf.'],
  lessive: ['Trie : foncé d’un côté, clair de l’autre. Vide les poches.', ['Remplis sans tasser : ta main doit encore passer au-dessus du linge.', { n: 'Lessive : suis la dose écrite sur le paquet.' }], ['Choisis la température. Le chiffre sur l’étiquette est le maximum.', { n: 'Tu hésites ? 30 degrés.' }], 'Étends tout de suite, en secouant bien. Moins de plis, pas d’odeur.'],
  plante: ['Enfonce un doigt dans la terre.', 'Sèche ? Arrose doucement. Humide ? Laisse-la tranquille.', 'Vide l’eau qui reste dans la soucoupe.'],
  sols: ['Ramasse tout ce qui traîne.', 'Aspirateur ou balai, du fond de la pièce vers la porte.', 'Serpillière bien essorée. La cuisine en dernier.'],
  sdb: ['Ouvre la fenêtre ou la porte. Un seul produit, jamais deux mélangés.', 'Du haut vers le bas : miroir, lavabo, douche.', 'Les toilettes à la fin, avec une éponge qui ne sert qu’à ça.', 'Rince, puis sèche les robinets.'],
  draps: ['Enlève tout : drap, housse de couette, taies.', 'Lave-les sans surcharger la machine. L’étiquette donne la température.', ['Remets la housse : retourne-la, attrape les coins de la couette à travers, secoue.', { n: 'À deux, c’est dix fois plus simple.' }]],
  frigo: ['Sors tout. Jette ce qui est moisi ou ce qui sent.', 'Regarde les dates : « à consommer jusqu’au » dépassé, on jette.', 'Essuie avec de l’eau et un peu de liquide vaisselle, puis sèche.', 'Range devant ce qui périme en premier.'],
  fumee: ['Appuie sur le bouton du milieu, quelques secondes.', 'Il sonne ? C’est bon. Sinon, change la pile.'],
  bouches: ['Repère les grilles : cuisine, salle d’eau, haut des fenêtres.', 'Passe un chiffon ou l’aspirateur dessus.', ['Teste avec une feuille de papier toilette : elle doit coller à la grille de la cuisine ou de la salle d’eau.', { n: 'Elle tombe ? Préviens le propriétaire : la ventilation ne marche peut-être plus.' }]]
};
ROUTINES.forEach(r => { r.e = GUIDES_MAISON[r.id] });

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
  { id: 'moisi', t: 'Des taches noires au mur', e: ['Prends-les en photo, avec la date.', 'Aère 5 à 10 minutes par jour, et ne bouche jamais les aérations.', ['Ça revient ? Écris au propriétaire en recommandé. {proprio}', { m: 'Bonjour, des moisissures sont apparues le … dans … J’aère tous les jours et elles reviennent. Voici les photos. Pouvez-vous faire vérifier l’humidité et la ventilation ? Merci de me dire quand, …' }]] },
  { id: 'loyer', t: 'Je ne peux pas payer mon loyer', tel: [['0 805 160 075', 'SOS loyers impayés, gratuit']], e: ['Appelle avant la date, pas après. C’est gratuit.', ['Propose à ton propriétaire une date, même pour une partie. {proprio}', { m: 'Bonjour, j’ai une difficulté ce mois-ci. Je peux vous verser … € le … et le reste le … Est-ce que cela vous convient ? Je préfère vous prévenir tout de suite. Merci, …' }], 'Tu fais des études ? L’assistante sociale du Crous peut débloquer une aide d’urgence, même sans bourse.'] },
  { id: 'depot', t: 'On ne me rend pas mon dépôt', e: ['Compte depuis le jour où tu as rendu les clés : un mois si l’état des lieux est identique, deux sinon.', ['Demande par écrit le devis ou la facture de ce qu’on te garde.', { m: 'Bonjour, j’ai rendu les clés le … Pouvez-vous me rendre mon dépôt de garantie, ou m’envoyer les devis et factures qui justifient ce que vous gardez ? Merci, …' }], 'Délai dépassé ? Envoie la lettre recommandée toute faite.'], q: 'Passé ce délai, on te doit 10 % du loyer sans charges en plus pour chaque mois de retard commencé.', l: ['La lettre toute faite', 'https://www.service-public.gouv.fr/simulateur/calcul/RemboursementDepotGarantie'] },
  { id: 'partir', t: 'Je veux partir d’ici', e: ['Meublé : un mois de préavis. Vide : trois mois, parfois un seul.', 'Envoie ta lettre en recommandé. Le délai démarre quand elle est reçue.'], l: ['Calculer ton préavis', 'https://www.service-public.gouv.fr/simulateur/calcul/delaiPreavisLocataire'] },
  { id: 'moral', t: 'Je ne me sens pas bien', tel: [['3114', 'Idées noires, jour et nuit'], ['0 800 235 236', 'Fil Santé Jeunes, anonyme et gratuit']], e: ['Appelle quelqu’un que tu aimes. Pas besoin d’avoir une raison.', 'Sors, même dix minutes.', 'Ça dure ? Parles-en à un médecin, ou appelle un des numéros.'] }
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
  { id: 'double', t: 'Qui a ton double des clés', ex: 'un prénom', ph: 'Ton double : ' },
  { id: 'code', t: 'Jour des poubelles', ex: 'mardi soir', ph: '' }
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
  ['Qui paie les réparations', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31697'],
  ['Dégât des eaux', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1352'],
  ['Panne d’électricité, Enedis', 'https://www.enedis.fr/disjoncteur-de-branchement'],
  ['Odeur de gaz, GRDF', 'https://www.grdf.fr/'],
  ['Incendie domestique, Sécurité civile', 'https://www.securite-civile.interieur.gouv.fr/reagir/risques-de-vie-courante/incendie-domestique'],
  ['Monoxyde de carbone, ministère de la Santé', 'https://sante.gouv.fr/sante-et-environnement/batiments/article/intoxications-au-monoxyde-de-carbone'],
  ['Dépannage à domicile, ministère de l’Économie', 'https://www.economie.gouv.fr/particuliers/eviter-les-arnaques/depannage-domicile-quoi-devez-vous-faire-attention'],
  ['Contrôles des dépanneurs en 2024, DGCCRF', 'https://presse.economie.gouv.fr/presentation-du-bilan-2024-de-la-dgccrf/'],
  ['Quitter un logement vide, Anil', 'https://www.anil.org/votre-besoin/louer/type-de-location/location-vide/fin-du-bail/'],
  ['Aérer son logement, Ademe', 'https://agirpourlatransition.ademe.fr/particuliers/proteger-sante/eviter-polluants/aeration-quotidienne-logement'],
  ['Chauffage en location, Anil', 'https://www.anil.org/parole-expert-logement-location-regles-temperature-chauffage/'],
  ['Aide d’urgence du Crous', 'https://www.etudiant.gouv.fr/fr/solliciter-une-aide-d-urgence-361'],
  ['SOS loyers impayés', 'https://lannuaire.service-public.gouv.fr/centres-contact/R10876'],
  ['Fil Santé Jeunes', 'https://lannuaire.service-public.gouv.fr/centres-contact/R238'],
  ['3114, prévention du suicide', 'https://sante.gouv.fr/le-numero-national-de-prevention-du-suicide']
];
