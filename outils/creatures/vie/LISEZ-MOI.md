# Les huit animaux qui bougent (essai du 23/12, pas encore sur le site)

Demande : la vidéo « Animation » du Drive (le jeu Clash of Critters). On reprend la façon de bouger, pas leurs animaux.

Ce qu'elle montre : respiration permanente, oreilles et queue qui suivent avec du retard, grand écrasement avant chaque saut,
un effet au toucher, et surtout une petite scène drôle propre à chaque animal.

- `*.png` : les animaux peints et détourés (sortie de `../boules/peindre.py`, fond retiré)
- `prep.py` : peint les yeux fermés ou ouverts, sépare la bulle, le caillou, la graine → `images.json`
- `moteur.js` + `page.html` → `assemble.py` → `index.html` (un seul fichier, sans bibliothèque, WebGL)
- `gestes.cjs` : toucher, flèches, attraper, lâcher, sur trois tailles d'écran
