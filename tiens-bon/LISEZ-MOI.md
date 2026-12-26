# Stay Cold

Nom choisi par monsieur le 26/12/2026 à la place de « Tiens bon ». **Le dossier `tiens-bon/`, les clés de stockage et les noms de fichiers ne changent pas.** Une marque de vêtements berlinoise s'appelle [Stay Cold Apparel](https://staycoldapparel.com/pages/about-us) ; le dépôt de la marque n'a pas été vérifié, à faire avant de vendre quoi que ce soit.

Site statique (plus un tout petit serveur facultatif pour le rappel) pour suivre quelques règles pendant 90 jours, seul ou avec des amis (public : 12 à 25 ans environ). **Pas en ligne.** Demande de monsieur, 25/12/2026 : reprendre les fonctionnalités de l'appli de la vidéo « winter » (Winterarc), puis « garder l'esprit de ce qu'on avait fait ». D'où la règle de base :
- **les fonctionnalités** viennent de l'exemple ; ni sa marque, ni ses images, ni ses textes ;
- **l'univers** vient de « Défis entre amis » : le bocal, les billes, les six personnages animés, les couleurs vives, les amis au centre. `pompes/` n'a pas été touché.

## Ce que fait l'appli
Des questions à l'arrivée, puis une liste de règles pour la journée. On garde le doigt appuyé sur une règle pour la valider : une bille tombe dans le bocal. Journée réussie : un calot doré, un paquet de cartes. Trois rythmes (À fond, Pas à pas, En douceur), règles quotidiennes ou hebdomadaires, règles à soi, signature, pause, journée d'hier à corriger, parcours sans fin, parcours précédents. À côté : 365 pompes, 12 défis de 30 jours, photo du jour et son film, 96 cartes (6 techniques), forge, vitrine, trois images à partager.
Avec les amis : le même bocal, une flamme à deux, des groupes jusqu'à 30, des encouragements.

**Pas repris de l'exemple** : offre payante, réduction à durée limitée, demande de note, publicités, compte obligatoire, faux compteurs. Ni poids ni calories.
**Impossible sans vraie application** : widgets, écran verrouillé, lecture directe d'Apple Santé. Classement mondial et comptes : demandent un serveur, à décider avec monsieur.

## Ajouté le 26/12/2026 (demandes de monsieur, site de Winterarc et 1 495 avis lus)
- **Rappel** (`rappel.js`, `sw.js`, serveur dans `outils/tiens-bon/serveur/`) : une vraie notification, plus aucun fichier d'agenda. Un petit serveur Netlify réveille le téléphone à l'heure choisie avec un signal vide ; le message s'écrit sur le téléphone, et rien n'arrive si la journée est déjà réussie. Ne marche qu'une fois le site en ligne ; sur iPhone, seulement si l'appli est ajoutée à l'écran d'accueil ([WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)). Sans serveur, le rappel se montre à l'écran quand l'appli est ouverte.
- **Santé** (`sante.js`) : un site ne peut pas lire Santé. Un questionnaire demande une autorisation par mesure (pas, sommeil, sport), puis si on valide tout seul ou en demandant, l'heure, l'âge (avant 15 ans, l'accord d'un parent) ; résumé, puis accord. Un raccourci iPhone envoie ensuite les pas et le sport ; le sommeil se note à la main, faute d'avoir pu essayer sur un iPhone. Tout se modifie ou se retire. `RACCOURCI` est vide : il faut créer le raccourci une fois sur un iPhone et y mettre son lien iCloud.
- **Parcours** (`graphes.js`, `D.stats`) : trois onglets, Résumé, Évolution, Règles ; force des habitudes (score qui monte et descend doucement, demi-vie de 13 jours), calendrier, semaines, jours, records.
- **Programmes** gratuits (`PROGRAMMES` dans `contenu.js`), compte à rebours, match de la semaine, règles modifiables sans perdre le passé.
- **Cartes en relief** (`relief.js`) : l'image et sa carte de hauteur (`cartes/r-<n>.webp`) sont éclairées selon l'inclinaison, avec une matière par rareté. Une seule toile WebGL ; sans WebGL ou en mode calme, l'image simple reste.
- **Album** : trois onglets, Raretés (une bande par rareté), Galerie (ses cartes en grand), Personnages (seize cartes chacun).
- **Panda** : un seul dessin pour toutes ses poses. L'assise, la patte levée et les images fixes viennent toutes de `outils/tiens-bon/moteur/` ; les gestes s'enchaînent par suites logiques (`SUITES`). Les cartes gardent l'illustration au bambou, voulue.

## Winterarc, fonction par fonction (relevé du 26/12/2026 : site, fiche de l'App Store, captures, vidéo)
Tout est gratuit chez nous. Règles de calcul dans `donnees.js`, essayées dans `donnees.cjs` ; écrans dans `plus.cjs`.

