---
name: copier-une-reference
description: Reproduire fidèlement un modèle (vidéo, capture, site, appli) au lieu de l'imiter de mémoire. À utiliser dès qu'une image, une vidéo, un lien ou un nom d'appli est donné comme exemple (« va voir la vidéo », « fais comme », « inspire-toi de », « copie tout », « pompe les fonctionnalités », « regarde sur le Drive »), et chaque fois qu'un rendu est jugé moche ou pas ressemblant. Regarder la vidéo en entier grâce à des planches minutées, relever couleurs, tailles, textes et animations en chiffres, lister toutes les fonctions, puis comparer notre écran au modèle côte à côte.
---

# Copier une référence

Ce qui est envoyé en exemple est un cahier des charges, pas une ambiance. Le reproche entendu le plus souvent venait d'un modèle regardé trop vite : « tu copies tout », « tu avais oublié », « ce n'est pas du tout ça ». Regarder tout, mesurer, écrire, puis seulement construire.

## 1. Le récupérer
- **Google Drive, partagé par lien** : `images_video.py <lien> <dossier>` le télécharge. Pour une image : `curl -sL -A text-reader/1.0 -o image.png "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`.
- **Une appli** : skill **lire-les-avis**, `avis.py fiche <id> --captures=<dossier>` donne ses captures officielles en grand, `avis.py versions <id>` tout ce que ses mises à jour ont ajouté.
- **Un site** : `node .claude/skills/verifier-et-livrer/scripts/banc.cjs https://… --images --tailles=safari`. S'il est refusé par le réseau de la session, demander l'accès une seule fois, avec toutes les adresses utiles, et avancer sur le reste en attendant.

## 2. Regarder tout
```bash
S=.claude/skills/copier-une-reference/scripts
python3 $S/images_video.py <vidéo> <dossier neuf>                       # une image par écran, sur des planches minutées
python3 $S/images_video.py <vidéo> <dossier neuf> --de=26 --a=29 --tout  # une animation, image par image, avec son allure
```
Une vidéo de treize minutes donne une vingtaine de planches en trois minutes : lancer en tâche de fond. **Lire toutes les planches, dans l'ordre**, y compris la fin : c'est souvent là que sont les écrans les plus travaillés. Ouvrir l'image en grand (`img/`) dès qu'un texte ou un détail compte. Si la vidéo a du son, dire qu'il n'a pas été écouté.

## 3. Écrire le relevé
Copier `assets/releve.md` dans le dossier du site et le remplir pendant qu'on regarde, pas après. Il contient :
- **les écrans**, dans l'ordre : ce qu'on y fait, ce qu'on y voit en premier, ce que dit le bouton ;
- **toutes les fonctions**, une par ligne, même les petites, avec une case « repris / adapté / pas repris, parce que… ». C'est cette liste qu'on relit à la fin. Une vidéo n'en montre qu'une partie : y ajouter l'historique des versions, les réglages, et pour un site le menu, `sitemap.xml`, l'aide, les prix et les nouveautés ;
- **ce qu'aucune image ne montre** : le premier lancement, une page vide, le retour après une absence, la fin du chemin, une autorisation refusée, sans réseau ;
- **les mesures** de trois à cinq écrans types ;
- **les mouvements** : ce qui déclenche, ce qui bouge, combien de temps, quelle allure.

```bash
python3 $S/mesure.py <capture>            # couleurs, blocs, arrondis, écriture, et une image quadrillée à lire
python3 $S/mesure.py <affiche> --ecran    # une affiche de boutique : l'écran du téléphone dessiné dedans est trouvé et découpé tout seul
```

## 4. Choisir ce qu'on reprend
| On reprend | On adapte | On ne prend jamais |
|---|---|---|
| l'organisation, l'ordre des écrans, les proportions, le nombre de lignes, le rythme, les fonctions | couleurs, dessins, noms, textes, avec l'univers de la personne | la marque, le logo, les images, les sons, les textes, les personnages ; les faux compteurs, les fausses remises, les avis inventés |

- « Copie tout, mais garde notre style » veut dire : leurs fonctions et leur organisation, nos dessins et nos couleurs. Si un univers existe déjà, il l'emporte sur l'apparence du modèle.
- Ce que les avis reprochent au modèle, on le corrige : c'est notre raison d'exister. Une fonction payante chez lui peut être gratuite chez nous.
- Une image d'une autre appli ne part pas non plus vers un générateur d'images.
- Les noms, photos, pseudos et coordonnées visibles dans une vidéo ne se notent pas et ne se répètent pas.

## 5. Construire un écran, puis comparer
```bash
python3 $S/mesure.py <modèle> <notre écran> [--ecran] --sortie=cote-a-cote.png
```
Regarder l'image, puis le tableau des écarts. Les écarts habituels, dans l'ordre où ils se voient :
1. **Trop de texte.** Compter les lignes du modèle et s'y tenir.
2. **Pas assez de vide**, ou des marges différentes d'un bloc à l'autre.
3. **Des titres trop petits**, un bouton trop mince.
4. **Trop de couleurs vives.** Souvent, une seule chez le modèle.
5. **Un dessin plus pauvre.** Mieux vaut un dessin de moins, mais soigné.

Corriger et recommencer jusqu'à ce qu'on hésite entre les deux. Ce n'est qu'après qu'on fait les autres écrans.

## 6. Finir par la liste
Reprendre le relevé ligne par ligne, devant le site qui tourne. **Chaque ligne reprise a son essai qui clique**, et son nom est écrit dans le relevé : une case cochée de mémoire ne prouve rien. Pour ce qu'un site ne sait pas faire, prendre ce qui le remplace (`faire-un-site/references/boite-a-outils.md`). Dire à la personne ce qui n'a pas été repris et pourquoi, en une phrase chacun. Ce qui manque et qu'on ne dit pas est ce qui déçoit le plus.
