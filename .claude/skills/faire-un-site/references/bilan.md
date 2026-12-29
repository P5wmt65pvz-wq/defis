# Bilan : ce qui a marché, ce qui a raté, où est passé le temps

Écrit le 27/12/2026. Sources : l'historique des dépôts, leurs journaux et leurs notes, et la transcription complète du projet le plus long (cinq jours). Les conversations plus anciennes n'ont pas été relues mot à mot : pour elles, on s'appuie sur ce qui avait été noté.

## Où est passé le temps, sur le projet le plus long
| | heures |
|---|---|
| Durée totale, du premier au dernier message | 108 |
| dont attente d'une réponse | environ 50 |
| dont arrêts (limites d'usage, machine relancée, nuits) | environ 32 |
| **dont travail réel** | **environ 26** |

Dans ces 26 heures :
- 17,4 heures à écrire et à réfléchir, 8,4 heures à attendre des programmes (5 895 lancements) : essais 3,8 h, captures et mesures 3,1 h, vidéos 1,4 h.
- **environ 7 heures de travail jeté** (estimation) : figurines en 3D, personnages dessinés par du code, une appli complète refusée le jour même, neuf versions d'un même site avant la bonne.
- **212 programmes écrits juste pour ouvrir un site et le photographier**, soit 8 649 lignes, plus 104 pour assembler les images. Aucun n'avait été rangé.
- plus de 4 heures d'attente d'autorisations demandées une par une.

Un outil qui génère un site en deux minutes part de composants déjà dessinés et ne vérifie presque rien. Notre lenteur ne venait pas de la qualité : elle venait d'un départ de zéro à chaque fois, et d'une direction choisie trop tard.

## Ce qui a marché, et pourquoi
Dans tous les cas, une référence réelle, regardée en entier, mesurée, puis reproduite.

| Projet | Le modèle | Ce qui a fait la différence |
|---|---|---|
| Animations d'un enregistreur de cours | des vidéos fournies | relevé seconde par seconde : formes, tailles, temps, couleurs |
| Une suite d'outils, second design | un style connu, étudié | quelques jetons communs, appliqués à toutes les pages |
| Un guide photo | des composants professionnels | mise en page refaite avec des pièces éprouvées |
| Une appli mobile | une appli reconnue du même domaine | son organisation reprise écran par écran |
| Un site de révisions | une appli qui règle un seul problème | un seul geste au départ, le reste vient à la personne |
| Une appli de démarches, version 10 | un site très complet et des captures d'applis bien notées | après neuf versions « à ma façon », la dixième, d'après modèle, a été la bonne |
| Une appli d'habitudes | une appli en vidéo, son site, 1 495 avis | toutes ses fonctions, moins ce que les avis lui reprochent |

Ce qui a aussi payé, à chaque fois :
- **mesurer au lieu de juger à l'œil** : couleurs, tailles, durées, images par seconde ;
- **écrire l'essai du parcours complet dès le début** : il a trouvé des dizaines de défauts avant la personne ;
- **lâcher le robot pressé sur un site qu'on croit fini** : quatre vrais défauts trouvés en une minute dans un site déjà contrôlé douze fois ;
- **séparer les textes du code** : réécrire 335 phrases sans toucher à l'appli ;
- **regarder des planches** à plusieurs tailles, de jour et de nuit ;
- **mettre le modèle et notre écran côte à côte** avant de montrer ;
- **lire l'historique des versions du modèle** : il a donné six fonctions que deux relevés et une vidéo de treize minutes n'avaient pas montrées ;
- **partir des avis d'utilisateurs** : ils disent ce qui compte vraiment, et rarement ce qu'on imaginait ;
- **appliquer nos propres règles à nos textes** : une charte de dix lignes, et un essai qui refuse les tournures bannies.

## Ce qui a raté, et la règle qu'on en tire
| Ce qui s'est passé | La règle |
|---|---|
| Partir d'une page blanche | une référence d'abord, toujours |
| Construire une version entière avant de montrer | un écran, comparé, montré, puis le reste |
| Dessiner des personnages par du code | demander ou choisir une image, l'animer |
| Une 3D maison à partir de photos | dire tout de suite que non |
| Tout montrer d'un coup | un écran, une action ; le reste apparaît quand il sert |
| Un questionnaire, puis plus rien d'évident | après la dernière réponse : la première étape, avec son bouton |
| Des textes qui sonnent faux, ou trop familiers | la charte (`ecran-evident/references/textes.md`), lue à voix haute |
| Un rappel sous forme de fichier à enregistrer | si la solution est bizarre à expliquer, elle est mauvaise |
| Un personnage qui bouge sans arrêt | l'animation répond à un geste, elle n'occupe pas l'écran |
| « Toutes les fonctions sont là », dit d'après une vidéo et des captures | l'historique des versions, ligne par ligne, et un essai qui clique pour chacune |
| Un rappel qui sonnait encore pendant une pause et après la fin | écrire d'abord quand un message doit se taire, puis ce qu'il dit |
| À la fin du chemin, quatre boutons semblables | « Et maintenant ? », deux suites, chacune dit ce qu'on garde |
| Un site lourd sur un ordinateur modeste | essayer processeur ralenti ; aucune image au-delà de 50 ms |
| « 0 problème » annoncé, trois défauts visibles sur la planche à 320 px | regarder les planches, puis apprendre au banc chaque défaut vu |
| Le gros titre rogné par le dessin placé dessous, sur les iPhone courants, depuis des jours | la planche `safari` se regarde en premier, et le banc mesure la part du titre qu'on voit vraiment |
| Des prénoms coupés, un score écrit dessus, seulement avec un prénom long | un prénom de douze lettres dans les données d'essai |
| Des essais à lancer chacun à sa façon, donc plus relancés | une seule commande pour tous, sans serveur à ouvrir |
| Un essai vert la veille, raté le lendemain sans rien changer | l'horloge des essais est arrêtée ; et on les lance exprès à d'autres dates (`JOUR=2027-03-28`) |
| Neuf défauts dans des feuilles jamais photographiées, sur un site contrôlé des dizaines de fois | le banc passe sur toutes les feuilles, pas seulement sur les pages |
| Des outils rangés sur une branche jamais fusionnée | un outil qu'on ne trouve pas n'existe pas : sur la branche principale, avec un nom clair |
| « Des textes les uns dans les autres », sur un site contrôlé | le banc cherche les superpositions, sur chaque écran et pendant les animations |
| Un bonhomme d'exercice « incompréhensible » (silhouette calculée) | un corps libre en trois dimensions, filmé d'avance dans Blender, et le mot juste au même instant |
| Des bruitages « à chier » (sons calculés) | de vrais enregistrements CC0, courts, montés en un seul fichier ; ne pas dire qu'ils sont bons sans oreille humaine |
| Un personnage dont on refait toute l'animation alors que seuls quelques gestes gênaient (28 et 29/12/2026). Déformé avec beaucoup de gestes : « abominable ». Remplacé par huit poses fixes : « on dirait qu'il est mort, il était bien avant » | garder le personnage qui plaît, enlever un par un les gestes bizarres, n'en laisser que trois simples (oui, tête penchée, petits bonds). « Ne cherche pas à vouloir en faire trop. » Une remarque sur un détail n'autorise pas à refaire l'ensemble ; une image fixe, même belle, perd la respiration et le regard |
| Les couleurs qui changent seules selon l'heure : l'utilisateur, qui regarde la nuit, croit qu'on a tout repeint en violet | une seule palette à toute heure ; sinon, le dire à l'écran et laisser choisir |
| Des bruitages tirés de bruits d'objets, refusés deux fois (« à chier », « c'est nul ») | de vrais instruments accordés dans une même gamme, une note qui monte à chaque réussite (29/12/2026 : « les sons me plaisent »). La fabrique `outils/tiens-bon/sons.py` se réutilise |
| Un personnage « bof », flou et saccadé au bout de 8 secondes, jamais vu sur les captures | filmer chaque geste image par image, et mesurer dans la durée la taille de la toile et les images par seconde ; un garde-fou de vitesse ne compte jamais les images espacées exprès |
| « Sa tête se décolle », corrigé au repos, encore visible quand on le soulève (29/12/2026) : les photos de la prise en main avaient été regardées trop petites | un défaut signalé se cherche dans toutes les situations (repos, gestes, saisi, soulevé, secoué, lâché), chaque image vue à 400 px au moins |
| « Ils sautent, on dirait qu'ils sont contents, c'est bizarre » (29/12/2026) : des bonds et un grand sourire dès l'ouverture, sans raison | mesurer la référence (13 créatures : pieds posés, visage neutre) avant de régler ; filmer la première ouverture écran par écran ; voir `personnages.md` |
| Une déchirure de paquet : « c'est quoi ? un trait » | un geste physique se montre en entier : la matière s'enroule, laisse un bord, tombe |
| Une carte inclinée qui traverse celle de derrière | chaque objet en relief a son propre plan ; la pile derrière reste à plat |

