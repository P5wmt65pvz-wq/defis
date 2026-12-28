---
name: verifier-et-livrer
description: Contrôler un site avant de dire qu'il est prêt, puis le montrer. À utiliser avant tout « c'est fini », avant d'envoyer un lien ou une image à la personne, avant et après chaque modification d'un site existant (pour voir ce qui a bougé), pour photographier un site à plusieurs tailles, de jour et de nuit, chercher les textes coupés, les contrastes trop faibles, les boutons cachés, mesurer la vitesse, préparer une page privée claude.ai ou rendre compte. Un seul outil, réglé par un petit fichier, remplace tous les programmes de capture écrits à la main.
---

# Vérifier et livrer

Deux règles, apprises à force de les oublier :
- **« C'est prêt » se dit après avoir regardé**, jamais après avoir écrit. Un contrôle qui dit « bon » ne remplace pas les yeux : il dit que rien ne dépasse, pas que c'est beau.
- **Ne pas écrire de nouveau programme pour ouvrir une page.** Tout passe par le banc. S'il lui manque un contrôle, l'ajouter dedans, puis relancer `essai-du-banc.cjs`.

## 1. Le banc
```bash
B=.claude/skills/verifier-et-livrer/scripts
node $B/banc.cjs <site> --sortie=<dossier>                    # quatre tailles, jour et nuit
node $B/banc.cjs <site> --tailles=safari --lumiere=jour        # pendant qu'on travaille : quelques secondes
node $B/banc.cjs <site> --seul=accueil,réglages                # seulement ces écrans
node $B/banc.cjs <site> --sortie=apres --avant=avant           # ce qui a changé, et rien d'autre
node $B/banc.cjs <site> --fluide                               # vitesse, processeur ralenti quatre fois
node $B/banc.cjs <site> --anime                                # cherche aussi les textes qui se croisent pendant les animations
node $B/banc.cjs <site> --film="nom d'un écran"                # l'animation qui y mène, image par image, sur une planche
```
Il se règle dans `<site>/tests/banc.json` (format complet en tête de `banc.cjs`). Un site monté sur le socle l'a déjà.

- **Le site a un chemin à suivre** : `"robot": { "fin": … }`. Le robot pressé ne lit rien ; il touche ce qui est évident, photographie tout, et doit arriver au bout. Le lâcher aussi sur un site déjà contrôlé : il y a trouvé un gros bouton caché dans les longues feuilles et une démarche qui ne menait nulle part.
- **Sinon** : une liste d'étapes, `{ "clic": "…", "ecran": "nom" }`. Dans une étape, le clic passe avant les champs à remplir.
- `"date"` arrête l'horloge et `"donnees"` remplit la mémoire : c'est ainsi qu'on voit le site au troisième mois, ou un jour d'échéance, sans attendre. Y mettre un prénom de douze lettres et un titre très long : c'est là que ça casse.
- `"geste": "reglages"` ouvre une feuille par le nom de son bouton, sans avoir à le chercher ; `"donnees": "nom d'un autre parcours"` reprend sa mémoire. Contrôler **toutes les feuilles, pas seulement les pages** : sur un site déjà contrôlé des dizaines de fois, le premier passage sur ses 43 feuilles et sous-pages, à 320 px et avec un prénom long, a trouvé neuf vrais défauts en une minute.
- `"plein": true` sur les pages qu'on fait défiler : sans lui, on ne photographie que le haut, et un défaut au milieu passe inaperçu.

Ce qu'il signale : débordement ; texte coupé, trop petit, qui sort de sa boîte ou en touche le bord, caché sous autre chose, écrit sur un autre texte ; gros titre dont un dessin mange un bout ; mot cassé au milieu ; date coupée dans son champ ; contraste trop faible ; gros bouton invisible sans défiler, en partie caché ou sur deux lignes ; zone trop petite pour un doigt ; bouton sans nom ; image absente ; apostrophe droite, émoji, `undefined`, `Invalid Date` ou `{trou}` affiché ; erreur du navigateur, appel vers un autre site.

La taille `safari` compte le plus : c'est la hauteur que Safari laisse vraiment sur un iPhone courant (390 × 664), bien moins que la hauteur de l'écran. Un bouton « visible » sur une maquette est souvent caché en vrai.

**Le moteur de Safari**, une fois avant de livrer (la plupart des iPhone l'utilisent) : `node $B/safari.cjs <site ou adresse> --sortie=<dossier> --avant=memoire.js --vues=vues.js` ouvre les écrans dans WebKit, relève les erreurs et photographie. Il a montré du premier coup une barre de défilement que Chromium cachait. Ce n'est pas un vrai iPhone : le son, les notifications et l'écran d'accueil ne s'y vérifient pas.

## 2. Regarder les planches
Les lire toutes, de jour et de nuit, **la plus petite taille d'abord** (320 px : tout ce qui est trop juste s'y voit), puis `textes.txt` d'une traite. Le banc a déjà dit « 0 problème » sur un site où trois défauts sautaient aux yeux. Répondre pour chaque écran :
1. Où appuie-t-on ? La réponse vient-elle en moins de cinq secondes ?
2. Quelque chose est-il mal aligné, trop serré, répété ?
3. À côté du modèle, lequel a l'air fini ?

