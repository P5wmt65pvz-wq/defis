/* Mis de côté le 24/12/2026, rien n’est effacé. Monsieur : « ça sert à rien de trop s’étendre, l’idée c’est d’accompagner un aménagement ».
   Ce fichier n’est chargé nulle part. Dedans : les 12 gestes (cuisine, lessive, courses…), le ménage, et ce qui vient après l’installation. */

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

/* ---- démarches retirées ---- */
const COTE_DEMARCHES = [
  { id: 'voisin', j: 5, t: 'Dire bonjour à un voisin', d: '« Bonjour, je viens d’arriver. » Ça suffit.' },
  { id: 'point', j: 30, t: 'Refaire tes comptes après un mois', d: 'Maintenant tu as de vrais chiffres.', va: 'argent' }
];
const COTE_GUIDES = {
  voisin: [
    ['Quand tu croises quelqu’un, dis juste ça.', { m: 'Bonjour, je viens d’arriver, j’habite au … Moi c’est … Bonne journée !', copie: 'Copier' }],
    ['Tu fais du bruit un soir ? Un mot dans l’entrée, la veille, et tout se passe mieux.', { m: 'Bonjour, je reçois quelques amis samedi soir. Si ça fait trop de bruit, sonnez ou appelez-moi : … Merci ! …' }]
  ],
};

/* ---- « au secours » retirés ---- */
const COTE_SECOURS = [
  { id: 'loyer', t: 'Je ne peux pas payer mon loyer', tel: [['0 805 160 075', 'SOS loyers impayés, gratuit']], e: ['Appelle avant la date, pas après. C’est gratuit.', ['Propose à ton propriétaire une date, même pour une partie. {proprio}', { m: 'Bonjour, j’ai une difficulté ce mois-ci. Je peux vous verser … € le … et le reste le … Est-ce que cela vous convient ? Je préfère vous prévenir tout de suite. Merci, …' }], 'Tu fais des études ? L’assistante sociale du Crous peut débloquer une aide d’urgence, même sans bourse.'] },
  { id: 'depot', t: 'On ne me rend pas mon dépôt', e: ['Compte depuis le jour où tu as rendu les clés : un mois si l’état des lieux est identique, deux sinon.', ['Demande par écrit le devis ou la facture de ce qu’on te garde.', { m: 'Bonjour, j’ai rendu les clés le … Pouvez-vous me rendre mon dépôt de garantie, ou m’envoyer les devis et factures qui justifient ce que vous gardez ? Merci, …' }], 'Délai dépassé ? Envoie la lettre recommandée toute faite.'], q: 'Passé ce délai, on te doit 10 % du loyer sans charges en plus pour chaque mois de retard commencé.', l: ['La lettre toute faite', 'https://www.service-public.gouv.fr/simulateur/calcul/RemboursementDepotGarantie'] },
  { id: 'partir', t: 'Je veux partir d’ici', e: ['Meublé : un mois de préavis. Vide : trois mois, parfois un seul.', 'Envoie ta lettre en recommandé. Le délai démarre quand elle est reçue.'], l: ['Calculer ton préavis', 'https://www.service-public.gouv.fr/simulateur/calcul/delaiPreavisLocataire'] },
  { id: 'moral', t: 'Je ne me sens pas bien', tel: [['3114', 'Idées noires, jour et nuit'], ['0 800 235 236', 'Fil Santé Jeunes, anonyme et gratuit']], e: ['Appelle quelqu’un que tu aimes. Pas besoin d’avoir une raison.', 'Sors, même dix minutes.', 'Ça dure ? Parles-en à un médecin, ou appelle un des numéros.'] }
];

/* ---- fiche et sources retirées ---- */
const COTE_RESTE = [
  { id: 'code', t: 'Jour des poubelles', ex: 'mardi soir', ph: '' }
  ['Quitter un logement vide, Anil', 'https://www.anil.org/votre-besoin/louer/type-de-location/location-vide/fin-du-bail/'],
  ['Aide d’urgence du Crous', 'https://www.etudiant.gouv.fr/fr/solliciter-une-aide-d-urgence-361'],
  ['SOS loyers impayés', 'https://lannuaire.service-public.gouv.fr/centres-contact/R10876'],
  ['Fil Santé Jeunes', 'https://lannuaire.service-public.gouv.fr/centres-contact/R238'],
  ['3114, prévention du suicide', 'https://sante.gouv.fr/le-numero-national-de-prevention-du-suicide']
];
