# Boîte à outils : ce qui existe déjà, gratuit, et ce qu'un site sans serveur peut faire

Vérifié le 27/12/2026 sur le registre npm. Les versions bougent : avant d'en ajouter une, `npm view <nom> version license`.

## Bibliothèques libres
| Besoin | Paquet | Version, licence |
|---|---|---|
| Pictogrammes (déjà dans le socle, `pictos.mjs`) | `@phosphor-icons/core` | 2.1.1, MIT |
| Autres jeux de pictogrammes | `lucide-static`, `@tabler/icons` | 1.96.0, ISC ; 3.62.0, MIT |
| Polices (déjà dans le socle, `polices.mjs`) | `@fontsource-variable/…` : gabarito, figtree, bricolage-grotesque, nunito, inter, plus-jakarta-sans, outfit, fraunces | 6.0.0, OFL 1.1 |
| QR code | `lean-qr` | 2.7.4, MIT |
| Animations fines (ressorts, glisser) | `motion` | 15.0.3, MIT |
| Confettis plus riches que `fete()` | `canvas-confetti` | 1.9.4, ISC |
| Animations Lottie fournies par quelqu'un | `@lottiefiles/dotlottie-web` | 0.85.0, MIT |
| Composants pour un site à tableaux et menus | `@shoelace-style/shoelace`, `daisyui` | 2.20.1, MIT ; 5.8.3, MIT |

Comment s'en servir sans rien charger d'ailleurs : `npm pack <nom>@<version>`, sortir le seul fichier utile, le ranger dans le site avec sa licence, l'ajouter à `index.html` et à `sw.js`. Pas de CDN : le site doit marcher hors connexion, et ne rien dire à personne.

Ne pas en ajouter pour ce que le navigateur sait déjà faire : fenêtres (`<dialog>`), dates (`Intl`), replis (`<details>`), partage (`navigator.share`), animations simples (CSS).

## Ce qu'un site sans serveur sait faire
- Tout garder sur l'appareil, marcher hors connexion, s'installer sur l'écran d'accueil.
- Garder une copie dans un fichier et la reprendre ailleurs.
- Relier deux téléphones ouverts en même temps (WebRTC), avec un service public de mise en relation : à dire dans les mentions.
- Photos, micro, caméra : seulement après un geste de la personne, et sans rien envoyer.

## Ce qui demande un serveur, à dire avant de commencer
- **Un compte**, ou retrouver ses données sur un autre appareil sans rien faire.
- **Un rappel qui sonne site fermé** : il faut un service qui envoie la notification. Sur iPhone, seulement si le site est posé sur l'écran d'accueil, depuis iOS 16.4 ([WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)). Un fichier d'agenda à enregistrer a été jugé « chelou » : ne pas le proposer comme rappel.
- **Un paiement, un classement entre inconnus, un envoi de courriels.**

Un petit service gratuit peut suffire (une fonction chez l'hébergeur). Vérifier son offre du moment avant d'en parler, et demander l'accord avant de publier quoi que ce soit.

## Une appli le fait, un site non : par quoi le remplacer
Vérifié le 28/12/2026, par recherche ; à revérifier, ces listes bougent.

| Dans une appli | Sur un site | À la place |
|---|---|---|
| Un widget sur l'écran du téléphone | aucun moyen trouvé | un nombre sur l'icône ([WebKit](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/)), un fond d'écran à enregistrer |
| Agir depuis la notification | Chrome sur Android, deux boutons au plus ; aucune version de Safari sur iPhone ([caniuse](https://caniuse.com/mdn-api_serviceworkerregistration_shownotification_options_actions_parameter), [Chrome](https://developer.chrome.com/blog/notification-actions)) | sur iPhone, la toucher ouvre le bon écran |
| Vibrer | Chrome sur Android ; pas sur iPhone ([caniuse](https://caniuse.com/mdn-api_navigator_vibrate)) | sur iPhone, une étiquette invisible reliée à un `input switch` caché sur chaque bouton : un coup par vrai toucher, jamais par le code ([ios-haptics](https://www.npmjs.com/package/ios-haptics)) |
| Lire les pas, le sommeil | non | un raccourci iPhone qui envoie la mesure, ou un chiffre à noter soi-même |
| Un compte, un classement entre inconnus | seulement avec un serveur | un lien d'invitation, un classement entre amis |

Le dire dès le relevé, une phrase par ligne.

## À savoir
- Safari efface les données d'un site après sept jours d'utilisation de Safari sans que la personne y revienne. Un site posé sur l'écran d'accueil y échappe ([WebKit](https://webkit.org/tracking-prevention/), [WebKit, 2020](https://webkit.org/blog/11338/cname-cloaking-and-web-privacy/)). D'où la copie à garder, et le conseil de poser le site sur l'écran d'accueil quand la personne a quelque chose à perdre.
- `light-dark()` n'existe qu'à partir de Safari 17.5, Chrome 123 et Firefox 120 ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark)). Un iPhone resté en arrière n'aurait aucune couleur : `outils.js` lui donne celles de jour. À vérifier sur les sites montés sans le socle.
- Données d'enfants : en France, avant 15 ans, l'accord d'un parent est nécessaire quand un service en ligne traite des données sur la base du consentement ([CNIL](https://www.cnil.fr/fr/recommandation-4-rechercher-le-consentement-dun-parent-pour-les-mineurs-de-moins-de-15-ans)). Le plus simple reste de ne rien collecter.

## Images et dessins
- Celles que la personne fournit : les utiliser telles quelles, les animer (découper en pièces, respirer, cligner, réagir au toucher). Ne pas les redessiner.
- Une scène simple en SVG : oui, voir `dessin.js`.
- Une image d'une autre appli : jamais dans le site, et jamais envoyée à un générateur.
- Un générateur d'images : seulement si la personne le demande et accepte la dépense.
