---
name: ecran-evident
description: Rendre un écran évident, pour que la personne sache quoi faire sans lire ni chercher, et écrire des textes qui sonnent juste. À utiliser pour concevoir ou relire n'importe quel écran, un questionnaire, un accueil, une création de compte ou de règle, un formulaire, une liste de tâches, et dès qu'on entend « je ne comprends pas », « je ne sais pas quoi faire », « c'est compliqué », « c'est confus », « trop de texte », « le ton est à revoir », « ça sonne IA ». Donne la règle d'un écran, ce qu'on montre après des questions, comment tout préparer à la place de la personne, l'essai des cinq secondes, le robot pressé, et la charte des textes.
---

# Un écran évident

« Ça doit me tomber tout cuit dans le bec. » C'est la demande la plus constante, et la plus juste : quelqu'un qui ouvre l'appli dans le bus, fatigué, sans envie de lire, doit savoir où appuyer. Si une explication est nécessaire, c'est l'écran qu'il faut changer.

## Un écran, une action
- **Un seul gros bouton plein**, visible sans défiler, sur tous les téléphones. Le reste est en petit, dessous, ou ailleurs. Dans une feuille plus haute que l'écran, il reste collé en bas.
- **Le bouton dit ce qui va se passer** : « Copier le message », « Choisir le lieu ». Jamais « Valider », « OK », ni « Continuer » quand autre chose se produit.
- **Avant le bouton, deux phrases au plus** : quoi faire, et ce qu'on y gagne. Une règle, une exception, un détail juridique viennent après, dans un repli, ou au moment précis où ils servent.
- **On ne montre que ce qui sert maintenant.** Le reste apparaît quand la personne en a besoin. Tout montrer d'un coup est la première cause de « je ne comprends pas ».
- **Rien de grisé sans explication.** Un bouton éteint n'apprend rien : le laisser allumé, et dire ce qui manque quand on appuie ([NN/g](https://www.nngroup.com/videos/why-disabled-buttons-hurt-ux-and-how-to-fix-them/)).

## Où on en est : fait, maintenant, ensuite
Dès qu'il y a plusieurs étapes, on montre en permanence les trois :
- **fait** : court, coché, qu'on peut rouvrir ;
- **maintenant** : une seule carte, la plus grande de l'écran, avec son bouton ;
- **ensuite** : les titres seulement, pour voir le chemin et sa longueur.

Montrer la liste des étapes et celle où l'on se trouve évite de perdre le fil ([NN/g, « Wizards »](https://www.nngroup.com/articles/wizards/)). C'est le modèle `.voie` du socle.

**Une journée se vit dans l'ordre.** Dans une appli qu'on rouvre chaque jour, une seule carte en haut dit la chose à faire maintenant (la première fois, un vrai geste à essayer ; ensuite, la prochaine tâche ; à la fin, ce qui attend demain). Une liste complète et belle ne suffit pas : « c'est assez compliqué de savoir comment avancer ».

**Montrer un geste** : une vraie personne en volume, de trois quarts, et un seul mot à la fois, au moment où il sert (« Descends », « Pousse »). Un bonhomme dessiné par du code est resté « incompréhensible », même bien animé.

## Après un questionnaire
C'est là qu'on perd les gens : ils ont répondu, puis tombent sur un tableau de bord.
1. **Quatre à six questions**, une par écran, et seulement si la réponse change la suite. Ne jamais redemander ce qui a été dit.
2. **La dernière réponse mène droit à la première étape.** Pas de page « Votre profil est prêt », pas de menu à découvrir.
3. **Un mot au-dessus du titre dit pourquoi cette étape** : « Commencez par : ». Ensuite : « Étape suivante », « Étape en cours ».
4. **Les réponses se voient dans le résultat** : l'étape, le message, la date sont déjà ceux de la personne. Sinon, à quoi bon demander ?
5. Les réponses se retrouvent et se corrigent dans les réglages.

## Faire le travail à sa place
Entre deux solutions, prendre celle qui demande le moins à la personne :

> conseiller d'écrire un message → proposer un modèle à trous → **écrire le message avec ses réponses, et n'avoir plus qu'à l'envoyer**

De même : la liste est déjà faite, le montant déjà calculé, la bonne page déjà ouverte, la date déjà proposée. Si une information manque, la demander à cet instant, une seule fois, avec un exemple dans le champ.
Quand la personne fabrique quelque chose (une règle, un objectif, un rappel) : **lui montrer des exemples prêts à toucher**, puis une phrase qui se construit sous ses yeux (« Marcher 30 minutes, chaque jour »), un réglage par écran. Jamais un formulaire vide avec six champs.

## Quand la personne agit
- **Réagir tout de suite** : la chose est faite, l'écran avance, un petit mot confirme et propose « Annuler ». On ne demande « Êtes-vous sûr ? » que pour ce qui ne se rattrape pas.
- **Rien ne se perd** : fermer, recharger, revenir une semaine après ramène au même endroit.
- **Une page vide dit quoi faire**, avec le bouton pour le faire.
- **Une erreur dit comment s'en sortir**, avec des mots simples, à côté de ce qui ne va pas.

## Les moments qu'on oublie
Ils ne sont sur aucune maquette, et c'est là que les gens partent.
- **Le retour après une absence** : dire ce qui est gardé, proposer la plus petite chose à faire et une façon d'alléger. Ni reproche, ni compte des jours manqués.
- **La fin** : « Et maintenant ? », deux suites au plus. Chacune dit ce qu'on garde et ce qu'on recommence.
- **Un message envoyé** (rappel, notification) : lister d'abord quand il se tait (c'est fait, en pause, pas commencé, terminé), puis écrire ce qu'il dit.
- **Un refus** (notifications, photos, lieu) : l'appli marche sans, et dit comment changer d'avis.

## L'essai des cinq secondes, puis le robot
1. Regarder la capture cinq secondes, la cacher, répondre : à quoi sert cet écran ? où appuie-t-on ? que se passe-t-il ensuite ? Une hésitation : recommencer l'écran.
2. **Le robot pressé** du banc (`"robot"` dans `tests/banc.json`) ne lit rien : il remplit les champs obligatoires, prend une réponse, appuie sur le gros bouton. Il doit arriver au bout. S'il s'arrête (« rien n'indique quoi faire sur cet écran »), une vraie personne s'arrêterait aussi.
3. Compter les mots avant le bouton. Au-delà de quarante, couper.

## Pour raccourcir
Enlever, dans cet ordre, en regardant l'écran à chaque fois : la phrase qui annonce ce qu'on voit déjà ; la deuxième façon de dire la même chose ; le cas rare ; l'explication de l'appli elle-même ; le bouton secondaire dont personne n'a besoin maintenant.
**Ne pas ajouter de texte sans en enlever.** Corriger un écran confus en ajoutant une explication l'aggrave.

## Les textes
Lire `references/textes.md` avant d'écrire ou de relire. En une ligne : une vraie personne parle à une vraie personne, un verbe et ce qu'on y gagne, une idée par phrase, les mots de tous les jours.
