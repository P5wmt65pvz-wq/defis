# NOM

En une phrase : quel problème, pour qui.

## La référence
Le site ou l'appli dont on reprend l'organisation, avec son lien et la date. Ce qu'on a repris (mesures), ce que ses avis lui reprochent et qu'on a corrigé.

## Les fichiers
- `contenu.js` : tous les textes, les questions, les étapes. C'est ici qu'on travaille.
- `dessin.js` et `propre.css` : le dessin qui avance avec la personne.
- `theme.css` : l'allure (couleurs calculées par `couleurs.mjs`, arrondis, ombres, polices).
- `style.css`, `outils.js`, `app.js`, `graphes.js` : le socle, le même pour tous les sites. Ne pas les modifier pour un besoin propre à ce site.
- `composants.html` : la galerie, pour régler l'allure. Elle ne part pas en ligne, comme `tests/` et ce fichier.

## Données
Tout reste dans le navigateur, sous la clé `CLE`. Ne jamais la renommer.

## Essais
`tests/banc.json` (captures et contrôles, avec le robot) et `tests/parcours.cjs` (le chemin complet, la sauvegarde, les réglages).

## Décisions
La date, ce qui a été décidé, et les mots exacts de la personne qui a demandé.
