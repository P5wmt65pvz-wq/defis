# D'où viennent ces enregistrements

Tous sont en **CC0 1.0** (domaine public : usage libre, sans crédit obligatoire). Relevé le 28/12/2026 dans les paquets npm cités.

- `card-*`, `cards-pack-*`, `impactGlass_*` : [Kenney](https://kenney.nl), repris du paquet `game-sound-effects` 0.2.6.
- `foley-*`, `click-*`, `swish-*`, `riser-*`, `shimmer-*`, `notification-*` : SFX Kit by Wyzowl, repris du paquet `@fastmotion/sfx` 0.7.0 (fichier `LICENSE-SOUNDS`).

`../sons.py` les nettoie, les superpose et les met au même volume. Pour changer un bruitage : poser un fichier ici, changer sa ligne dans `sons.py`, relancer.

## Les instruments (29/12/2026)

Marimba, kalimba, célesta, boîte à musique, vibraphone, harpe, cordes et chœur viennent de la banque de sons **MuseScore_General** (licence MIT, parties CC0 ou domaine public), jouée par `fluidsynth`. Rien à garder ici : `apt-get install fluidsynth musescore-general-soundfont`. Le texte de la licence est dans `instruments/` et servi avec l'appli (`tiens-bon/LICENCE-instruments.txt`, lié depuis les mentions).