| Chez eux | Chez nous |
|---|---|
| Règles à suivre 90 jours, programmes, engagement signé | Fait ; huit programmes |
| Résolutions (plusieurs), départ à une date commune | « Mes résolutions » de 1 à 12 ; départ aujourd'hui, demain, lundi, prochaine date commune (1er janvier, mars, juin, octobre) ou date au choix dans les 90 jours, modifiable tant que rien n'est validé |
| Ouverture du jour J | Le bocal fermé, à ouvrir en trois touchers |
| Cartes et paquets, cinq offerts au départ | 96 cartes, galerie, relief ; cinq paquets offerts |
| Photo du jour 1 verrouillée jusqu'au jour 90 | Fait ; elle peut s'ouvrir avant, après confirmation ; comparaison côte à côte à partager |
| Flamme des semaines et gel | `flammeSem` : la première semaine manquée est couverte, la suivante éteint ; un gel par tranche de 90 jours ; les semaines en pause ou de moins de quatre jours ne comptent pas |
| Paliers de rang | `RANGS` : Argile 3, Cuivre 7, Argent 14, Or 30, Nacre 45, Diamant 60, Arc-en-ciel 90 jours de suite |
| Duel à deux, départ à 100 | `duel` : un point de moins par journée manquée ; les deux téléphones calculent le même score |
| Groupes, avec sortie du classement | Flamme du groupe ; groupe « tranquille » ou « exigeant » (retour le lundi, choix de notre côté) |
| Classement | Classement des séries entre amis et groupes |
| Partage | Affiche, sur sa photo, ou sans fond (PNG transparent) |
| Rappels, Apple Santé | Rappel et relais Santé prêts, ils demandent la mise en ligne |
| Widgets | **Impossible sur un site.** À la place : fond d'écran à enregistrer et nombre de règles restantes sur l'icône (iPhone : si les notifications sont acceptées, [WebKit](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/)) |
| Classement mondial, compte, notifications d'amis | Demandent un serveur et des comptes : à décider avec monsieur |
| Offre payante, réduction à durée limitée, demande de note | Volontairement absents |

## Le ton (revu le 25/12/2026 : « le ton est à revoir »)
Avant, monsieur avait dit : « elles sonnent IA », « fais gaffe avec les mots », « drôlement familier ». Repère lu en entier : les [règles d'écriture d'Apple](https://developer.apple.com/design/human-interface-guidelines/writing).
1. Parler comme quelqu'un de posé qui veut aider : phrases courtes, mots de tous les jours, une idée par phrase.
2. Chaque phrase sert : dire où on en est, donner un conseil concret, féliciter d'un fait réel. Sinon on l'enlève.
3. Pas de maxime, d'image cherchée, de chute en deux temps, d'ironie, de reproche ni d'ordre sec.
4. On tutoie, poliment. Pas d'argot ni d'expression toute faite.
5. Journée manquée : rassurer, puis dire quoi faire.
6. Un bouton = un verbe et son objet (« Valider la case 24 »). Ce qui efface pour de bon est rouge.
7. Les personnages parlent peu : un encouragement court, lié à leur caractère.
8. Aucun accord avec la personne (on ne connaît pas son genre), aucun emoji.

Mots arrêtés : « règle validée » et « journée réussie » (jamais « tenue »), « série en cours », « meilleure série », « personnage » (jamais « perso » à l'écran), « rythme », « parcours », « inviter un ami », « encourager ». `essais/donnees.cjs` refuse les mots de l'ancien ton.

## Fichiers
- `contenu.js` : tous les textes longs (règles, rythmes, défis, phrases du jour, rappels, conseils selon la date, voix des personnages, enjeux).
- `donnees.js` : tous les calculs, sans écran (`D.*`). `outils.js` : mémoire, sons, feuilles, geste d'appui.
- `questions.js` (arrivée, questions, signature, rappel), `app.js` (Aujourd'hui, règles, pompes, défis, photo), `pages.js` (Parcours, Réglages, partage, démarrage), `cartes.js`, `relief.js`, `graphes.js`, `rappel.js`, `sante.js`, `amis.js` (invitation, liaison entre téléphones), `partage.js` (images), `cour.js` (le bocal et les amis autour), `compagnon.js` (le personnage qui se promène et parle), `ciel.js` (jour ou nuit).
- **Fabriqués, ne pas modifier à la main** (voir `outils/tiens-bon/LISEZ-MOI.md`) : `style.css`, `monde.js`, `pictos.js`, `cartes-liste.js`, `cartes/`, `paquets/`, les icônes.
- `sw.js` : hors connexion. Augmenter `V` à chaque mise en ligne ; la liste des fichiers est vérifiée par les essais.
- `mentions.html` : mentions légales, données, santé, crédits des tableaux.

## Données
- `localStorage` `tiens-bon.v1`, photos dans la base `tiens-bon`. **Ne jamais renommer.** Rien ne sort du téléphone tant qu'on n'a invité personne ; ensuite, PeerJS met les deux téléphones en relation. Ni les règles ni les photos ne partent, jamais. Le serveur du rappel ne garde que l'adresse de notification et l'heure.
- La journée finit à 3 h du matin. Une journée s'écrit `jours['2026-12-25'] = { regle: 1 }`.

## Décisions
- Un seul gros bouton par écran. Contours épais, coins irréguliers, papier de cahier : le style de `pompes/`.
- Le personnage reste dans son coin (en bas à droite) sur Aujourd'hui, Parcours, Cartes et Amis ; il regarde, réagit au toucher, se déplace au doigt et revient toujours. **La promenade a été retirée à la demande de monsieur (26/12/2026) : ne pas la remettre.**
- Tenir compte des jours manqués sans punir : une étude de l'université de Londres (2009) trouve 66 jours en moyenne pour prendre une habitude, de 18 à 254 selon les gens, et un oubli isolé ne la casse pas ([UCL](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)).
- Numéros et repères de santé vérifiés le 25/12/2026 (Tabac info service, sommeil, dents) : à relire avant une mise en ligne.

## Limites connues
- Jamais essayée sur un vrai téléphone, seulement dans Chromium.
- Deux amis se voient en direct si l'appli est ouverte chez les deux en même temps ; sinon, il faut envoyer sa journée par un lien.
- À 360 px, « Tous les soirs à » passe sur deux lignes dans les réglages.
