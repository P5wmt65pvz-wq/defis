# Diagnostic final de Stay Cold

Date : 29/12/2026. Version examinée : 22, celle qui est en ligne sur https://stay-cold.netlify.app.
Code : dossier `tiens-bon/`, fabrication et essais dans `outils/tiens-bon/`. `tiens-bon` est l'ancien nom de l'appli ; il est gardé exprès, pour ne pas effacer les données des gens.
**Aucun fichier de l'application n'a été modifié pendant cet audit.** Ce document se lit seul, sans le reste de la conversation.

## 1. Verdict

**Stay Cold est presque terminée, mais elle ne l'est pas encore.**

Le cœur marche : règles, billes, séries, cartes, parcours de 30, 60 et 90 jours, sauvegarde, affichage sur téléphone et sur ordinateur. Aucune refonte n'est nécessaire, aucune fonction n'est à ajouter.

Trois points empêchent de la déclarer finie :
- elle peut rester vide quand le réseau est très mauvais, alors que tout est déjà dans le téléphone ;
- sur iPhone, une personne peut perdre ses réponses et son invitation en installant l'appli ;
- elle n'a jamais été essayée par nous sur un vrai téléphone.

| Priorité | Nombre |
|---|---|
| A, indispensable | 3 |
| B, important | 6 |
| C, facultatif | 4 |

**Temps estimé.** Corrections A et B, essais compris : entre 1 h et 1 h 30 de mon travail. À ajouter, pour le propriétaire : environ 20 minutes d'essai avec deux vrais téléphones.

## 2. Problèmes, par priorité

### A. Indispensable

#### A1. L'appli reste vide quand le réseau est très faible
- **Ce qui ne va pas.** À chaque ouverture, l'appli demande d'abord ses fichiers à Internet et attend la réponse sans limite de temps (`tiens-bon/sw.js`, ligne 13). Elle ne se sert de sa copie que si le réseau échoue franchement. Un réseau qui « rame » n'échoue pas : il fait attendre.
- **Mesure.** Appli déjà installée. Réseau normal : ouverte en 0,3 s. Réponses en 0,4 s : 2,6 s. Réponses en 4 s : 24 s. Réseau qui ne répond plus : toujours vide après 25 s. Les valeurs du milieu sont pessimistes (serveur d'essai simple) ; le dernier cas est certain.
- **Pourquoi c'est un problème.** Métro, sous-sol, école : c'est là qu'on ouvre ce genre d'appli. La personne croit qu'elle est cassée. Réseau totalement coupé, en revanche, elle s'ouvre bien.
- **Proposition.** Attendre le réseau 2 secondes au plus, puis afficher la copie du téléphone. La nouvelle version se charge en arrière-plan et sert à l'ouverture suivante.
- **Vérification.** Rejouer les cinq mesures : l'appli doit s'ouvrir en moins de 3 secondes dans tous les cas. Relancer l'essai `horsligne`. Vérifier qu'une nouvelle version arrive bien chez quelqu'un qui a l'ancienne.

#### A2. Sur iPhone, installer l'appli peut faire perdre les réponses et l'invitation
- **Ce qui ne va pas.** À la dernière question de l'arrivée (« Veux-tu un rappel chaque soir ? »), le gros bouton jaune devient « Installer pour activer ». La feuille qui s'ouvre explique comment installer, mais ne dit pas que l'appli installée repart de zéro. L'avertissement existe dans le code (`tiens-bon/rappel.js`, ligne 75), mais il ne s'affiche que si le parcours est déjà créé, et à cet instant il ne l'est pas encore.
- **Le cas le plus gênant : l'ami invité.** Quand on arrive par une invitation, l'appli saute exprès l'écran « Installe d'abord Stay Cold » (`rappel.js`, ligne 77). L'ami répond donc à toutes les questions dans Safari, puis on lui propose d'installer. Il ouvre la nouvelle icône : plus de réponses, plus d'invitation. Parcours rejoué jusqu'à cet écran sur un iPhone simulé. La remise à zéro elle-même est celle que l'appli annonce déjà ailleurs ; elle reste à voir sur un vrai iPhone.
- **Pourquoi c'est un problème.** C'est le chemin principal des défis entre amis, sur un téléphone très courant.
- **Proposition.** À cette question, sur iPhone, le gros bouton devient « Continuer », et l'installation est proposée une fois le parcours créé, avec la copie à restaurer. Pour un ami invité, dire dès l'arrivée d'installer d'abord, puis de coller l'invitation (le champ « J'ai reçu une invitation » existe déjà), avec un bouton pour la copier.
- **Vérification.** Rejouer l'arrivée sur iPhone simulé, avec et sans invitation : aucun écran ne doit mener à une perte sans prévenir. Puis le refaire sur un vrai iPhone.

