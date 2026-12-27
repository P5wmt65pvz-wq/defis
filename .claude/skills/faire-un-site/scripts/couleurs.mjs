#!/usr/bin/env node
/* couleurs.mjs : à partir d'une ou deux couleurs, écrit toutes les couleurs du site, de jour et de nuit, et vérifie que chaque texte se lit.
   node couleurs.mjs <theme.css> --action="#2350E0" [--haut="#C6E2FF"|rien] [--fond="#FFFFFF"] [--encre="#10264A"] [--ok="#1B7A48"] [--alerte="#C22A3F"]
     --action  la couleur du gros bouton et des liens (une seule par site)
     --haut    la couleur du haut de page, qui se fond dans le fond ; « rien » : pas de dégradé
     --fond    le fond de page de jour ; --encre : la couleur des textes de jour (par défaut, un bleu-nuit ou un brun tiré de l'action)
   Une couleur trop pâle est assombrie juste ce qu'il faut (et éclaircie de nuit) : 4,5 pour un texte, 3 pour un contour de champ. */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/* ---------- OKLCH <-> hexadécimal ---------- */
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
const rvb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255) };
export const enOk = h => { const [r, g, b] = rvb(h).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), L = .2104542553 * l + .793617785 * m - .0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [L, Math.hypot(a, B), (Math.atan2(B, a) * 180 / Math.PI + 360) % 360] };
const brut = ([L, C, H]) => { const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s] };
/* une couleur que l'écran ne sait pas montrer : on baisse sa vivacité, jamais sa teinte ni sa clarté */
export const enHex = ([L, C, H]) => { let c = C, v = brut([L, c, H]); while (c > .001 && v.some(x => x < -.0005 || x > 1.0005)) v = brut([L, c -= .002, H]); return '#' + v.map(x => Math.round(255 * gam(Math.min(1, Math.max(0, x)))).toString(16).padStart(2, '0')).join('').toUpperCase() };
const lum = h => { const [r, g, b] = rvb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b };
export const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
/* pousse la clarté jusqu'à ce que la couleur se lise sur tous les fonds donnés */
const assez = (h, fonds, min, nuit) => { let [L, C, H] = enOk(h), x = h; for (let i = 0; i < 90 && fonds.some(f => contraste(x, f) < min); i++) x = enHex([L += nuit ? .008 : -.008, C, H]); return x };

