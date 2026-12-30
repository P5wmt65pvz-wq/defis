/* Ton personnage, à sa place : dans le coin, en bas à droite, sur Aujourd’hui, Parcours, Cartes et Amis. Il te regarde, réagit quand on le touche, se laisse déplacer, et revient toujours (moteur : monde.js). */
/* Il parle peu (monsieur, 29/12/2026 : « fais moins parler le panda ») : à la bienvenue, quand la journée est réussie, et quand on le touche, une phrase toutes les deux minutes au plus. Le reste du temps, il répond par un geste. Porté, lancé ou chatouillé, il se tait. */
const CO = { parle: null, taps: [], large: 0, bille: 0, dit: -1e9 }, SILENCE = 12e4;
const COUCHE = matchMedia('(min-width:560px) and (max-height:500px)'); /* téléphone couché : pas la place, il couvrirait le bouton */
const ETROIT = matchMedia('(max-width:359px),(max-height:619px)'); /* petit téléphone : il est plus petit (style.css), et plus près du bord */
const PRESENT = () => ['jour', 'parcours', 'cartes', 'amis'].includes(VUE) && !!(E.saison || E.vu.bienvenue) && E.balade !== 0 && !COUCHE.matches;
const MA = MONDE.mascotte($('#compagnon'), $('#coBtn'), $('#coSvg'), {
  calme: CALME, dit: q => { if (q === 'tenu') vibre(14); if (q === 'mal' || q === 'encore' || q === 'ouf') vibre(26) }, suit: (x, y) => placeBulle(x, y), occupe: () => !$('#plein').hidden || $('#feuille').open, bords: () => [], sol: () => $('#nav').getBoundingClientRect().top,
  poste: () => innerWidth - (innerWidth >= 960 ? 74 : ETROIT.matches ? 47 : 56)
});
COUCHE.addEventListener('change', () => dessineCompagnon());
function dessineCompagnon() { const c = $('#compagnon'), k = E.perso; c.hidden = !PRESENT(); document.body.classList.toggle('avec-perso', !c.hidden); if (c.hidden) return; if (c.dataset.k !== k) { c.dataset.k = k; MA.habille(k, 0, 1); $('#coBtn').setAttribute('aria-label', PERSOS[k] + ', ton personnage') } MA.vit() }
/* une bulle à la taille de son texte, ouverte du côté où il y a la place, jamais hors de l’écran */
function serre(b) { b.style.width = ''; b.style.transition = 'none'; b.style.transform = 'none'; const r = document.createRange(); r.selectNodeContents(b); const l = [...r.getClientRects()], s = getComputedStyle(b), px = k => parseFloat(s[k]) || 0; if (l.length > 1) b.style.width = Math.ceil(Math.max(...l.map(x => x.right)) - Math.min(...l.map(x => x.left)) + px('paddingLeft') + px('paddingRight') + px('borderLeftWidth') + px('borderRightWidth') + 1) + 'px'; b.style.transform = ''; void b.offsetWidth; b.style.transition = ''; return b.offsetWidth }
/* à sa place, sur petit écran, la bulle est à côté de lui et prend toute la largeur : aucun mot de la page ne dépasse autour */
function placeBulle(x, y) { const b = $('#coBulle'); if (!b.classList.contains('on')) return; const chez = innerWidth < 960 && x > innerWidth - 66 && y > $('#nav').getBoundingClientRect().top - 30; b.classList.toggle('cote', chez); if (chez) { b.classList.add('droite'); b.classList.remove('bas'); b.style.translate = ''; b.style.width = Math.round(x - 40) + 'px'; return } b.style.width = CO.serre || ''; const w = CO.large || 200, d = x > innerWidth / 2, g = d ? x + 42 - w : x - 42; b.classList.toggle('droite', d); b.classList.toggle('bas', y < 170); b.style.translate = Math.round(Math.max(8 - g, Math.min(0, innerWidth - 8 - g - w))) + 'px 0' }
function bulle(t) {
  if ($('#compagnon').hidden || !t) return; if (!$('#feuille').open) TOAST.classList.remove('la', 'agit'); t = lie(t); const b = $('#coBulle'), o = MA.ou(); if (b.textContent !== t) { b.classList.remove('on'); b.textContent = t; CO.large = serre(b); CO.serre = b.style.width }
  b.classList.add('on'); placeBulle(o.x, o.y); const ms = Math.max(1800, 1000 + t.length * 58); MA.parle(Math.min(ms - 300, t.length * 62)); clearTimeout(CO.parle); CO.parle = setTimeout(() => b.classList.remove('on'), ms);
}
const parle = t => { bulle(t); MA.joie() };
/* un mot pour les grands moments (bienvenue, journée réussie), si rien n’est ouvert. mot() choisit la phrase au dernier moment ('' : il se tait) */
function parleLibre(mot) { if (VUE !== 'jour' || !$('#plein').hidden || $('#feuille').open) return; const t = mot(); if (t) parle(t) }
/* ce qu’il pense de ta journée, avec sa voix à lui */
function avis(c = D.auj()) { const V = VOIX[E.perso] || VOIX.panda, S = E.saison; if (!S || !enCours(c)) return hasard(V.libre); const x = D.jour(E, c), r = x.seuil - x.n, h = D.maintenant().getHours(), y = D.jour(E, D.plus(c, -1)); if (x.pause) return hasard(V.pause); if (x.tenu) return hasard(V.tenu); if (x.libre) return hasard(V.libre); if (!x.n && !y.hors && !y.pause && !y.libre && !y.tenu && Math.random() < .5) return hasard(V.rate); if (r === 1) return hasard(V.une); if (h >= 22 || h < 3) return Math.random() < .5 ? hasard(V.tard) : hasard(V.reste).replace('{r}', s_(r, 'règle')); return x.n ? hasard(V.reste).replace('{r}', s_(r, 'règle')) : hasard(V.matin) }
$('#coBtn').onclick = () => {
  if (MA.glisse()) return; vibre(12); const t = Date.now(), V = VOIX[E.perso] || VOIX.panda; CO.taps = CO.taps.filter(x => t - x < 2600); CO.taps.push(t); if (CO.taps.length >= 7) { CO.taps = []; MA.fache(); return }
  MA.reagit(); if (t - CO.dit < SILENCE) return; CO.dit = t; bulle(t - CO.bille < 12e3 ? hasard(V.bille) : avis());
};
