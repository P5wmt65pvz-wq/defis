# Défis entre amis : dossier de passation

En ligne : https://p5wmt65pvz-wq.github.io/defis/pompes/ (le dossier s'appelle toujours `pompes/` : l'adresse et les données des gens en dépendent).
Propriétaire : Adrien. Messages dictés, réponses courtes. Toutes ses idées, triées : `../IDEES.md` (à tenir à jour, on n'y efface rien).

## L'idée, depuis le 23/12/2026
On ne lâche pas sa séance parce que les autres comptent dessus, et on sort ensemble quand la semaine est réussie.
Séance (ou pompes, ou jeu) → billes dans le bocal commun → bocal plein avant dimanche soir → une sortie gagnée → une photo au mur → la créature grandit.
- Une pompe = une bille ; une minute de sport = une bille (180 par jour au plus). Deux personnes de la bande bougent le même jour : 10 billes de plus chacune.
- Le défi pompes (jour N = N pompes, le premier qui rate un jour a perdu) n'est plus qu'un défi parmi d'autres : on le prend ou on le laisse à l'arrivée et dans les réglages (`E.moi.sp`).
- « Pouce ! » : une excuse par semaine, qu'un ami accepte ou refuse.
- La direction artistique s'appelle « La récré » : la cour d'école, les billes, la craie, le bulletin. Contours épais, aplats vifs, encre violette. Inspirée de Snitch, sans rien en copier. La cour suit la vraie lumière du jour (`ciel.js`, `?lumiere=jour|nuit`).

## Les écrans
- **La bande** : le bocal (`billes.js`), les créatures des amis, le gros bouton du jour, la prochaine sortie, le cahier d'appel, le pacte, « Vu dans la cour ».
- **Sorties** : billets (idée, jour, heure, lieu, réponses, « J'y étais »), 39 idées selon la saison, agenda, mur des photos.
- **Bouger** : la promesse de la semaine, la séance proposée (6 zones × 10, 20 ou 30 min × 3 niveaux ; 38 exercices + 5 d'échauffement), la mienne tapée à la main, le rendez-vous annoncé à la bande, puis 8 jeux (corde, 1-2-3 soleil, marelle, patate chaude, morpion, cocotte, cap ou pas cap, bocal).
- **Album** : les six créatures (gagnées ou en ombre), leurs quatre couleurs, leur petit nom, ma bille. **Bulletin** : notes, courbes à la craie, étagère des bocaux, preuves filmées.
- En haut : la loupe (aide, réponses écrites à l'avance, aucune IA), la bande (inviter), les réglages.
- L'arrivée : prénom, créature, promesse ; puis la visite en 6 étapes, menée par la créature.

## Les fichiers
Scripts classiques, dans l'ordre d'`index.html`, variables globales partagées (**un même nom JS ou une même classe CSS dans deux fichiers = panne**, déjà arrivé plusieurs fois).
`ciel.js` lumière · `persos.js` catalogue · `billes.js` billes et bocal · `musique.js` · `pantin.js` rendu WebGL des créatures · `peints.js` + `peint.js` + `betes.js` créatures peintes, découpées en calques (généré par `outils/creatures/peints/`) · `eclats.js` ce qu'elles sèment · `mascotte.js` sa vie (marche, saute, s'assoit, se laisse attraper) · `app.js` état, comptage, caméra, liaison, duel · `cour.js` accueil, album, bulletin · `mots.js` petit mot dessiné · `seances.js` séances · `sorties.js` sorties et photos · `aide.js` · `jeux.js` jeux, visite, arrivée, bouton « retour », démarrage.
Six créatures, découpées dans une planche faite par monsieur (dessin jamais refait) : Pandodo (`DEPART`), Tortulotus, Fennétoile, Moutonnerre, Glachaton, Cerbraise. Elles marchent, courent, sautent et s'agrippent par les pattes avant (`betes.js`) ; Fennétoile, dessiné assis, avance en bonds ; Pandodo a deux dessins, debout pour bouger, assis pour manger et dormir. Une seule forme chacune, quatre couleurs (`PELAGES`). Trois au choix à l'arrivée (`NEES`), les autres se gagnent (`OBJ`, `progresPersos` dans `app.js`). Les huit premières sont rangées dans `../outils/creatures/rangees/` ; un ancien enregistrement qui en porte une affiche le panda (`persoSur`). Elles ne montrent pas les gestes des séances : elles encouragent, la consigne est écrite. Refusés avant elles : persos dessinés par du code (« rendus d'enfants de 7 ans », « hideux »), 3D dégradée, six images 3D d'IA (« on dirait des trucs créés par IA »).
Mouvement (version 18) : le pas est lié au chemin parcouru (`PAS`, le pied posé ne glisse pas), le reste suit des ressorts (`RESSORT`) ; `numero` = le numéro propre à chacune ; changer d'appui garde le corps là où il était (`etat.rx/ry`) ; demi-tour en .27 s (`etat.tour`). `avance` (mascotte.js) donne l'élan et le freinage, `choc` les écrasements, `.co-ombre` l'ombre. `eclats.js` : étoiles, pétales, éclairs, cristaux, flammes et feuilles, découpés dans les dessins par `outils/creatures/peints/eclats.py`. Contrôle image par image : `tests/anime.cjs`.

## Les données : ne jamais rien perdre
- `localStorage` `pompes.etat` (`E`, `v:3`), `pompes.etat.v2` (ancien format gardé), `pompes.attente`, `pompes.rappel`, `pompes.lumiere` ; IndexedDB `pompes`/`videos` (vidéos **et** photos, `moi:<jour>:<t>` ou `ami:<id>:<jour>:<t>`) et `pompes-musique` ; cache `pompes-etat` pour la cloche. **Ne jamais renommer.**
- Tout champ venu d'un ami passe par `PR` (filtres) et `recoitEtat` (liste blanche). Un nouveau champ de `E.moi` s'ajoute à cinq endroits : `PR`, `pub()`, `recoitEtat`, `fusionMoi`, et la reprise d'un ancien état.
- Sauvegarde croisée : chaque ami garde une copie complète et la renvoie ; `fusionMoi` ajoute, ne retire jamais. Clé de récupération, fichier de sauvegarde (photos, vidéos et légendes comprises).
- Retirer un ami = l'archiver ; il revient avec son histoire.

## La liaison
Sans serveur à nous : PeerJS (0.peerjs.com pour se trouver, puis de téléphone à téléphone). On entre par un lien valable 30 jours, un carré à viser ou un code à 6 chiffres ; entrer, c'est rencontrer toute la bande. Limite à connaître : les nouvelles passent quand deux applis sont ouvertes en même temps. De vrais comptes demanderaient un serveur : à décider avec Adrien.

## Mettre en ligne
Fusion vers `main` = publication (GitHub Pages). **Jamais sans l'accord explicite d'Adrien.** Avant : `node tests/version.cjs` (même numéro dans `sw.js`, `index.html`, `mentions-legales.html`), espaces insécables dans les textes, `mentions-legales.html` à jour si une donnée nouvelle est gardée ou échangée.

## Les essais
Servir la racine du dépôt (`python3 -m http.server 8131`), puis `npm i --no-save axe-core peer` dans `tests/`. `PEER_LOCAL=1 PEER_PORT=913x` remplace 0.peerjs.com par un serveur local ; un port différent par suite permet de les lancer ensemble.
- `bande.cjs [seances|sorties|arrivee|photos]` : la boucle principale · `retour.cjs` : le bouton « retour » du téléphone
- `pompes.cjs`, `duel.cjs [1|2]`, `grille.cjs`, `donnees.cjs`, `mots.cjs`, `rang.cjs` : à plusieurs téléphones · `cloche.cjs` : la cloche et l'interrupteur du défi pompes
- `jeux.cjs [jeu]`, `mascotte.cjs` (et `IMAGE=1`), `peinte.cjs` (les six créatures), `anime.cjs` (leurs mouvements, image par image), `fenetres.cjs`, `musique.cjs [1|2]`, `persos.cjs`, `stats.cjs`
- `verif.cjs [ecrans|jeux|fenetres|reseau] [jour|nuit]` : accessibilité (axe-core), débordements, hors connexion, liens, versions · `fluide.cjs` : processeur ralenti quatre fois
- `bande.js` : une bande de quatre au milieu de sa semaine, à poser avant la page ; `photo.js` : une fausse photo.
Outils : `images.cjs` (images fixes, icône, image de partage), `musiques.cjs` (les quatre morceaux).

## La version d'essai
`../outils/essai/` fabrique le même site avec trois amis joués par l'ordinateur (bouton jaune « Essai »), pour qu'Adrien juge une version sans rien mettre en ligne : `node construire.cjs <dossier>`, puis `node verif.cjs <dossier> <arrivee|duel|sortie|mot|seul|tailles>`, et le dossier part en page privée claude.ai (à mettre à jour, pas à recréer). Ce cadre refuse : liaison WebRTC, service worker, partage, `confirm()`, fichiers `.task` (le modèle de la caméra y voyage en JSON). La caméra demande une autorisation puis recharge la page ; dans l'appli mobile Claude, elle est refusée et on compte en touchant l'écran.

**Jamais vérifié : un vrai téléphone, une vraie carte graphique, le serveur 0.peerjs.com** (bloqué ici ; remplacé par un serveur local dans les essais).

## Décisions à ne pas défaire
- Bras et jambes toujours de longueur normale ; la créature bouge tout le temps et parle peu ; elle ne cache jamais ce qu'on fait.
- Pas de « pote », pas de « machin » ; tutoiement ; on n'accorde pas au genre ; textes courts, un peu d'humour, jamais d'humiliation.
- La vidéo ne porte que le compteur, en haut à droite. La musique choisie part dans la vidéo.
- Accessibilité : texte en encre sur le corail (le crème n'y est pas lisible) ; tout marche au clavier et avec « réduire les animations ».
- Pas d'emojis comme icônes, pas de `backdrop-filter` (Chromebook), rien de chargé depuis un autre site.
- Pas de publicité, pas de boutique pour l'instant.

## Histoire
- 22/12 : v1 à v4, « Défi Pompes à deux » : comptage à la caméra, vidéo, liaison, plusieurs amis, clé de récupération, classement, duel, mascotte.
- 22/12 au soir : « La récré », nouveau design ; bocal, bulletin, jeux de cour, Pouce, petit mot, invitation par lien.
- 23/12 : le site devient « la bande » : séances, sorties, photos, aide, nouvel accueil, nouvelles créatures et leurs évolutions.
- 23/12 : il ne reste que Pandodo, avec quatre pelages ; icône et image de partage refaites avec lui.
- 23/12 au soir : les six persos de la planche de monsieur, animés sur leurs quatre pattes, avec quatre couleurs chacun.
