# Défis entre amis

Dépôt de tout ce qui concerne les défis sportifs d'Adrien (créé le 22/12/2026). Priorité des vacances de Noël 2026.

## Règles d'Adrien
- L'appeler « monsieur ».
- Tout le travail sur les défis va dans ce dépôt, plus dans `memoclass`.
- Messages dictés : lister la demande point par point, réponses courtes, une seule question à la fois.
- À chaque nouvelle tâche, lui dire quel modèle est le plus adapté ; s'il faut en changer, le lui demander, c'est lui qui le change.
- Périmètre strict : ne pas retoucher ce qui est validé.

## Ce qu'il y a ici
- `pompes/` : Défi Pompes entre amis. Lire `pompes/LISEZ-MOI.md` avant d'y toucher (état, décisions, tests, demandes en attente).
- Un deuxième site (tous les défis entre amis réunis) est prévu : Adrien doit encore l'expliquer. Ne pas le commencer sans lui.
- `index.html` : simple renvoi vers `pompes/` en attendant le deuxième site.

## Mise en ligne
GitHub Pages à chaque arrivée sur `main` (`.github/workflows/pages.yml`) : https://p5wmt65pvz-wq.github.io/defis/pompes/
L'ancienne adresse (`/memoclass/pompes/`) est sur le même domaine : les données du navigateur (`pompes.etat`, base
`pompes`) sont donc partagées entre les deux, rien n'est perdu en changeant d'adresse. Ne jamais renommer ces clés.
Ne jamais mettre d'identifiant de modèle dans un commit.
