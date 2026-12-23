# La fabrique des créatures

Les dessins ont été générés (Canva pour les premières formes, vidIQ pour les évolutions), puis détourés :
`dessins/<créature>-<forme>.webp`, 800 × 800, fond transparent. Rien n'est repris d'un jeu existant.

1. `rig.py nom…` : enlève les bras du dessin, repeint ce qu'il y avait dessous, repasse le trait d'encre sur les bords coupés,
   prépare les paupières et le squelette → `atlas/`, `rigs/`, `vue/` (non gardés dans le dépôt).
2. `livre.py` : met les atlas dans `pompes/persos/vif/` et les squelettes dans `pompes/pantins.js`.
3. `node pompes/tests/images.cjs [créature…] [icones] [partage]` : refait les images fixes (`pompes/persos/`), l'icône et l'image de partage.

Python : `pip install numpy pillow scipy opencv-python-headless`, à lancer depuis ce dossier.
Articulations (épaules, mains, hanches, pieds, yeux…) : `donnees.py` (premières formes) et `donnees2.py` (les autres), en pixels du dessin.
Ajouter une créature : un dessin 800 × 800 bras décollés du corps, ses articulations dans `donnees2.py`, puis les trois étapes.