#### A3. Aucun essai sur un vrai téléphone
- **Ce qui ne va pas.** Tout a été contrôlé dans des navigateurs d'essai. Le rappel n'a jamais été reçu, l'installation jamais faite, deux vrais téléphones jamais reliés, les vibrations jamais senties.
- **Pourquoi c'est un problème.** Ces quatre points dépendent du téléphone lui-même. Un essai simulé ne prouve pas qu'ils marchent.
- **Proposition.** Après les corrections, un essai guidé avec un iPhone et un Android, d'après la liste de la partie 6.
- **Vérification.** Chaque ligne de cette liste est cochée, ou son défaut est noté puis corrigé.

### B. Important

#### B1. Le premier parcours est forcément de 90 jours
- **Ce qui ne va pas.** Le choix 30, 60 ou 90 jours n'apparaît qu'à partir du deuxième parcours (`tiens-bon/questions.js`, ligne 109). C'était un choix écrit dans les notes, pas un oubli.
- **Pourquoi c'est un problème.** Il faut finir 90 jours pour découvrir que 30 existe. Trente jours est aussi un engagement plus facile pour commencer.
- **Proposition.** Poser la question dès le premier parcours : l'écran existe déjà. Écrire « 30, 60 ou 90 jours » dans la présentation. **Décision du propriétaire.**
- **Vérification.** Trois arrivées complètes, une par durée, puis chaque parcours vécu jusqu'à sa fin.

#### B2. Santé sur iPhone n'est pas terminée
- **Ce qui ne va pas.** Le raccourci à installer d'un toucher n'existe pas (`tiens-bon/sante.js`, ligne 6 : adresse vide). À la place, la personne doit le fabriquer : 7 écrans, 17 gestes. Jamais essayé sur un iPhone.
- **Pourquoi c'est un problème.** Presque personne n'ira au bout, et nous ne savons pas si le résultat marche.
- **Proposition.** Pour finir ce soir : ne proposer que « noter à la main », qui marche. Garder le code du raccourci, sans l'afficher. Le jour où le raccourci aura été créé sur un iPhone, il suffira de mettre son adresse. **Décision du propriétaire.**
- **Vérification.** Refaire le questionnaire Santé sur iPhone et Android simulés : aucun écran sans issue. Relancer l'essai `sante`.

#### B3. Une copie abîmée bloque l'appli, et une mémoire illisible disparaît sans un mot
- **Ce qui ne va pas.** (1) « Restaurer une copie » enregistre le fichier avant de vérifier qu'il s'affiche (`tiens-bon/pages.js`, ligne 131). Avec un fichier au parcours abîmé, l'appli répond « Ce fichier n'est pas une copie de Stay Cold », mais elle a déjà remplacé les données, et elle ne s'ouvre plus ensuite. (2) Si la mémoire du téléphone devient illisible, l'appli repart à l'accueil sans rien dire (`tiens-bon/outils.js`, ligne 17), et le prochain enregistrement écrase l'ancienne.
- **Pourquoi c'est un problème.** C'est rare, mais la personne perd des semaines de parcours.
- **Proposition.** Vérifier le fichier avant de remplacer quoi que ce soit, et remettre l'ancien état en cas d'échec. Garder la mémoire illisible de côté, et proposer de restaurer une copie. Aucune clé de stockage n'est renommée.
- **Vérification.** Rejouer les quatre fichiers d'essai (abîmé, vide, incomplet, d'une autre appli) et la mémoire illisible : l'ancien parcours doit toujours être là.

#### B4. « Tout effacer » n'efface pas tout
- **Ce qui ne va pas.** Le prénom reste dans une petite mémoire réservée au rappel (`pages.js`, ligne 132). Constaté : après « Tout effacer », elle contient encore `{"p":"Sam"}`.
- **Pourquoi c'est un problème.** La page des mentions écrit : « "Tout effacer", dans les réglages, supprime tout. » C'est faux aujourd'hui.
- **Proposition.** Vider aussi cette mémoire.
- **Vérification.** Tout effacer, puis lire toutes les mémoires du navigateur : plus aucune donnée de la personne.

