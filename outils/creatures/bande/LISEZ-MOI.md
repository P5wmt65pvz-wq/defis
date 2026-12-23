# La bande : cinq persos mélangés (23/12), essai privé, pas encore sur le site

Ratonnerre, Grenobulle, Hamstournesol, Narvanille, Teckroissant. Aucune image : tout est dessiné par le code, à l'encre.

- `encre.js` : la main commune (trait irrégulier, aplats, yeux, bouches, bras) ; un fichier par perso (dessin, repos, quatre coloris nommés avec leur rang)
- `gestes.js` : trois gestes communs (saut, rire, dodo) et deux propres à chacun ; un toucher = un seul geste, avec une cause et une fin
- `vie.js` : ressorts, gravité, bords invisibles, doigt, téléphone penché ou secoué, choix du perso et du coloris
- Bords : la silhouette est relevée sur le vrai dessin (64 directions), pas sur une boîte approximative
- Capteurs : on écoute d'abord ; le bouton « Activer le mouvement » n'apparaît que si le navigateur attend une autorisation (iPhone). Il faut HTTPS
- `python3 assemble.py` → `index.html` (un seul fichier)
- Contrôles : `gestes.cjs` (gestes, capteurs, bords), `pixels.cjs` (rien ne dépasse de l'écran), `planche.cjs`, `vue.cjs`

## Version 2 des quatre compagnons (23/12)

Retour sur la version 1 : « Tu t'étais appliqué pour le raton mais les autres sont immonde ». Ratonnerre n'a pas bougé ; les quatre autres sont redessinés selon ce qui le rend réussi : une tête distincte du corps, un masque sombre autour du regard, un bas de visage clair avec un liseré, un sourire en coin, les pattes tenues devant, et l'objet qui change la silhouette.

- Grenobulle : collerette et toupet de mousse, chapelet de bulles à la place de la queue
- Hamstournesol : crinière de pétales, le visage est le cœur de la fleur
- Narvanille : glaçage qui coule, cerise, corne en gaufrette, queue relevée
- Teckroissant : corps et queue en croissant, vraies oreilles de teckel
- `cote.cjs <image> <ids>` : plusieurs persos côte à côte à la même échelle, à regarder avant de dire qu'un dessin est fini

Pas encore essayé sur un vrai téléphone.
