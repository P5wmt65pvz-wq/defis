# Créatures peintes

Un dessin fourni par monsieur (Gemini) devient une créature vivante, sans rien redessiner. Seuls ajouts : les yeux et la bouche des expressions.

1. Mettre ici le dessin détouré, fond transparent, environ 1 300 px de large (`panda.png` sert de modèle).
2. Dans `fabrique.py`, écrire une fonction sur le modèle de `panda()` : contours de la tête, du bras et du corps, expressions, points d'appui. L'ajouter à `TOUS`, puis `python3 fabrique.py`.
3. `pompes/tests/images.cjs <nom>` fabrique les images fixes ; ajouter la créature dans `persos.js`, `app.js` (`OBJ`, `progresPersos`), `sw.js`, `tests/images.cjs`.
4. `node tests/peinte.cjs`.

`assis: 1` : dessinée assise, elle avance en petits bonds et ne s'accroche pas. Les réglages des oreilles et du souffle de `peint.js` sont encore ceux du panda : à sortir dans la fiche au deuxième perso.

Ne jamais partir d'un dessin de Clash of Critters, même retouché : leur règlement l'interdit.

## À quatre pattes (planche-six.jpg)
`detoure.py` retire le fond magenta et range un dessin par créature dans `detoure/`. `betes.py` contient une fiche par créature (`BETES`) : contour de la queue et des têtes, pattes `[gauche, droite, hanche, sol]`, yeux, bouche, plis (oreilles, flammes, fleur, pousse, étoile), `sous` = où prolonger la couleur du corps derrière la tête. `python3 fabrique.py` fabrique tout ; le mouvement est dans `pompes/betes.js` (`allure` = ce que font les pattes dans chaque état). Pour une créature de plus : une boîte dans `detoure.py`, une fiche dans `betes.py`, puis les étapes 3 et 4.