export function palette({ action = '#2350E0', haut, fond = '#FFFFFF', encre, ok = '#1B7A48', alerte = '#C22A3F' } = {}) {
  const [aL, aC, H] = enOk(action), [, fC, fH] = enOk(fond), teinte = fC > .003, /* un fond teinté (crème, sable) donne sa teinte à tous les gris */ N = teinte ? fH : H, neutre = teinte ? Math.max(.012, fC * 1.6) : Math.min(.09, aC * .5), P = {}, met = (nom, jour, nuit) => { P[nom] = [jour, nuit] };
  const hautJour = haut === 'rien' ? fond : haut || enHex([.9, Math.min(.06, aC * .35), H]), [, hC, hH] = haut === 'rien' ? [0, .02, H] : enOk(hautJour);
  met('fond', fond, enHex([.195, Math.min(.034, neutre), N])); met('carte', '#FFFFFF', enHex([.258, Math.min(.05, neutre), N]));
  met('bloc', enHex([teinte ? .955 : .968, Math.min(.012, neutre), N]), enHex([.305, Math.min(.058, neutre), N])); met('haut', hautJour, haut === 'rien' ? P.fond[1] : enHex([.285, Math.min(.065, Math.max(.03, hC)), hH])); met('haut2', haut === 'rien' ? fond : enHex([.965, hC * .35, hH]), haut === 'rien' ? P.fond[1] : enHex([.235, Math.min(.05, Math.max(.025, hC * .8)), hH]));
  const fJ = [P.fond[0], P.carte[0], P.bloc[0], P.haut[0], P.haut2[0]], fN = [P.fond[1], P.carte[1], P.bloc[1], P.haut[1], P.haut2[1]];
  met('encre', assez(encre || enHex([.27, Math.min(.075, Math.max(neutre, aC * .4)), H]), fJ, 10), enHex([.968, .007, N])); met('doux', assez(enHex([.485, Math.min(.05, neutre), N]), fJ, 4.7), assez(enHex([.78, Math.min(.035, neutre), N]), fN, 4.7, 1));
  met('trait', enHex([.9, Math.min(.018, neutre), N]), enHex([.385, Math.min(.06, neutre), N])); met('contour', assez(enHex([.7, Math.min(.03, neutre), N]), fJ.slice(0, 3), 3), assez(enHex([.5, Math.min(.05, neutre), N]), fN.slice(0, 3), 3, 1));
  /* le bouton plein : du blanc dessus si ça se lit, sinon de l'encre */
  const blanc = contraste(action, '#FFFFFF') >= 4.5 || aL < .66, plein = blanc ? assez(action, ['#FFFFFF'], 4.6) : action, pleinNuit = blanc ? assez(enHex([Math.max(aL, .52), aC, H]), ['#FFFFFF'], 4.6) : action;
  const noir = aC < .05 && aL < .42; /* un bouton noir de jour devient blanc de nuit, sinon il disparaît */
  met('action-fond', plein, noir ? '#F3F4F6' : pleinNuit); met('sur-action', blanc ? '#FFFFFF' : P.encre[0], noir ? '#14161B' : blanc ? '#FFFFFF' : P.encre[0]); met('action-bord', enHex([enOk(plein)[0] - .1, aC, H]), noir ? '#B9BDC7' : enHex([enOk(pleinNuit)[0] - .13, aC, H]));
  met('action-pale', enHex([.945, Math.min(.035, aC * .3), H]), enHex([.355, Math.min(.095, aC * .5), H])); met('action', assez(action, [...fJ, P['action-pale'][0]], 4.6), assez(enHex([.79, Math.min(.12, aC), H]), [...fN, P['action-pale'][1]], 4.6, 1));
  for (const [n, c] of [['ok', ok], ['alerte', alerte]]) { const [, C, h] = enOk(c), pale = [enHex([.945, .035, h]), enHex([.33, .055, h])]; met(n + '-pale', ...pale); met(n, assez(c, [...fJ, pale[0]], 4.6), assez(enHex([.82, Math.min(.13, C), h]), [...fN, pale[1]], 4.6, 1)); met(n + '-fond', assez(c, ['#FFFFFF'], 4.6), assez(c, ['#FFFFFF'], 4.6)) }
  met('inverse', enHex([.225, Math.min(.03, neutre), N]), enHex([.965, .006, N])); met('sur-inverse', '#FFFFFF', enHex([.225, Math.min(.03, neutre), N]));
  /* six teintes pour les tuiles : elles servent à se repérer, jamais à dire où toucher */
  for (const [n, h, C] of [['bleu', 262, .15], ['mauve', 298, .16], ['vert', 155, .12], ['corail', 18, .17], ['jaune', 78, .115], ['gris', N, Math.min(.045, neutre)]]) { const f = [enHex([n === 'jaune' ? .955 : .945, n === 'jaune' ? .07 : C * .27, h]), enHex([.355, C * .5, h])]; met('t-' + n + '-fond', ...f); met('t-' + n, assez(enHex([.52, C, h]), [f[0]], 4.6), assez(enHex([.84, C * .62, h]), [f[1]], 4.6, 1)) }
  /* la preuve, avec les vrais couples utilisés par style.css */
  const C = []; for (const [t, fonds, min] of [['encre', ['fond', 'carte', 'bloc', 'haut', 'haut2'], 7], ['doux', ['fond', 'carte', 'bloc', 'haut', 'haut2'], 4.5], ['action', ['fond', 'carte', 'bloc', 'haut', 'action-pale'], 4.5], ['sur-action', ['action-fond'], 4.5], ['ok', ['carte', 'ok-pale', 'haut'], 4.5], ['alerte', ['carte', 'alerte-pale', 'haut'], 4.5], ['contour', ['carte', 'fond'], 3], ...['bleu', 'mauve', 'vert', 'corail', 'jaune', 'gris'].map(n => ['t-' + n, ['t-' + n + '-fond'], 4.5])]) for (const f of fonds) for (const m of [0, 1]) C.push([t + ' sur ' + f, m ? 'nuit' : 'jour', contraste(P[t][m], P[f][m]), min]);
  return { P, C, enCss: Object.entries(P).map(([n, [j, k]]) => `  --${n}: ${j === k ? j : `light-dark(${j}, ${k})`};`).join('\n') };
}

/* réécrit le bloc des couleurs d'un theme.css, sans toucher au reste */
export function ecris(fichier, reglages) {
  const t = readFileSync(fichier, 'utf8'), r = palette(reglages), [a, b] = ['/* couleurs:début */', '/* couleurs:fin */'], i = t.indexOf(a), j = t.indexOf(b); if (i < 0 || j < 0) throw new Error('Il manque les repères « ' + a + ' » et « ' + b + ' » dans ' + fichier);
  writeFileSync(fichier, t.slice(0, i) + a + '\n  /* couleurs.mjs ' + Object.entries(reglages).filter(([, v]) => v).map(([k, v]) => `--${k}="${v}"`).join(' ') + ' */\n' + r.enCss + '\n  ' + t.slice(j)); return r;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const A = process.argv.slice(2), f = A.find(a => !a.startsWith('--')), o = Object.fromEntries(A.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
  if (!f) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n')); process.exit(2) }
  const { C } = ecris(f, o), rates = C.filter(([, , c, m]) => c < m - .02); console.log(`${C.length} couples vérifiés, de jour et de nuit. Le plus juste : ${C.sort((a, b) => a[2] / a[3] - b[2] / b[3]).slice(0, 3).map(([n, m, c]) => `${n} (${m}) ${c.toFixed(1)}`).join(', ')}.`); if (rates.length) { console.log('NE SE LIT PAS : ' + rates.map(([n, m, c, x]) => `${n} (${m}) ${c.toFixed(2)} au lieu de ${x}`).join(' ; ')); process.exitCode = 1 }
}