## À compléter à chaque projet
Une ligne dans chaque tableau suffit : ce qui a plu, ce qui a été refusé (avec les mots exacts), le temps par étape. Rien de personnel ici : ni nom, ni chiffre privé.

| Projet | Du départ au premier écran montré | Jusqu'à la version complète | Refusé ou refait |
|---|---|---|---|
| Un petit site d'arrosage de plantes, pour essayer ces skills | 5 min 44 s | 12 min 6 s, essais compris | trois défauts à 320 px, corrigés ensuite |
| Un défi de pompes à deux (caméra, envoi chiffré, graphiques) | non mesuré | non mesuré | un compteur vert aux essais mais bloqué sur de vraies images : ses essais ne lui montraient que des angles parfaits. **Toute lecture par la caméra s'essaie avec un film passé en fausse caméra** (`outils/pompes365/essais/film.py`). Première version jugée trop chargée : **pour « un truc simple », montrer d'abord une seule chose par écran, sans graphiques** |

Comment lire cette ligne : deux pages et quatre feuilles, huit plantes dessinées, un modèle choisi parmi les applis les mieux notées, 4 335 avis lus. Le modèle et les avis venaient d'être téléchargés, et la session qui l'a monté est celle qui a écrit ces skills. C'est la preuve que le départ ne prend plus des jours, pas la promesse d'une grande appli en douze minutes : le dessin, les textes justes et les vraies informations à vérifier gardent leur durée.