#### B5. Une phrase des mentions légales est inexacte
- **Ce qui ne va pas.** « L'éditeur ne reçoit aucune donnée » (`tiens-bon/mentions.html`, ligne 49). Or le petit serveur du rappel et de Santé appartient au site. Les paragraphes suivants de la même page le décrivent d'ailleurs correctement. La page ne donne non plus aucun moyen de joindre l'éditeur.
- **Pourquoi c'est un problème.** L'appli vise aussi des mineurs et peut recevoir des chiffres de santé : la page doit être exacte.
- **Proposition.** Écrire que rien n'est reçu tant que ni le rappel ni l'envoi de Santé ne sont activés. Ajouter un moyen de contact qui garde l'anonymat, choisi par le propriétaire. Ce point n'est pas un avis juridique.
- **Vérification.** Relire la page phrase par phrase, en face de ce que le code envoie réellement.

#### B6. Un essai automatique échoue sans raison
- **Ce qui ne va pas.** Sur 47 essais, 3 ratent, tous dans `outils/tiens-bon/essais/coin.cjs`. L'appli n'est pas en cause : l'essai touche le personnage une deuxième fois alors que sa première phrase, plus longue le soir, est encore affichée.
- **Pourquoi c'est un problème.** Un essai qui rate pour rien finit par cacher un vrai défaut.
- **Proposition.** Attendre que la première phrase ait disparu avant le deuxième toucher. Seul l'essai change, pas le personnage.
- **Vérification.** Cinq passages de suite réussis, pour les six personnages.

### C. Facultatif
| N° | Ce qui ne va pas | Pourquoi | Proposition | Vérification |
|---|---|---|---|---|
| C1 | L'écran « Installe d'abord Stay Cold », sur iPhone, montre encore le personnage avec son grand sourire (`rappel.js`, ligne 77) | Contraire au choix de la version 22 : visage calme | Enlever le mot `'joie'` à cet endroit seulement | Regarder l'écran |
| C2 | Le code QR d'invitation est violet foncé (`amis.js`, ligne 156) | Le violet a été retiré partout ailleurs | Le mettre en bleu marine, comme les contours | Lire le code avec un téléphone |
| C3 | Le personnage, en bas à droite, couvre parfois un chiffre ou un mot | Il faut faire défiler un peu pour lire | Laisser un peu plus de place en bas des pages. Ne pas toucher au personnage | Captures aux quatre tailles |
| C4 | Notes et présentation pas à jour : `IDEES.md`, ligne 120, dit encore « à l'essai » ; la description du site ne parle que de 90 jours | Peut tromper la prochaine intervention | Mettre à jour après les corrections | Relecture |

## 3. Ce qui est bon, et qu'il ne faut plus toucher
- Les calculs : jours, séries, billes, paquets, fin de parcours, changement d'heure.
- Les bruitages, validés par le propriétaire.
- Les personnages calmes de la version 22 : pas de saut, tête attachée, peu de paroles.
- Les couleurs, les cartes et leur relief, l'ouverture des paquets.
- L'organisation : un seul gros bouton par écran, quatre onglets.
- Les clés de stockage (`tiens-bon.v1` et la base `tiens-bon`) : ne jamais les renommer.
- Les fichiers fabriqués (`style.css`, `monde.js`, `pictos.js`, `sons.js`, cartes, gestes) : ils se refont avec leurs outils, jamais à la main.

À ne pas réintroduire : les sauts, les poses fixes, les anciens dessins, la promenade du personnage.

