# Le socle : ce qui est déjà fait, et comment s'en servir

## Sommaire
1. Les fichiers, et qui on modifie
2. Écrire `contenu.js`
3. Le dessin qui avance
4. Une page à soi, un site sans parcours
5. Les composants prêts
6. Les outils prêts
7. Régler l'allure
8. Améliorer le socle

## 1. Les fichiers, et qui on modifie
| Fichier | Rôle | On le modifie ? |
|---|---|---|
| `contenu.js` | tous les textes, les questions, les étapes, la liste | **toujours**, on réécrit l'exemple |
| `dessin.js` | le dessin du haut, qui gagne un élément à chaque étape | **toujours** |
| `theme.css` | couleurs, polices, arrondis, ombres, tailles | oui, d'après la référence |
| `propre.css` | ce qui n'existe que dans ce site | au besoin |
| `pictos.js` | fabriqué par `pictos.mjs` | jamais à la main |
| `style.css`, `outils.js`, `app.js`, `graphes.js` | le socle | non : une amélioration utile à tous va dans le skill |
| `composants.html`, `tests/` | galerie et essais | ne partent pas en ligne |

Changer `VERSION` dans `sw.js` à chaque mise en ligne. Un fichier ajouté au site s'ajoute aussi à la liste `FICHIERS` de `sw.js` et à `index.html`.

## 2. Écrire `contenu.js`
Le fichier livré est un exemple complet et commenté (organiser un pique-nique). Le réécrire de haut en bas, dans cet ordre :

- **`accueil`** : `titre` (la promesse, avec `<b>` sur ce qui compte), `texte` (une phrase), `bouton`, `rassure` (trois faits vrais), `comment` (trois lignes).
- **`questions`** : seulement celles dont la réponse change la suite. Quatre à six au plus. `choix` : `[valeur, titre, précision, pictogramme, teinte]`. Options : `grille` (deux par deux, dès quatre réponses courtes), `plusieurs`, `si: r => …`, `type: 'date' | 'texte' | 'nombre'`, `passe: 'Je ne sais pas encore'`.
- **`etapes`** : dans l'ordre où il faut les faire. `titre` : un verbe et un objet. `pourquoi` : ce qu'on y gagne. `bouton` : ce qui va se passer. `gain` : ce que le dessin gagne. `actions` : une par écran.
- **une action** : `t` (quoi faire), `n` (une précision), puis au besoin `m` (un message déjà écrit, avec ses trous `{lieu}`), `l` (`[bouton, adresse]`), `va` (`[bouton, page]`), `c` (cases à cocher), `q` (une information à demander, décrite dans `champs`), `si`.
- **`champs`** : `cle: [question, exemple, type]`. Demandé une seule fois, au moment où un message en a besoin.
- **`fin`**, **`onglets`** (`[page, titre, pictogramme]`, deux ou trois au plus), **`liste`**, **`mentions`**.

Tout texte peut être une fonction des réponses : `titre: r => r.qui === 'deux' ? … : …`.
La clé `cle` nomme la mémoire du navigateur : ne plus jamais la changer une fois le site montré, les gens perdraient tout.

