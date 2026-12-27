# Défis entre amis

Dépôt de tout ce qui concerne les défis sportifs d'Adrien (créé le 22/12/2026). Priorité des vacances de Noël 2026.

## Règles d'Adrien
- L'appeler « monsieur ».
- Tout le travail sur les défis va dans ce dépôt, plus dans `memoclass`.
- Messages dictés : lister la demande point par point, réponses courtes, une seule question à la fois.
- À chaque nouvelle tâche, lui dire quel modèle est le plus adapté ; s'il faut en changer, le lui demander, c'est lui qui le change.
- Périmètre strict : ne pas retoucher ce qui est validé.

## Ce qu'il y a ici
- `IDEES.md` : toutes ses idées, triées (faites, plus tard, à décider, écartées). Il y tient beaucoup : ne jamais en effacer une, y ajouter chaque nouvelle.
- `pompes/` : le site, « Défis entre amis » (nom provisoire). Lire `pompes/LISEZ-MOI.md` avant d'y toucher (idée, fichiers, données, essais, décisions). Le dossier garde son nom : l'adresse et les données des gens en dépendent.
- `defi/` : une autre version, plus simple, de « Défis entre amis » (24/12/2026). **Refusée le jour même par monsieur : « tu as tout modifié, le rendu est moche, reviens sur ce que tu avais fait avant ».** Rangée, pas effacée ; ne plus la montrer. On repart de `pompes/`, son design ne bouge pas : il dit quoi modifier au fur et à mesure, on ne change que ça.
- `cles/` : « Double des clés », l'appli pour partir de chez ses parents (24/12/2026, mené en même temps que `pompes/`). Lire `cles/LISEZ-MOI.md` (dont la charte du ton, version 11, et le parcours dessiné, version 12). Pas en ligne.
- `tiens-bon/` : « Stay Cold » (d'abord « Tiens bon » ; le dossier garde son nom), des règles à suivre 90 jours, seul ou avec des amis (25/12/2026). Les fonctionnalités de l'appli de la vidéo « winter », dans l'univers de `pompes/`. Lire `tiens-bon/LISEZ-MOI.md` (dont la charte du ton). Pas en ligne.
- `outils/creatures/` : la fabrique des créatures (du dessin au squelette animé). Pas publié.
- `outils/lieux/` : fabrique les fichiers d'endroits et de villes de `pompes/lieux/` (données ouvertes Overture Maps). Pas publié.
- `outils/essai/` : fabrique la version d'essai (le site avec trois amis joués par l'ordinateur), à montrer à Adrien en page privée avant toute mise en ligne. Pas publié.
- `outils/tiens-bon/` : fabrique la feuille de style, les 96 cartes et la page d'essai de `tiens-bon/`, avec ses essais. Pas publié.
- `index.html` : simple renvoi vers `pompes/`.

L'idée principale (23/12/2026) : tenir sa séance grâce aux autres, et gagner des sorties ensemble. Le défi pompes n'est plus qu'un défi parmi d'autres.
« Se connecter » avec de vrais comptes demande un serveur, le site n'en a pas : à décider avec lui.

## Mise en ligne
**Rien ne part sur `main` sans son accord explicite.** GitHub Pages à chaque arrivée sur `main` (`.github/workflows/pages.yml`) : https://p5wmt65pvz-wq.github.io/defis/pompes/
L'ancienne adresse (`/memoclass/pompes/`) est sur le même domaine : les données du navigateur (`pompes.etat`, base
`pompes`) sont donc partagées entre les deux, rien n'est perdu en changeant d'adresse. Ne jamais renommer ces clés.
Ne jamais mettre d'identifiant de modèle dans un commit.
