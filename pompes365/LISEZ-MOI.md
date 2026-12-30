# 365 pompes

Demandé par monsieur le 29/12/2026 : « juste un truc simple : caméra, tu enregistres, tu envoies, ça te met ton avancée avec des petits graphiques ». Pour lui et un ami. Rien n'est repris des autres sites : pas de personnages, pas d'univers.
**En ligne** depuis le 29/12/2026, avec son accord : https://365-pompes.netlify.app (projet Netlify `365-pompes`). Pour une nouvelle version : `node outils/pompes365/serveur/construire.mjs <dossier neuf>`, envoyer ce dossier à Netlify, puis `node outils/pompes365/essais/enligne.cjs https://365-pompes.netlify.app` (deux téléphones simulés sur la vraie adresse, effacés à la fin). Augmenter `V` dans `sw.js` à chaque version. Le badge « Powered by Netlify » s'éteint dans le compte Netlify, pas dans le code.

**Simplifié le jour même**, à sa demande : « vraiment plus simple ». L'essentiel : le nombre de pompes du jour, on se filme, ça part chez l'autre, et un registre de toutes les vidéos. Les graphiques de la première version sont retirés (ils restent dans l'historique du dépôt, commit 5a3be04). Ne pas en remettre sans demande. Une seule courbe est revenue, à sa demande : « Progression », le total de pompes des deux.

## La règle
- Jour 1, une pompe. Jour 2, deux. Jour 365, 365. Les deux font le même nombre, en une ou plusieurs vidéos.
- Un jour sans ses pompes coûte une vie. Trois vies, donc trois jours ratés permis ; au quatrième, l'autre gagne. Le même jour tous les deux : égalité. Un an avec des vies des deux côtés : les deux ont tenu.
- Les vies comptent à partir du lendemain du jour où les deux sont inscrits (`C.duel` dans `calculs.js`). Le jour en cours ne coûte rien. Sans réseau, l'ami n'est pas déclaré en retard.

## Ce que fait le site
1. Un prénom, un premier jour, une invitation par lien ; deux personnes au plus.
2. Un bloc bleu : le jour, le nombre de pompes, un seul bouton. La caméra compte ; on peut corriger le nombre.
3. La vidéo part toute seule chez l'ami. Une fois fait, le bouton devient « Envoyer sur WhatsApp » (feuille de partage du téléphone ; un site ne peut pas envoyer directement dans WhatsApp).
4. Les vies de chacun, puis le registre : tous les jours, les vidéos des deux côte à côte.
5. Un rappel par notification, à l'heure choisie, seulement si les pompes manquent. Sur iPhone, il faut d'abord poser le site sur l'écran d'accueil.

**Limite du registre** : les vidéos sont gardées sur les deux téléphones, pas sur le serveur. Une année entière pèse plusieurs gigaoctets ; quand la place manque, les plus vieilles vidéos s'en vont, la ligne et la petite image restent. En changeant de téléphone, on retrouve les jours et les vies, pas les anciennes vidéos.

## Fichiers
- `calculs.js` : dates, totaux, compteur. `camera.js` : caméra, repérage du corps, enregistrement. `duo.js` : chiffrement, envoi, vidéos gardées. `rappel.js` : la notification. `app.js` : l'écran. `sw.js` : hors connexion (changer `V` à chaque version).
- `lib/` : MediaPipe Pose (Apache 2.0), 15 Mo, chargé à la première ouverture de la caméra. `police/` : Archivo (OFL).
- Mémoire du navigateur : clé `pompes365.v1`, base `pompes365`. **Ne jamais les renommer.**

## Le serveur (`outils/pompes365/serveur/`)
Quatre petites fonctions Netlify : `duo` (les deux carnets et les vidéos de passage), `menage` (chaque nuit), `rappel` et `sonne` (la notification, tous les quarts d'heure). Tout est chiffré dans le téléphone : la clé est dans le lien d'invitation, le serveur ne la voit pas. Une vidéo quitte le serveur dès que le téléphone de l'ami l'a rangée, ou au bout de 14 jours. Pas de micro, pas de compte, pas de publicité.
`node outils/pompes365/serveur/construire.mjs <dossier neuf>` prépare ce qu'il faut envoyer.

## Le compteur
Une pompe : le coude se plie nettement puis se rouvre, le corps en position de pompe. Le 29/12/2026, la première règle (coude à plus de 150° en haut) ne comptait rien de trois quarts, où un bras tendu ne mesure que 130° à l'image. On prend maintenant la moyenne de l'angle vu et de l'angle en profondeur, comparée au plus haut et au plus bas de la pompe en cours.

## Essais (`outils/pompes365/essais/`)
- `node comptes.mjs` : calculs et serveur. `node deux.cjs` : deux téléphones, de l'invitation au départ. `node rappel.cjs` : la notification de bout en bout. `node compteur.cjs` : de vraies images qui bougent devant la caméra (pompes : le bon nombre ; courir, marcher, s'accroupir, planche : rien).
- `banc.cjs pompes365 --reglages=outils/pompes365/essais/banc.json` : tous les écrans, jour et nuit.
- `node outils/pompes365/essai/construire.mjs <dossier neuf>` : la page d'exemple, données inventées, sans caméra.
- **Pas encore essayé** : un vrai téléphone, une vraie personne filmée.
