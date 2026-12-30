# Stay Cold

Nom choisi par monsieur le 26/12/2026 à la place de « Tiens bon ». **Le dossier `tiens-bon/`, les clés de stockage et les noms de fichiers ne changent pas.** Une marque de vêtements berlinoise s'appelle [Stay Cold Apparel](https://staycoldapparel.com/pages/about-us) ; le dépôt de la marque n'a pas été vérifié, à faire avant de vendre quoi que ce soit.

Site statique (plus un tout petit serveur facultatif pour le rappel) pour suivre quelques règles pendant 90 jours, seul ou avec des amis (public : 12 à 25 ans environ). **En ligne depuis le 28/12/2026 : https://stay-cold.netlify.app** (accord de monsieur du même jour, pour ce site seulement). Demande de monsieur, 25/12/2026 : reprendre les fonctionnalités de l'appli de la vidéo « winter » (Winterarc), puis « garder l'esprit de ce qu'on avait fait ». D'où la règle de base :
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
| Règles à suivre 90 jours, programmes, engagement signé | Fait ; huit programmes ; modifier ses règles est gratuit (payant chez eux) |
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
| Rappels, Apple Santé | Rappel et relais Santé prêts, ils demandent la mise en ligne ; ce que dit le rappel : voir « Ajouté le 28/12/2026 » |
| Widgets | **Impossible sur un site.** À la place : fond d'écran à enregistrer et nombre de règles restantes sur l'icône (iPhone : si les notifications sont acceptées, [WebKit](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/)) |
| Classement mondial, compte, notifications d'amis | Demandent un serveur et des comptes : à décider avec monsieur |
| Offre payante, réduction à durée limitée, demande de note | Volontairement absents |

## Ajouté le 27/12/2026 (demande de monsieur : la vidéo « Win » copiée en détail, les avis, la règle personnelle)

**La vidéo « Win », écran par écran.** Ce qui manquait encore chez nous, repris dans notre style :
| Dans la vidéo | Chez nous |
|---|---|
| Hier (0:03) | La semaine en haut du cahier ; toucher un jour passé ouvre cette journée |
| Accueil à faire glisser, photo du jour (0:47) | Cartes à faire glisser sous la liste |
| Défis (1:01) et leur fiche (1:10) | Une personne fait le geste, trente cases, trois conseils, une version plus facile |
| Code d'un ami (2:22), groupe avec places (2:26) | Coller une invitation ; places libres d'un groupe |
| Cartes (5:04 à 6:55) : éclats, aide, carte ouverte | Bulle des éclats, feuille « ? », carte vedette |
| Classement (5:27) | Podium |
| Parcours (7:44), partage (8:20) | Tuiles du parcours ; l'image à partager montrée dans un téléphone |
| Réglages, offre payante (29,99 € par an ou 14,99 € par mois) | Tout est gratuit |

**Les avis.** 1 495 avis lus (Winterarc et applis proches), dont 623 de une à trois étoiles, triés par mots-clés. Mécontents / contents :
| Sujet | Avis | Chez nous |
|---|---|---|
| Payer | 386 / 134 | Tout est gratuit, et c'est dit dès le premier écran |
| Suivi clair | 106 / 251 | Bocal, semaine, trois onglets de parcours |
| Ça plante | 97 / 32 | 38 essais automatiques (environ 4 000 contrôles) avant chaque envoi |
| Motivation | 29 / 223 | Personnages, cartes, amis |
| Simple | 48 / 238 | Une action par écran |
| Compte et vie privée | 69 / 98 | Aucun compte ; tout reste sur le téléphone |
| Amis | 44 / 74 | Invitation par lien, code ou message à coller |
| Modifier ses règles | 41 / 63 | Gratuit, sans perdre les journées passées |
| Rappels | 42 / 83 | Vraie notification, une fois en ligne |
| Tout perdre, recommencer | 40 / 30 | Données protégées, copie proposée ; une journée manquée ne remet pas à zéro |
| Photos | 37 / 57 | Gardées sur le téléphone, effacées seulement si on le demande |
| Corriger la veille | 22 / 25 | La journée d'hier se corrige ; la journée finit à 3 h |
| Publicité | 24 / 9 | Aucune |
Un tri par mots-clés compte des sujets, pas des opinions exactes : un même avis peut entrer dans plusieurs lignes.