## 4. Tests effectués et résultats
| Test | Résultat |
|---|---|
| Suite complète des essais automatiques | 44 réussis sur 47. Les 3 ratés viennent de l'essai lui-même (B6) |
| Parcours de 30 jours, vécu jour après jour, un jour raté au milieu | 186 règles validées, 29 journées réussies, 0 erreur, fin juste |
| Parcours de 60 jours | 379 règles validées, 59 journées réussies, 0 erreur, fin juste |
| Parcours de 90 jours, avec le changement d'heure du 28/03/2027 | 572 règles validées, 89 journées réussies, 0 erreur, fin juste |
| Boutons : un robot appuie sur chacun, puis sur ceux qui apparaissent | 1 641 appuis à la taille d'un téléphone, sur les cinq pages, plus l'arrivée et la fin d'un parcours : aucune erreur. 53 boutons sans effet, qui correspondent à un choix déjà sélectionné (contrôlé un par un sur quelques-uns, les autres sont du même type). Trois niveaux de profondeur au plus |
| Défis de 30 jours et 365 pompes | Fiches, cases et version plus facile : bon |
| Défis entre amis, deux téléphones simulés, serveur local | 27 contrôles sur 27 : invitation, bocal commun, groupe |
| Affichage : petit téléphone, téléphone, hauteur de Safari, ordinateur | 216 captures, aucun problème relevé par l'outil. Tout regardé à l'œil pour le téléphone et le petit téléphone ; en partie pour la hauteur de Safari et l'ordinateur |
| Moteur de Safari, sept écrans | Aucune erreur, affichage correct |
| Première visite du site en ligne | Affichée en 1,4 s, 42 fichiers, 469 Ko, aucune erreur, aucun autre site contacté |
| Réseau coupé | L'appli s'ouvre et marche |
| Réseau lent ou muet | **Raté** (A1) |
| Deux onglets ouverts en même temps | Rien de perdu |
| Mémoire du téléphone pleine | Message clair |
| Fichier d'une autre appli | Refusé, données intactes |
| Copie abîmée, mémoire illisible | **Raté** (B3) |
| « Tout effacer » | **Incomplet** (B4) |
| Arrivée d'un ami invité sur iPhone simulé | **Raté** (A2) |
| Serveur du rappel, sur environ 23 heures | 281 passages, aucune erreur |
| Site en ligne comparé au dépôt | Identiques, version 22, badge de l'hébergeur absent |

## 5. Ce que je n'ai pas pu vérifier
- **Vrais téléphones** : installation, notification reçue, vibrations, son, fluidité.
- **Liaison entre deux vrais téléphones.** Elle passe par un serveur public gratuit (PeerJS), que mon environnement n'a pas le droit de joindre. Deux amis ne se voient en direct que si l'appli est ouverte chez les deux ; sinon, il faut envoyer sa journée par un lien.
- **Remise à zéro après installation sur iPhone** (A2) : annoncée par l'appli, jamais constatée sur un appareil.
- **Tous les boutons sur ordinateur.** Le robot n'est passé qu'à la taille d'un téléphone. Sur ordinateur : captures, et une partie des essais automatiques.
- **Raccourci Santé** : jamais créé, donc jamais essayé.
- **« Tout est fait » dans la notification Android** : essayé seulement dans un navigateur d'essai.
- **Crédits restants chez l'hébergeur.** Un envoi en ligne coûte 15 crédits sur 300 gratuits par mois ; à zéro, tous les sites du compte sont en pause jusqu'au mois suivant ([Netlify](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/)). Le solde ne se lit que dans le compte. Conséquence : grouper toutes les corrections en un seul envoi.
- **Le nom « Stay Cold »** : une marque de vêtements s'appelle Stay Cold Apparel. Le dépôt de la marque n'a pas été vérifié. Sans effet tant que rien n'est vendu, à faire avant toute vente.
- **L'avis de vrais utilisateurs** : personne d'extérieur n'a encore suivi un parcours.

## 6. Les cinq prochaines actions
1. **Corriger l'ouverture sur réseau faible** (A1).
2. **Corriger l'arrivée sur iPhone et celle d'un ami invité** (A2), avec le visage calme sur le même écran (C1).
3. **Décider, puis appliquer** : la durée dès le premier parcours (B1), et Santé « à la main » seulement pour l'instant (B2).
4. **Protéger les données** : copie abîmée, mémoire illisible, « Tout effacer », phrase des mentions (B3, B4, B5). Réparer l'essai fragile (B6).
5. **Un seul envoi en ligne, avec accord, puis l'essai sur deux vrais téléphones** (A3) :
   - installer l'appli depuis le site ;
   - régler le rappel cinq minutes plus tard, fermer l'appli, attendre la notification ;
   - inviter l'autre téléphone, vérifier que les deux se voient et que les billes arrivent ;
   - valider une règle, sentir la vibration, écouter le son ;
   - passer en mode avion, rouvrir l'appli ;
   - enregistrer une copie, tout effacer, restaurer.

**Le projet est terminé quand** : la suite d'essais est entièrement réussie, les trois points A sont réglés, la liste ci-dessus est cochée sur un iPhone et un Android, et le propriétaire a donné son accord.

## 7. À propos de ce document
- Le fichier de mémoire demandé, `MEMOIRE_PROJET.md` (erreurs passées, règles, risques), est rédigé à l'état de brouillon. Il n'est pas encore dans le projet : il y sera posé avec les premières corrections, après accord.
- La branche `main`, le dossier `pompes/` et le site en ligne n'ont pas été touchés.
