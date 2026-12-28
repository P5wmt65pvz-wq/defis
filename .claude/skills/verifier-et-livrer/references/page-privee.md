# Montrer un site sur une page privée claude.ai

Une page privée s'ouvre d'un lien, sur le téléphone de la personne, sans rien mettre en ligne. Elle n'est visible que d'elle tant qu'elle ne la partage pas.

## Préparer
```bash
node .claude/skills/verifier-et-livrer/scripts/page-privee.mjs <site> <dossier neuf> --titre="Nom, essai"
```
- `--zero` : la page repart de zéro à chaque ouverture. Utile à la personne qui essaie le début dix fois. En faire une deuxième page, à côté de la normale.
- `--avant=<dossier du dernier envoi>` : ne liste que les fichiers changés, et ceux à retirer.
- Garder le dossier envoyé : il sert de point de comparaison la fois suivante.

## Envoyer
1. Lire une fois le guide du serveur d'artifacts (`guide`, sujet `pages`) : les limites évoluent.
2. `publish_files`. Première fois : `title`, `icon`, `files`. Ensuite : `slug`, `base_version` (donnée par le dernier envoi ou `get_artifact`), et seulement les fichiers changés.
3. `list_files`, puis comparer les empreintes à celles affichées par `page-privee.mjs`.
4. Noter dans les notes du site : le lien, l'identifiant, la version. Pas dans un message public.

Limites constatées en décembre 2026 : 256 fichiers et 64 Mo par envoi, 32 Mo par fichier ; chemins relatifs seulement ; `index.html` doit être une page complète.

## Ce qui n'y marche pas
La page est isolée : certaines choses sont bloquées sans message. Le site doit le savoir (`PRIVEE` dans le socle) et proposer autre chose, sinon la personne croit à une panne.

| Bloqué | À faire à la place |
|---|---|
| `alert`, `confirm`, `prompt` | une feuille du site |
| télécharger un fichier, partager | copier le texte |
| lien `mailto:` ou `tel:` | afficher et copier l'adresse |
| micro, caméra, liaison directe entre appareils | le dire dans l'écran ; à essayer une fois en ligne |
| installation, hors connexion, notifications | absents de la page privée ; à essayer une fois en ligne |

La mémoire du navigateur peut y être effacée ou absente : ne pas s'en servir pour juger la sauvegarde.

## Le dire à la personne
Le lien, et une phrase sur ce qui sera différent en vrai : « Sur cette page d'essai, le partage copie le texte ; sur le vrai site, il ouvrira la feuille de partage du téléphone. » Rien d'autre.
