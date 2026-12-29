---
name: faire-un-site
description: Construire un site ou une appli web complète, vite et bien, sans repartir de zéro. À utiliser dès qu'on demande un nouveau site, une appli, une page, une maquette, une refonte ou « un rendu à montrer », même si la demande tient en une phrase dictée, et avant d'ajouter un écran important à un site existant. Donne l'ordre de travail qui a marché (une vraie référence mesurée, un premier écran comparé au modèle, puis le reste), une appli de départ qui fonctionne déjà, des couleurs, polices, pictogrammes et composants prêts, et dit quand appeler les skills copier-une-reference, lire-les-avis, ecran-evident et verifier-et-livrer.
---

# Faire un site

Cette méthode vient du bilan de tous les projets précédents (`references/bilan.md`). Deux constats la résument :

- **Ce qui a plu partait d'une référence réelle, mesurée puis reproduite.** Ce qui a été jeté, environ un quart du travail, partait d'une page blanche ou d'une idée « à ma façon ».
- **Le temps partait dans les mêmes outils, refaits à chaque fois** : 212 programmes en cinq jours, rien que pour ouvrir un site et le photographier. Ils sont rangés ici. Ne pas les réécrire : les utiliser, et les améliorer sur place quand il leur manque quelque chose.

Un outil « qui fait un site en deux minutes » assemble des composants déjà dessinés et s'arrête aux 70 % faciles. Le socle donne ces 70 % tout de suite ; le temps gagné va aux 30 % qui font la différence : le bon modèle, des textes justes, un chemin évident, rien de cassé.

## L'ordre

### 1. Lister la demande
Les messages sont souvent dictés et contiennent plusieurs demandes. Les relire en entier, les écrire une par une dans la liste des tâches, puis dire en deux lignes ce qui va être fait. Poser une question seulement si la réponse change le travail et que personne d'autre ne peut la donner. « Quel style voulez-vous ? » n'en est pas une : c'est l'étape 2.

### 2. Prendre une référence, toujours
C'est l'étape qui change le plus la qualité, et celle qu'on est tenté de sauter.

- Une image, une vidéo ou un site est donné : c'est le cahier des charges. Skill **copier-une-reference**.
- Rien n'est donné : en trouver une. Skill **lire-les-avis** : `avis.py cherche`, puis `avis.py fiche … --captures`. Choisir une appli très bien notée qui règle **le même genre de problème**, même dans un autre domaine (guider des démarches, tenir une habitude, apprendre). Dire en une ligne laquelle, et pourquoi.
- Lancer la lecture des avis en tâche de fond pendant qu'on commence : ce que les gens reprochent au modèle est ce que notre site fera mieux.

Une seule référence pour l'organisation, une seule pour l'allure (souvent la même). En mélanger cinq donne un site sans caractère.

### 3. Relever les mesures
Trois à cinq écrans types : couleurs, tailles, marges, arrondis, nombre de lignes de texte, hauteur des boutons (`mesure.py`). La liste complète des fonctions. Les mouvements qui comptent. Cinq minutes ici évitent dix allers-retours « ce n'est pas tout à fait ça ».

### 4. Monter le site de départ
```bash
node .claude/skills/faire-un-site/scripts/nouveau.mjs <dossier> --nom="…" --action="#…" --haut="#…" --encre="#…" --titre="…" --texte="…" --allure=doux --picto=…
```
En quelques secondes, une appli complète marche déjà : arrivée, questions, parcours, étape guidée, liste, réglages, mode sombre, hors connexion, sauvegarde. Il reste son contenu, son dessin et ses mesures. Créée, essayée et contrôlée à quatre tailles : une minute, mesurée. Le dossier peut être n'importe où.

- Couleurs et polices : celles de la référence, ou leurs plus proches voisines libres. `couleurs.mjs` calcule toutes les autres et vérifie qu'elles se lisent. Pour la police, ne pas choisir de mémoire : `polices.mjs --compare="Figtree,Albert Sans,Nunito" --modele=<capture> --zone=x,y,l,h --phrase="les mots de la zone"` les écrit toutes sous le morceau du modèle.
- Régler ensuite les arrondis, tailles, ombres et marges dans `theme.css`, en regardant la galerie `composants.html` **à côté** de la référence. Lire `references/allure.md` avant de toucher à l'allure.

