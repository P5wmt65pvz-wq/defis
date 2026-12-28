# Défis entre amis, version simple

Demande de monsieur (24/12/2026) : on arrive, on choisit un défi long, on se filme, on poste, les amis voient, on suit sa progression, le perdant paie le resto. « Faut un truc simple. » L'ancien site (`../pompes/`) reste intact et ne partage rien avec celui-ci.

## La règle, unique
Une vidéo par jour. **Qui rate le plus de jours tient la promesse** (resto, ciné…). Pas d'élimination, pas de joker. Égalité : on partage. Jamais d'argent parié (réglementé), jamais de moquerie.

## Fichiers
- `catalogue.js` : 16 défis (`DEFIS`), promesses, persos, petits objectifs (`PALIERS`), réactions.
- `app.js` : l'appli (état, règle, escalier, caméra, vidéos, progrès). Une marche par jour ; position = numéro du jour moins les ratés.
- `video.js` : filmer (étiquette du jour incrustée), ranger dans IndexedDB, « le film » (un instant de chaque jour).
- `amis.js` : liaison directe entre appareils (PeerJS). N'importe qui du groupe transmet les vidéos qu'il a. L'invitation est dans le lien (`#d=`), acceptable même si l'autre est hors ligne.
- `essai/faux-amis.js` : la version d'essai (trois amis joués par l'ordinateur, avancer dans le temps). **Jamais chargé par la vraie appli.**
- `sw.js` : hors connexion. Changer `V` à chaque mise en ligne.
- `persos/` : copies des images de `../pompes/persos/`.

## Règles
- Ne jamais renommer `defi.etat` (localStorage) ni la base `defi`.
- Les vidéos des autres sont gardées quinze jours, les siennes restent.
- Tout ce qui arrive d'un ami est vérifié et borné (`AMIS.propre`).

## Limites connues
- Sans serveur : une vidéo ne passe que si deux personnes du groupe ont l'appli ouverte en même temps. Pour l'éviter, il faudrait un serveur qui garde les vidéos (coût, et vidéos de mineurs à héberger) : à décider avec monsieur.
- Jamais essayé sur de vrais téléphones. Des applis proches existent déjà (preuve vidéo et enjeu), surtout en anglais.

## Tests
Serveur sur 8131 à la racine, puis `node defi/tests/essai.cjs [seul|amis|temps|tailles|clair|sombre]` (en parallèle : un `PEER_PORT` différent chacun).

## État
Pas en ligne : le dossier n'est pas copié par `.github/workflows/pages.yml`. L'y ajouter seulement avec l'accord de monsieur.
