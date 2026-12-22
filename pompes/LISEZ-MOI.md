# Défi Pompes à deux — dossier de passation

En ligne : https://p5wmt65pvz-wq.github.io/defis/pompes/ (avant le 22/12/2026 au soir : `/memoclass/pompes/`, mêmes données car même domaine)
Propriétaire : Adrien (parle français, messages dictés, réponses courtes).
Créé le 22/12/2026. Ce fichier résume tout ce qu'il faut pour reprendre dans une nouvelle conversation.

## L'idée
Inspirée d'une vidéo de son Google Drive (défi pompes entre amis) : chaque jour une pompe de plus
(jour 1 = 1 pompe, jour 2 = 2…). Deux amis font le défi ensemble ; le premier qui rate un jour a perdu.
C'est une **appli** (pas un jeu) pour compter, garder les comptes et comparer, entre amis.

## Ce qui existait en v2 (toujours là, voir v3 plus bas)
- `index.html` : toute l'appli, un seul fichier. Thème clair et chaleureux (`--bg:#fff7ef`, orange `--fire`,
  vert pour le partenaire), polices Bricolage Grotesque + Inter (servies par le site, `polices/`).
- Accueil : « Salut Prénom 👋 », anneau du jour, série 🔥, un seul gros bouton « Filmer mes pompes »,
  lien « Pas de caméra ? Compter en touchant l'écran », carte « Vous deux aujourd'hui », bouton
  « Relancer » (partage d'un texte, ou WhatsApp sur ordinateur), invitation par code à 6 chiffres.
- Caméra : MediaPipe Pose Landmarker lite (servi par le site, `lib/`), angle du coude (descente < 100°,
  remontée > 150°, corps horizontal). Traits verts/rouges qui suivent le corps (canvas `#squel`, PAS
  enregistré) + petit message de cadrage au-dessus des boutons (`#conseil`).
- Vidéo : canvas `#vue` (image miroir + **seulement le compteur en haut à droite**), MediaRecorder mp4.
  **Musique de fond** (idée d'Adrien, 22/12) : « Filmer mes pompes » ouvre `#dMusique` (Aucune, Énergie, Rap, Épique, Chill, ou un
  fichier de l'appareil), écoute au toucher, dernier choix retenu (`E.musique`, `E.musVol`). Elle s'entend pendant la série et part dans
  la vidéo (piste ajoutée au MediaRecorder) ; le volume ne règle que le téléphone ; bouton ♪ pendant la séance pour couper les deux.
  En duel filmé, le dernier choix sert sans rien demander. Code : `musique.js` ; morceaux composés pour le site par
  `tests/musiques.cjs` (`musiques/*.mp3`, 1,6 Mo, chargés seulement si choisis) ; fichier perso dans la base `pompes-musique`,
  jamais envoyé ni mis dans la sauvegarde. Un site ne peut pas prendre un titre dans Spotify, Deezer ou Apple Music.
  Après « Terminer » : aperçu, « Envoyer » (menu de partage du téléphone : WhatsApp, Snap…), « Enregistrer ».
  On ne peut pas viser un numéro WhatsApp avec une vidéo jointe depuis un site (limite de WhatsApp).
- Partenaire : PeerJS 1.5.5 (`lib/peerjs.min.js`), code temporaire `pompes-code-XXXXXX`, puis identifiants
  fixes ; compteur en direct, état et vidéos de preuve (morceaux de 64 Ko) échangés directement.
- Stats : duel animé, « À retenir », « Face à face » (👑), barres 14 jours, courbe cumulée, objectif de
  l'année, calendrier, vidéos de preuve.
- Appli installable : `manifest.webmanifest`, `sw.js` (cache `pompes-v3`, hors connexion, rappel
  `periodicsync`), rappel quotidien en `.ics`, notifications.
- Données : `localStorage` `pompes.etat`, IndexedDB `pompes`/`videos`, `pompes.attente`. Ne pas renommer.
- `mentions-legales.html` : page propre au défi (éditeur anonyme LCEN art. 1-1 II, hébergeur GitHub,
  santé, données, cookies, conditions, crédits et licences).
- `persos.js` : catalogue des 8 persos, couleurs (`COULEURS`), images fixes (`persoSVG(id, humeur, couleur)`). Voir « Mascotte vivante ».

## Grande vérification du 22/12/2026 (tout passé)
- Aucun appel à un serveur extérieur au chargement ni à la caméra (polices, MediaPipe, modèle, PeerJS
  hébergés sur le site). Seule la liaison entre amis contacte 0.peerjs.com et stun.l.google.com
  (écrit dans les mentions légales).
- Accessibilité (axe-core, WCAG 2.1 AA) : 0 défaut sur bienvenue, accueil, stats, réglages, mentions.
- HTML (html-validate) : 0 erreur hors styles en ligne ; `#zone` reste une zone tactile `role="button"`.
- Caméra réelle (faux appareil Chromium) : détection chargée en ~4 s, message de cadrage correct.
- Hors connexion : l'appli se rouvre. Manifeste et icônes valides. 0 erreur console, 0 erreur HTTP.
- Liaison à deux, compteur en direct, vidéo mp4 avec compteur : `tests/pompes.cjs`.
- Fluidité (processeur ×4, 1366×768) : 0 image au-delà de 50 ms.


## v3 du 22/12/2026 (nuit) : données à l'abri, plusieurs amis, guide, persos
### Ne jamais perdre les données (fait)
- `navigator.storage.persist()` demandé à chaque geste utile (bienvenue, fin de séance, ajout d'ami, récupération) ;
  état affiché dans Réglages › « Mes données en sécurité ».
- **Plusieurs amis** : `E.amis[id] = {id, nom, e, vu, ajoute, archive, att}` ; `e` = copie complète de l'état de l'ami
  (prénom, jours, début, gage, heure, persos, compagnon, liste de ses amis). `E.choix` = ami comparé (puces sur
  l'accueil et dans Stats). Chacun garde son propre premier jour (`debOf(j)`) : le début et le gage ne se synchronisent plus.
- **Migration** v2 → v3 (`E.v=3`) : `E.pote`/`E.relie` deviennent un ami, `pompes.attente` sa file de vidéos, l'ancien
  état est recopié tel quel dans `localStorage` `pompes.etat.v2`. Anciennes vidéos `pote:…` attribuées à `E.ancien`.
- **Sauvegarde croisée** : à chaque connexion, message `salut`/`etat` = `{e: mon état, toi: ma copie de ton état}` ;
  `fusionMoi()` ne fait qu'ajouter (max par jour, persos, amis manquants), jamais retirer. Compatible avec l'ancienne version.
- **Reconnexion automatique** à chaque ami (`appelle()` toutes les 15 s, onglet visible). Code à 6 chiffres une seule fois par ami.
- **Retirer un ami = l'archiver** (`archive`), son historique reste ; « Rajouter » (Réglages, sans code) ou un nouveau code
  le remet avec tout son historique. Un ami archivé n'est plus contacté (connexion refusée).
- **Clé de récupération** = l'identifiant de l'appli (`E.id` sans `pompes-`, ~20 chiffres, `cleAff()`), affichée dans
  Réglages avec « Me l'envoyer » (partage / courriel), « Enregistrer » (.txt), « Copier ». « Récupérer mes données »
  (bienvenue ou Réglages) : on reprend cet identifiant (`E.restaure`), le premier ami qui ouvre l'appli renvoie tout
  (pompes, persos, liste d'amis, puis les vidéos via `mesVideos`) ; on se reconnecte ensuite aux autres amis tout seul.
  Limite : un ami doit ouvrir l'appli ; si l'ancien appareil est encore ouvert avec la même clé, message et nouvel essai.
  Sécurité : quiconque connaît l'identifiant (tes amis) pourrait se faire passer pour toi ; acceptable entre amis, écrit dans les mentions.
- **Fichier de sauvegarde** (JSON avec état complet + vidéos en base64) et restauration (aussi depuis l'écran de bienvenue).
- **Conseil écran d'accueil** (carte sur l'accueil, « Plus tard » = 7 jours) : Safari efface après 7 jours sans visite.
- `mentions-legales.html` mis à jour (données échangées, copie chez les amis, clé, fichier, stockage persistant).

### Guide, persos, animations (fait)
- Visite guidée en 8 étapes (`#visite`, `VISITE`, `ouvreGuide` / `montreEtape` / `cadreVisite` / `fermeGuide`, `VI.on`) : la mascotte se rend sur chaque élément éclairé et explique. Une seule fois (`E.guideVu`), « Passer », Échap, « Refaire la visite » dans Réglages. Attention : `cadre()` tout court est la fonction de la caméra, ne pas la redéfinir.
- Onglet **Persos** : collection (`rendrePersos`), conditions `OBJ` / `progresPersos()` (Nuage = `E.moi.unCoup`, Glaçon =
  jours réussis le même jour qu'au moins un ami), déblocage gardé dans `E.moi.persos` (sauvegardé chez les amis),
  fenêtre « Nouveau perso débloqué ! » (`dPerso`), choix du compagnon (`E.compagnon`).
- **Compagnon** qui se balade en bas de l'écran (`#compagnon`, `balade()`, transform seulement), parle quand on le
  touche (`parle()`), désactivable (Réglages, `E.sansCompagnon`), immobile si « réduire les animations ».
- **Coach pendant la séance** (`#coach`, `coach()`) : « Plus qu'une ! », « Plus que 3 ! », humeurs effort/joie. Il est
  dans l'interface, pas dans le canvas `#vue` : il n'apparaît pas dans la vidéo.
- Animations : entrée des onglets en cascade avec ressort (`.vue.on>*`, `--ressort`), pastille de navigation qui glisse
  (`#navInd`), chiffres qui défilent et sautent (`compteur`, `saute`), fenêtres qui montent, cartes qui se soulèvent au survol.
- Fluidité : onglets cachés en `content-visibility:hidden` (repli `display:none`), préchauffés pendant un temps mort
  (`prechauffe`), Stats et Persos calculés à l'avance (`plusTard`), animations des Stats étalées sur plusieurs images.

## v4 du 22/12/2026 (soir) : classement de la semaine et duel en direct
- **La semaine** (accueil, `#semaineBox`, `classement(dec)`, `rendreSemaine`) : du lundi au dimanche, moi et tous mes amis,
  toutes les pompes comptent (celles en plus aussi, et la séance en cours d'un ami). Rappelle le gagnant de la semaine d'avant.
- **Duel** (`DU`, `recoitDuel`, `ticDuel`) : bouton « Défier X en duel » ; 30 s, 1 ou 2 min ; chacun choisit caméra ou toucher.
  Invitation (30 s pour répondre) → les deux prêts → compte à rebours (10 s, ou 5 s si les deux touchent l'écran) → scores en grand
  → résultat et revanche. Les pompes s'ajoutent à la journée. Abandon ou coupure (20 s sans signe de vie) : pompes gardées,
  duel non compté. Scores dans `E.moi.duels`, recopiés chez les amis comme le reste. La vidéo ne change pas (compteur du jour seul).
- Les deux amis doivent avoir la nouvelle version (`pub().v` ≥ 4), sinon l'appli le dit.

### Tests (tous passés le 22/12 au soir)
`python3 -m http.server 8131` à la racine du dépôt, `npm i --no-save axe-core peer` dans `tests/`, puis (`PEER_LOCAL=1` devant une commande
remplace 0.peerjs.com par un serveur de mise en relation local, voir `liaison.cjs`) :
- `node duel.cjs` : classement, duel (refus, départ, scores, abandon, invitations croisées, coupure), 4 tailles d'écran.
- `node verif.cjs` : axe-core 0 défaut (bienvenue, récupération, guide, accueil, stats, persos, nouveau perso,
  réglages, ajouter un ami, mentions), 0 hôte externe, 0 erreur HTTP/console, hors connexion OK.
- `node pompes.cjs` : comptage, liaison par code, direct, vidéo mp4, 390 px sans débordement.
- `node musique.cjs` (22 vérifications) : choix, écoute, fichier perso, ♪, et son mesuré dans les vidéos enregistrées.
- `node donnees.cjs` (17 vérifications) : 3 appareils reliés, copies croisées, vidéo transmise, puces ; Lucas vide
  tout son navigateur puis récupère avec sa clé via Adrien (pompes, amis, vidéo) et se reconnecte seul à Emma ;
  retrait puis rajout sans code ; sauvegarde fichier, effacement, restauration ; migration de l'ancien format.
- `node fluide.cjs` : processeur ×4, 1366×768 et 390 px, ~630 images, 0 au-delà de 50 ms (pire 50,0 ms = 3 images d'écran).
- `node stats.cjs`, `node persos.cjs` : captures.

## Demandes d'Adrien pas encore faites (à reprendre)
1. **Rivalité** — classement de la semaine et duel en direct faits (v4). Restent proposés, rien de codé :
   - Bouclier : gagné tous les 7 jours, il sauve une série si on rate un jour.
   - Défi surprise du jour (ex. « 5 pompes lentes en plus »).
   - Handicap pour celui qui est derrière (ses pompes en plus comptent double).
   - Trophées et classement entre tous les amis.
2. **Comptes en ligne** (sauvegarde même si tout le monde perd son téléphone) : il faut un serveur (Supabase ou Firebase,
   gratuit) dont le compte doit être ouvert par un parent, et une mise à jour de la confidentialité
   (données sur un serveur, RGPD, mineurs). Pas fait : à décider avec lui.
3. **Site multi-défis** (idée du 22/12) : choisir son défi (pompes, abdos, gainage…), promu par les vidéos « défi » de
   début janvier ; mesurer la demande avec « commente DÉFI » + lien en bio. Rappel programmé vendredi 25/12 à 10 h 07.
4. Jamais testé sur de vrais téléphones : `storage.persist()` sur Safari iPhone, partage de la clé, reconnexion entre
   plusieurs vrais appareils, fichier de sauvegarde lourd (beaucoup de vidéos).

Règles : il veut un design chaleureux, simple, intuitif, entre amis ; pas de « pote », « machin » ;
textes ni trop longs ni trop courts ; tout gratuit et réversible se fait sans lui demander.

## Mascotte vivante (22/12/2026, refaite le soir même)
Demandes d'Adrien : une mascotte qui rend le site vivant, inspirée des gestes de Flamy (appli Flash Ring d'un ami) puis de l'idée des Buffies de Brawl Stars (vidéo « Idée de petit perso » sur son Drive) : figurines simples, couleurs franches, contour sombre, une idée claire par perso, plusieurs couleurs. **S'inspirer, ne jamais copier** un personnage existant. Refusés : la première version SVG (« rendus d'enfants de 7 ans »), la version 3D orange → rose → violet (« la couleur est affreuse »), les images faites par IA.
- Proportions des bras et des jambes : celles de Flamy, mesurées sur sa vidéo (demande d'Adrien, 22/12 au soir : « bras trop courts, jambes trop courtes ») ; membres en boudin arrondi.
- Règles d'Adrien : chaque perso est logique ; bras et jambes toujours de longueur normale, même quand il se balance ; il bouge tout le temps (marche, sautille…) et parle peu.
- `mascotte3d.js` : rendu WebGL sans bibliothèque (fonctions de distance). `PEAUX` = les 8 persos : Braise (flamme), Pépin (avocat), Bloc (kettlebell), Patate (bandeau de karaté), Nuage (éclair), Bulle (lapin boxeur), Glaçon (bonnet), Le Roi (lion). `BRAS` / `JAMBE` = longueur maximale, imposée au dessin quel que soit le geste. `TEINTES` = autres couleurs.
- Geste propre à chacun (`FAVORIS` dans `mascotte.js`) : Braise s'enflamme, Pépin roule, Bloc fait des pompes, Patate fait du karaté, Nuage flotte, Bulle boxe, Glaçon glisse, Le Roi rugit. Répliques propres : `mots` dans `persos.js`. Il dort assis (visage visible), air doux au repos (sourcils peu inclinés, joues roses).
- Style (demande d'Adrien, 22/12) : idées des Buffies, rendu de Flash Ring. Donc dégradé lumineux (`haut` → `bas` dans `PEAUX`), fin contour clair, visage très simple (grands yeux, petit sourire, pas de sourcils), lumière douce. Ne pas revenir au contour noir ni aux aplats.
- Couleurs : Origine, Menthe (50 pompes au total), Rubis (250), Cosmos (1 000). Choix `E.teinte`, vérifié par `teinte()`, sauvegardé chez les amis et dans le fichier. Seuils choisis par Claude, à valider par Adrien.
- `mascotte.js` : la vie. Déplacements (marche, course, sautille, équilibre, saut, accroche, grimpe), gestes (pompes, boxe, jumping jacks, danse, pirouette, roulade, sieste…), attrapée / secouée / lancée / tombée de haut, répliques `DIRE` dans `index.html`. Arrêtée pendant une séance, une fenêtre ouverte ou un onglet caché ; immobile avec « réduire les animations ».
- Sans vraie carte graphique : image fixe (`persos/*.webp`, générées par `tests/images.cjs`, à relancer après toute modification d'une peau) déplacée et penchée. `?perso3d=1` force la 3D pour tester. Jamais vu sur un vrai téléphone ni une vraie carte graphique.
- Tests : `tests/mascotte.cjs` (3D) et `IMAGE=1 node mascotte.cjs` (secours) : gestes, longueur des membres, attrapée, secouée, énervée, les 8 étapes de la visite. `SORTIE=dossier` garde les images.
- Design sombre (prune, braise en dégradé violet → rose → orange), sans `backdrop-filter` (Chromebook).
- En attente : des pièces gagnées avec les pompes pour changer les couleurs du site. Pas de pub pour l'instant : la qualité d'abord.
