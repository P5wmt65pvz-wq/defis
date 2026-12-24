# Double des clés

Site statique, sans serveur, pour quitter le domicile de ses parents (public : 12 à 25 ans environ, France). **L'idée, dite par monsieur : accompagner un aménagement, sans s'étendre.** Un appartement en 3D, vide au départ, se remplit à mesure qu'on s'installe pour de vrai ; derrière, de vrais outils. Pas de cuisine, pas de ménage, pas de vie quotidienne.

## Fichiers
- `appart.js` : la scène. SVG isométrique fabriqué par code (`boite`, `cyl`, `libre`), tri par profondeur (`range`). `APPART.dessine({objets, soucis, nuit, neuf})`. Aucune image.
- `contenu.js` : tous les textes. `ESSAIS` (12 meubles ou coins à installer, chacun guidé : `o` et `avec`), `FOURNI` (déjà là en meublé ou en résidence), `DEMARCHES` (jours par rapport aux clés), `ETIQUETTES` (4 à coller chez soi), `SECOURS` (9 pannes, une étape par écran, `p` = affichée d'emblée, `{eau}` etc. viennent de la fiche), `EDL_*`, `FICHE`, `SOURCES`.
- `app.js` : l'appli (pages par `#ancre`, état `st`, photos en IndexedDB). `style.css`, `polices/` (OFL).
- `colocs/` : copies des images de `pompes/persos/`. Un petit plus, qu'on peut retirer dans les réglages.
- `sw.js` : hors connexion. **Changer `V` à chaque mise en ligne** et tenir la liste des fichiers.
- `tests/essai.cjs` : tout le parcours. `node cles/tests/essai.cjs [360|700|1280|light|dark]`, serveur sur 8131 à la racine.

## Règles
- Ne jamais renommer la clé `double-des-cles.v1` ni la base `double-des-cles`.
- Une règle de droit, un délai ou un numéro = une source officielle listée dans `SOURCES` ou en lien. Vérifié le 24/12/2026 ; en changeant un fait, changer `VERIFIE`. À revérifier avant toute mise en ligne, puis au moins une fois par an (plafonds Visale, aides, préavis).
- Pas de loyer moyen, de SMIC ni de montant d'aide : trop variables. L'utilisateur met ses chiffres.
- Rien ne sort de l'appareil : aucune requête externe (le test le vérifie).
- Textes sans genre quand on s'adresse à la personne.

## Version 2 : une chose à la fois (24/12/2026)
Retour d'Adrien sur la version 1 : « on comprend pas du tout par où commencer », trop long, trop d'infos, rien de pratique à retenir ; il aime la maison et le petit bonhomme.
- À l'ouverture : une question par écran, puis **une seule chose à faire** (`suites()`), avec un repère « Ici » sur la maison. Le reste est plié (`details.plus`), et reste ouvert quand la page se redessine.
- Gestes et pannes : une étape par écran, en grand (`pas()` / `unPas()`), 27 mots au plus (le test le vérifie). Le 18 reste toujours visible ; pour le gaz, le numéro n'apparaît qu'une fois dehors.
- « Il faut s'en souvenir » : on n'y compte plus. Quatre étiquettes à recopier et coller là où ça arrive (`#etiquettes`, feuille à imprimer), et les démarches mises dans l'agenda du téléphone (`agenda()`, fichier .ics avec rappel).
- Argent : deux chiffres suffisent, le reste est plié.
Ne pas rajouter de texte sans en enlever.

## Voir l'appli en partant de zéro
`essai/construire.py <dossier>` prépare la page privée ; avec `zero`, celle qui repart de zéro à chaque ouverture (`essai/zero.js`, bouton « Repartir à 0 », mémoire à part). Demandée par monsieur le 24/12/2026 pour juger l'accompagnement : « c'est pas trop mal ». `essai/` n'est jamais chargé par la vraie appli.
L'accompagnement ne laisse pas en plan : quand une démarche a un outil, le bouton principal ouvre l'outil ; une fois les deux chiffres mis dans Argent, « C'est fait, la suite » coche la démarche et enchaîne. Une date déjà passée s'écrit « Dès maintenant ».

## Version 3 : comprendre en arrivant (24/12/2026)
Demande d'Adrien : « plus facile à l'accès, compréhensible ». Design inchangé.
- Arrivée : ce que fait l'appli en une phrase, trois réponses visibles sans défiler, menu caché tant qu'on n'a pas répondu (`body.arrivee`).
- Une seule règle, dite une fois par le petit bonhomme (`.regle`) : chaque chose faite vide un carton (démarche, `vides`) ou gagne un meuble (geste). On alterne les deux.
- La carte agit directement (`outil()`), sans fenêtre qui répète la même phrase. « Plus tard » au lieu de « Autre chose ».
- Argent : on essaie un loyer, on n'est pas censé connaître le sien.

## Version 4 : guider, pas seulement dire quoi faire (24/12/2026)
Demande d'Adrien : « tu dis quoi faire, mais tu le guides pas du tout […] fais ça pour tout le site ».
- `GUIDES` (démarches), `GUIDES_MAISON` (tâches de la maison) et les gestes, dans `contenu.js` : une étape à l'écran à la fois, avec au besoin une précision (`n`), un message prêt à copier (`m`), un lien officiel (`l`) ou une page de l'appli (`va`). Phrase principale : 27 mots au plus.
- `{date}` et `{logement}` se remplissent seuls. L'étape atteinte est gardée (`st.etape`) : « Reprendre, étape 3 sur 5 ».
- Budget, étiquettes et comptes du mois n'ont pas de guide : leur outil guide déjà.
- « Au secours » a aussi ses messages prêts à envoyer.
- Règles contrôlées le 24/12/2026 sur les pages entières : service-public F1349, F1169, F920, F31269, F19950, F33453 (Visale), R11193, et caf.fr (aide au logement étudiant).
- Connues seulement par des extraits de recherche, à relire avant une mise en ligne : visale.fr (durée du visa), énergie-info, Arcep, cybermalveillance, DossierFacile, et le délai de deux mois du premier versement de la Caf.

## Version 5 : recentrée sur l'aménagement (24/12/2026)
Demande d'Adrien : « ça sert à rien de trop s'étendre, l'idée c'est d'accompagner un aménagement, ça sert à rien de parler de cuisine ».
- Les 12 gestes (cuisiner, lessive, courses, factures…) sont remplacés par les 12 choses à installer : mesurer, transport, lit, frigo, vaisselle, salle d'eau, table, rangement, machine ou laverie, bureau, déco, canapé. Le meuble dessiné apparaît quand le vrai est là.
- Meublé et résidence : ce qui est normalement fourni est déjà dessiné, on ne propose que le reste (7 et 4 choses). Démarche ajoutée : vérifier les meubles fournis (F34769, page lue en entier).
- Aucun meuble proposé avant J-30, ni sans date : on n'achète rien tant qu'on ne sait pas où on va.
- Retirés : tout le ménage (`ROUTINES`), le voisin, les comptes du mois, et dans « Au secours » loyer, dépôt, départ, moral. **Rien n'est effacé : `cote/vie-quotidienne.js`, chargé nulle part.** Les versions 1 à 4 ci-dessus parlent encore de « gestes » : c'est l'historique.
- Lu par extraits de recherche seulement : punaises de lit (ARS), délai avant de brancher un frigo (Liebherr, Electro Dépôt), réservation de place par la mairie (délais variables selon la ville).

## Version 6 : mode d'emploi, administratif, questions (24/12/2026)
Demande d'Adrien : il bloque sur « comment l'utiliser concrètement, comment ça marche » ; en arrivant on cherche une explication ; accompagner aussi l'administratif ; une petite barre où poser une question à une IA spécialisée.
- `notice()` : le mode d'emploi en trois écrans, ouvert une fois à l'arrivée, puis derrière « Comment ça marche ? » (accueil et réglages).
- `questions.js` : `QUESTIONS`, les réponses courtes (62 mots au plus), toutes tirées de pages officielles lues le 24/12/2026, avec leur lien ; `CHERCHE()` : la recherche, dans la page, qui supporte fautes et phrases de tous les jours. Page `#questions`, barre sur l'accueil et dès l'arrivée.
- **L'IA ne marche que dans la page privée claude.ai** (capacité `sample`, à déclarer) : elle reçoit nos réponses et n'a le droit de s'appuyer que sur elles ; sans fiche derrière, rien ne s'affiche. Refusée, en panne ou absente : la réponse toute prête. Sur un site public il faudrait un serveur et une clé payante : à décider avec monsieur.
- Rien de sûr ? On le dit, et on renvoie vers l'ADIL.
- Deux démarches ajoutées : `locapass` et `papiers` (carte grise, vote, médecin, impôts, journée défense).
- Ajouter une réponse : lire la page officielle d'abord, puis une ligne dans `QUESTIONS`, et une phrase de tous les jours dans `dites`, dans le test.

## État
Pas en ligne : le dossier n'est pas copié par `.github/workflows/pages.yml`. L'y ajouter le jour où la mise en ligne est décidée. Jamais essayé sur un vrai téléphone.
