/* Tout ce que l'appli raconte. Règle : une phrase de droit ou un numéro = une source officielle, vérifiée le 24/12/2026 (liste dans LISEZ-MOI.md). Aucun prix moyen inventé. */

/* ---- 12 choses à savoir faire. Trois étapes au plus, une phrase courte chacune : on fait, on ne retient pas.
   o = le meuble gagné ; avec = ceux qui viennent en même temps ; d = le temps ; a = la seule chose à savoir en plus ---- */
const ESSAIS = [
  { o: 'outils', nom: 'La boîte à outils', t: 'Couper l’eau', d: '5 min', e: ['Cherche le robinet d’arrêt : sous l’évier, dans les toilettes ou près du compteur.', 'Préviens tout le monde, puis ferme-le.', 'Ouvre un robinet. Rien ne coule ? Gagné. Rouvre doucement.'] },
  { o: 'machine', nom: 'La machine à laver', avec: ['etendoir'], t: 'Laver ton linge', d: '20 min', e: ['Trie : foncé d’un côté, clair de l’autre. Vide tes poches.', 'Lis l’étiquette : le chiffre dans le bac, c’est la température maximum.', 'Étends dès que c’est fini, sinon ça sent.'] },
  { o: 'casserole', nom: 'La casserole', t: 'Cuisiner un plat sans aide', d: '30 min', e: ['Choisis un plat que tu aimes déjà.', 'Demande la recette à la personne qui le fait.', 'Fais-le. Elle peut regarder, pas toucher.'] },
  { o: 'bureau', nom: 'Le bureau', avec: ['lit', 'chevet'], t: 'Ranger tes papiers', d: '20 min', e: ['Crée un dossier « Papiers » sur ton téléphone.', 'Mets-y ta pièce d’identité, ton RIB et ton attestation de Sécu.', 'Fais une copie ailleurs que sur ton téléphone.'] },
  { o: 'tapis', nom: 'Le tapis', avec: ['cadre'], t: 'Remettre le courant', d: '5 min', e: ['Trouve le tableau électrique, avec un adulte.', 'Abaisse la manette de ta chambre. La lumière s’éteint ?', 'Relève-la. C’est tout. On ne démonte jamais rien.'] },
  { o: 'frigo', nom: 'Le frigo', t: 'Faire les courses', d: '1 h', e: ['Fixe une somme, et regarde ce qu’il reste dans les placards.', 'Écris la liste.', 'N’achète que la liste.'] },
  { o: 'clefs', nom: 'Le meuble de l’entrée', avec: ['velo'], t: 'Prendre un rendez-vous par téléphone', d: '5 min', e: ['Écris ta première phrase : « Bonjour, je vous appelle pour… »', 'Appelle, un stylo à la main.', 'Répète la date et l’heure avant de raccrocher.'] },
  { o: 'miroir', nom: 'Le miroir', t: 'Nettoyer la salle de bains', d: '20 min', e: ['Ouvre la fenêtre. Un seul produit, jamais deux mélangés : la Javel avec autre chose dégage un gaz toxique.', 'Va du haut vers le bas : miroir, lavabo, douche, toilettes, sol.', 'Rince et sèche les robinets. C’est ça qui brille.'] },
  { o: 'etagere', nom: 'L’étagère', avec: ['armoire'], t: 'Lire une facture', d: '10 min', e: ['Prends une facture d’internet ou d’électricité à la maison.', 'Trouve le prix par mois.', 'Trouve comment l’arrêter. Tu as compris l’essentiel.'] },
  { o: 'table', nom: 'La table', avec: ['plante'], t: 'Inviter des amis à manger', d: 'une soirée', e: ['Deux ou trois personnes, un seul plat.', 'Prépare avant qu’ils arrivent.', 'Fais la vaisselle le soir même. C’est ça, l’épreuve.'] },
  { o: 'basse', nom: 'La table basse', t: 'Savoir où part ton argent', d: 'une semaine', e: ['Pendant une semaine, note chaque dépense. Même 1 €.', 'Entoure ce qui n’était pas obligé.', 'Additionne. Voilà ce que tu peux garder.'] },
  { o: 'canape', nom: 'Le canapé', avec: ['enceinte'], t: 'Tenir un week-end sans tes parents', d: '2 jours', e: ['Choisis un week-end. Repas, réveil, lessive : tout est pour toi.', 'Note chaque fois que tu as envie de demander.', 'Ta liste, c’est ce qu’il te reste à apprendre.'] }
];

