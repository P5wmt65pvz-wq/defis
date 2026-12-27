# L'allure : ce qui fait professionnel, ce qui fait « créé par une IA »

Le reproche le plus fréquent, dans tous les projets, n'était pas « c'est cassé » mais « c'est moche », « on dirait un diaporama », « on dirait des trucs créés par IA ». Ce fichier dit d'où cela venait et quoi faire à la place.

## La règle qui règle presque tout
Prendre une appli réelle et bien notée, relever ses mesures, les reporter. Le goût vient de là, pas d'une inspiration. Garder son organisation, ses proportions et son rythme ; changer ses couleurs, ses dessins et ses textes.

## Ce qui trahit une page faite trop vite
| On le voit | À la place |
|---|---|
| dégradé violet et bleu, verre dépoli partout, halos | un fond simple, une seule couleur d'action |
| un émoji comme pictogramme | un vrai jeu de pictogrammes, tous du même trait (`pictos.mjs`) |
| trois cartes identiques côte à côte, avec un titre et deux lignes vagues | une liste courte, ou rien |
| petites étiquettes en capitales au-dessus de chaque titre | le titre suffit |
| deux gros boutons à égalité | un seul plein, l'autre en texte souligné |
| la même ombre et le même arrondi sur tout | trois niveaux : fond, carte, ce qu'on touche |
| des gris neutres posés sur un fond coloré | des gris teintés (`couleurs.mjs` le fait) |
| la police par défaut | une police de titre qui a du caractère, une de texte très lisible |
| tout est centré | texte à gauche ; on ne centre qu'une phrase courte seule sur l'écran |
| des chiffres inventés, des avis inventés | des faits vrais, ou rien |
| un personnage dessiné avec trois ronds | une image fournie, ou pas de personnage |
| chaque bloc apparaît en glissant au défilement | rien ne bouge sans raison |

## Les réglages qui marchent
- **Tailles** : peu, et franchement différentes. Promesse 32 à 40, titre 26 à 34, texte 16 à 17, précision 14 à 15. Rien sous 13.
- **Espaces** : 4, 8, 12, 16, 24, 32. Ce qui va ensemble est proche ; ce qui est différent est loin.
- **Une couleur d'action**, réservée à ce qui se touche. Vert pour « fait », rouge pour ce qui efface ou bloque, et rien d'autre. Des teintes pâles peuvent aider à reconnaître des catégories, sur les tuiles des pictogrammes.
- **Un gros bouton de 48 à 60 px de haut**, sur toute la largeur du téléphone. Le reste fait au moins 44 px.
- **La nuit** : pas de noir pur ni de blanc pur, une couleur d'action un peu plus claire, des cartes plus claires que le fond.
- **Le mouvement** : 120 à 250 ms, part vite et finit doucement. Il répond au doigt et vient de l'endroit touché. Un moment fort (une étape terminée) mérite plus, une seule fois. Rien ne tourne en boucle.
- **Une idée dont on se souvient** : un dessin qui avance avec la personne, un personnage fourni qui réagit au toucher, un objet qui se remplit. Une seule, soignée ; le reste est sobre.

## Avant de dire que c'est beau
Mettre les deux images côte à côte (`mesure.py modèle nôtre`) et répondre par écrit :
1. Lequel des deux a l'air d'une vraie appli ? Pourquoi, en un mot précis (tailles, vide, couleur, dessin) ?
2. Combien de lignes de texte de plus que lui avons-nous ? Les enlever.
3. Que regarde-t-on en premier ? Est-ce ce qu'il faut toucher ?
4. Si on retirait notre nom, reconnaîtrait-on ce site parmi dix autres ?

Corriger jusqu'à ce que la première réponse soit « on hésite ».