**Trois corrections tirées des avis**
- *« Gratuit, sans compte, sans publicité »* sur le premier écran : beaucoup découvrent le prix après vingt questions.
- *Données protégées* (`protege`, `fragile`, `copieA`) : Safari efface ce qu'un site a gardé après sept jours d'utilisation sans y revenir ; une appli posée sur l'écran d'accueil y échappe ([WebKit](https://webkit.org/tracking-prevention/), lu par extraits). L'appli demande donc au navigateur de garder les données, prévient sur Safari et propose une copie le 14e jour, puis tous les 30 jours.
- *La même liste qu'un ami* : « Envoyer aussi mes règles » dans l'invitation, éteint au départ ; l'ami choisit règle par règle.

**Écrire sa propre règle** (`regles.js`) : trois questions, une par écran. Que veux-tu changer (ajouter, réduire, arrêter) ? Les mots, écrits directement sur la ligne du cahier. Combien de fois ? Le dessin, la couleur et la fréquence se choisissent d'après les mots ; une règle trop vague (« faire du sport ») reçoit trois façons plus précises de la dire. Toucher une règle ouvre tout sur une page, avec « Retirer » et « Annuler ». Repères lus : [Atoms](https://apps.apple.com/us/app/id6474421906) et [Streaks](https://apps.apple.com/us/app/streaks/id963034692) sur l'App Store ; un bouton gris sans explication est à éviter ([NN/g](https://www.nngroup.com/videos/why-disabled-buttons-hurt-ux-and-how-to-fix-them/)).

**Les conseils des douze défis** viennent de pages lues le 27/12/2026 : gainage ([Tennessee](https://www.tn.gov/wfhtn/resources/physical-activity/how-to-do-a-plank-and-a-modified-plank.html)), chaise ([Cleveland Clinic](https://health.clevelandclinic.org/wall-sits), [NASM](https://blog.nasm.org/wall-sits)), dips ([NASM](https://www.nasm.org/resource-center/exercise-library/bench-dips)), pompes à genoux ([CSP](https://www.csp.org.uk/campaigns-influencing/campaigns/stronger-my-way/i-want-feel-stronger/strengthening-exercises/whole)), squats ([NHS](https://www.nhs.uk/live-well/exercise/strength-exercises)), burpees sans saut ([Newham](https://www.newham.gov.uk/downloads/file/975/activenewhamhomeworkoutsbynhs)), douche froide ([Cleveland Clinic](https://health.clevelandclinic.org/are-cold-showers-good-for-you/amp), [Harvard](https://www.health.harvard.edu/blog/cold-plunges-healthy-or-harmful-for-your-heart)). Les silhouettes sont dans `outils/tiens-bon/moteur/gestes-plus.js`.

**À décider avec monsieur** (demandé dans des avis, pas fait) : plusieurs rappels par jour, choisir l'heure de fin de journée, un code pour ouvrir les photos.

## Ajouté le 28/12/2026 (l'historique complet des versions de Winterarc, 1.0 à 1.9.0)
Lu avec `avis.py versions 6808932056` ([App Store](https://apps.apple.com/fr/app/id6808932056)). Six choses qu'aucune image ne montrait :
| Chez eux (version) | Chez nous |
|---|---|
| Un nouveau parcours de 30, 60 ou 90 jours (1.4.0) | Fait. La question vient seulement à partir du deuxième parcours : le premier reste de 90 jours |
| Reprendre après quelques jours lâchés (1.4.0) | `retour` dans `app.js` : après deux jours sans rien valider, « Tu peux reprendre aujourd'hui », les jours réussis sont gardés, une façon d'alléger. Rien de validé depuis le début : une autre date de départ |
| Bilan de la semaine le lundi (1.0.3) | Dans la notification : « La semaine dernière, tu as réussi 5 jours sur 7. » Sans reproche si la semaine est vide |
| La séance qui manque le dimanche (1.0.3) | « Dernier jour cette semaine pour « Sport ». » |
| Cocher ses règles depuis l'écran verrouillé (1.4.0) | « Tout est fait » dans la notification, sur Chrome pour Android ; Safari ne permet pas de bouton ([caniuse](https://caniuse.com/mdn-api_serviceworkerregistration_shownotification_options_actions_parameter)) |
| Un rappel chaque soir avant le départ (1.0.1) | Un seul, la veille : on reproche aux applis leurs rappels trop nombreux |

**Pas repris** : autres langues, connexion Google, nombre de personnes qui partent, statistiques d'usage, défi de novembre.

**Quand le rappel se tait** (`silences` dans `rappel.js`, `muet` dans `envoi.mjs`) : journée réussie, semaine en pause, avant la veille du départ, après le lendemain de la fin. Avant le 28/12, il sonnait encore pendant une pause et après la fin.
**Quand il change de message** (`message` dans `sw.js`) : trois jours sans nouvelles, « Une règle ce soir ? ». Sans parcours, il suit les pompes et les défis.
**« Tout est fait »** note le jour dans la mémoire du téléphone ; l'appli valide ses règles à l'ouverture (`releve`).
**Le haut de l'écran du jour** : la hauteur du bocal (`--bh`) se calcule pour que le couvercle commence là où le titre finit ; avant le 28/12, il mordait sur « 60 jours ! » sur les iPhone courants. Sur un petit téléphone, le personnage est réduit à 80 % pour ne pas couvrir le gros bouton.
**La fin d'un parcours** : « Et maintenant ? », deux suites expliquées, au lieu de quatre boutons semblables. Paliers, duel, phrases du jour et images à partager suivent la durée.

## Ajouté le 29/12/2026 : les personnages ne sautent plus (version 22)
Monsieur : « quand tu commences, ils sautent, on dirait qu'ils sont contents, c'est vraiment bizarre », puis « regarde comment font les géants », « regarde Clash of Critters ». Analyse mesurée et règles : `.claude/skills/faire-un-site/references/personnages.md`.
- **Plus aucun bond** : arrivée, choix du personnage, jour 1, quand il parle, à la fête, amis dans la cour. La fête reste (billes, confettis), eux restent posés.
- **Visage calme par défaut.** Le grand sourire ne reste que sur l'image d'un ami, quand sa journée est réussie, et sur le graphique d'une série de trois jours ou plus.
- **Au toucher** : il cligne des yeux, puis fait oui ou penche la tête. Le geste `joie` existe toujours dans le moteur, mais rien ne l'appelle : ne pas le remettre.
- L'idée d'un personnage qui bouge « d'un seul bloc » a été essayée puis abandonnée (« ça va être ultra chelou »).
- Accueil : la phrase « Gratuit, sans compte » était à moitié cachée sous « Continuer » ; corrigé, et `accueil.cjs` le vérifie.

## Ajouté le 29/12/2026 : la tête reste attachée quand on le soulève (version 21)
Monsieur : « quand tu le prends et tu le soulèves, sa tête se décolle toujours ». Porté, la tête basculait jusqu'à 26° et découvrait le bord découpé de la nuque.
- `cou.py` dessine aussi la nuque du panda sous sa tête ; `betes.js` : porté, la tête ne bascule plus que d'environ 7° par rapport au corps, et la patte arrière du fond (à moitié dessinée) reste cachée.
- `persos/leve.cjs` : photos de près, saisi, soulevé, secoué, reposé. À refaire pour les six dès qu'on touche au personnage, en regardant les images en grand.

## Ajouté le 29/12/2026 : la tête reste attachée au corps (version 20)
Monsieur : « on dirait que la tête du panda se décolle de son corps ». Sous la joue, le corps découpé s'arrêtait net, sans contour ; dès que le menton se levait, la coupe se voyait.
- `outils/tiens-bon/persos/cou.py` prolonge le poitrail du panda sous sa tête, arrondi et avec son trait (rien ne change au repos) ; `monde.cjs` copie ce panda-là.
- `betes.js` : pour les six, la tête ne se lève plus que d'environ 4° et ne remonte presque plus par rapport au corps ; « tête penchée » penche vers l'avant ; dans les bonds, la tête suit le corps. Contrôlé au repos, en geste, porté, secoué, lâché.

## Ajouté le 29/12/2026 : il parle moins (version 19)
Monsieur : « fais moins parler le panda ». Pour les six personnages, il ne parle plus que dans trois cas : la bienvenue, la journée réussie, et quand on le touche, une phrase utile toutes les deux minutes au plus (`SILENCE` dans `compagnon.js`) ; entre-temps, il répond par un geste. Plus aucune phrase quand on le porte, le lance ou le chatouille, quand une règle est validée, ni quand on touche les dessins à la craie.

## Ajouté le 29/12/2026 : personnage, gravité, bruitages, couleurs (version 18)
- **Le personnage d'avant est revenu.** Monsieur, sur la version 17 : « il est trop bizarre, on dirait qu'il est mort, il était bien avant, je t'avais juste demandé de revoir les animations qui étaient bizarres », puis « ça vaut pour tous les persos, ne cherche pas à vouloir en faire trop ». Le dessin qui respire (`betes.js`, `peint.js`) est remis pour les six ; les poses fixes sont rangées dans `outils/tiens-bon/poses/`, hors de l'appli. **Ne pas les remettre.** Au toucher, trois gestes simples, les mêmes pour tous : oui de la tête, tête penchée, deux petits bonds. S'ébrouer, se frotter et les « numéros » ne sont plus appelés.
- **Gravité** : `GL` passe de 3400 à 2500, celle du bond de 2100 à 1750.
- **Bruitages** (« c'est nul », carte blanche) : de vrais instruments accordés dans une même gamme (sol majeur, cinq notes), au lieu de bruits d'objets. Chaque règle validée dans la journée joue la note suivante, un degré plus haut ; la bille qui grossit sous le doigt monte en notes douces ; les billes du bocal sonnent comme une boîte à musique, grave si elles sont grosses ; la déchirure du paquet monte à la harpe. `outils/tiens-bon/sons.py`, `sons/ORIGINE.md`. Justesse, attaque et volumes mesurés. **Validés par monsieur le 29/12/2026 (« les sons me plaisent ») : ne plus y toucher sans demande.**
- **Plus aucun violet** (« c'est moche, reviens à ce que t'avais fait avant ») : le soir et la nuit, murs et sol tournaient au violet ; l'appli garde maintenant ses couleurs du jour (`?lumiere=nuit` reste pour les essais). Encre bleu marine, Parcours vert, pastilles bleues : `outils/tiens-bon/bleu.py`, appelé par `style.py`.

## Ajouté le 29/12/2026 : l'animation du panda en vrais dessins (version 17, retirée en version 18)
Monsieur a fourni une planche de huit poses (Gemini, à partir de son panda) : une pose par image, rien n'est déformé.
- `outils/tiens-bon/poses/panda.jpg` (sa planche) → `poses/fabrique.py` détoure le bleu, range les poses dans `tiens-bon/persos/poses/panda.webp` et note où sont les pieds (`moteur/poses-fiches.js`). Seuls ajouts : les yeux fermés, et le bras qui salue tourné à l'aisselle.
- `moteur/poses.js` joue les poses : quatre gestes au toucher (`salut`, `rire`, `surprise`, `bond`), chacun préparé, vif, puis tenu ; assis au calme, il respire, cligne des yeux, se lève parfois ; porté, il pend par la peau du cou ; lâché, il se reçoit ; il rentre par bonds. `mascotte.js` garde la physique.
- Un personnage sans planche garde l'ancien dessin déformé. Pour en ajouter un : la même planche (fond bleu uni, huit poses dans le même ordre, tourné vers la droite), une entrée dans `PLANCHES` et `PIEDS`, relancer `fabrique.py` puis `monde.cjs`, ajouter l'image à `sw.js`.

## Ajouté le 28/12/2026 : gravité un peu moins forte (version 16)
Monsieur : « un tout petit peu moins forte ». `GL` passe de 4600 à 3400 ; ses deux petits bonds montent à 15 et 8 px. L'animation de la version 15 est refusée (« abominable, revois tout depuis le début ») : ne plus régler la déformation d'un seul dessin, passer à de vrais dessins, une pose par image (planche demandée à monsieur).

## Ajouté le 28/12/2026 : l'animation du personnage revue (version 15)
Monsieur : « Revois l'animation du personnage ». Filmée image par image, puis mesurée :
- **Flou et saccadé** : au repos, les images sont espacées exprès pour économiser la batterie, et le garde-fou de vitesse prenait ça pour un téléphone lent. En 8 secondes, la toile passait de 208 à 117 px de large et de 52 à 15 images par seconde, pour de bon. Les images espacées ne comptent plus (`pause` dans `mascotte.js`). `coin.cjs` contrôle la netteté après vingt-cinq secondes. Le même garde-fou est dans `pompes/mascotte.js`, où il peut jouer quand la créature dort ou se cache : pas touché, à corriger si monsieur y revient.
- **Dos à la page** : à l'ouverture, il pouvait rester tourné vers le bord de l'écran. Corrigé (`seuil` dans `peint.js`).
- **Gestes refaits** (`AU_COIN` dans `moteur/betes.js`, pour les six) : chacun se prépare, part, se tient, se pose. Au repos, debout, il respire (3,9 s) et pose son regard quelque part, puis en change. Touché : il frotte sa tête (`caresse`), dit oui (`oui`), penche la tête (`penche`), s'ébroue (`ebroue`) ou fait deux petits bonds de 12 et 6 px (`joie`) ; ils passent tous avant qu'un seul revienne. Les autres gardent leur geste à eux (`numero`).
- **Retiré à son poste** : l'assise (le dos se cassait en deux, il y passait la moitié du temps), le corps qui s'aplatit à chaque choc (ce sont les pattes qui plient), le balancement sans fin de la tête. Ne pas les lui remettre.

## Ajouté le 28/12/2026 : le retour haptique (version 14)
Monsieur : « Ajoute un retour haptique pour toute l'app ».
- Tout vit dans `outils.js` (`HAPT`, `vibre`). Un bouton qui ne demande rien vibre quand même, un petit coup ; les moments qui comptent ont leur rythme (règle validée, journée réussie, carte rare, photo). S'ajoutent : la règle touchée trop vite, le graphique suivi au doigt, une règle qu'on déplace, la bille qui arrive, le bocal secoué, le personnage soulevé puis posé.
- **Android** : `navigator.vibrate`, au moins 12 ms par coup.
- **iPhone** : Safari n'a pas de vibration. Le seul moyen est un vrai toucher sur un interrupteur (`input switch`), par une étiquette invisible posée sur chaque bouton. Idée reprise d'`ios-haptics` 3.4.0 (licence MIT, https://www.npmjs.com/package/ios-haptics), réécrite. Depuis iOS 26.5, un toucher simulé par le code ne vibre plus, d'après plusieurs développeurs (https://github.com/flarum/framework/issues/4694). Donc : un seul coup par toucher, le même partout, rien pendant qu'on tient ou qu'on glisse. **Tenir une règle ne vibre sans doute pas sur iPhone.**
- Réglages, « Vibrations » : apparaît maintenant aussi sur iPhone.
- Vérifié dans Chromium et le moteur de Safari (le vrai toucher arrive sur l'interrupteur, même si le bouton disparaît). **Jamais senti sur un vrai téléphone.** Essai : `haptique.cjs`.

## Ajouté le 28/12/2026, après son essai en ligne (version 13)
Monsieur : « l'ours, il fait des moves un peu chelous », « ajoute de la gravité, il vole trop ».
- Le personnage est lourd (`LOURD`, `GL` dans `moteur/mascotte.js`, seulement « à son poste ») : il tombe plus de deux fois plus vite, ne s'envole plus quand on le lance (il montait jusqu'en haut de l'écran), ne rebondit plus sur les bords, encaisse au sol et rentre au trot. Son saut de joie passe de 48 à 9 px.
- Porté, il pend par la peau du cou, l'arrière vers le bas ; il ne pédale plus dans le vide.
- Le panda ne fait plus « coucou » (sa patte lui couvrait la bouche) ni l'étirement (une patte était coupée net) : il dodelinait de la tête (`content`, remplacé en version 15). Ne pas les lui remettre.
- La barre du bas trop relevée venait du badge « Powered by Netlify » : elle redescend seule quand il est éteint. Il ne s'éteint que dans le compte Netlify (projet, Project configuration, General). Ne pas le masquer dans le code : sur l'offre gratuite, Netlify le présente comme une partie de l'offre, seul son réglage fait foi.

## Ajouté le 28/12/2026, après son essai (version 12)
Ses mots : « ça manque un petit peu d'accompagnement », « il y a des textes les uns dans les autres » ; le bonhomme : « incompréhensible, revois complètement ça » ; le paquet : « c'est un trait » ; la carte « se met dans l'autre carte qui est derrière elle », « ça te remet le paquet à chaque fois » ; « tous les bruitages sont à chier ».
- **Accompagnement** (`guide.js`) : une carte en haut du jour dit la seule chose à faire maintenant, avec son bouton.
- **La personne qui montre les exercices** (`gestes.js`, `gestes-vues.js`, `gestes/`) : un vrai corps en trois dimensions, filmé une fois pour toutes, à la place de la silhouette dessinée par du code. Sous elle, le mot juste au même instant (« Descends », « Pousse », « Tiens »), une flèche et le compte. Les trois conseils viennent tout de suite après. Les images ne se chargent que si on ouvre l'exercice (environ 300 Ko) ; une petite version s'affiche en attendant.
- **Le paquet** (`paquet.js`) : la bande du haut se déchire là où passe le doigt et s'enroule ; les cartes sortent du sachet. **Les cartes** : la pile reste à plat derrière, celle du dessus se penche devant ; la toucher la retourne, sans revenir au paquet.
- **Les bruitages** (`sons.js`, `sons.flac`, objet `SON`) : de vrais enregistrements libres (verre, papier, cartes), à la place des sons calculés. Un geste ordinaire fait un bruit court et discret ; le son riche est gardé pour les moments rares ([A Sound Effect](https://www.asoundeffect.com/), [Audiokinetic](https://www.audiokinetic.com/en/approaching-ui-audio-ui-design-perspective-2)). **Contrôlés par la mesure, jamais écoutés : l'oreille de monsieur décide.**
- **Bandeau de Netlify** : l'offre gratuite ajoute un petit badge en bas de page. Place réservée (`body.badge`). Il s'éteint dans Netlify : Project configuration, General, « Powered by Netlify badge » ([aide](https://docs.netlify.com/manage/projects/powered-by-netlify-badge/)).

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
- `questions.js` (arrivée, questions, signature, rappel), `regles.js` (écrire, modifier et retirer une règle), `app.js` (Aujourd'hui, pompes, défis, photo), `pages.js` (Parcours, Réglages, partage, démarrage), `cartes.js`, `relief.js`, `graphes.js`, `rappel.js`, `sante.js`, `amis.js` (invitation, liaison entre téléphones), `partage.js` (images), `cour.js` (le bocal et les amis autour), `compagnon.js` (le personnage dans son coin, qui regarde et réagit au toucher), `ciel.js` (jour ou nuit), `guide.js` (quoi faire maintenant), `gestes.js` (la personne qui montre), `paquet.js` (la déchirure).
- **Fabriqués, ne pas modifier à la main** (voir `outils/tiens-bon/LISEZ-MOI.md`) : `style.css`, `monde.js`, `pictos.js`, `cartes-liste.js`, `cartes/`, `paquets/`, `gestes/`, `gestes-vues.js`, `sons.js`, `sons.flac`, les icônes.
- `sw.js` : hors connexion. Augmenter `V` à chaque mise en ligne ; la liste des fichiers est vérifiée par les essais.
- `mentions.html` : mentions légales, données, santé, crédits des tableaux.

## Données
- `localStorage` `tiens-bon.v1`, photos dans la base `tiens-bon`. **Ne jamais renommer.** Rien ne sort du téléphone tant qu'on n'a invité personne ; ensuite, PeerJS met les deux téléphones en relation. Les photos ne partent jamais. La liste des règles part seulement dans le lien d'invitation, et seulement si la personne allume « Envoyer aussi mes règles » (éteint au départ). Le serveur du rappel ne garde que l'adresse de notification, l'heure, le fuseau et les jours où se taire.
- La journée finit à 3 h du matin. Une journée s'écrit `jours['2026-12-25'] = { regle: 1 }`.

## Décisions
- Un seul gros bouton par écran. Contours épais, coins irréguliers, papier de cahier : le style de `pompes/`.
- Le personnage reste dans son coin (en bas à droite) sur Aujourd'hui, Parcours, Cartes et Amis ; il regarde, réagit au toucher, se déplace au doigt et revient toujours. **La promenade a été retirée à la demande de monsieur (26/12/2026) : ne pas la remettre.**
- Tenir compte des jours manqués sans punir : une étude de l'université de Londres (2009) trouve 66 jours en moyenne pour prendre une habitude, de 18 à 254 selon les gens, et un oubli isolé ne la casse pas ([UCL](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)).
- Numéros et repères de santé vérifiés le 25/12/2026 (Tabac info service, sommeil, dents) : à relire avant une mise en ligne.

## Limites connues
- Jamais essayée par nous sur un vrai téléphone, seulement dans Chromium. Le rappel n'a pas encore été reçu sur un vrai téléphone.
- Deux amis se voient en direct si l'appli est ouverte chez les deux en même temps ; sinon, il faut envoyer sa journée par un lien.
- Le bouton « Tout est fait » n'a été essayé que dans Chromium, pas sur un vrai téléphone Android.
