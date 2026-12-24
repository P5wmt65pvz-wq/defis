# Double des clés

Site statique, sans serveur, pour quitter le domicile de ses parents (public : 12 à 25 ans environ, France). Un appartement en 3D, vide au départ, se meuble à mesure qu'on apprend à se débrouiller ; derrière, de vrais outils.

## Fichiers
- `appart.js` : la scène. SVG isométrique fabriqué par code (`boite`, `cyl`, `libre`), tri par profondeur (`range`). `APPART.dessine({objets, soucis, nuit, neuf})`. Aucune image.
- `contenu.js` : tous les textes. `ESSAIS` (20 gestes, un meuble chacun), `DEMARCHES` (jours par rapport aux clés), `ROUTINES`, `SECOURS` (13 pannes, `{eau}` etc. viennent de la fiche), `EDL_*`, `FICHE`, `SOURCES`.
- `app.js` : l'appli (pages par `#ancre`, état `st`, photos en IndexedDB). `style.css`, `polices/` (OFL).
- `colocs/` : copies des images de `pompes/persos/`. Un petit plus, qu'on peut retirer dans les réglages.
- `sw.js` : hors connexion. **Changer `V` à chaque mise en ligne** et tenir la liste des fichiers.
- `tests/essai.cjs` : tout le parcours. `node cles/tests/essai.cjs [360|700|1280|light|dark]`, serveur sur 8131 à la racine.

## Règles
- Ne jamais renommer la clé `double-des-cles.v1` ni la base `double-des-cles`.
- Une règle de droit, un délai ou un numéro = une source officielle listée dans `SOURCES` ou en lien. Vérifié le 24/12/2026 ; en changeant un fait, changer `VERIFIE`. À revérifier avant toute mise en ligne, puis au moins une fois par an (plafonds Visale, aides, préavis).
- Pas de loyer moyen, de SMIC ni de montant d'aide : trop variables. L'utilisateur met ses chiffres.
- Rien ne sort de l'appareil : aucune requête externe (le test le vérifie).
- Textes sans genre quand on s'adresse à la personne.

## État
Pas en ligne : le dossier n'est pas copié par `.github/workflows/pages.yml`. L'y ajouter le jour où la mise en ligne est décidée. Jamais essayé sur un vrai téléphone.