## 3. Le dessin qui avance
`SITE.dessin(E, tout, neuf)` rend un SVG. `E.faits[id]` dit si une étape est terminée ; `tout` demande le dessin fini (à l'arrivée) ; `neuf` est l'étape qui vient de l'être (classe `neuf` : elle apparaît en douceur). Partir d'une scène simple, vue de trois quarts, avec peu de formes et des aplats, une lumière du même côté partout. Ses couleurs se déclarent dans `propre.css`, avec `light-dark()`, pour que la nuit change aussi.
Des images fournies par la personne marchent aussi : une image par étape, posées l'une sur l'autre.
Plusieurs petits dessins (plantes, objets, badges) se déclarent aussi dans `GALERIE`, à la fin de `dessin.js` : `composants.html` les montre côte à côte, en grand et en petit, de jour et de nuit. On les règle là, tous ensemble, avant de les poser dans les pages.

## 4. Une page à soi, un site sans parcours
```js
SITE.memoire = () => ({ plantes: [] });                          // ce que le site retient, lu dans E.plantes
SITE.pages = { plantes: ['Mes plantes', () => `<div class="page"><h1 tabindex="-1">Mes plantes</h1>…</div>`] };
SITE.gestes = { arrose: id => { …; garde(); rend(); mot('C’est noté.', () => { …; garde(); rend() }) } };   // <button data-a="arrose" data-v="id">
SITE.formulaires = { plante: (donnees, valeur) => { …; garde(); ferme(); rend() } };                        // <form data-f="plante">
SITE.reglages = () => `<section>…</section>`;                    // une partie de plus dans les réglages
```
Le premier onglet est la page où l'on arrive. Sans `etapes`, il n'y a pas de parcours ; sans `questions`, le bouton de l'arrivée ouvre directement cette page ; sans `accueil` ni questions, on y entre tout de suite. Quand la première chose à faire est d'ajouter quelque chose, `accueil.geste: 'ajoute'` ouvre directement cette feuille depuis le bouton de l'arrivée : pas de page vide au premier contact. Ce qui est propre au site se vérifie dans `tests/propre.cjs`, écrit sur le modèle de `tests/parcours.cjs`.

Toujours : `esc()` autour de ce que la personne a écrit, `garde()` après chaque changement, puis `rend()`. Un geste se fait tout de suite et propose « Annuler » (`mot`) ; on ne demande confirmation (`demande`) que pour ce qui ne se rattrape pas.

## 5. Les composants prêts
Ouvrir `composants.html` : chacun y est, avec son HTML à copier. Boutons (`.fort`, `.second`, `.lien`), pictogrammes (`pic(nom, teinte)`, `P(nom)`), `.carte`, `.note`, réponses (`.option`, `.grille`, `.puces`), listes (`.liste`, `.ligne`, `.coche`, `.range`, `.repli`), images (`.tuiles`, deux par rang ; `.tuiles.petites`, trois ; `.pastille` posée dessus), formulaires (`.champ`, `.deux` pour deux champs côte à côte, `.bascule`, `.ajout`, `segments(nom, choix, pris)` pour deux à quatre réponses courtes, `compteur(nom, n, { min, max, pas })` pour − et +), avancée (`.jauge`, `.points`, `.voie`), feuille (`feuille(titre, corps)` ; `.boutons.colle` garde le gros bouton visible quand elle est longue), message prêt (`.message`), chiffres (`.chiffres`), graphiques (`GRAPHE.barres`, `courbe`, `anneau`, `mois`), écran vide (`.vide`), bande à faire glisser (`.bande`).

`graphes.js` est facultatif : l'ajouter à `index.html` après `outils.js`, et à `sw.js`.

## 6. Les outils prêts (`outils.js`)
`DATE` (`auj`, `lis`, `ecris`, `plus`, `ecart`, `belle`, `dit` : « demain », « il y a 3 jours »), `s_(3, 'étape')` pour les pluriels, `typo()` (espaces insécables ; appliqué tout seul), `copie`, `envoie` (partage du téléphone, sinon copie), `telecharge`, `fete` (confettis, une fois), `tient` (garder le doigt appuyé), `CALME` (la personne veut moins de mouvement), `PRIVEE` (page claude.ai).

Dans un texte, un trait d'union reçoit un caractère invisible pour ne pas se couper : dans un essai, chercher plutôt un sélecteur (`[data-a=…]`) qu'un texte qui contient un trait d'union.

## 7. Régler l'allure
`theme.css` seulement. Ce que `mesure.py` donne se reporte ainsi :

| Mesure du modèle | Où |
|---|---|
| couleur du gros bouton, fond, dégradé du haut, texte | `couleurs.mjs --action --fond --haut --encre` |
| arrondi des cartes, du bouton | `--r-grand`, `--r-bouton` ; `--r` pour les réponses |
| hauteur du gros bouton | `--h-bouton` |
| marge à gauche | `--marge` |
| plus grande écriture (encre) | multiplier par 1,4 : `--taille-hero`, `--taille-titre` |
| écriture courante (encre) | multiplier par 1,2 : `--taille-texte` (au moins 16 px) |
| contour, ombre ou relief | `--bord`, `--ombre`, `--relief` |

Puis `banc.cjs <site> --reglages=<site>/tests/composants.json` : la galerie, à côté du modèle.

## 8. Améliorer le socle
Quand un site demande quelque chose qui servira aux suivants : l'écrire dans `assets/socle/`, l'ajouter à `composants.html`, relancer `banc.cjs` et `tests/parcours.cjs` sur un site neuf, puis une ligne ici. Les sites déjà faits gardent leur copie : ils ne changent pas tout seuls.