### 5. Un seul écran, fini, puis le montrer
Commencer par l'écran le plus important, avec ses vrais textes, jamais du remplissage. Le comparer au modèle (`mesure.py modèle nôtre`), corriger, puis envoyer l'image à la personne avec une ligne : « Voici la direction, je continue. » Continuer sans attendre. Un mauvais départ se voit ici en une image, et non après trois heures de travail.

### 6. Le reste
Les textes et l'ordre des étapes vont dans `contenu.js`, le dessin qui avance dans `dessin.js`, le propre au site dans `propre.css`. Le skill **ecran-evident** dit comment écrire chaque écran et chaque phrase. `references/socle.md` donne le format complet et la liste des composants : regarder s'il existe avant d'en dessiner un.

### 7. Contrôler et livrer
Skill **verifier-et-livrer** : le banc, l'essai du parcours, la page privée, le compte rendu. Ne jamais annoncer « c'est fini » avant.

## Aller vite sans bâcler
- **En même temps tout ce qui est indépendant** : lecture des avis, découpage d'une vidéo, essais. Quatre programmes lourds au plus.
- **Une planche au lieu de trente images.** Regarder une capture seule uniquement quand la planche montre un doute.
- **Demander toutes les autorisations d'un coup**, au début : adresses web, dossiers, accès. Les attendre une par une a coûté plus de quatre heures sur un seul projet.
- **Enregistrer dans le dépôt à chaque étape qui marche.** Une session peut s'arrêter à tout moment.
- **Rien de nouveau à écrire pour ouvrir une page ou la photographier** : une ligne dans `tests/banc.json`. Un contrôle qui manque s'ajoute au banc, pas à côté.
- **La direction d'abord, les finitions ensuite.** Une animation soignée sur un écran refusé est du temps perdu.
- **Deux échecs de suite de la même façon : changer de méthode**, et le dire en une ligne.
- **Pas de tableau de bord, de mode avancé ni d'option « au cas où ».** Ce qui n'est pas demandé et ne sert pas le problème principal coûte trois fois : à écrire, à essayer, à comprendre.

## Ce qu'on sait mal faire : le dire tout de suite
Mieux vaut une phrase le premier jour que trois versions refusées.

- **Des personnages dessinés par du code.** Refusés à chaque essai. Prendre une image fournie par la personne (ou libre de droits) et l'animer. Objets, plantes, maisons et décors simples : oui.
- **Un modèle 3D à partir d'une photo.** Non plus.
- **De vrais comptes, une synchronisation entre appareils, des rappels qui sonnent, un paiement** : il faut un serveur. Le dire avant de commencer, avec ce que cela implique (`references/boite-a-outils.md`).
- **Images, voix et musiques générées** : elles coûtent des crédits. Demander d'abord.

## Sur un site qui existe déjà
1. Lire ses notes. Ne changer que ce qui est demandé, ne pas retoucher ce qui est validé.
2. Photographier avant : `banc.cjs <site> --sortie=avant`. S'il n'a pas de `tests/banc.json`, l'écrire d'abord : il servira à chaque passage suivant.
3. Modifier, puis `banc.cjs <site> --sortie=apres --avant=avant` : seuls les écrans qui ont changé s'affichent. Un écran inattendu dans la liste est une casse.

## Références
- `references/socle.md` : fichiers, format de `contenu.js`, composants, écrire une page de plus. À lire avant l'étape 6.
- `references/allure.md` : ce qui fait professionnel, ce qui fait « créé par une IA ». À lire avant l'étape 4.
- `references/personnages.md` : rendre un petit personnage mignon et pas malaisant, mesures et règles. À lire avant d'en animer un.
- `references/boite-a-outils.md` : bibliothèques libres vérifiées, ce qu'un site sans serveur peut et ne peut pas faire. À lire quand une idée sort du socle.
- `references/bilan.md` : ce qui a marché, ce qui a raté, où est passé le temps. À compléter à la fin de chaque projet : c'est ainsi que la méthode s'améliore.
