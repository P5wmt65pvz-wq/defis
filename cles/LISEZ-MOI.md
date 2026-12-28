# Double des clés

Site statique, sans serveur, pour quitter le domicile de ses parents (public : 12 à 25 ans environ, France). **Le cœur, choisi par monsieur le 24/12/2026 : les démarches administratives, faites avec la personne, et l'accompagnement autour (« tout ce que tu ne sais pas faire quand tu aménages »).** Une maison en 3D avance à chaque étape terminée. Pas de cuisine, pas de ménage, pas de vie quotidienne.

## Fichiers
- `appart.js` : la scène. SVG isométrique fabriqué par code (`boite`, `cyl`, `libre`), tri par profondeur (`range`). `APPART.dessine({objets, soucis, nuit, neuf})`. Aucune image.
- `contenu.js` : tous les textes. `MAISON` (trois moments, les étapes dans l'ordre), `DEMARCHES` et `GUIDES` (le pas à pas), `ESSAIS` (l'aménagement), `SITUATIONS` (la question du début), `MOI` et `ASSISTANT` (les questions posées, puis la réponse personnelle), `LETTRES` (documents rédigés), `CHAMPS` (les trous des messages), `ETIQUETTES` (4 à coller chez soi), `SECOURS` (9 pannes, une étape par écran, `p` = affichée d'emblée, `{eau}` etc. viennent de la fiche), `EDL_*`, `FICHE`, `SOURCES`.
- `app.js` : l'appli (pages par `#ancre`, état `st`, photos en IndexedDB). `style.css`, `polices/` (OFL).
- `colocs/` : copies des images de `pompes/persos/`. Un petit plus, qu'on peut retirer dans les réglages.
- `sw.js` : hors connexion. **Changer `V` à chaque mise en ligne** et tenir la liste des fichiers.
- `questions.js` : les réponses vérifiées et le programme gratuit qui choisit la bonne. `tests/questions.cjs` le mesure.
- `pictos.js` : les pictogrammes. `tests/essai.cjs` : tout le parcours. `node cles/tests/essai.cjs [360|700|1280|parcours|dates|bouton|light|dark]`, serveur sur 8131 à la racine.

## Règles
- Ne jamais renommer la clé `double-des-cles.v1` ni la base `double-des-cles`.
- Une règle de droit, un délai ou un numéro = une source officielle listée dans `SOURCES` ou en lien. Vérifié le 24/12/2026 ; en changeant un fait, changer `VERIFIE`. À revérifier avant toute mise en ligne, puis au moins une fois par an (plafonds Visale, aides, préavis).
- Pas de loyer moyen, de SMIC ni de montant d'aide : trop variables. L'utilisateur met ses chiffres.
- Rien ne sort de l'appareil : aucune requête externe (le test le vérifie).
- Textes sans genre quand on s'adresse à la personne.
- **On dit « vous »**, avec des phrases simples et posées. Pas d'argot, pas de blague dans les démarches ; « tu » seulement dans les messages à envoyer à un proche (le test le vérifie).
- **Aucune IA payante** (monsieur, 24/12/2026) : le site ne rapporte rien, il ne doit rien coûter.

## Version 2 : une chose à la fois (24/12/2026)
Retour de monsieur sur la version 1 : « on comprend pas du tout par où commencer », trop long, trop d'infos, rien de pratique à retenir ; il aime la maison et le petit bonhomme.
- À l'ouverture : une question par écran, puis **une seule chose à faire** (`suites()`), avec un repère « Ici » sur la maison. Le reste est plié (`details.plus`), et reste ouvert quand la page se redessine.
- Gestes et pannes : une étape par écran, en grand (`pas()` / `unPas()`), 27 mots au plus (le test le vérifie). Le 18 reste toujours visible ; pour le gaz, le numéro n'apparaît qu'une fois dehors.
- « Il faut s'en souvenir » : on n'y compte plus. Quatre étiquettes à recopier et coller là où ça arrive (`#etiquettes`, feuille à imprimer), et les démarches mises dans l'agenda du téléphone (`agenda()`, fichier .ics avec rappel).
- Argent : deux chiffres suffisent, le reste est plié.
Ne pas rajouter de texte sans en enlever.

## Voir l'appli en partant de zéro
`essai/construire.py <dossier>` prépare la page privée ; avec `zero`, celle qui repart de zéro à chaque ouverture (`essai/zero.js`, bouton « Repartir à 0 », mémoire à part). Demandée par monsieur le 24/12/2026 pour juger l'accompagnement : « c'est pas trop mal ». `essai/` n'est jamais chargé par la vraie appli.
L'accompagnement ne laisse pas en plan : quand une démarche a un outil, le bouton principal ouvre l'outil ; une fois les deux chiffres mis dans Argent, « C'est fait, la suite » coche la démarche et enchaîne. Une date déjà passée s'écrit « Dès maintenant ».

## Version 3 : comprendre en arrivant (24/12/2026)
Demande de monsieur : « plus facile à l'accès, compréhensible ». Design inchangé.
- Arrivée : ce que fait l'appli en une phrase, trois réponses visibles sans défiler, menu caché tant qu'on n'a pas répondu (`body.arrivee`).
- Une seule règle, dite une fois par le petit bonhomme (`.regle`) : chaque chose faite vide un carton (démarche, `vides`) ou gagne un meuble (geste). On alterne les deux.
- La carte agit directement (`outil()`), sans fenêtre qui répète la même phrase. « Plus tard » au lieu de « Autre chose ».
- Argent : on essaie un loyer, on n'est pas censé connaître le sien.

## Version 4 : guider, pas seulement dire quoi faire (24/12/2026)
Demande de monsieur : « tu dis quoi faire, mais tu le guides pas du tout […] fais ça pour tout le site ».
- `GUIDES` (démarches), `GUIDES_MAISON` (tâches de la maison) et les gestes, dans `contenu.js` : une étape à l'écran à la fois, avec au besoin une précision (`n`), un message prêt à copier (`m`), un lien officiel (`l`) ou une page de l'appli (`va`). Phrase principale : 27 mots au plus.
- `{date}` et `{logement}` se remplissent seuls. L'étape atteinte est gardée (`st.etape`) : « Reprendre, étape 3 sur 5 ».
- Budget, étiquettes et comptes du mois n'ont pas de guide : leur outil guide déjà.
- « Au secours » a aussi ses messages prêts à envoyer.
- Règles contrôlées le 24/12/2026 sur les pages entières : service-public F1349, F1169, F920, F31269, F19950, F33453 (Visale), R11193, et caf.fr (aide au logement étudiant).
- Connues seulement par des extraits de recherche, à relire avant une mise en ligne : visale.fr (durée du visa), énergie-info, Arcep, cybermalveillance, DossierFacile, et le délai de deux mois du premier versement de la Caf.

## Version 5 : recentrée sur l'aménagement (24/12/2026)
Demande de monsieur : « ça sert à rien de trop s'étendre, l'idée c'est d'accompagner un aménagement, ça sert à rien de parler de cuisine ».
- Les 12 gestes (cuisiner, lessive, courses, factures…) sont remplacés par les 12 choses à installer : mesurer, transport, lit, frigo, vaisselle, salle d'eau, table, rangement, machine ou laverie, bureau, déco, canapé. Le meuble dessiné apparaît quand le vrai est là.
- Meublé et résidence : ce qui est normalement fourni est déjà dessiné, on ne propose que le reste (7 et 4 choses). Démarche ajoutée : vérifier les meubles fournis (F34769, page lue en entier).
- Aucun meuble proposé avant J-30, ni sans date : on n'achète rien tant qu'on ne sait pas où on va.
- Retirés : tout le ménage (`ROUTINES`), le voisin, les comptes du mois, et dans « Au secours » loyer, dépôt, départ, moral. **Rien n'est effacé : `cote/vie-quotidienne.js`, chargé nulle part.** Les versions 1 à 4 ci-dessus parlent encore de « gestes » : c'est l'historique.
- Lu par extraits de recherche seulement : punaises de lit (ARS), délai avant de brancher un frigo (Liebherr, Electro Dépôt), réservation de place par la mairie (délais variables selon la ville).

## Version 6 : mode d'emploi, administratif, questions (24/12/2026)
Demande de monsieur : il bloque sur « comment l'utiliser concrètement, comment ça marche » ; en arrivant on cherche une explication ; accompagner aussi l'administratif ; une petite barre où poser une question à une IA spécialisée.
- `notice()` : le mode d'emploi en trois écrans, ouvert une fois à l'arrivée, puis derrière « Comment ça marche ? » (accueil et réglages).
- `questions.js` : `QUESTIONS`, les réponses courtes (62 mots au plus), toutes tirées de pages officielles lues le 24/12/2026, avec leur lien ; `CHERCHE()` : la recherche, dans la page, qui supporte fautes et phrases de tous les jours. Page `#questions`, barre sur l'accueil et dès l'arrivée.
- **L'IA ne marche que dans la page privée claude.ai** (capacité `sample`, à déclarer) : elle reçoit nos réponses et n'a le droit de s'appuyer que sur elles ; sans fiche derrière, rien ne s'affiche. Refusée, en panne ou absente : la réponse toute prête. Sur un site public il faudrait un serveur et une clé payante : à décider avec monsieur.
- Rien de sûr ? On le dit, et on renvoie vers l'ADIL.
- Deux démarches ajoutées : `locapass` et `papiers` (carte grise, vote, médecin, impôts, journée défense).
- Ajouter une réponse : lire la page officielle d'abord, puis une ligne dans `QUESTIONS`, et une phrase de tous les jours dans `dites`, dans le test.

## Version 7 : les démarches, faites avec la personne (24/12/2026)
Demandes de monsieur : un cœur, les démarches administratives ; un vocabulaire moins familier et moins bizarre, inspiré des autres applis ; une maison au centre qui avance quand on avance ; des cartons qui apprennent quelque chose, à retrouver ensuite ; pas de liste où l'on coche « c'est fait » ; une page « À faire » incompréhensible, retirée ; rien de payant.
- **Trois onglets** : Ma maison, Carnet, Urgences. À l'arrivée, deux questions, puis une étape à la fois.
- **Une étape** (`ouvreCarton`) : une situation courte, ce qu'il faut retenir (rangé dans le carnet), puis « M'aider à le faire ». Terminée, elle ajoute un objet ou peint une pièce. « Plus tard » laisse passer les suivantes. Une seule liste, repliée : « Voir toutes les étapes ».
- **L'assistant** (`assiste`) : dossier, garant, dépôt, aide au logement. Il pose seulement ce qu'il ne sait pas encore (`st.moi`), puis donne la liste de papiers ou les conditions de la personne. Règles lues en entier le 24/12/2026 : F1169, F33453, F18490, F12006.
- **Messages à trous** (`remplis`) : nom, date, adresse se remplissent une fois pour toutes (`st.infos`) ; `{lieu}` et `{autre}` ne sont pas gardés. L'attestation d'hébergement est rédigée et se télécharge.
- **Questions** : `CHERCHE(question, précédente)` comprend les fautes, le langage courant et les suites de conversation. Il choisit une réponse vérifiée, il n'en écrit pas. Sur 40 questions jamais vues avant l'essai : 35 bonnes du premier coup ; après réglages, 39 sur 40. Rien de sûr : on le dit, avec l'ADIL. Un danger ouvre les gestes tout de suite.
- Le petit bonhomme ne réagit que quand on le touche (six émotions).
- **Ton** : comparé à DossierFacile, Visale et Service Public, qui vouvoient.
- **À surveiller** : DossierFacile est fermé depuis le 16/12/2026, réouverture annoncée le 7/01/2027 (`GUIDES.dossier`) ; visale.fr affichait une page de travaux le 24/12/2026 (`GUIDES.visale`). **Relire ces deux phrases avant toute mise en ligne.**
- Un compte pour retrouver ses données partout demande un serveur : à décider avec monsieur. En attendant, la sauvegarde par fichier est dans les réglages.
Les parties sur l'IA, « À faire » et l'agenda dans les versions 2 à 6 ci-dessus sont de l'histoire ancienne.

## Version 8 : tout arrive prêt (24/12/2026)
Retour de monsieur sur la version 7 : « y'a du mieux mais je comprends pas ce qu'il faut faire, ça doit me tomber tout cuit dans le bec », puis « faut être guidé, sinon l'application n'a aucun intérêt ». **C'est la règle de l'appli. Devant chaque écran : quelqu'un qui ne lit presque rien sait-il où appuyer ?**
- **Un seul gros bouton bleu par écran**, et son texte dit ce qui se passe (`BOUTONS`). Le reste est en petit, dessous. Le test le vérifie sur chaque écran de chaque étape.
- **Plus de question ni de leçon avant l'action.** Ce qu'il faut retenir s'affiche après, sur l'accueil et dans le carnet ; les mises en situation ne servent plus qu'à se tester depuis le carnet.
- **Le budget** (`budget`) : une question, un loyer. Le tiers des revenus est un usage, pas une loi : c'est écrit.
- **Le dossier** (`papiers`, `finDossier`, `pagesTimbrees`, `pdf`) : un papier par écran, en photo, puis un seul PDF avec « Pour la location d'un logement » et la date en travers de chaque page. Tout se fait sur l'appareil, sans bibliothèque. Les photos sont dans la base `double-des-cles` avec `m: 'dossier'`, jamais dans la sauvegarde, et un bouton les efface.
- **Les messages** (`unGuide`, `DEMANDES`) : l'appli demande seulement ce qui manque, puis affiche le message fini. Sur téléphone, « Envoyer ce message » ouvre le partage ; ailleurs, elle copie.
- Le bouton change une fois l'action faite (`st.agi`) : « C'est envoyé, continuer ». Un détour par une page de l'appli ramène à l'étape (`depuis`).
- « Plus tard » (`st.tard`) fait passer la suivante ; une étape commencée reste devant.
- Les trois moments sont rangés dans « Voir toutes les étapes ».
- **À surveiller avant une mise en ligne** : la phrase sur DossierFacile est maintenant dans `finDossier`.

## Version 9 : un parcours, six objectifs (24/12/2026)
Retour de monsieur : « un vrai accompagnement, un truc à suivre, pas des trucs dans tous les sens », « avec des objectifs » ; un ton formel ; d'autres couleurs pour la maison ; « tu as des objectifs, tu débloques un meuble… une fois que tu as fini d'aménager ta maison, tu as fini et tu es installé » ; certaines démarches prennent du temps ; des conseils pour savoir où acheter selon son budget ; et pour finir : « baser le site surtout sur un accompagnement, pas sur comment aménager », « vraiment très simple, instinctif ».
- **`BUTS`** (contenu.js) est la colonne vertébrale : six objectifs, leurs étapes, à quoi ils servent, et ce qu'ils aménagent (`lot`, `pose`). Les meubles de la maison viennent de là, plus des étapes elles-mêmes. `MAISON` ne sert plus qu'à décrire les étapes.
- L'accueil montre un objectif, une étape, un bouton, puis le parcours. Deux onglets seulement : « Mon parcours » et « Aide ».
- `st.depart` : l'objectif de départ, selon la situation donnée à l'arrivée ; ceux d'avant sont considérés comme réalisés. `st.atteint` : l'écran « Objectif atteint ».
- **Les démarches longues** : `att` et `j` dans les guides, `st.attente[id] = { d, r, j, fin }`. L'étape attend avec une date, le parcours continue, et l'accueil demande « Avez-vous reçu une réponse ? » le jour venu. Les délais proposés sont nos choix, modifiables, jamais présentés comme officiels. Pas de notification : il faudrait un serveur. Un rappel d'agenda (.ics) est proposé.
- **Où acheter** (`LIEUX`, `ACHATS`, `BUDGETS`) : trois adresses au plus par meuble et par budget, sans prix d'enseigne (ils changent, et les sites n'étaient pas lisibles directement d'ici : adresses vérifiées par la recherche web, à rouvrir une par une avant une mise en ligne). Seul repère de dépense : l'estimation du site Étudiant en France, citée comme telle.
- L'aménagement est réduit au dernier objectif (lit, réfrigérateur, table, double des clés). Le reste est dans « Aide », « Conseils d'aménagement ».
- Couleurs : bleu ciel, plâtre et bois, à la place du jaune et du lilas ; nuit en bleu marine.

## Version 10 : l'accompagnement avance avec la personne (25/12/2026)
Demande de monsieur : « que le site avance en même temps que toi tu avances, au lieu de tout balancer d'un coup », « un accompagnement personnalisé en posant des questions » ; « un site professionnel, pas un site pour s'amuser », mais ni terne ni sans saveur ; s'inspirer (sans copier) du design et des couleurs de Youngs Job ; s'informer d'abord. Puis : regarder Flashring, comprendre pourquoi elle plaît, et en tirer ce qui améliore le nôtre.
- **Les questions du départ** (`BILAN`) : une par écran, cinq ou six selon les réponses, avec la raison pour laquelle on la pose. Ensuite ce que les réponses changent (`CHANGE`, trois au plus), puis une seule étape (écran remplacé en version 12). Les réponses se relisent et se changent dans « Vos réponses ».
- **Le parcours s'ouvre au fur et à mesure** : on ne voit que l'étape du jour et la suivante (changé en version 12 : la suite se voit, repliée). Les étapes d'après s'ouvrent quand la vie avance (`st.ou` : cherche, trouve, signe, habite). « Ma situation a changé » fait avancer ou revenir en arrière ; après une semaine sans nouvelle, l'appli demande où on en est (`st.visite`).
- **L'ordre** (`prochain()`) : l'étape déjà choisie, l'état des lieux le jour des clés, une réponse à relancer, la priorité donnée au départ, une date limite dans les dix jours, puis l'ordre normal.
- **Mes aides** (`AIDES`) : celles qui peuvent concerner la personne, celles qui viendront plus tard, et pourquoi les autres ne la concernent pas.
- **Vos dates** (`DATES`, `dates()`) : tout est calculé depuis la remise des clés ; un bouton crée un fichier d'agenda avec les rappels. Seulement des délais écrits sur une page officielle ; date inconnue = aucune date affichée.
- **Au bon moment** : l'erreur à éviter dans les étapes où elle coûte cher (`ev`), un seul repère à la fois sous la carte (`REPERES`, `st.reperes`, `st.repereA`), une relance déjà écrite quand une réponse tarde (`RELANCES`).
- **Règle des dix jours** (compléter l'état des lieux) : elle vaut pour un vrai bail ; jamais affichée pour une résidence ou un foyer (`enLocation`).
- **Design** : ciel clair, blanc, titres bleu nuit avec un mot en bleu, un seul bleu pour agir (#2350E0), pictogrammes sur tuile de couleur (`pictos.js`). Rien n'est repris de Youngs Job : ni logo, ni dessins, ni textes.
- **« Modifier mes réponses »** repose les questions en gardant les anciennes réponses cochées (`revu`) : avant, elle les effaçait.
- Données des versions d'avant : le moment est déduit des étapes faites, rien n'est redemandé.

**Ce qui a guidé ces choix** (lu le 24/12/2026) : étude FORS pour la Ville de Paris, septembre 2025, 494 jeunes Parisiens (à ne pas généraliser) : 47 % ne savent pas vers qui se tourner, 42 % connaissent Visale, 13 % Loca-Pass ; GOV.UK (une question par page, vérifier ses réponses) ; NN/g (jeunes adultes, aide au bon moment plutôt qu'un tutoriel) ; Nunes et Drèze 2006 (un premier pas déjà fait). Les études ont été lues en résumé, pas en entier.
**Flashring** (vidéo de monsieur). Notre analyse : un seul problème, réglé une fois ; le premier geste est évident ; elle vient à vous (rappels) ; elle pense aux vrais cas de vie ; elle montre le geste difficile bouton par bouton. Repris : première étape déjà terminée, dates calculées, erreur à éviter, repères, relances. Laissé : pièces, boutique, pubs, séries.

**Essais** : `node cles/tests/essai.cjs [360|700|1280|parcours|dates|light|dark]`, à lancer en parallèle. `parcours` : dix vies entières et 2 700 situations relues ; `dates` : dix calendriers calculés à la main, horloge réglée, et le fichier d'agenda relu selon la norme.

## Version 11 : le ton (25/12/2026)
Retour de monsieur : « le ton est à revoir ». Il avait déjà dit : « elles sonnent pas humaines, elles sonnent IA », « bizarrement dit », « drôlement familier », « un ton quand même formel », « t'inspirer d'autres applications pour le contact avec le client ». Tous les textes ont été relus et réécrits (335), sans changer un chiffre, un délai ni une règle : comparé automatiquement avec la version 10.

**La charte**
1. On parle à quelqu'un, au « vous », comme un conseiller posé et bienveillant. Formel, jamais froid.
2. Un verbe d'action, puis ce que la personne y gagne : « Répondez à trois questions, et nous vous montrons les logements qui vous correspondent. »
3. Quelqu'un agit toujours : « nous » préparons, « vous » envoyez. Refusé : « vos échéances se calculeront », « il reste à l'envoyer », « le point est à surveiller », « on ne verse jamais ».
4. Une idée par phrase, des mots de tous les jours. Pas de slogan, pas de blague, pas d'argot (« toucher » de l'argent compris).
5. Une mauvaise nouvelle se dit calmement, avec la suite : « Les mois d'avant ne sont pas versés », et non « sont perdus ».
6. Si la phrase affirme plus que la source, on l'enlève.
7. Aucun accord avec la personne (on ne connaît pas son genre), aucun emoji.
8. Les urgences gardent leurs ordres courts. Les questions (`q`, `m`) et les messages à envoyer ne servent pas à parler à la personne : autre registre.

Un mot par chose : « étape », « objectif », « parcours », « vos dates » (jamais « échéances »), « logement » pour le vrai, « maison » pour le dessin.
L'essai (`ANCIEN` dans `tests/essai.cjs`) refuse ces tournures dans les 2 700 situations ; il en relève 26 dans la version 10.
Repères lus : les règles d'écriture d'Apple (developer.apple.com/design/human-interface-guidelines/writing) et, sur l'App Store français le 25/12/2026, les textes de Doctolib, Jinka, Alan, Luko, Mon espace santé, Geev et SeLoger : « vous », un verbe, le bénéfice tout de suite.

Au passage : DossierFacile et Visale revérifiés le 25/12/2026 (l'un annonce sa réouverture pour le 7 janvier 2027, l'autre était en travaux) ; sur un écran d'ordinateur bas (600 px), le bouton de « Votre parcours est prêt » se voit maintenant sans défiler ; l'écran du dernier objectif et celui de la fin ne disent plus la même phrase.

## Version 12 : savoir quoi faire après les questions (27/12/2026)
Retour de monsieur : « c'était très compliqué de savoir quoi faire après le quiz », « fais des recherches approfondies ».

**Ce qui n'allait pas**, vu en refaisant le chemin de trois personnes à la hauteur que Safari laisse vraiment sur un iPhone (390 × 664, pas 844) :
- l'écran annonçait « Votre parcours est prêt » sans montrer aucun parcours ;
- il fallait lire trois règles de droit avant d'arriver au bouton, qui était hors de l'écran pour deux personnes sur trois ;
- le bouton disait « Continuer », sans dire vers quoi ;
- la suite était repliée tout en bas, et l'écran changeait en entier après chaque étape, sans lien visible avec le précédent.

**Ce qui a changé**
- **Un parcours dessiné** (`voie()`), sur un seul trait : ce qui est fait (coche verte), la chose à faire maintenant (la seule carte, cerclée de bleu), puis la suite en gris, numérotée dans l'ordre où on la fera. Chaque objectif s'ouvre pour voir ses étapes, et chaque étape peut être commencée plus tôt.
- **La fin des questions est cette même page** : plus d'écran à part. « Vos réponses » est la première ligne cochée ; elle s'ouvre sur les règles qui concernent la personne et sur « Modifier mes réponses ».
- **Un mot au-dessus du titre** dit pourquoi cette carte est là : « Commencez par », « Commencez par votre priorité », « Étape suivante », « Étape en cours ». **Le bouton dit ce qui va se passer** : « Calculer mon loyer », « Préparer mon dossier », « Reprendre où j'en étais ».
- **Le bouton bleu se voit toujours sans défiler** : quand la carte est longue ou l'écran court, c'est la maison qui rapetisse, juste ce qu'il faut (`ajuste()`). La partie `bouton` de l'essai le vérifie pour trois personnes, à cinq tailles d'écran, après chacune des premières étapes.
- **Retiré, parce que le dessin le dit déjà** : l'écran de résultat, la ligne « Ensuite », les sections « En attente d'une réponse », « Voir les étapes suivantes » et « Déjà fait », la légende sous la maison, les petits tirets de la carte, le message « Étape terminée » qui cachait le titre.

**Ce qui a guidé ces choix** (lu le 27/12/2026)
- NN/g, « Wizards » (nngroup.com/articles/wizards, lu en entier) : montrer la liste des étapes et celle où l'on est ; quand une seule étape s'affiche, les gens perdent le fil et ne savent pas combien de temps il reste ; un bouton qui dit ce qu'il fait.
- NN/g, « Status tracker » (nngroup.com/articles/status-tracker-progress-update, lu en entier) : l'information du moment d'abord ; sur téléphone, une ligne verticale.
- GOV.UK, « Task list » et « Step by step navigation » (lus par extraits : le site n'est pas accessible d'ici) : étapes numérotées reliées par un trait, celle du moment ouverte.
- Duolingo (par extraits) : l'arbre remplacé par un chemin unique parce que les gens ne savaient pas s'ils s'y prenaient bien ; critiqué pour la liberté perdue. D'où notre choix : un chemin, mais on peut dire « Plus tard » ou ouvrir une autre étape.
- 2 334 avis de l'App Store sur des applis qui guident un grand projet (mariage, déménagement, démarches administratives), triés par mots-clés : 60 avis contents disent savoir par où commencer, et 33 d'entre eux citent une liste, un calendrier ou des étapes. Les mécontents parlent de listes trop longues, d'étapes faites qui réapparaissent, de dates qui ne suivent pas. Plusieurs avis d'un assistant administratif français décrivent exactement notre défaut : après le questionnaire, le bouton est trop bas sur l'écran de l'iPhone.
- Contre-exemple : la page « Je déménage en France » de Service Public (F14128) pose des questions puis range les réponses par thème, sans dire par quoi commencer.

## Version 13 : le bouton toujours là, jusqu'au bout (27/12/2026)
Trouvé en lâchant un « robot pressé » sur le site (skill `verifier-et-livrer` : il ne lit rien et n'appuie que sur ce qui est évident), pour trois personnes différentes.
- **Dans les feuilles aussi, le gros bouton se voit sans défiler** : il reste en bas quand la feuille est plus haute que l'écran. La version 12 ne l'assurait que sur la page du parcours.
- **L'attestation d'hébergement** : une fois téléchargée ou copiée, le gros bouton devient « C'est signé, revenir à mon dossier ». Avant, il restait sur « Télécharger ».
- **Le champ de question** : une loupe à la place du mot « Rechercher », l'exemple était coupé.
- **Un iPhone pas à jour** (avant iOS 17.5) n'aurait eu aucune couleur, `light-dark()` lui étant inconnu : il reçoit maintenant les couleurs de jour (`deJour()` dans `app.js`, essai `tests/vieux.cjs`).
- **Essais** : `node .claude/skills/verifier-et-livrer/scripts/essais.mjs cles/tests` lance tout (moins d'une minute, sans serveur à démarrer) ; `banc.cjs cles` photographie et contrôle chaque écran.

## État
Pas en ligne : le dossier n'est pas copié par `.github/workflows/pages.yml`. L'y ajouter le jour où la mise en ligne est décidée. Jamais essayé sur un vrai téléphone.
