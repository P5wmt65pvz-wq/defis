# Défis entre amis

Dépôt de tout ce qui concerne les défis sportifs (créé le 22/12/2026). Priorité des vacances de Noël 2026.

## Règles de monsieur
- L'appeler « monsieur ».
- Tout le travail sur les défis va dans ce dépôt, plus dans `memoclass`.
- Messages dictés : lister la demande point par point, réponses courtes, une seule question à la fois.
- À chaque nouvelle tâche, lui dire quel modèle est le plus adapté ; s'il faut en changer, le lui demander, c'est lui qui le change.
- Périmètre strict : ne pas retoucher ce qui est validé.

## Avant tout travail sur un site : les skills
Monsieur, le 27/12/2026 : « je veux que ça résolve le problème du temps et du manque de qualité ». D'où cinq skills dans `.claude/skills/`, tirés de l'analyse de tout ce qui a été fait. **Commencer par `faire-un-site`**, il appelle les autres au bon moment :
- `faire-un-site` : l'ordre de travail qui a marché, une appli de départ complète, couleurs, polices, pictogrammes. Son bilan (`references/bilan.md`) dit ce qui a plu, ce qui a raté et où part le temps : y ajouter une ligne à chaque projet.
- `copier-une-reference` : regarder une vidéo, des captures ou un site, les mesurer, les reproduire.
- `lire-les-avis` : trouver un bon modèle, savoir ce que les gens y aiment et lui reprochent.
- `ecran-evident` : un écran, une action ; quoi montrer après un questionnaire ; la charte des textes.
- `verifier-et-livrer` : le banc (captures et contrôles), les essais, la page privée, le compte rendu.

Un outil ou un contrôle qui manque s'ajoute dans ces skills, jamais à côté : c'est ce qui fait gagner du temps la fois suivante. Rien de personnel dedans, ce dépôt est public.

## Ce qu'il y a ici
- `IDEES.md` : toutes ses idées, triées (faites, plus tard, à décider, écartées). Il y tient beaucoup : ne jamais en effacer une, y ajouter chaque nouvelle.
- `pompes/` : le site, « Défis entre amis » (nom provisoire). Lire `pompes/LISEZ-MOI.md` avant d'y toucher (idée, fichiers, données, essais, décisions). Le dossier garde son nom : l'adresse et les données des gens en dépendent.
- `defi/` : une autre version, plus simple, de « Défis entre amis » (24/12/2026). **Refusée le jour même par monsieur : « tu as tout modifié, le rendu est moche, reviens sur ce que tu avais fait avant ».** Rangée, pas effacée ; ne plus la montrer. On repart de `pompes/`, son design ne bouge pas : il dit quoi modifier au fur et à mesure, on ne change que ça.
- `cles/` : « Double des clés », l'appli pour partir de chez ses parents (24/12/2026, mené en même temps que `pompes/`). Lire `cles/LISEZ-MOI.md` (dont la charte du ton, version 11, et ce qui se passe après les questions, versions 12 et 13). Pas en ligne.
- `tiens-bon/` : « Stay Cold » (d'abord « Tiens bon » ; le dossier garde son nom), des règles à suivre 90 jours, seul ou avec des amis (25/12/2026). Les fonctionnalités de l'appli de la vidéo « winter », dans l'univers de `pompes/`. Lire `tiens-bon/LISEZ-MOI.md` (dont la charte du ton). **En ligne depuis le 28/12/2026, avec son accord : https://stay-cold.netlify.app** (Netlify ; lui seul, rien d'autre). Une nouvelle version s'envoie une fois tout contrôlé.
- `pompes365/` : « 365 pompes » (29/12/2026), un site simple pour le défi des 365 jours à deux : le nombre de pompes du jour, se filmer, envoyer, trois vies, le registre des vidéos et une courbe de progression (simplifié à sa demande). Rien à voir avec les autres univers. Lire `pompes365/LISEZ-MOI.md`. **En ligne depuis le 29/12/2026, avec son accord : https://365-pompes.netlify.app** (Netlify). Serveur, essais et page d'exemple dans `outils/pompes365/`.
- `outils/creatures/` : la fabrique des créatures (du dessin au squelette animé). Pas publié.
- `outils/lieux/` : fabrique les fichiers d'endroits et de villes de `pompes/lieux/` (données ouvertes Overture Maps). Pas publié.
- `outils/essai/` : fabrique la version d'essai (le site avec trois amis joués par l'ordinateur), à montrer à monsieur en page privée avant toute mise en ligne. Pas publié.
- `outils/tiens-bon/` : fabrique la feuille de style, les 96 cartes et la page d'essai de `tiens-bon/`, avec ses essais. Pas publié.
- `index.html` : simple renvoi vers `pompes/`.

L'idée principale (23/12/2026) : tenir sa séance grâce aux autres, et gagner des sorties ensemble. Le défi pompes n'est plus qu'un défi parmi d'autres.
« Se connecter » avec de vrais comptes demande un serveur, le site n'en a pas : à décider avec lui.

## Mise en ligne
**Rien ne part sur `main`, ni en ligne, sans son accord explicite.** Ce sont deux accords différents : arriver sur `main` range le travail et ne publie rien ; la publication sur GitHub Pages se lance à la main (`.github/workflows/pages.yml`, onglet Actions, « Run workflow ») et mettrait `pompes/` à l'adresse https://p5wmt65pvz-wq.github.io/defis/pompes/
L'ancienne adresse (`/memoclass/pompes/`) est sur le même domaine : les données du navigateur (`pompes.etat`, base
`pompes`) sont donc partagées entre les deux, rien n'est perdu en changeant d'adresse. Ne jamais renommer ces clés.
Ne jamais mettre d'identifiant de modèle dans un commit.