/* ---- le compte à rebours. j = jours par rapport à l'emménagement ; pour : 'loc' (vide ou meublé), 'res' (résidence, internat, Crous), rien = tout le monde ---- */
const DEMARCHES = [
  { id: 'budget', j: -90, t: 'Voir ce qu’il te restera par jour', d: 'Essaie un loyer. Tu sauras tout de suite si ça passe.', va: 'argent' },
  { id: 'dossier', j: -75, pour: 'loc', t: 'Faire ton dossier', d: 'Gratuit, fait par l’État : tu déposes tes papiers une fois, tu envoies un lien.', l: ['DossierFacile', 'https://www.dossierfacile.logement.gouv.fr/'], b: 'Ouvrir le site' },
  { id: 'visale', j: -75, pour: 'loc', t: 'Demander un garant gratuit : Visale', d: 'Tes parents ne peuvent pas être garants ? Visale peut, gratuitement. À demander avant de signer.', l: ['Visale', 'https://www.visale.fr/'], b: 'Ouvrir le site' },
  { id: 'crous', j: -75, pour: 'res', t: 'Demander ce qui est fourni', d: 'Draps, vaisselle, internet, laverie : demande la liste écrite.' },
  { id: 'visite', j: -60, pour: 'loc', t: 'Visiter avec les bonnes questions', d: 'Ouvre un robinet. Regarde ton réseau. Cherche l’humidité dans les coins.' },
  { id: 'arnaque', j: -60, pour: 'loc', t: 'Repérer une fausse annonce', d: 'De l’argent demandé avant la visite ? C’est une arnaque. On ne paie rien avant d’avoir visité et signé.', l: ['Reconnaître une arnaque', 'https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/arnaques-location-immobiliere'] },
  { id: 'bail', j: -30, pour: 'loc', t: 'Lire le bail avant de signer', d: 'Vérifie trois choses : le loyer, la date d’entrée et le dépôt. Un mois de loyer au plus pour un logement vide, deux pour un meublé.', l: ['Le dépôt de garantie', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F31269'] },
  { id: 'assurance', j: -15, t: 'Prendre une assurance habitation', d: 'Obligatoire pour un locataire. Sans attestation, pas de clés. En résidence, demande si on l’exige.', l: ['Assurance du locataire', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1349'] },
  { id: 'elec', j: -15, pour: 'loc', t: 'Mettre l’électricité à ton nom', d: 'Choisis un fournisseur. Il te faut le numéro du compteur : demande-le au propriétaire.' },
  { id: 'internet', j: -15, pour: 'loc', t: 'Lancer internet', d: 'Il faut parfois attendre un technicien. D’ici là, partage de connexion.' },
  { id: 'adresse', j: -7, t: 'Prévenir du changement d’adresse', d: 'Un seul formulaire officiel prévient plusieurs organismes d’un coup.', l: ['Changer d’adresse en ligne', 'https://www.service-public.gouv.fr/particuliers/vosdroits/R11193'], b: 'Ouvrir le site' },
  { id: 'sac', j: -2, t: 'Faire le sac de la première nuit', d: 'Draps, serviette, papier toilette, chargeur, ampoule, à manger. Garde-le avec toi, pas dans le camion.' },
  { id: 'edl', j: 0, t: 'Tout photographier avant de signer', d: 'Prends tout en photo avant de signer. C’est ce qui te rendra ton dépôt.', va: 'etat-des-lieux' },
  { id: 'fiche', j: 0, t: 'Coller tes étiquettes', d: 'Quatre étiquettes à coller chez toi. Le jour où ça tourne mal, la réponse est déjà sur le mur.', va: 'etiquettes' },
  { id: 'fumee', j: 0, t: 'Tester le détecteur de fumée', d: 'Appuie sur le bouton : il doit sonner.' },
  { id: 'boite', j: 1, t: 'Mettre ton nom sur la boîte aux lettres', d: 'Pas de nom, pas de courrier. Un bout de papier suffit pour commencer.' },
  { id: 'apl', j: 1, t: 'Demander l’aide au logement, tout de suite', d: 'Chaque mois de retard est un mois perdu. Vois d’abord avec tes parents : leurs aides à eux peuvent changer.', l: ['Simuler sur caf.fr', 'https://www.caf.fr/'], b: 'Ouvrir le site' },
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
  { id: 'froid', t: 'Plus de chauffage ou d’eau chaude', e: ['Regarde le plus bête : thermostat, piles, disjoncteur.', 'Pareil chez les voisins ? C’est l’immeuble.', 'Écris au propriétaire, avec la date et une photo. {proprio}', 'Rien ne bouge ? L’ADIL de ton département t’aide gratuitement.'], q: 'Continue de payer ton loyer pendant ce temps.', l: ['Trouver ton ADIL', 'https://www.anil.org/lanil-et-les-adil/votre-adil/'] },
  { id: 'moisi', t: 'Des taches noires au mur', e: ['Prends-les en photo, avec la date.', 'Aère 5 à 10 minutes par jour, et ne bouche jamais les aérations.', 'Ça revient ? Écris au propriétaire en recommandé. {proprio}'] },
  { id: 'loyer', t: 'Je ne peux pas payer mon loyer', tel: [['0 805 160 075', 'SOS loyers impayés, gratuit']], e: ['Appelle avant la date, pas après. C’est gratuit.', 'Propose à ton propriétaire une date, même pour une partie. {proprio}', 'Tu fais des études ? L’assistante sociale du Crous peut débloquer une aide d’urgence, même sans bourse.'] },
  { id: 'depot', t: 'On ne me rend pas mon dépôt', e: ['Compte depuis le jour où tu as rendu les clés : un mois si l’état des lieux est identique, deux sinon.', 'Demande par écrit le devis ou la facture de ce qu’on te garde.', 'Délai dépassé ? Envoie la lettre recommandée toute faite.'], q: 'Passé ce délai, on te doit 10 % du loyer sans charges en plus pour chaque mois de retard commencé.', l: ['La lettre toute faite', 'https://www.service-public.gouv.fr/simulateur/calcul/RemboursementDepotGarantie'] },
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
