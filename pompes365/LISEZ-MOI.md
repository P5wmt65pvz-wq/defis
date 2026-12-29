# 365 pompes

Demandé par monsieur le 29/12/2026 : « juste un truc simple : caméra, tu enregistres, tu envoies, ça te met ton avancée avec des petits graphiques ». Pour lui et un ami. Rien n'est repris des autres sites : pas de personnages, pas d'univers.
**Pas en ligne** : attend son accord.

## La règle
Jour 1, une pompe. Jour 2, deux. Jour 365, 365. (Hypothèse, c'est la règle de l'ancien défi.) On peut faire son nombre en plusieurs séries. Un jour raté reste raté, on continue.

## Ce que fait le site
1. Un prénom, un premier jour, c'est parti.
2. Un gros bouton filme. La caméra compte les pompes ; on peut corriger le nombre avant de valider.
3. La vidéo part chez l'ami. L'invitation est un lien ; deux personnes au plus.
4. Une seule page montre l'avancée : l'année en escalier (moi en haut, l'ami en bas), les vidéos, les 14 derniers jours, le total, trois chiffres.

## Fichiers
- `calculs.js` : dates, totaux, compteur. `camera.js` : caméra, repérage du corps, enregistrement. `duo.js` : chiffrement, envoi, vidéos gardées. `app.js` : l'écran. `sw.js` : hors connexion (changer `V` à chaque version).
- `lib/` : MediaPipe Pose (Apache 2.0), 15 Mo, chargé à la première ouverture de la caméra. `police/` : Archivo (OFL).
- Mémoire du navigateur : clé `pompes365.v1`, base `pompes365`. **Ne jamais les renommer.**

## Le serveur (`outils/pompes365/serveur/`)
Deux petites fonctions Netlify. Tout est chiffré dans le téléphone : la clé est dans le lien d'invitation, le serveur ne la voit pas. Une vidéo quitte le serveur dès que l'ami l'a reçue, ou au bout de 14 jours. Pas de micro, pas de compte, pas de publicité.
`node outils/pompes365/serveur/construire.mjs <dossier neuf>` prépare ce qu'il faut envoyer.

## Le compteur
Une pompe : le coude se plie nettement puis se rouvre, le corps en position de pompe. Le 29/12/2026, la première règle (coude à plus de 150° en haut) ne comptait rien de trois quarts, où un bras tendu ne mesure que 130° à l'image. On prend maintenant la moyenne de l'angle vu et de l'angle en profondeur, comparée au plus haut et au plus bas de la pompe en cours.

## Essais (`outils/pompes365/essais/`)
- `node comptes.mjs` : calculs et serveur. `node deux.cjs` : deux téléphones, de l'invitation au départ. `node compteur.cjs` : de vraies images qui bougent devant la caméra (pompes : le bon nombre ; courir, marcher, s'accroupir, planche : rien).
- `banc.cjs pompes365 --reglages=outils/pompes365/essais/banc.json` : tous les écrans, jour et nuit.
- `node outils/pompes365/essai/construire.mjs <dossier neuf>` : la page d'exemple, données inventées, sans caméra.
- **Pas encore essayé** : un vrai téléphone, une vraie personne filmée.
