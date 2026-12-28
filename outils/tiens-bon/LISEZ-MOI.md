# Les fabriques de « Stay Cold » (dossier `tiens-bon/`)

Rien ici n'est publié. Tout se lance depuis la racine du dépôt ; Python avec `PYTHONDONTWRITEBYTECODE=1`.

## Feuille de style, moteur, pictogrammes, icônes
- `style.py` : fabrique `tiens-bon/style.css` à partir de `pompes/style.css` et de `propre.css`. **Tout CSS neuf s'écrit dans `propre.css`.**
- `monde.cjs` : met les moteurs de `pompes/` dans `tiens-bon/monde.js`, sauf `betes.js` et `mascotte.js`, pris dans `moteur/` (nos versions : pose assise, patte qui se lève, suites de gestes). Il y ajoute `moteur/gestes-plus.js`, les silhouettes des défis. À relancer après un changement dans l'un ou l'autre.
- `persos.cjs` : les images fixes du panda, avec le même moteur.
- `serveur/` : les fonctions Netlify du rappel et du relais Santé. Pas en ligne.
- `pictos.py <dossier de @phosphor-icons/core>` : `tiens-bon/pictos.js`. `icones.cjs` : les icônes (site servi sur 8131).

## Les 96 cartes (`cartes/`)
Dossier de travail donné par `ATELIER` (défaut `/tmp/cartes`), avec `polices/` et `toiles/` remplis à la main. Dans l'ordre :
1. `persos.cjs` : les six personnages en grand (site servi sur 8131).
2. `tout.py [numéros ou technique]` : dessine les cartes dans `grand/`.
3. `sort.py [idem]` : les écrit dans `tiens-bon/cartes/`, avec les planches `v-*.webp`.
4. `sort_liste.py` : écrit `cartes-liste.js` depuis `liste.py` (légendes, slogans, raretés).
5. `paquet.py` (paquets, à copier dans `tiens-bon/paquets/`), `dos.py` (dos des cartes), `planche.py` (pour regarder).
6. `relief.py [numéros ou technique]` : les cartes de hauteur `r-<n>.webp`. À relancer pour toute carte redessinée.
Deux fabrications de suite donnent les mêmes images, au pixel près.

`polices/` (Google Fonts, licence OFL) : `anton` Anton, `bowlby` Bowlby One, `fell`, `fell-i`, `fell-sc` IM FELL English (romain, italique, petites capitales), `hanken` Hanken Grotesk Bold, `lime` Limelight, `neon` Tilt Neon, `spectral`, `spectral-i` Spectral Medium.

`toiles/` (Wikimedia Commons, domaine public) :
| Fichier | Sur Commons |
|---|---|
| `aivazovsky-vague` | Hovhannes Aivazovsky - The Ninth Wave - Google Art Project.jpg |
| `bambous` | 100 views edo 076.jpg |
| `bierstadt-orage` | Albert Bierstadt - A Storm in the Rocky Mountains, Mt. Rosalie - Google Art Project.jpg |
| `church-aurore` | Frederic Edwin Church - Aurora Borealis - Google Art Project.jpg |
| `friedrich-glace` | Caspar David Friedrich - Das Eismeer - Hamburger Kunsthalle - 02.jpg |
| `friedrich-mer` | Caspar David Friedrich - Wanderer above the sea of fog.jpg |
| `monet-impression` | Monet - Impression, Sunrise.jpg |
| `nuit-etoilee` | Van Gogh - Starry Night - Google Art Project.jpg |
| `nympheas` | Claude Monet - Water Lilies - Google Art Project (462013).jpg |
| `orage-fuji` | Lightnings below the summit.jpg |
| `sohlberg` | Harald Sohlberg - Winter Night in the Mountains - Google Art Project.jpg |
| `vesuve` | Pierre-Jacques Volaire - The Eruption of Vesuvius - 1978.426 - Art Institute of Chicago.jpg |

## La page d'essai (`essai/`)
`node outils/tiens-bon/essai/construire.cjs <dossier vide>` : l'appli avec des amis joués par l'ordinateur, une mémoire à part et un bouton « Essai » pour avancer dans le temps. Sert à montrer l'appli en page privée. Jamais chargée par la vraie appli.

## Les essais (`essais/`)
Tout relancer, en une commande, sans serveur à ouvrir (quatre à la fois, n'affiche que ce qui rate) : `node .claude/skills/verifier-et-livrer/scripts/essais.mjs outils/tiens-bon/essais`. Les captures et les contrôles d'affichage aux quatre tailles, jour et nuit : `node .claude/skills/verifier-et-livrer/scripts/banc.cjs tiens-bon --reglages=outils/tiens-bon/essais/banc.json`.
L'appli compte des jours, des semaines et des mois : `JOUR=2027-03-28T10:00` devant la commande des essais les lance comme si on était ce jour-là. À refaire après tout changement dans les calculs, aux deux changements d'heure, un lundi et un dimanche soir.
- `donnees.cjs` : calculs, contenus, ton des textes, liste hors connexion (sans navigateur).
- `parcours.cjs` (`PARTIE=1..4`) : l'appli vécue au doigt, du premier jour au jour 90.
- `accueil.cjs [390x664,1366x600…]` : les pages d'accueil tiennent dans l'écran sans défiler, et rien ne recouvre la bille à garder appuyée. À relancer dès qu'un mot de l'accueil change.
- `affichage.cjs <largeur> <jour|soir|nuit|matin> <hauteur>` (`MOITIE=1|2`, `CAPTURES=dossier`, `SEUL=mot`) : tous les écrans ; débordements, textes coupés, cibles trop petites, contrastes, vide en bas de page.
- `rappel.cjs` (serveur, jour après jour : pause, fin, départ lointain ; réglage du rappel), `notif.cjs` (ce que la notification écrit, « Tout est fait »).
- `duree.cjs [largeur]` (`PARTIE=1..2`) : un parcours de 30, 60 ou 90 jours, sa fin et la suite. `retour.cjs [largeur]` : revenir après plusieurs jours sans rien valider.
- `plus.cjs [largeur]` (`PARTIE=1..3`, `LUM=nuit`, `VUES=dossier`) : résolutions, dates, ouverture du jour 1 ; photo gardée, flamme des semaines, partage ; duel, classement, groupes, bilan des 90 jours.
- `sante.cjs [largeur]` : le questionnaire Santé et ce qu'il autorise. `coin.cjs [largeur]` : le personnage reste à sa place.
- `ecrans.cjs [largeur]` : les écrans repris de la vidéo « Win », les listes de règles envoyées, la protection des données. `regles.cjs [largeur]` : écrire, modifier et retirer une règle.
- `liaison.cjs` : deux téléphones reliés. `horsligne.cjs` : sans réseau.
- `essai.cjs` (`SITE=adresse PARTIE=1..3 L=390 H=844`) : la page d'essai.