Ouvrir une capture seule quand la planche laisse un doute. Corriger, puis `--avant` pour ne revoir que ce qui a bougé.

**Un défaut vu à l'œil devient un contrôle du banc**, le jour même, avec son cas dans `essai-du-banc.cjs`. Trois contrôles ajoutés ainsi ont trouvé dans la minute quatre vrais défauts sur un autre site, déjà contrôlé des dizaines de fois.

**Une fausse alerte se corrige dans le banc, elle ne se met pas de côté** : regarder la capture ; si l'écran est bon, corriger le contrôle et écrire deux cas, la situation normale où il doit se taire et la vraie panne où il doit parler. Une liste d'alertes qu'on a pris l'habitude d'ignorer finit par en cacher une vraie.

## 3. Les essais
```bash
node <site>/tests/parcours.cjs                # le chemin complet, la mémoire, l'annulation, hors connexion
node $B/essais.mjs <site>/tests               # tous les essais du dossier, quatre à la fois ; n'affiche que ce qui rate
JOUR=2027-03-28 node $B/essais.mjs <site>/tests/dates.cjs <site>/tests/parcours.cjs   # seulement ceux-là, comme si on était ce jour-là
```
Un essai long se découpe avec une ligne en tête du fichier, `essais: PARTIE=1 | PARTIE=2` : les morceaux tournent en même temps. Tout doit partir de cette seule commande, sans serveur à ouvrir ni réglage à retenir (`sert` et `sertVite` dans `telephone.cjs`) : un essai compliqué à lancer n'est plus jamais lancé.

Écrire un essai de plus pour ce qui est propre au site : un calcul, une date, un message. Trois habitudes évitent les essais qui mentent :
- attendre un texte précis (`p.voit`), jamais une durée ;
- arrêter l'horloge (`date`, dans `telephone.cjs`) : un essai vert la veille a raté le lendemain sans que rien ne change, une échéance était passée devant une autre ;
- faire rater l'essai exprès une fois, pour être sûr qu'il sait rater.

Un site qui compte des jours s'essaie aussi à d'autres dates : `JOUR=2027-03-28` devant la commande, pour les essais comme pour le banc. Prendre un lundi, un dimanche soir, une fin de mois et les deux changements d'heure (dernier dimanche de mars et d'octobre).

Essayer aussi ce qu'une vraie personne fera : fermer au milieu et revenir, ne pas venir pendant une semaine, arriver à la fin, recharger, revenir en arrière, mettre un texte très long, ne rien remplir, couper le réseau.

## 4. Montrer
Tant que la personne n'a pas donné son accord, **rien ne part en ligne**. On montre une page privée claude.ai, visible d'elle seule : lire `references/page-privee.md`.
```bash
node $B/page-privee.mjs <site> <dossier neuf> --titre="…" [--zero] [--avant=<dernier envoi>]
```
Il prépare le dossier, signale ce que la page privée bloquera, et donne la liste des fichiers changés. Après l'envoi, comparer les empreintes, puis dire « mise à jour », pas « publiée ».

Pour montrer quelques écrans dans la conversation : `banc.cjs <site> --tailles=safari --lumiere=jour --seul=arrivée,accueil --net` fait une planche nette.

Une fois l'accord donné :
- contrôler d'abord, envoyer ensuite, **une seule fois** : les offres gratuites comptent chaque envoi ;
- relancer le banc sur la vraie adresse (`banc.cjs https://…`) : l'hébergeur peut ajouter quelque chose à la page (un badge en bas, qui couvre une barre d'onglets) et servir un type de fichier autrement ;
- derrière un proxy, un envoi qui échoue avec « fetch failed » passe avec `NODE_USE_ENV_PROXY=1` ;
- ne jamais écrire dans le dépôt une commande d'envoi qui contient un jeton.

Fusionner vers la branche en ligne, publier chez un hébergeur, dépenser des crédits : à chaque fois, demander avant, en nommant l'action.

## 5. Rendre compte
Très court. Dans l'ordre :
1. ce qui a changé, du point de vue de la personne qui utilise le site ;
2. le lien ;
3. ce qui n'a pas été fait ou pas pu être essayé, en une ligne (« pas essayé sur un vrai téléphone ») ;
4. une seule question, si une décision lui revient.

Pas de liste de fichiers, pas de jargon, pas de « parfait ». Un défaut connu se dit : il sera découvert de toute façon.

## 6. Ranger
- Notes du site : l'idée, les décisions et leur raison, la charte des mots, comment essayer, ce qui reste. Une décision sans sa raison sera défaite plus tard.
- Enregistrer et envoyer dans le dépôt.
- Une ligne dans `faire-un-site/references/bilan.md` : temps réel, ce qui a plu, ce qui a été refusé, ce qui manquait au socle. Corriger le skill tout de suite si une règle a manqué.
