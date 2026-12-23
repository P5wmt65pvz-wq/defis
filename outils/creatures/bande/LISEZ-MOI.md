# La bande : cinq persos mélangés (23/12), essai privé, pas encore sur le site

Ratonnerre, Grenobulle, Hamstournesol, Narvanille, Teckroissant. Aucune image : tout est dessiné par le code, à l'encre.

- `encre.js` : la main commune (trait irrégulier, aplats, yeux, bouches, bras) ; un fichier par perso (dessin, repos, quatre coloris nommés avec leur rang)
- `gestes.js` : trois gestes communs (saut, rire, dodo) et deux propres à chacun ; un toucher = un seul geste, avec une cause et une fin
- `vie.js` : ressorts, gravité, bords invisibles, doigt, téléphone penché ou secoué, choix du perso et du coloris
- Bords : la silhouette est relevée sur le vrai dessin (64 directions), pas sur une boîte approximative
- Capteurs : on écoute d'abord ; le bouton « Activer le mouvement » n'apparaît que si le navigateur attend une autorisation (iPhone). Il faut HTTPS
- `python3 assemble.py` → `index.html` (un seul fichier)
- Contrôles : `gestes.cjs` (gestes, capteurs, bords), `pixels.cjs` (rien ne dépasse de l'écran), `planche.cjs`, `vue.cjs`

Pas encore essayé sur un vrai téléphone.
