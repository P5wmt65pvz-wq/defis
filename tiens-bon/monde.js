/* Fabriqué par outils/tiens-bon/monde.cjs à partir de pompes/ : ne pas modifier ici. */
const MONDE = (() => {
/* ===== persos.js ===== */
/* Les créatures de la bande : le catalogue et les images fixes (dossier persos/, fabriquées par node tests/images.cjs).
   La créature qui bouge est dans mascotte.js (la vie) et peint.js (le dessin).
   Six : celles de la planche de monsieur. Les huit premières sont rangées dans outils/creatures/rangees/. Une image = persos/<id>[-c1|-c2|-c3][-joie|-effort|-compte].webp.
   Partout, une « tenue » tient en un nombre : couleur + 10 × (forme − 1). */
/* noms : un par forme ; mots : ce qu'elle raconte quand on la touche ; voix : ce qu'elle dit pendant la série et juste après ({r} = ce qui reste, {n} = ce qu'on vient de faire) */
const DEPART = 'panda'; // celle que tout le monde a en arrivant
const PERSOS = [
  /* deux dessins : assis (peint.js) et debout (betes.js). Une seule forme pour l'instant, pour toutes */
  { id: 'panda', noms: ['Pandodo'], max: 1, quoi: 'Panda gourmand', cond: 'Offert au départ', desc: 'Il mange, il dort, et entre les deux il te regarde bouger.', mots: ['Tu veux un bout de bambou ?', 'Je ne dors pas. Je recharge.'],
    voix: { debut: 'Vas-y, je tiens le bambou.', effort: ['Crounch. Pardon, continue.', 'Tout doux, tout rond.', 'Encore {r}, et on goûte.', 'Tu bouges pour deux, là.'], moitie: 'La moitié. Je croque la mienne.', derniere: 'La dernière, et on s’assoit.', fini: 'Fini ! Viens, il y a de la place.', rab: '{n} de rab ? Même moi, je cale.', fete: 'Bambou pour tout le monde !', part: 'Encore {r}. Je te garde une feuille.' } },
  /* les cinq autres : dessinées sur quatre pattes (moteur : betes.js), sauf Fennétoile, assis. Même planche, dessinée pour nous : outils/creatures/peints/planche-six.jpg */
  { id: 'tortue', noms: ['Tortulotus'], max: 1, quoi: 'Tortue au lotus', cond: 'Tiens 3 jours d’affilée, en pompes ou en sport', desc: 'Il porte un étang sur son dos. Personne ne l’a jamais vu courir.', mots: ['J’arrive. J’arrive.', 'Attention à la fleur.'],
    voix: { debut: 'On y va. Doucement.', effort: ['Rien ne presse.', 'Un. Puis un autre.', 'Encore {r}. On a la journée.', 'Respire comme un étang.'], moitie: 'La moitié. Déjà ? Bien.', derniere: 'La dernière. Prends ton temps.', fini: 'Voilà. Arrivés ensemble.', rab: '{n} de plus. Quelle vitesse.', fete: 'La fleur s’est ouverte.', part: 'Encore {r}. Je n’ai pas bougé.' } },
  { id: 'fennec', noms: ['Fennétoile'], max: 1, quoi: 'Fennec des étoiles', cond: 'Fais une première sortie avec ta bande', desc: 'Il a décroché une étoile. Il te la prête, si tu fais attention.', mots: ['Tu as fait un vœu ?', 'J’entends tout, tu sais.'],
    voix: { debut: 'Fais un vœu, et c’est parti.', effort: ['Tu brilles.', 'J’entends ton cœur d’ici !', 'Encore {r}, je compte avec toi.', 'Plus haut que la lune !'], moitie: 'Mi-chemin vers la lune !', derniere: 'La dernière. Vise l’étoile.', fini: 'Celle-là, je l’accroche au ciel.', rab: '{n} de plus ? Pluie d’étoiles !', fete: 'Ce soir, tout le ciel te regarde.', part: 'Encore {r}. La nuit est longue.' } },
  { id: 'mouton', noms: ['Moutonnerre'], max: 1, quoi: 'Mouton d’orage', cond: 'Gagne 100 billes en tout', desc: 'Il râle, il gronde, et il vient quand même.', mots: ['Quoi ?', 'Touche pas la laine. Ça pique.'],
    voix: { debut: 'Bon. On s’y met ?', effort: ['Mouais. Pas mal.', 'Ça gronde, là.', 'Encore {r}. Je ne bêlerai pas deux fois.', 'Tu fais des étincelles. C’est ma laine.'], moitie: 'Moitié. Ne souris pas.', derniere: 'La dernière. Tonnerre !', fini: 'C’est fait. Je n’ai pas pleuré.', rab: '{n} de rab. Tu m’énerves. Bravo.', fete: 'D’accord. Là, je suis content.', part: 'Il en reste {r}. Je boude en attendant.' } },
  { id: 'chat', noms: ['Glachaton'], max: 1, quoi: 'Chaton de glace', cond: 'Bouge 7 jours en même temps qu’un ami', desc: 'Un cœur tendre dans un glaçon. À garder loin du soleil.', mots: ['Je ne fonds pas. Je transpire.', 'Caresse vite, ça gèle.'],
    voix: { debut: 'Glisse-toi dans la série.', effort: ['Frais, net, propre.', 'Tu chauffes, je goutte.', 'Encore {r}, avant que je fonde.', 'Doucement, ça glisse.'], moitie: 'Moitié. À moitié fondu, aussi.', derniere: 'La dernière, et on se refroidit.', fini: 'Miaou. C’est dans la glace.', rab: '{n} de plus ? J’en ai la queue qui goutte.', fete: 'Je fonds. Vraiment. Une serpillière ?', part: 'Encore {r}. Je reste au frais.' } },
  { id: 'cerbere', noms: ['Cerbraise'], max: 1, quoi: 'Chien à trois têtes', cond: 'Tiens 30 jours d’affilée, ou fais 3 sorties', desc: 'Trois têtes, un seul avis : tu peux en faire une de plus.', mots: ['Ouaf. Ouaf. Ouaf.', 'On n’est jamais seul, à trois.'],
    voix: { debut: 'Trois, deux, un… chacun son chiffre.', effort: ['Ça chauffe !', 'Six yeux sur toi. Continue.', 'Encore {r}. On a voté.', 'La tête de gauche est épatée.'], moitie: 'La moitié. On se partage le reste ?', derniere: 'La dernière. Tous ensemble !', fini: 'Fini ! Triple ouaf.', rab: '{n} de rab. Même celle du milieu applaudit.', fete: 'Trois têtes, un seul hurlement !', part: 'Encore {r}. On garde la porte.' } }
];
for (const p of PERSOS) p.nom = p.noms[0];
/* ce qu'il faut pour passer à la forme suivante : des billes gagnées avec elle, et pour la dernière, une sortie entre amis */
const FORMES = [null, { billes: 0 }, { billes: 60 }, { billes: 200, sorties: 1 }];
/* couleurs, comme des tenues : gagnées au total de billes, portées par n'importe quelle créature */
const COULEURS = [{ nom: 'Origine', pts: 0 }, { nom: 'Menthe', pts: 50 }, { nom: 'Rubis', pts: 250 }, { nom: 'Cosmos', pts: 1000 }];
/* chaque couleur tourne les teintes du dessin : [degrés, vivacité, clarté] */
const TEINTES = {};
/* les créatures peintes changent de pelage : seul le gris foncé du dessin prend la couleur (rouge, vert, bleu), le reste ne bouge pas. Images : persos/<id>-c<couleur>… (tests/images.cjs).
   Pour les autres, une seule famille de couleurs du dessin tourne (le lotus, les flammes, la laine…) : [teinte de, à, vivacité de, à, puis degrés, vivacité ×, clarté ×] */
const TOURNE = (z, l) => l.map(c => [...z, ...c]);
const PELAGES = { panda: [[34, 128, 104], [172, 44, 54], [98, 66, 168]],
  tortue: TOURNE([318, 372, .2, 1], [[-175, 1.05, 1], [14, 1.5, .88], [-78, .95, 1]]), fennec: TOURNE([14, 42, .06, .64], [[118, .75, 1], [-26, 1.25, .95], [228, .75, 1]]),
  cerbere: TOURNE([338, 418, .5, 1], [[135, .9, 1], [-38, 1, 1], [240, .85, 1]]), mouton: TOURNE([195, 262, .06, .5], [[-58, 1.7, 1.04], [135, 1.9, 1], [50, 1.9, 1.02]]), chat: TOURNE([165, 235, .03, 1], [[-42, 1.1, 1], [152, .9, 1], [68, .9, 1]]) };
/* une créature qui n'existe plus (ancien enregistrement, ami pas à jour) devient celle du départ */
const persoSur = id => PERSOS.some(p => p.id === id) ? id : DEPART;
/* certaines créatures n'ont pas (encore) leurs trois formes */
const formeMax = id => (PERSOS.find(p => p.id === id) || {}).max || 3;
const couleurDe = t => (t || 0) % 10, formeDe = t => Math.min(3, Math.floor((t || 0) / 10) + 1), tenue = (couleur, forme) => (couleur || 0) + 10 * ((forme || 1) - 1);
const teintDe = (id, t) => { const c = couleurDe(t); return c && PELAGES[id] ? [0, 1, 1, PELAGES[id][c - 1]] : c && TEINTES[id] ? TEINTES[id][c - 1] : [0, 1, 1] };
const persoFiltre = (id, t) => { const [d, v, l] = teintDe(id, t); return d ? 'hue-rotate(' + d + 'deg) saturate(' + v + ') brightness(' + l + ')' : '' };
const persoImg = (id, h, t) => 'persos/' + id + (Math.min(formeDe(t), formeMax(id)) > 1 ? '-' + formeDe(t) : '') + (couleurDe(t) && PELAGES[id] ? '-c' + couleurDe(t) : '') + (h === 'joie' || h === 'effort' || h === 'compte' ? '-' + h : '') + '.webp';
/* la même créature, une autre humeur : à partir du chemin d'une image déjà là */
const persoHumeur = (src, h) => src.replace(/(-joie|-effort|-compte)?\.webp$/, (h ? '-' + h : '') + '.webp');
const persoSVG = (id, h, t) => '<img class="perso" src="' + persoImg(id, h, t) + '" alt="" width="320" height="320" draggable="false"' + (persoFiltre(id, t) ? ' style="filter:' + persoFiltre(id, t) + '"' : '') + '>';

/* ===== billes.js ===== */
/* Les billes de la récré : dessinées à la main sur un canvas, une fois par taille, puis réutilisées. */
const BILLES = [
  { id: 'coccinelle', nom: 'Coccinelle', c: '#F0322B', d: '#A50F1D', m: 'pois', x: '#2A1036' },
  { id: 'abeille', nom: 'Abeille', c: '#FFC21A', d: '#D98200', m: 'rayures', x: '#2A1036' },
  { id: 'grenouille', nom: 'Grenouille', c: '#3DBE4B', d: '#0F7A3C', m: 'oeil', x: '#F4FF8A' },
  { id: 'lagon', nom: 'Lagon', c: '#18B6D9', d: '#0868A8', m: 'vague', x: '#E8FFFB' },
  { id: 'galaxie', nom: 'Galaxie', c: '#4B2FC4', d: '#1C0F5E', m: 'etoiles', x: '#FFE9A8' },
  { id: 'fraise', nom: 'Chewing-gum', c: '#FF7DB6', d: '#D8327F', m: 'spirale', x: '#FFF3F8' },
  { id: 'clementine', nom: 'Clémentine', c: '#FF8A1F', d: '#D24A00', m: 'quartiers', x: '#FFE3B0' },
  { id: 'porcelaine', nom: 'Porcelaine', c: '#FFFDF6', d: '#B9B4D6', m: 'filets', x: '#2F63F0' },
  { id: 'reglisse', nom: 'Réglisse', c: '#3A3350', d: '#15101F', m: 'spirale', x: '#F7F2E8' },
  { id: 'raisin', nom: 'Raisin', c: '#9A4DE8', d: '#5A1AA8', m: 'oeil', x: '#FFC9F6' }
];
const billeDe = id => BILLES.find(b => b.id === id) || BILLES[0];
/* le motif, sans la lumière (c'est lui qui tourne quand la bille roule) */
function motif(g, b, R) {
  const f = g.createRadialGradient(-R * .3, -R * .35, R * .1, 0, 0, R * 1.05);
  f.addColorStop(0, b.c); f.addColorStop(.62, b.c); f.addColorStop(1, b.d);
  g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = f; g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip();
  g.fillStyle = g.strokeStyle = b.x; g.lineCap = 'round';
  if (b.m === 'pois') { for (const [x, y, r, e] of [[-.32, -.42, .19, .95], [.4, -.3, .2, .85], [-.02, .12, .22, 1], [-.62, .16, .16, .62], [.62, .3, .16, .62], [-.22, .66, .17, .72], [.34, .74, .13, .5], [.08, -.82, .15, .5]]) { g.save(); g.translate(x * R, y * R); g.rotate(Math.atan2(y, x)); g.scale(e, 1); g.beginPath(); g.arc(0, 0, r * R, 0, 7); g.fill(); g.restore(); } }
  if (b.m === 'rayures') { g.lineWidth = R * .26; for (const y of [-.52, .02, .56]) { g.beginPath(); g.moveTo(-R * 1.1, y * R - R * .06); g.quadraticCurveTo(0, y * R + R * .34 * (1 - Math.abs(y) * .4), R * 1.1, y * R - R * .06); g.stroke(); } }
  if (b.m === 'oeil') {
    g.globalAlpha = .95;
    for (const [a, l, w] of [[-.55, .92, .2], [.35, .92, .26], [1.25, .8, .16]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -l * R); g.quadraticCurveTo(w * 2.1 * R, 0, 0, l * R); g.quadraticCurveTo(-w * .5 * R, 0, 0, -l * R); g.fill(); g.restore(); }
    g.globalAlpha = .5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(R * .04, 0, R * .07, R * .6, .5, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  if (b.m === 'vague') { g.globalAlpha = .92; g.lineWidth = R * .17; for (const y of [-.45, 0, .45]) { g.beginPath(); g.moveTo(-R, y * R); g.bezierCurveTo(-R * .4, (y - .46) * R, R * .4, (y + .46) * R, R, y * R); g.stroke(); } g.globalAlpha = 1; }
  if (b.m === 'etoiles') {
    const n = g.createRadialGradient(R * .2, R * .1, 0, R * .2, R * .1, R * .9); n.addColorStop(0, 'rgba(255,120,220,.85)'); n.addColorStop(.5, 'rgba(120,90,255,.45)'); n.addColorStop(1, 'rgba(120,90,255,0)'); g.fillStyle = n; g.fillRect(-R, -R, 2 * R, 2 * R);
    g.fillStyle = b.x; for (const [x, y, r] of [[-.4, -.38, .13], [.36, -.5, .07], [.5, .12, .1], [-.55, .2, .07], [-.1, .52, .12], [.24, .7, .06], [-.02, -.1, .06]]) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = (i % 2 ? .36 : 1) * r * R; g.lineTo(x * R + Math.cos(a) * q, y * R + Math.sin(a) * q); } g.fill(); }
  }
  if (b.m === 'spirale') { g.lineWidth = R * .23; g.beginPath(); for (let t = 0; t < 13; t += .2) { const q = R * (.05 + t * .083); g.lineTo(Math.cos(t) * q, Math.sin(t) * q); } g.stroke(); }
  if (b.m === 'quartiers') { g.globalAlpha = .95; g.lineWidth = R * .085; g.beginPath(); g.arc(0, 0, R * .8, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(Math.cos(i * .785) * R * .12, Math.sin(i * .785) * R * .12); g.lineTo(Math.cos(i * .785) * R * .8, Math.sin(i * .785) * R * .8); g.stroke(); } g.globalAlpha = 1; }
  if (b.m === 'filets') { g.lineWidth = R * .11; for (const [a, k] of [[.35, .3], [.35, -.32], [-.75, .12]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-R, k * R); g.quadraticCurveTo(0, k * R + R * .3, R, k * R); g.stroke(); g.restore(); } g.strokeStyle = '#F0322B'; g.lineWidth = R * .07; g.save(); g.rotate(1.1); g.beginPath(); g.moveTo(-R, 0); g.quadraticCurveTo(0, R * .3, R, 0); g.stroke(); g.restore(); }
  g.restore();
}
/* la lumière (elle ne tourne pas) : bord assombri, reflet, goutte de lumière en bas */
function lumiere(g, b, R) {
  let f = g.createRadialGradient(-R * .28, -R * .34, R * .2, 0, 0, R);
  f.addColorStop(0, 'rgba(255,255,255,.16)'); f.addColorStop(.55, 'rgba(255,255,255,0)'); f.addColorStop(.82, 'rgba(30,10,70,.12)'); f.addColorStop(1, 'rgba(30,10,70,.44)');
  g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = f; g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, R * .99, 0, 7); g.clip();
  f = g.createRadialGradient(R * .3, R * .62, 0, R * .3, R * .62, R * .52); f.addColorStop(0, 'rgba(255,255,255,.62)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(-R, -R, 2 * R, 2 * R);
  g.restore();
  g.save(); g.rotate(-.72); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(0, -R * .6, R * .27, R * .135, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(-R * .66, -R * .17, R * .065, 0, 7); g.fill();
}
const _tampon = {};
function tampon(id, r, dpr, couche) {
  const k = id + '|' + r + '|' + dpr + '|' + couche; if (_tampon[k]) return _tampon[k];
  const c = document.createElement('canvas'), T = Math.ceil((r + 1.5) * 2 * dpr); c.width = c.height = T;
  const g = c.getContext('2d'); g.translate(T / 2, T / 2); g.scale(dpr, dpr);
  (couche ? lumiere : motif)(g, billeDe(id), r);
  return _tampon[k] = c;
}
/* une bille seule (choix, pastilles, listes) */
function peintBille(cv, id, taille) {
  const d = Math.min(3, window.devicePixelRatio || 1), T = taille || cv.clientWidth || 40; cv.width = cv.height = Math.round(T * d); cv.style.width = cv.style.height = T + 'px';
  const g = cv.getContext('2d'), R = T / 2 - 1; g.setTransform(d, 0, 0, d, T / 2 * d, T / 2 * d); motif(g, billeDe(id), R); lumiere(g, billeDe(id), R);
}
/* le bocal : de vraies billes qui tombent, roulent et se tassent.
   Une bille = { id: motif, r: rayon, o: à qui elle est, v: combien de pompes elle vaut }. */
function creeBocal(cv, forme) {
  const g = cv && cv.getContext('2d'); let W = 0, H = 0, D = 1; const B = [], attente = [];
  let marche = false, avant = 0, calme = 0, choc = () => { }, fin = () => { }, tombe = () => { }, gx = 0, gy = 1, doigt = null, pasN = 7, muet = false;
  const F = Object.assign({ x: 0, y: 0, w: 100, h: 100, rc: 30, col: 60, colH: 26 }, forme);
  /* F.L = largeur logique du dessin (le bocal peut être affiché plus grand) ; F.haut = marge au-dessus, d'où tombent les billes */
  const taille = () => { if (!cv) return; const d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; D = d * (F.L ? W / F.L : 1) || d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
  /* distance au verre : corps arrondi + col ouvert vers le haut */
  function paroi(b) {
    const cx = F.x + F.w / 2, hautCorps = F.y + F.colH;
    if (b.y < hautCorps + 4) { const m = F.col / 2 - b.r; if (Math.abs(b.x - cx) > m && b.y < hautCorps + b.r * .5) { const n = Math.sign(b.x - cx); b.x = cx + n * m; b.nx = -n; b.ny = 0; b.t = 1; } if (b.y < hautCorps) return; }
    const hh = F.h - F.colH, cy = hautCorps + hh / 2, qx = Math.abs(b.x - cx) - (F.w / 2 - F.rc), qy = Math.abs(b.y - cy) - (hh / 2 - F.rc);
    if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy), m = F.rc - b.r; if (l > m) { const ux = qx / l * Math.sign(b.x - cx), uy = qy / l * Math.sign(b.y - cy), e = l - m; if (b.y > cy || Math.abs(b.x - cx) > F.col / 2 - b.r) { b.x -= ux * e; b.y -= uy * e; b.nx = -ux; b.ny = -uy; b.t = 1; } } }
    else { const mx = F.w / 2 - b.r, my = hh / 2 - b.r; if (Math.abs(b.x - cx) > mx) { const n = Math.sign(b.x - cx); b.x = cx + n * mx; b.nx = -n; b.ny = 0; b.t = 1; } if (b.y - cy > my) { b.y = cy + my; b.nx = 0; b.ny = -1; b.t = 1; } }
  }
  let maille = 20; const grille = new Map(), cogne = (f, r) => { if (!muet) choc(f, r); };
  function pas(dt) {
    const G = 1900;
    for (const b of B) { b.px = b.x; b.py = b.y; b.vx += gx * G * dt; b.vy += gy * G * dt; b.vx *= .9985; b.vy *= .9985; b.x += b.vx * dt; b.y += b.vy * dt; b.t = 0; }
    grille.clear(); for (let i = 0; i < B.length; i++) { const b = B[i], k = (Math.floor(b.x / maille) + 500) * 4096 + Math.floor(b.y / maille) + 1000; let l = grille.get(k); if (!l) grille.set(k, l = []); l.push(i); b.k = k; }
    for (let i = 0; i < B.length; i++) {
      const a = B[i]; for (let ox = -1; ox < 2; ox++) for (let oy = -1; oy < 2; oy++) {
        const l = grille.get(a.k + ox * 4096 + oy); if (!l) continue;
        for (const j of l) { if (j <= i) continue; const b = B[j]; let dx = b.x - a.x, dy = b.y - a.y; const s = a.r + b.r, q = dx * dx + dy * dy; if (q >= s * s || q === 0) continue; const d = Math.sqrt(q), e = s - d; dx /= d; dy /= d; const ma = b.m / (a.m + b.m), mb = 1 - ma; a.x -= dx * e * ma; a.y -= dy * e * ma; b.x += dx * e * mb; b.y += dy * e * mb; a.t = b.t = 1; const vr = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy; if (vr < -90) cogne(Math.min(1, -vr / 900), Math.min(a.r, b.r)); const f = .06, tx = -dy, ty = dx, vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty; a.x += tx * vt * dt * f * ma; a.y += ty * vt * dt * f * ma; b.x -= tx * vt * dt * f * mb; b.y -= ty * vt * dt * f * mb; a.w += vt / a.r * .02; b.w += vt / b.r * .02; }
      }
    }
    for (const b of B) {
      if (doigt) { const dx = b.x - doigt.x, dy = b.y - doigt.y, s = b.r + 22, d = Math.hypot(dx, dy); if (d < s && d > 0) { b.x += dx / d * (s - d) * .5; b.y += dy / d * (s - d) * .5; } }
      const vy0 = b.vy, vx0 = b.vx; b.nx = b.ny = 0; paroi(b);
      let vx = (b.x - b.px) / dt, vy = (b.y - b.py) / dt;
      if (b.nx || b.ny) { const vn = vx0 * b.nx + vy0 * b.ny; if (vn < -110) { const re = .28; vx += b.nx * -vn * re; vy += b.ny * -vn * re; cogne(Math.min(1, -vn / 1000), b.r); } vx *= .996; }
      const v = Math.hypot(vx, vy), max = 1500; if (v > max) { vx *= max / v; vy *= max / v; } b.vx = vx; b.vy = vy; b.a += (b.w = b.w * .9 + vx / b.r * .1) * dt;
    }
  }
  /* peint les billes dans n'importe quel dessin (l'accueil, la vidéo filmée, la carte à partager) */
  function peins(c, dx, dy, d) { for (const b of B) { const r = b.r, a = tampon(b.id, r, d, 0), l = tampon(b.id, r, d, 1), T = a.width / d; c.save(); c.translate(dx + b.x, dy + b.y); c.rotate(b.a); c.drawImage(a, -T / 2, -T / 2, T, T); c.restore(); c.drawImage(l, dx + b.x - T / 2, dy + b.y - T / 2, T, T); } }
  function dessine() { if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(D, 0, 0, D, 0, 0); peins(g, 0, F.haut || 0, D); }
  let dernier = 0;
  function avance(dt) { dernier += dt * 1000; while (attente.length && dernier >= attente[0].d) { dernier = 0; const n = attente.shift(); B.push(n.b); tombe(n.b); calme = 0; } if (!attente.length && dernier > 1e3) dernier = 1e3; for (let i = 0; i < pasN; i++) pas(dt / pasN); }
  function image(t) {
    if (!marche) return; const dt = Math.min(.034, (t - avant) / 1000 || .016); avant = t; avance(dt);
    dessine(); let m = 0; for (const b of B) m = Math.max(m, Math.hypot(b.x - (b.ox || 0), b.y - (b.oy || 0))), b.ox = b.x, b.oy = b.y;
    calme = m < .22 && !attente.length && !doigt ? calme + 1 : 0; if (calme > 24) { marche = false; fin(); return; } requestAnimationFrame(image);
  }
  const reveille = () => { calme = 0; if (cv && !marche) { marche = true; avant = performance.now(); requestAnimationFrame(image); } };
  const neuve = (l, x, y) => ({ id: l.id, r: l.r, o: l.o, v: l.v || 1, m: l.r * l.r, x, y, vx: (Math.random() - .5) * 60, vy: 0, a: Math.random() * 6, w: 0 });
  const reMaille = l => { maille = Math.max(12, maille, ...l.map(b => b.r * 2.05)); };
  return {
    B, F, attente, taille, reveille, dessine, peins, avance, leger() { pasN = 4; },
    /* pose tout de suite un lot, rangé en quinconce puis tassé (sans animation) */
    remplis(liste) {
      B.length = 0; attente.length = 0; maille = 12; reMaille(liste); const cx = F.x + F.w / 2; let y = F.y + F.h, i = 0, rang = 0;
      const l = liste.slice().sort((a, b) => b.r - a.r + (Math.random() - .5) * .01);
      while (i < l.length) { const r = l[i].r, bas = F.y + F.h - (y - r), creux = bas < F.rc ? F.rc - Math.sqrt(Math.max(0, F.rc * F.rc - (F.rc - bas) * (F.rc - bas))) : 0, demi = Math.max(r, F.w / 2 - creux - r); y -= rang ? r * 1.78 : r + 1; const n = Math.max(1, Math.floor(demi * 2 / (r * 2.03)) + (rang % 2 ? 0 : 1)); for (let k = 0; k < n && i < l.length; k++, i++) B.push(neuve(l[i], cx + (k - (n - 1) / 2) * r * 2.03 + (Math.random() - .5), y)); rang++; if (y < F.y - 200) y = F.y + F.h - 20; }
      muet = true; for (let k = 0; k < 260; k++) pas(.004); for (const b of B) b.vx = b.vy = 0; muet = false; dessine(); reveille();
    },
    verse(liste, cadence = 70) { const cx = F.x + F.w / 2; reMaille(liste); for (const l of liste) attente.push({ d: cadence, b: Object.assign(neuve(l, cx + (Math.random() - .5) * Math.max(2, F.col - 2 * l.r - 6), (F.ciel === undefined ? -(F.haut || 0) : F.ciel) - l.r - 4), { vy: 260 }) }); reveille(); },
    /* enlève les k dernières billes qui répondent au test ; rend ce qu'il a enlevé */
    retire(test, k = 1e9) { const o = []; for (let i = attente.length - 1; i >= 0 && k > 0; i--) if (test(attente[i].b)) { o.push(attente.splice(i, 1)[0].b); k--; } for (let i = B.length - 1; i >= 0 && k > 0; i--) if (test(B[i])) { o.push(B.splice(i, 1)[0]); k--; } if (o.length) reveille(); return o; },
    secoue(f) { for (const b of B) { b.vx += (Math.random() - .5) * 700 * f; b.vy -= Math.random() * 620 * f; } reveille(); },
    gravite(x, y) { gx = x; gy = y; reveille(); },
    doigt(p) { doigt = p; reveille(); },
    quandChoc(f) { choc = f; }, quandFini(f) { fin = f; }, quandTombe(f) { tombe = f; }
  };
}
/* rayon d'une bille pour que l'objectif remplisse pile le bocal */
function rayonBille(F, objectif, plein = .92) { const aire = F.w * (F.h - F.colH) * plein - F.rc * F.rc * .86; return Math.sqrt(aire * .84 / Math.PI / Math.max(1, objectif)); }
/* au-delà de 170 pompes par semaine, des calots valent 10 ; au-delà de 1 700, des boulards valent 100 (comme dans la cour) */
const echelleBilles = objectif => objectif <= 170 ? 1 : objectif <= 1700 ? 10 : 100;
function jetons(n, ech) { const l = []; if (ech >= 100) { for (let i = Math.floor(n / 100); i > 0; i--) l.push(100); n %= 100; } if (ech >= 10) { for (let i = Math.floor(n / 10); i > 0; i--) l.push(10); n %= 10; } for (; n > 0; n--) l.push(1); return l; }
const billeHTML = (id, t) => '<canvas class="bil" data-b="' + billeDe(id).id + '" width="' + t * 2 + '" height="' + t * 2 + '" style="width:' + t + 'px;height:' + t + 'px" aria-hidden="true"></canvas>';
/* peint toutes les petites billes d'un morceau de page (rapide : tampons déjà prêts) */
function peintBilles(box) { box.querySelectorAll('canvas.bil:not([data-ok])').forEach(c => { const t = parseFloat(c.style.width), g = c.getContext('2d'), R = t / 2 - .6; c.dataset.ok = 1; g.setTransform(2, 0, 0, 2, t, t); for (const k of [0, 1]) { const m = tampon(c.dataset.b, R, 2, k), T = m.width / 2; g.drawImage(m, -T / 2, -T / 2, T, T); } }); }

/* ===== pantin.js ===== */
/* Les créatures vivantes : un dessin peint, découpé (corps, bras, paupières) et posé sur un squelette.
   Chaque point du dessin suit un peu le corps, la tête, une jambe ou la queue : rien ne casse, rien ne s'allonge.
   Dessins : persos/vif/<id>-<stade>.webp ; squelettes : pantins.js (fabriqués par outils/creatures).
   Repère d'une pose : boîte de 100 unités, pieds au sol à y = 104, comme dans mascotte.js. */
(function () {
  const REPOS = { cx: 50, cy: 59, r: 0, yaw: 24, pit: 0, sx: 1, sy: 1, hlx: 13, hly: 79, hlz: 6, hrx: 87, hry: 79, hrz: 6, flx: 38, fly: 97, flz: 3, frx: 62, fry: 97, frz: 3, lx: 0, ly: 0, px: 0, pz: 0 };
  const TAILLE = [0, 100, 114, 128], RD = Math.PI / 180, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (a, b, v) => { v = borne((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) }, tour = a => ((a + 180) % 360 + 360) % 360 - 180;
  const OEIL = { joie: 'joie', effort: 'effort', mal: 'effort', dodo: 'clos', compte: 'clos' };
  /* couleurs : tourne les teintes sans toucher à la lumière (t : degrés, v : vivacité, l : clarté) ; même calcul que « hue-rotate() saturate() brightness() » sur les images fixes */
  function matrice(t, v, l) { const c = Math.cos(t * RD) * v, s = Math.sin(t * RD) * v; return [.213 + .787 * c - .213 * s, .213 - .213 * c + .143 * s, .213 - .213 * c - .787 * s, .715 - .715 * c - .715 * s, .715 + .285 * c + .14 * s, .715 - .715 * c + .715 * s, .072 - .072 * c + .928 * s, .072 - .072 * c - .283 * s, .072 + .928 * c + .072 * s].map(x => x * l) }
  const VS = 'attribute vec4 p;varying vec2 t;uniform vec3 c;void main(){t=p.zw;gl_Position=vec4((p.x-c.x)/c.z*2.-1.,1.-(p.y-c.y)/c.z*2.,0.,1.);}';
  const FS = 'precision mediump float;varying vec2 t;uniform sampler2D s;uniform mat3 m;void main(){vec4 k=texture2D(s,t);gl_FragColor=vec4(clamp(m*k.rgb,0.,k.a),k.a);}';

  /* un squelette prêt à servir : tout en unités de pose */
  const faits = {};
  function squelette(nom) {
    if (faits[nom]) return faits[nom]; const d = window.PANTINS && PANTINS[nom]; if (!d) return null;
    const H = TAILLE[+nom.slice(-1)] || 100, k = H / (d.b[3] - d.b[1]), xc = (d.piG[0] + d.piD[0]) / 2, U = p => p && [50 + (p[0] - xc) * k, 104 + (p[1] - d.b[3]) * k], E = 512 / 800;
    const s = { H, g: H / 100, k, n: d.v.length / 7, base: [], bras: {}, f: [], cou: U(d.cou), qu: U(d.qu), haG: U(d.haG), haD: U(d.haD), piG: U(d.piG), piD: U(d.piD), epG: U(d.epG), epD: U(d.epD), maG: U(d.maG), maD: U(d.maD), lG: d.lG, lD: d.lD, der: d.der || [], yeux: d.y };
    s.c = [(s.haG[0] + s.haD[0]) / 2, (s.cou[1] + (s.haG[1] + s.haD[1]) / 2) / 2]; s.haut = 104 - H;
    for (let i = 0; i < d.v.length; i += 7) { const [x, y] = U([d.v[i], d.v[i + 1]]); s.base.push({ x, y, u: d.v[i] * E / 1024, w: d.v[i + 1] * E / 512, p: d.v.slice(i + 2, i + 7).map(v => v / 100), t: Math.pow(borne((s.cou[1] - y) / (s.cou[1] - s.haut) - .42, 0, 1) / .58, 2) }) }
    const carre = r => ({ x0: r[0], y0: r[1], l: r[2], h: r[3], u: r[4] / 1024, w: r[5] / 512, du: r[6] / 1024, dw: r[7] / 512 }), Q = 6;
    for (const c of 'GD') { const r = carre(d['b' + c]), S = s['ep' + c], M = s['ma' + c], vx = M[0] - S[0], vy = M[1] - S[1], L = vx * vx + vy * vy, pts = [];
      for (let j = 0; j <= Q; j++) for (let i = 0; i <= Q; i++) { const [x, y] = U([r.x0 + r.l * i / Q, r.y0 + r.h * j / Q]), t = ((x - S[0]) * vx + (y - S[1]) * vy) / L; pts.push({ x: x - S[0], y: y - S[1], u: r.u + r.du * i / Q, w: r.w + r.dw * j / Q, t: doux(-.05, .34, t) }) }
      s.bras[c] = pts; s['a' + c] = Math.atan2(vy, vx) / RD; s['L' + c] = Math.sqrt(L) }
    s.lids = d.y.map(o => { const q = {}; for (const e in o) { const r = carre(o[e]); q[e] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const [x, y] = U([r.x0 + r.l * i, r.y0 + r.h * j]); return { x, y, u: r.u + r.du * i, w: r.w + r.dw * j } }) } return q });
    /* ordre de peinture : bras de derrière, corps, paupières, bras de devant */
    const nb = (Q + 1) * (Q + 1), I = [], grille = o => { for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const a = o + j * (Q + 1) + i, b = a + 1, c = a + Q + 1; I.push(a, b, c, b, c + 1, c) } }, oB = { G: s.n, D: s.n + nb }, oL = s.n + 2 * nb;
    for (const c of s.der) grille(oB[c]); for (const i of d.f) I.push(i); for (let n = 0; n < s.lids.length; n++) { const a = oL + n * 4; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } for (const c of 'GD') if (!s.der.includes(c)) grille(oB[c]);
    s.I = new Uint16Array(I); s.total = oL + s.lids.length * 4; return faits[nom] = s;
  }

  /* pose → position de chaque point (x, y, u, v) */
  function place(s, q, humeur, cil, etat, info, now, V) {
    const m = etat.flip < 0, g = s.g, tenu = info.tient === 'tete', barre = info.tient === 'mains', inv = v => m ? 100 - v : v, r0 = m ? -q.r : q.r, vire = Math.abs(q.pit) > 40, pit = vire ? q.pit : q.pit * .4, pen = r0 + pit;
    const A = m ? { mg: [100 - q.hrx, q.hry], md: [100 - q.hlx, q.hly], pg: [100 - q.frx, q.fry], pd: [100 - q.flx, q.fly] } : { mg: [q.hlx, q.hly], md: [q.hrx, q.hry], pg: [q.flx, q.fly], pd: [q.frx, q.fry] };
    const tx = (inv(q.cx) - 50) * g, ty = (q.cy - 59) * g, tour1 = Math.abs(tour(pen)) > 55;
    const rot = a => { a *= RD; return [Math.cos(a), Math.sin(a)] }, [cb, sb] = rot(pen);
    const B = (x, y) => { x = (x - s.c[0]) * q.sx; y = (y - s.c[1]) * q.sy; return [s.c[0] + tx + x * cb - y * sb, s.c[1] + ty + x * sb + y * cb] };
    /* tête : elle garde l'équilibre et suit avec un léger retard */
    const px = (m ? -q.px : q.px), th = info.sol ? -pen * .82 : tenu ? px * 8 : borne((tour1 ? 0 : -tour(pen) * .42) + (vire ? 0 : q.pit * .55) + px * 15 + (info.tete || 0), -26, 26), [ct, st] = rot(pen + th), n = B(...s.cou), ex = 1 + (q.sx - 1) * .5, ey = 1 + (q.sy - 1) * .5;
    const T = (x, y, t) => { x = (x - s.cou[0]) * ex; y = (y - s.cou[1]) * ey + (q.pz || 0) * 3; if (t) { x += (px * 17 + Math.sin(now * 5.2 + y * .12) * .55 * info.vie) * t * g; y += (q.pz || 0) * 9 * t * g } return [n[0] + x * ct - y * st, n[1] + x * st + y * ct] };
    /* jambes : le pied va où la pose le demande, jamais plus loin que la longueur de la jambe */
    const pied = (ha, pi, cible, x0) => { const h = B(...ha), L0 = Math.hypot(pi[0] - ha[0], pi[1] - ha[1]); let x = pi[0] + (cible[0] - x0) * g, y = pi[1] + (cible[1] - 97) * g; const dx = x - h[0], dy = y - h[1], L = Math.hypot(dx, dy), k = L > L0 * 1.1 ? L0 * 1.1 / L : L < L0 * .42 ? L0 * .42 / Math.max(L, .01) : 1; x = h[0] + dx * k; y = h[1] + dy * k; const leve = borne((pi[1] - y) / 14, 0, 1), a = tour1 ? pen : pen * .3 - (x - pi[0] - tx) * leve * 1.5, [c, z] = rot(borne(a, -999, 999)); return (X, Y) => { X -= pi[0]; Y -= pi[1]; return [x + X * c - Y * z, y + X * z + Y * c] } };
    const G = pied(s.haG, s.piG, A.pg, 38), D = pied(s.haD, s.piD, A.pd, 62);
    const qa = s.qu ? (info.sol ? pen * .1 : pen) + Math.sin(now * 2.7) * 7 * info.vie - px * 42 : 0, [cq, sq] = rot(qa), nq = s.qu && B(...s.qu), K = (x, y) => { x -= s.qu[0]; y -= s.qu[1]; return [nq[0] + x * cq - y * sq, nq[1] + x * sq + y * cq] };
    let o = 0; const met = (p, u, w) => { V[o++] = p[0]; V[o++] = p[1]; V[o++] = u; V[o++] = w };
    for (const v of s.base) { const w = v.p; let x = 0, y = 0, a; if (w[0]) { a = B(v.x, v.y); x += a[0] * w[0]; y += a[1] * w[0] } if (w[1]) { a = T(v.x, v.y, v.t); x += a[0] * w[1]; y += a[1] * w[1] } if (w[2]) { a = G(v.x, v.y); x += a[0] * w[2]; y += a[1] * w[2] } if (w[3]) { a = D(v.x, v.y); x += a[0] * w[3]; y += a[1] * w[3] } if (w[4]) { a = K(v.x, v.y); x += a[0] * w[4]; y += a[1] * w[4] } met([x, y], v.u, v.w) }
    /* bras : tournent autour de l'épaule, longueur fixe */
    const mains = {}, bras = (c, cible, sens) => { const e0 = [sens * 24, 3], [c0, s0] = rot(pen), ox = 50 + (inv(q.cx) - 50) + e0[0] * c0 - e0[1] * s0, oy = q.cy + e0[0] * s0 + e0[1] * c0, vise = Math.atan2(cible[1] - oy, cible[0] - ox) / RD, repos = sens < 0 ? 127.4 : 52.6; let leve = tour(vise - repos - pen) * -sens; if (leve < -100) leve += 360;
      const S = B(...s['ep' + c]), l = s['l' + c], L = s['L' + c], lim = leve > 0 ? l[0] * Math.tanh(leve / l[0] * 1.08) : -l[1] * Math.tanh(-leve / l[1]); let but = lim;
      if (barre) but = tour(-90 + sens * (24 + 52 * (info.tire || 0)) - pen * .5 - s['a' + c]) * -sens; /* deux mains au bord : une traction */
      else if (info.sol) but = tour(Math.asin(borne((103 - S[1]) / L, -1, 1)) / RD - pen - s['a' + c]) * -sens; /* mains au sol : des pompes */
      const cle = 'a' + c; etat[cle] = etat[cle] === undefined || info.fige ? but : etat[cle] + (but - etat[cle]) * (barre || info.sol ? .5 : .55); const an = etat[cle] * -sens;
      const f = v => { const [c1, s1] = rot(pen + an * v.t); return [S[0] + v.x * c1 - v.y * s1, S[1] + v.x * s1 + v.y * c1] }; const M = s['ma' + c], E = s['ep' + c]; mains[c] = f({ x: M[0] - E[0], y: M[1] - E[1], t: 1 }); return f };
    const bg = bras('G', A.mg, -1), bd = bras('D', A.md, 1); for (const v of s.bras.G) met(bg(v), v.u, v.w); for (const v of s.bras.D) met(bd(v), v.u, v.w);
    const oe = OEIL[humeur] || (cil < .5 ? 'clos' : ''); for (const l of s.lids) for (let i = 0; i < 4; i++) { const v = oe && l[oe][i]; v ? met(T(v.x, v.y, 0), v.u, v.w) : met([0, 0], 0, 0) }
    /* accrochée ou tenue : tout le corps se place sous la prise */
    let ddx = 0, ddy = 0; if (barre) { ddx = 50 - (mains.G[0] + mains.D[0]) / 2; ddy = info.prise - (mains.G[1] + mains.D[1]) / 2 } else if (tenu) { const t = T(s.cou[0], s.haut + 8, 0); ddx = 50 - t[0]; ddy = info.prise - t[1] }
    etat.dx = ddx * (m ? -1 : 1); etat.dy = ddy;
    const fl = Math.abs(etat.flip) < .14 ? .14 * (etat.flip < 0 ? -1 : 1) : etat.flip; for (let i = 0; i < o; i += 4) { V[i] = 50 + (V[i] + ddx - 50) * fl; V[i + 1] += ddy }
    /* jamais sous le sol quand elle est posée */
    if (info.pose) { let bas = -1e9; for (let i = 0; i < s.n * 4; i += 4) if (V[i + 1] > bas) bas = V[i + 1]; if (bas > 106) for (let i = 0; i < o; i += 4) V[i + 1] -= bas - 106 }
    return { G: Math.hypot(mains.G[0] - B(...s.epG)[0], mains.G[1] - B(...s.epG)[1]) / s.LG, D: Math.hypot(mains.D[0] - B(...s.epD)[0], mains.D[1] - B(...s.epD)[1]) / s.LD };
  }

  /* un atelier = un canvas ; garde : image fixe (pour fabriquer les vignettes) */
  function atelier(cv, garde) {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!garde, powerPreference: 'low-power' }); if (!gl) return null;
    const fait = (t, x) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); return h }, p = gl.createProgram(); gl.attachShader(p, fait(gl.VERTEX_SHADER, VS)); gl.attachShader(p, fait(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p);
    const u = { c: gl.getUniformLocation(p, 'c'), m: gl.getUniformLocation(p, 'm') }, vb = gl.createBuffer(), ib = gl.createBuffer(), at = gl.getAttribLocation(p, 'p'); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    const tex = {}; let A = null, V = null, nomA = '', coul = [0, 1, 1], etat = { flip: 1, cote: 1 }, avant = 0, longueurs = null;
    return {
      gl,
      prepare(nom, ok) { if (tex[nom] && tex[nom].pret) return ok(nom); const s = squelette(nom); if (!s) return; const im = new Image(); im.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); tex[nom] = { t, pret: true }; if (nomA && tex[nomA]) gl.bindTexture(gl.TEXTURE_2D, tex[nomA].t); ok(nom) }; im.src = 'persos/vif/' + nom + '.webp' },
      peau(nom) { const s = squelette(nom); if (!s || !tex[nom]) return false; A = s; nomA = nom; V = new Float32Array(s.total * 4); gl.bindTexture(gl.TEXTURE_2D, tex[nom].t); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.I, gl.STATIC_DRAW); etat = { flip: etat.flip, cote: etat.cote, dx: 0, dy: 0 }; return true },
      /* cadre : [x gauche, y haut, côté] ; info : tient ('mains' au bord ou 'tete', prise = hauteur de la prise), sol (mains par terre), pose (au sol) */
      dessine(q, humeur, cil, cadre, info) {
        if (!A) return; const t = garde ? 0 : performance.now() / 1000, dt = borne(t - avant, 0, .05); avant = t; const y = Math.sin(q.yaw * RD); if (y > .2) etat.cote = 1; else if (y < -.2) etat.cote = -1;
        if (garde) etat.flip = etat.cote; else { const d = etat.cote - etat.flip, v = dt * 15; etat.flip += Math.abs(d) < v ? d : Math.sign(d) * v }
        info = Object.assign({ prise: 4, vie: garde ? 0 : 1, fige: garde }, info); longueurs = place(A, q, humeur, cil, etat, info, t, V);
        gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(u.c, cadre[0], cadre[1], cadre[2]); gl.uniformMatrix3fv(u.m, false, matrice(...coul)); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, A.I.length, gl.UNSIGNED_SHORT, 0);
      },
      colore(c) { coul = c || [0, 1, 1] }, longueurs: () => longueurs, decal: () => [etat.dx || 0, etat.dy || 0], portee: () => A ? (A.epG[1] + A.epD[1]) / 2 - (A.LG + A.LD) / 2 * .88 : 40
    };
  }
  window.PANTIN = { REPOS, TAILLE, atelier, squelette, matrice };
})();

/* ===== peints.js ===== */
/* Calques des créatures peintes, fabriqués par outils/creatures/peints/fabrique.py : ne pas modifier à la main. */
window.PEINTS={"panda-1":{"assis":1,"sol":1150,"haut":62,"mil":640,"cou":[570,700],"ep":[985,690],"main":[1080,580],"pied":[1040,1000],"prise":[600,150],"ventre":[760,880],"bouche":[655,560],"bord":[[60,1040],[190,1112],[400,1120],[610,1166],[900,1110],[1100,1092],[1210,990],[1218,880],[1165,600],[870,170],[740,62],[600,140],[290,155],[145,310],[185,600]],"c":{"corps":[44,531,1232,1183,2,2,440,241],"tete":[133,51,1015,727,446,2,326,250],"bras":[870,243,1245,801,776,2,139,206],"cache":[787,624,1078,1014,2,256,108,144],"rond":[312,282,928,566,114,256,228,105],"oh":[312,282,928,566,346,256,228,105],"clos":[312,282,928,566,578,256,228,105],"joie":[312,282,928,566,2,404,228,105],"effort":[312,282,928,566,234,404,228,105],"parle":[312,282,928,566,466,404,228,105]},"debout":"panda-1d"},"panda-1d":{"q4":1,"sol":861,"haut":31,"mil":520,"lar":1054,"g":19,"d":1073,"cou":[[655,470]],"prise":[440,150],"ventre":[330,560],"qp":[112,300],"pattes":[[75,290,600,835],[418,650,600,862],[345,408,715,800],[722,910,640,832]],"plis":[],"plisT":[[["oreille",560,165,528,40,120],["oreille",945,165,950,35,110]]],"bord":[[1073,437],[910,810],[900,822],[889,828],[865,833],[539,865],[148,832],[117,819],[96,800],[79,761],[44,567],[19,288],[22,273],[30,258],[56,222],[513,36],[566,31],[964,36],[980,44],[1001,58],[1025,101],[1030,124]],"tour":{"corps":[[0,28,720,1080,300],[590,28,720,1080,300],[680,28,682,1130,340],[900,28,682,1130,340]],"tete0":[[31,486,790,998,256],[80,459,793,1020,281],[130,442,796,1030,294],[179,447,799,1021,287],[228,466,803,1020,277],[278,455,814,1036,290],[327,443,825,1047,302],[376,432,836,1067,317],[426,434,846,1073,320],[475,445,840,1064,310],[524,475,835,1043,284],[574,530,829,993,232],[623,613,825,933,160]]},"c":{"queue":[10,201,184,417,777,276,63,78],"corps":[28,125,937,876,2,2,327,270],"corpsA":[28,125,937,876,333,2,327,270],"patte":[394,595,661,876,677,276,96,101],"tete0":[421,22,1083,633,664,2,238,220],"clos0":[638,285,1002,581,2,276,131,107],"joie0":[638,285,1002,581,137,276,131,107],"effort0":[638,285,1002,581,272,276,131,107],"oh0":[638,285,1002,581,407,276,131,107],"parle0":[638,285,1002,581,542,276,131,107]}},"tortue-1":{"q4":1,"sol":903,"haut":26,"mil":520,"lar":1093,"g":24,"d":1117,"cou":[[740,600]],"prise":[620,440],"ventre":[420,700],"qp":[140,645],"pattes":[[95,268,680,862],[468,655,690,903],[372,464,785,832],[785,945,715,858]],"plis":[["fleur",460,400,460,30,420]],"plisT":[[["pousse",930,398,930,268,110]]],"bord":[[1117,578],[1115,592],[1110,604],[1101,619],[946,840],[932,849],[913,857],[604,907],[543,906],[152,862],[121,851],[107,844],[99,837],[95,831],[24,632],[108,192],[188,102],[199,94],[457,26],[605,42],[717,78],[1023,264],[1026,268],[1108,496],[1110,506],[1115,538],[1117,557]],"tour":{"corps":[[0,85,460,808,362],[330,85,460,808,362],[420,65,560,900,372],[500,62,735,1110,372],[690,66,726,1110,372],[760,70,723,1150,400],[920,70,723,1150,400]],"tete0":[[262,825,929,1027,101],[300,829,931,1024,97],[338,846,933,1008,81],[375,818,934,1026,104],[413,767,943,1072,153],[451,741,956,1096,177],[488,725,969,1108,191],[526,714,982,1115,200],[564,702,999,1117,208],[602,694,995,1114,210],[640,694,991,1094,200],[677,707,987,1055,174],[715,738,978,1011,137]]},"c":{"queue":[15,560,182,724,389,330,60,59],"corps":[65,17,958,917,2,2,321,324],"corpsA":[65,17,958,917,327,2,321,324],"patte":[453,677,668,916,815,2,77,86],"tete0":[685,253,1128,725,652,2,159,170],"joie0":[781,484,1129,721,896,2,125,85],"effort0":[781,484,1129,721,2,330,125,85],"oh0":[781,484,1129,721,131,330,125,85],"parle0":[781,484,1129,721,260,330,125,85]}},"fennec-1":{"q4":1,"sol":961,"haut":20,"mil":590,"lar":972,"g":22,"d":994,"cou":[[610,600]],"prise":[620,215],"ventre":[640,830],"qp":[345,840],"pattes":[],"plis":[["brille",690,712,690,600,115]],"plisT":[[["oreille",395,350,195,40,190],["oreille",845,330,955,30,150]]],"bord":[[994,139],[988,184],[821,926],[818,933],[803,944],[791,947],[506,965],[457,959],[232,916],[216,910],[142,868],[128,857],[113,841],[104,826],[78,758],[73,739],[22,525],[174,54],[181,42],[192,32],[198,30],[958,20],[969,24],[978,32],[984,45],[990,66],[994,95]],"tour":{"corps":[[500,360,630,815,225],[700,350,668,822,235],[960,345,650,828,240]],"tete0":[[20,162,600,999,418],[70,174,611,993,410],[120,185,622,986,401],[171,197,634,980,392],[221,208,645,974,383],[271,232,657,958,363],[322,273,668,928,328],[372,314,679,900,293],[422,320,689,894,287],[472,320,700,893,287],[522,321,701,891,285],[573,358,695,863,253],[623,393,690,835,221]]},"assis":1,"c":{"queue":[12,488,405,935,312,2,141,161],"corps":[337,537,837,974,457,2,180,157],"tete0":[155,11,1004,633,2,2,306,224],"clos0":[485,376,837,617,641,2,127,87],"joie0":[485,376,837,617,772,2,127,87],"effort0":[485,376,837,617,2,230,127,87],"oh0":[485,376,837,617,133,230,127,87],"parle0":[485,376,837,617,264,230,127,87]}},"cerbere-1":{"q4":1,"sol":963,"haut":24,"mil":560,"lar":1128,"g":25,"d":1153,"cou":[[1000,560],[420,590],[760,560]],"prise":[470,560],"ventre":[420,700],"qp":[205,592],"pattes":[[170,318,750,940],[500,665,760,965],[378,492,810,912],[752,900,780,940]],"plis":[],"plisT":[[["flamme",1050,360,1000,160,110]],[["flamme",375,375,420,125,150]],[["flamme",770,300,690,25,230]]],"bord":[[1153,522],[1150,538],[898,922],[889,932],[880,937],[853,942],[567,967],[220,940],[202,934],[189,922],[178,900],[25,481],[37,412],[64,332],[79,307],[91,294],[424,130],[667,24],[991,162],[1129,257],[1134,277],[1153,506]],"tour":{"corps":[[500,165,740,1120,330],[660,165,740,1120,330],[740,165,709,1110,350],[960,165,709,1110,350]],"tete0":[[160,970,994,997,14],[198,949,1011,1020,35],[235,919,1024,1092,86],[273,904,1027,1134,115],[310,906,1031,1136,115],[348,910,1035,1134,112],[386,909,1039,1132,112],[423,907,1042,1135,114],[461,915,1046,1141,113],[498,913,1050,1152,119],[536,886,1054,1151,133],[573,870,1057,1136,133],[611,888,1060,1112,112]],"ox":{"0":240,"1":-240},"tourne":{"0":0.2,"1":0.2},"tete1":[[129,404,408,437,16],[172,386,398,458,36],[214,335,395,526,96],[257,254,391,566,156],[300,244,388,586,171],[342,244,385,593,174],[385,250,381,592,171],[428,252,378,579,164],[470,247,374,584,168],[513,236,371,601,183],[556,238,368,599,180],[598,261,364,540,140],[641,295,361,474,90]],"tete2":[[24,639,670,674,17],[73,622,728,747,62],[122,579,738,808,114],[171,558,748,898,170],[220,539,758,919,190],[269,546,769,927,191],[318,560,778,933,186],[366,564,787,936,186],[415,545,796,936,196],[464,541,801,953,206],[513,564,799,947,191],[562,591,797,918,164],[611,641,795,879,119]]},"flammeQ":[110,520,100,285],"hT":1024,"c":{"queue":[18,278,272,657,311,223,91,136],"corps":[159,514,1005,975,418,2,305,166],"corpsA":[159,514,1005,975,2,223,305,166],"patte":[477,735,675,975,2,490,71,86],"tete0":[862,153,1161,621,306,2,108,168],"clos0":[925,361,1169,607,532,393,88,89],"joie0":[925,361,1169,607,624,393,88,89],"effort0":[925,361,1169,607,716,393,88,89],"oh0":[925,361,1169,607,808,393,88,89],"parle0":[925,361,1169,607,900,393,88,89],"tete1":[228,122,613,651,163,2,139,190],"clos1":[241,389,525,648,2,393,102,93],"joie1":[241,389,525,648,108,393,102,93],"effort1":[241,389,525,648,214,393,102,93],"oh1":[241,389,525,648,320,393,102,93],"parle1":[241,389,525,648,426,393,102,93],"tete2":[528,17,965,621,2,2,157,217],"clos2":[617,331,934,594,406,223,114,95],"joie2":[617,331,934,594,524,223,114,95],"effort2":[617,331,934,594,642,223,114,95],"oh2":[617,331,934,594,760,223,114,95],"parle2":[617,331,934,594,878,223,114,95]}},"mouton-1":{"q4":1,"sol":886,"haut":12,"mil":530,"lar":1096,"g":20,"d":1116,"cou":[[740,480]],"prise":[430,130],"ventre":[380,600],"qp":[128,375],"pattes":[[200,314,705,860],[536,652,752,888],[400,496,755,838],[755,860,730,862]],"plis":[],"plisT":[[["oreille",560,365,390,385,90],["oreille",995,345,1115,345,80]]],"bord":[[1116,356],[1114,365],[993,624],[854,857],[843,862],[609,890],[257,863],[242,858],[237,855],[223,839],[135,654],[40,437],[23,383],[20,363],[24,347],[30,336],[85,287],[479,17],[953,12],[963,14],[972,25],[982,43],[988,56],[1115,344]],"tour":{"corps":[[100,75,700,1160,385],[540,70,740,1160,385],[680,75,706,1110,390],[900,120,706,1080,360]],"tete0":[[12,452,740,1005,277],[62,461,758,1006,272],[112,470,773,1007,268],[162,480,781,1008,264],[212,489,789,1009,260],[262,498,797,1009,256],[312,506,805,1010,252],[363,512,817,1010,249],[413,517,831,1010,246],[463,523,845,1010,244],[513,528,845,1010,241],[563,533,836,1010,238],[613,539,828,1010,236]]},"c":{"queue":[11,268,182,509,2,294,62,87],"corps":[75,100,1014,901,2,2,338,288],"corpsA":[75,100,1014,901,344,2,338,288],"patte":[513,737,671,901,628,294,57,59],"tete0":[367,2,1125,623,686,2,273,224],"clos0":[664,367,965,597,68,294,108,83],"joie0":[664,367,965,597,180,294,108,83],"effort0":[664,367,965,597,292,294,108,83],"oh0":[664,367,965,597,404,294,108,83],"parle0":[664,367,965,597,516,294,108,83]}},"chat-1":{"q4":1,"sol":855,"haut":27,"mil":480,"lar":985,"g":19,"d":1004,"cou":[[620,460]],"prise":[420,430],"ventre":[320,600],"qp":[212,474],"pattes":[[140,272,670,832],[455,600,680,855],[332,446,705,803],[668,800,690,830]],"plis":[],"plisT":[[["oreille",525,185,482,40,110],["oreille",855,165,880,35,90]]],"bord":[[1004,339],[992,423],[991,427],[799,816],[797,819],[793,823],[784,829],[775,832],[759,834],[557,859],[520,859],[190,834],[175,832],[157,823],[148,814],[145,808],[143,802],[139,787],[40,399],[19,304],[19,283],[25,271],[43,244],[49,238],[57,234],[466,37],[473,34],[484,31],[868,27],[876,27],[880,28],[883,30],[884,31],[889,37],[892,43]],"tour":{"corps":[[400,125,620,960,275],[540,125,620,960,275],[640,125,637,960,295],[870,125,637,960,295]],"tete0":[[27,424,690,905,241],[69,417,704,908,245],[110,410,718,910,250],[152,404,729,912,254],[194,397,740,915,259],[236,397,751,916,260],[278,397,759,918,260],[319,398,765,920,261],[361,399,771,921,261],[403,399,764,923,262],[444,400,754,925,262],[486,416,745,911,247],[528,435,735,894,229]]},"c":{"queue":[12,225,270,553,763,2,93,118],"corps":[123,402,850,867,231,2,262,167],"corpsA":[123,402,850,867,497,2,262,167],"patte":[433,635,609,867,502,192,63,84],"tete0":[386,20,1011,538,2,2,225,186],"clos0":[573,242,909,499,860,2,121,93],"joie0":[573,242,909,499,2,192,121,93],"effort0":[573,242,909,499,127,192,121,93],"oh0":[573,242,909,499,252,192,121,93],"parle0":[573,242,909,499,377,192,121,93]}}};
PEINTS['panda-1'] = PEINTS['panda-1d']; delete PEINTS['panda-1d'];

/* ===== betes.js ===== */
/* Les créatures à quatre pattes : le dessin de monsieur, coupé en calques (queue, corps, têtes, expressions) et déformé en douceur, jamais redessiné.
   peint.js s'occupe de la toile et appelle BETES.place pour toutes les fiches « q4 » de peints.js (fabriquées par outils/creatures/peints/betes.py).
   Pattes : [gauche, droite, hanche, sol], dans l'ordre arrière proche, avant proche, arrière loin, avant loin. */
window.BETES = (function () {
  const RD = Math.PI / 180, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (a, b, v) => { v = borne((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) }, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const VISAGE = { joie: 'joie', effort: 'effort', mal: 'effort', oh: 'oh', dodo: 'clos', compte: 'clos', mange: 'parle' };
  const NC = 26, NT = 12, NE = 5;
  const P0 = s => s.pattes.length ? s.pattes[0][3] - s.pattes[0][2] + 40 : 100;
  const taille = s => s.k || (s.k = Math.min(100 / (s.sol - s.haut), 114 / s.lar));
  /* l'ordre des calques : la queue, l'autre flanc (le reflet du corps, qu'on n'aperçoit que de face), le corps, puis chaque tête et son expression */
  const plan = s => s.plan || (s.plan = [['queue', 8], ...(s.pattes.length ? [['flanc', NC]] : []), ['corps', NC], ...(s.c.patte ? [['patte', 6]] : []), ...s.cou.flatMap((_, j) => [['tete' + j, NT], ['expr' + j, NE]]), ...(s.c.patte ? [['main', 6]] : [])]);
  const compte = s => plan(s).reduce((n, [, N]) => n + (N + 1) * (N + 1), 0);
  function index(s) { const l = []; let o = 0; for (const [, N] of plan(s)) { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i; l.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1) } o += (N + 1) * (N + 1) } return new Uint16Array(l) }

  /* le tour en volume : où va chaque point du dessin quand la créature est vue de face. Une ligne du dessin = le tour d'une boule : ses bords restent, son milieu glisse jusqu'au centre.
     Vue de face, l'image et son reflet se superposent : elle passe donc d'un côté à l'autre sans jamais s'aplatir. Rangé une fois par fiche : [x de face, bombé] par point. */
  function defaces(s) {
    if (s.deface) return s.deface; const D = s.deface = new Float32Array(compte(s) * 2); let o = 0; for (const [n, N] of plan(s)) { const j = +n.slice(4) || 0, tete = n[0] === 't' || n[0] === 'e', q = n === 'queue', R = q ? null : s.tour[tete ? 'tete' + j : 'corps'], part = tete && s.tour.tourne && s.tour.tourne[j] !== undefined ? s.tour.tourne[j] : 1, noms = n === 'flanc' ? ['corps'] : n[0] === 'e' ? ['joie', 'oh', 'effort', 'parle', 'clos'].map(m => m + j) : n === 'main' ? ['patte'] : [n], c = s.c[noms.find(m => s.c[m])];
      for (let b = 0; b <= N; b++) for (let i = 0; i <= N; i++, o += 2) { if (!c) continue; const x = c[0] + (c[2] - c[0]) * i / N, y = c[1] + (c[3] - c[1]) * b / N; if (q) { D[o] = (x - s.qp[0]) * .5; continue }
        let a = 0; while (a < R.length - 2 && y > R[a + 1][0]) a++; const A = R[a], B = R[a + 1], v = borne((y - A[0]) / (B[0] - A[0]), 0, 1), l = k => A[k] + (B[k] - A[k]) * v, g = l(1), d = l(3), mi = (g + d) / 2, h = (d - g) / 2, sm = (l(2) - mi) / h * part, u = (x - mi) / h, w = borne(u, -1, 1), p = (w - sm) / (1 - w * sm) + (u - w) * .8;
        D[o] = p * l(4); D[o + 1] = tete ? (1 - w * w) * Math.max(0, 1 - ((y - (R[0][0] + R[R.length - 1][0]) / 2) / ((R[R.length - 1][0] - R[0][0]) / 2)) ** 2) : 0 } }
    return D }

  /* un pas : la patte posée recule en ligne droite (le pied ne glisse jamais), puis se lève et revient devant. f = où l'on en est (0 à 1), pose = part du temps au sol */
  const PAS = { marche: [.545, .56, 30, [0, .25, .5, .75]], course: [.7, .4, 44, [.02, .5, .14, .62]] };
  const allant = e => e === 'course' ? 'course' : e === 'marche' || e === 'equilibre' ? 'marche' : '';
  const os = s => s.os || (s.os = s.pattes.length ? Math.min(...s.pattes.map(p => p[3] - p[2])) : 100);

  /* ce que font les pattes : a = angle (vers l'avant si positif), l = levée, ar / av = l'arrière et l'avant qui s'abaissent, te = la tête, qu = la queue, dos = l'échine qui se bombe, gon = le ventre ou la laine qui gonfle, fl = fleur, flammes ou étoile, or = les oreilles */
  function allure(etat, ph, T, t, q, vie, info, s) {
    const A = [0, 0, 0, 0], L = [0, 0, 0, 0], r = { A, L, ar: 0, av: 0, te: 0, qu: sin(t * 2.6) * 7 * vie, ty: 0, rot: 0, dos: 0, gon: 0, fl: 0, or: 0, si: 0, pa: 0 }, c1 = (d, p) => cos((ph - p) * d * 2 * PI), va = allant(etat);
    if (va) { const [amp, pose, haut, D] = PAS[va], S = amp * os(s);
      for (let i = 0; i < 4; i++) { const p = s.pattes[i]; if (!p) continue; const h = p[3] - p[2], f = ((ph + D[i]) % 1 + 1) % 1; let u; if (f < pose) u = 1 - 2 * f / pose; else { const g = (f - pose) / (1 - pose); u = -1 + 2 * g * g * (3 - 2 * g); L[i] = sin(PI * g) * haut } const a = Math.asin(borne(u * S / h, -.95, .95)); A[i] = a / RD; L[i] -= h * (1 - cos(a)) } }
    switch (etat) {
      /* la marche : un pied à la fois, les hanches et les épaules roulent, la tête compense */
      case 'marche': case 'equilibre': r.ar = 7 + 7 * c1(2, .03); r.av = 7 + 7 * c1(2, .28); r.rot = 1.2 * c1(2, .2); r.te = -2.6 * c1(2, .34); r.qu = 14 * c1(1, .1); r.dos = 3 * c1(2, .1); break;
      /* le galop : l'arrière pousse, l'avant reçoit, l'échine se plie puis se détend */
      case 'course': r.rot = -6.5 * c1(1, .3); r.te = 5 * c1(1, .36); r.ar = 16 + 20 * c1(1, .2) - 16; r.av = 20 * c1(1, .7); r.dos = 24 * c1(1, .9); r.qu = 18 + 13 * c1(1, .5); r.or = .12; break;
      case 'elan': { const g = info.guette ? sin(T * 34) * doux(.1, .2, T) * (1 - doux(.42, .5, T)) : 0; r.ar = 82 - 26 * (info.guette ? 1 : 0); r.av = 62 + 34 * (info.guette ? 1 : 0); r.rot = g * 3; r.te = 5; r.dos = -8; r.qu = info.guette ? g * 30 + 10 : -16; r.or = -.1; break }
      /* le bond : étiré en montant, rassemblé en haut, pattes avant tendues vers l'arrivée */
      case 'saut': { const v = borne((info.vy || 0) / 800, -1, 1), hs = 1 - Math.abs(v); A[0] = A[2] = -44 + 62 * hs + (v > 0 ? 40 * v : 0); A[1] = 46 - 14 * hs; A[3] = 54 - 14 * hs; L[0] = L[2] = 34 * hs + 12; L[1] = L[3] = 22 + 14 * hs; r.rot = v * 17; r.te = -v * 9 - 3; r.dos = 22 * hs - 10; r.qu = -v * 30 + 8; r.or = .2 * -v; break }
      case 'chute': { for (let i = 0; i < 4; i++) { A[i] = sin(t * 21 + i * 1.7) * 26; L[i] = 14 + sin(t * 21 + i * 1.7 + 1) * 14 } r.qu = 34 + sin(t * 17) * 10; r.dos = 12; r.or = -.22; break }
      /* il touche le sol : l'avant encaisse, puis l'arrière, puis tout se relève */
      case 'recu': r.av = T < .09 ? 74 : 0; r.ar = T > .04 && T < .15 ? 66 : 0; r.te = T < .1 ? 13 : -3; r.qu = T < .12 ? -20 : 14; r.or = T < .1 ? -.25 : .1; break;
      case 'sautille': case 'joie': case 'pirouette': A[0] = A[2] = -30 * q.air; A[1] = A[3] = 30 * q.air; L[1] = L[3] = 40 * q.air; L[0] = L[2] = 14 * q.air; r.te = -8 * q.air; r.ar = 26 * (1 - q.air); r.av = 26 * (1 - q.air); r.dos = -8 * q.air; r.qu = sin(t * 17) * 24; r.or = q.air * .25 - .1; break;
      /* il s'assoit et salue de la patte */
      case 'coucou': { const k = doux(0, .2, T), w = doux(.12, .3, T); r.si = k; r.pa = (128 + sin(T * 9) * 20) * w; r.te = -3 * k + sin(T * 5.5) * 3; r.qu = sin(t * 14) * 24; r.or = -.08; break }
      case 'assis': case 'mange': { const k = doux(0, .3, T); r.si = k; r.te = 2 * k + sin(T * .9) * 5; r.qu = sin(t * 2.2) * 10; break }
      case 'dodo': { const k = doux(0, .6, T); r.ar = 185 * k; r.av = 172 * k; r.pa = 74 * k; A[3] = 40 * k; A[0] = A[2] = 26 * k; r.te = 8 * k; r.ty = 10 * k; r.qu = -10 * k + sin(t * 1.3) * 4; r.gon = .035 * sin(T * 1.9); r.or = -.16; break }
      case 'sonne': r.ar = 104; r.av = 92; A[1] = A[3] = 30; A[0] = A[2] = -22; r.te = sin(T * 5) * 11; r.ty = 14; r.qu = -16; r.or = -.25; break;
      case 'etire': case 'etire2': { const k = sin(borne(T / (etat === 'etire' ? 1.7 : 1.1), 0, 1) * PI), g = k > .9 ? sin(t * 40) * .8 : 0; r.av = 108 * k; r.ar = -12 * k; r.pa = 58 * k; A[3] = 42 * k; A[0] = A[2] = -10 * k; r.te = -16 * k + g; r.dos = -26 * k; r.qu = 38 * k + g * 4; break }
      case 'danse': { const a = T * 7; for (let i = 0; i < 4; i++) { const v = Math.max(0, sin(a + (i === 0 || i === 3 ? 0 : PI))); L[i] = 52 * v; A[i] = 16 * sin(a) } r.ar = 18 + 26 * sin(a); r.av = 18 - 26 * sin(a); r.rot = 4 * sin(a); r.te = sin(a) * 11; r.qu = sin(a) * 32; r.or = .14 * sin(a * 2); break }
      case 'pompes': { const k = .5 - .5 * cos(T * 5); r.av = 170 * k; r.ar = 130 * k; r.te = -8 * k; r.dos = -4 * k; A[1] = A[3] = 10 * k; A[0] = A[2] = -10 * k; break }
      case 'glisse': A[0] = A[2] = -26; A[1] = A[3] = 36; r.ar = 44; r.av = 30; r.rot = -5; r.qu = 34; r.or = -.2; r.te = sin(T * 13) * 4; break;
      case 'cherche': { const k = T % 3 > 1.5 ? 1 : 0; r.te = -8 + sin(T * 3) * 7; r.av = -8; r.pa = 40 * k; r.qu = 16 + sin(t * 4) * 6; r.or = .16 * Math.sign(sin(T * 4)); break }
      case 'montre': r.te = sin(T * 4) * 5; r.pa = 78; r.ar = 30; r.av = -6; r.rot = -4; r.qu = sin(t * 9) * 18; break;
      case 'colere': { const a = T * 16; L[1] = 54 * Math.max(0, sin(a)); L[3] = 54 * Math.max(0, -sin(a)); r.av = 16; r.te = 9; r.dos = 26; r.qu = 34 + sin(t * 30) * 5; r.or = -.25; r.fl = .25; break }
      case 'tenu': { const z = info.tend || 0; /* un bord tout près : elle tend les pattes avant vers lui */ for (let i = 0; i < 4; i++) { const av = i === 1 || i === 3; A[i] = sin(t * 8 + i * 1.9) * 26 * (av ? 1 - z : 1) + (av ? z * (62 + 16 * sin(t * 13 + i)) : 0); L[i] = -8 + (av ? z * 14 : 0) } } r.te = -4 + 6 * (info.tend || 0); r.dos = 14; r.qu = sin(t * 9) * 24; break;
      case 'pend': case 'grimpe': { const v = etat === 'grimpe' ? 1.5 : 1; for (const i of [0, 2]) { A[i] = 10 + sin(t * 15 * v + i * 1.6) * 38; L[i] = 22 + 22 * cos(t * 15 * v + i * 1.6) } A[1] = 0; A[3] = 22; r.te = -10; r.dos = 10 + 8 * sin(t * 7); r.qu = sin(t * 9) * 28; r.or = -.12; break }
      case 'effort': r.ar = 40; r.av = 60; r.te = 5; break;
      case 'numero': numero(r, T, t, info.qui, s); break;
      /* au repos : il respire, change d'appui, regarde autour de lui, dresse une oreille */
      default: { const n = sin(t * .73) + sin(t * 1.17 + 2) * .6; r.ar = (3 * sin(t * 2.5) + 5 * Math.max(0, n)) * vie; r.av = (3 * sin(t * 2.5 + .5) + 5 * Math.max(0, -n)) * vie; r.te = (n * 3.4 + borne((info.versY || 0) * .07, -13, 13)) * vie; r.qu = (sin(t * 2.6) * 9 + sin(t * .9) * 7) * vie; r.or = info.versY !== undefined ? .12 : 0 }
    }
    return r;
  }

  /* le numéro de chacun : une petite histoire (il se prépare, ça monte, ça éclate, il est content) */
  function numero(r, T, t, qui, s) {
    const { A, L } = r, k = (a, b) => doux(a, b, T);
    if (qui === 'tortue') { /* le lotus se referme, puis s'ouvre d'un coup */ const f = k(0, .5) * (1 - k(.75, .82)), o = k(.76, .84) * (1 - k(2, 2.7)); r.ar = 84 * f - 10 * o; r.av = 92 * f - 14 * o; r.te = 12 * f - 11 * o; r.fl = -.3 * f + .24 * o + .05 * o * sin(T * 9); r.qu = 20 * o * sin(t * 13); r.ty = 10 * f }
    else if (qui === 'fennec') { /* l'étoile s'allume, il se redresse, oreilles tendues */ const o = k(.35, .7) * (1 - k(2, 2.4)); r.te = 7 * k(0, .3) * (1 - k(.35, .6)) - 7 * o + 3 * o * sin(T * 6); r.fl = 1.15 * o + .3 * o * sin(T * 12); r.or = .1 + .3 * o * sin(T * 6); r.qu = 26 * sin(t * 9) * (.4 + o) }
    else if (qui === 'mouton') { /* il se charge comme un nuage d'orage, tremble, et l'éclair part */ const c = k(0, 1) * (1 - k(1.12, 1.18)), o = k(1.12, 1.2) * (1 - k(1.7, 2.2)); r.gon = .16 * c + .2 * o; r.rot = sin(T * 62) * 1.6 * c * c; r.te = 9 * c - 12 * o; r.ar = 34 * c - 12 * o; r.av = 40 * c - 12 * o; r.or = -.3 * c + .3 * o; r.qu = 12 * sin(t * 40) * c; if (T > 2.1) { r.rot = sin(T * 34) * 4.5 * (1 - k(2.1, 2.6)); r.te = -sin(T * 34) * 9 * (1 - k(2.1, 2.6)) } }
    else if (qui === 'chat') { /* il guette, les hanches qui frétillent, puis il bondit et le givre vole */ if (T < .95) { const c = k(0, .25), g = sin(T * 30) * k(.3, .45); r.av = 100 * c; r.ar = 14 * c + 9 * g; r.te = -9 * c; A[1] = A[3] = 34 * c; r.dos = -14 * c; r.rot = 1.6 * g; r.qu = 34 + 26 * g; r.or = .14 } else if (T < 1.5) { A[0] = A[2] = -34; A[1] = A[3] = 44; L[1] = L[3] = 26; L[0] = L[2] = 14; r.rot = -14 + 34 * k(1, 1.4); r.te = -6; r.dos = 8; r.qu = 30 } else { r.av = 60 * (1 - k(1.5, 1.9)); r.te = sin(T * 7) * 8; r.qu = 22 * sin(t * 12); r.or = .1 } }
    else if (qui === 'cerbere') { /* les trois têtes hurlent l'une après l'autre et les flammes montent */ const o = k(.4, .7) * (1 - k(2.4, 2.8)); r.ar = 44 * k(0, .3) * (1 - k(2.5, 2.8)); r.av = -12 * o; r.rot = -5 * o; r.te = 8 * k(0, .3) * (1 - k(.4, .6)) - 5 * o; r.fl = .55 * o + .1 * o * sin(T * 11); r.qu = 22 * sin(t * 10) }
    else { r.te = sin(T * 6) * 8; r.qu = sin(t * 12) * 20; r.ar = 20 + 14 * sin(T * 6); r.av = 20 - 14 * sin(T * 6) }
  }

  /* un ressort : il rejoint la pose voulue, la dépasse un peu, puis se pose (raideur, amorti) */
  const RESSORT = { qu: [13, .34], fl: [15, .3], gon: [17, .4], or: [16, .38], te: [17, .55], dos: [18, .6], si: [13, .72], pa: [17, .6] };
  function ressort(o, v, n, but, dt, w, z) { v[n] += ((but - o[n]) * w * w - 2 * z * w * v[n]) * dt; o[n] += v[n] * dt }

  /* le tour de chaque tête du cerbère : la grande au milieu, puis les deux autres */
  const hurle = (j, T) => { const d = [1.15, .8, .45][j]; return doux(d, d + .16, T) * (1 - doux(d + .95, d + 1.25, T)) };
  function place(s, q, humeur, etat, info, t, V) {
    /* vers où elle regarde : 1 = de trois quarts à droite (le dessin), 0 = de face, -1 = à gauche. La tête part la première, le corps suit, la queue arrive en dernier ; chacun dépasse un peu, puis se pose */
    const cote = etat.cote || 1, dtT = info.dt || .016, regarde = borne(Math.abs(sin((q.yaw || 0) * RD)) * 2.1, .3, 1), libre = info.tient ? 0 : borne(1.6 - Math.abs(q.r || 0) / 40, 0, 1), vT = etat.vT || (etat.vT = [0, 0, 0, 0]);
    if (info.garde || !etat.Y || etat.pourT !== s && !etat.garder) { etat.Y = [cote, cote, cote]; vT.fill(0); etat.tas = 0 } etat.pourT = s;
    if (!info.garde) { const buts = [cote * (1 - (1 - regarde) * libre), cote * (1 - (1 - regarde) * .3 * libre), cote]; if (etat.avantC && etat.avantC !== cote) vT[3] -= 2.6; for (let i = 0; i < 3; i++) { const wT = [14, 12, 9.5][i], z = [.66, .7, .6][i]; vT[i] += ((buts[i] - etat.Y[i]) * wT * wT - 2 * z * wT * vT[i]) * dtT; etat.Y[i] = borne(etat.Y[i] + vT[i] * dtT, -1.14, 1.14) } vT[3] += (-etat.tas * 520 - 15 * vT[3]) * dtT; etat.tas += vT[3] * dtT } etat.avantC = cote; if (s.tour.ox) { etat.Y[0] = etat.Y[1]; vT[0] = vT[1] } /* les trois têtes du cerbère tournent d'un bloc avec lui */
    const cotes = etat.Y.map(v => v < 0 ? -1 : 1), E = etat.Y.map(v => { const e = 1 - Math.abs(v); return info.tient && e < 0 ? 0 : e }); etat.flip = cotes[1]; etat.cotes = cotes.join(); etat.tour = Math.abs(etat.Y[1]) < .62 || cotes[0] !== cotes[1] ? 1 : 0; const droit = 1 - borne(E[1], 0, 1);
    const sg = etat.flip, k = taille(s), tient = info.tient, vie = info.vie, dodo = humeur === 'dodo' ? 1 : 0, nom = info.etat || (humeur === 'effort' ? 'effort' : info.garde && humeur === 'joie' ? 'joie' : ''), T = info.T || 0, assise = !s.pattes.length, dt = info.dt || .016;
    q.air = info.garde ? 1 : borne((info.h || 0) / 14, 0, 1);
    /* la patte avance exactement comme le corps : un pas = la longueur que couvre le pied posé */
    const ch = info.chemin || 0, va = allant(nom), P1 = PAS[va || 'marche'], long = 2 * P1[0] * os(s) * k / P1[1], av = borne(ch - (etat.ch === undefined ? ch : etat.ch), 0, 12); etat.ch = ch; etat.ph = ((etat.ph || 0) + av / Math.max(8, long)) % 1;
    const but = allure(nom, etat.ph, T, t, q, vie, info, s), neuve = !etat.pose || etat.pour !== s;
    if (neuve || info.garde) { etat.pour = s; etat.pose = JSON.parse(JSON.stringify(but)); etat.vit = { ar: 0, av: 0, te: 0, qu: 0, ty: 0, rot: 0, dos: 0, gon: 0, fl: 0, or: 0, si: 0, pa: 0, jx: 0, jz: 0 }; etat.lent = but.qu; Object.assign(etat.pose, { jx: 0, jz: 0 }) }
    const c = etat.pose, w = etat.vit;
    if (!info.garde) {
      /* en marche, la pose suit le pas à la lettre ; sinon les pattes glissent en douceur, et celle qui n'est pas à sa place se lève pour y revenir */
      const suit = va ? 1 - Math.exp(-dt * (30 + T * 500)) : 0, seau = !va && !tient && !['saut', 'chute'].includes(nom);
      for (let i = 0; i < 4; i++) { const f = va ? suit : 1 - Math.exp(-dt * (nom === 'pend' || nom === 'grimpe' || nom === 'chute' ? 34 : i === 0 || i === 3 ? 19 : 11)), e = Math.abs(but.A[i] - c.A[i]); c.A[i] += (but.A[i] - c.A[i]) * f; c.L[i] += (but.L[i] + (seau && e > 5 ? Math.min(26, e) : 0) - c.L[i]) * f }
      for (const n of ['ar', 'av', 'te', 'ty', 'rot', 'dos', 'qu', 'gon', 'fl', 'or', 'si', 'pa']) { if (va && n !== 'qu' && n !== 'fl' && n !== 'gon') { const x = c[n]; c[n] += (but[n] - c[n]) * suit; w[n] = borne((c[n] - x) / dt, -400, 400); continue } const [a, z] = RESSORT[n] || [20, .62]; ressort(c, w, n, but[n], dt, a, z) }
      ressort(c, w, 'jx', q.px * sg, dt, 16, .26); ressort(c, w, 'jz', q.pz || 0, dt, 17, .26); etat.lent += (c.qu - etat.lent) * (1 - Math.exp(-dt * 9));
    }
    if (assise) c.ar = c.av = 0;
    const accroche = tient === 'mains', tenu = tient === 'tete'; etat.acc = info.garde || etat.acc === undefined ? +accroche : etat.acc + (accroche - etat.acc) * (1 - Math.exp(-dt * 13)); const acc = etat.acc;
    const px = q.px * sg, pz = q.pz || 0, jx = borne(c.jx, -.9, .9), jz = borne(c.jz, -.8, .8), creux = q.cy - 59;
    let r = (q.r * sg * (assise ? 1 : tenu ? 1 : .55) + c.rot + (assise ? 0 : -76 + 40 * (info.tire || 0)) * acc + (tenu ? 0 : borne(q.pit, -20, 20) * .35 * (1 - acc))) * RD * (Math.abs(q.r) > 60 ? 1 : droit);
    /* assise, elle tourne sur ses coudes : quand elle s'agrippe ou se hisse, son angle et sa taille partent d'où ils étaient, eux aussi */
    let kx = borne(q.sx + (assise ? creux * .004 : 0), .7, 1.4), ky = borne(q.sy - (assise ? creux * .0055 : 0), .6, 1.3);
    if (assise && info.wx !== undefined) { const ap = tient + (nom === 'grimpe'), f = Math.exp(-dt * 11), R = etat.rr || (etat.rr = [0, 0, 0]), v = [r, kx, ky]; if (etat.appuiR !== undefined && etat.appuiR !== ap && !info.garde) for (let i = 0; i < 3; i++) R[i] = etat.rVu[i] - v[i]; etat.appuiR = ap; for (let i = 0; i < 3; i++) v[i] += R[i] *= f; [r, kx, ky] = v; etat.rVu = v }
    const s0 = sin(t * (dodo ? 1.9 : 2.5)) * (dodo ? 1.2 : .7) * vie * (tient ? 0 : 1), pli = px * .1;
    const P = s.pattes, haut = assise ? s.sol : Math.min(...P.map(p => p[2])), G = s.g, W = s.lar, pivot = accroche ? P.length ? [(P[1][0] + P[1][1]) / 2 + 60, s.sol - 30] : [s.mil, s.ventre[1] - 150] /* assise, elle se retient avec les coudes */ : tenu ? s.prise : [s.mil, s.sol - (assise ? 40 : 120)];
    const tourne = (x, y, c, a) => { const C = cos(a), S = sin(a); x -= c[0]; y -= c[1]; return [c[0] + x * C - y * S, c[1] + x * S + y * C] };
    const tout = (x, y) => { const h = s.sol - y; x = s.mil + (x - s.mil) * kx + pli * h * h / 1000; y = s.sol - h * ky; return r ? tourne(x, y, pivot, r) : [x, y] };
    /* un repli = un bout qui ploie autour de sa base : oreille, flamme, fleur, pousse, étoile */
    const replis = (L, x, y, n) => { for (const [g, bx, by, ex, ey, large] of L) { const vx = ex - bx, vy = ey - by, l2 = vx * vx + vy * vy, u = ((x - bx) * vx + (y - by) * vy) / l2, lat = Math.abs((x - bx) * vy - (y - by) * vx) / Math.sqrt(l2);
      if (g === 'brille') { const d = Math.hypot(x - bx, y - by); if (d < large) { const z = 1 + (.035 * sin(t * 3.2) * vie + (humeur === 'joie' ? .09 : 0) + c.fl * .3) * doux(large, large * .5, d); x = bx + (x - bx) * z; y = by + (y - by) * z } continue }
      if (u <= 0) continue; const w = doux(0, .75, u) * doux(large, large * .6, lat); if (!w) continue;
      if (g === 'flamme') { const f = u * 3.4 - t * 9 * vie + bx * .01; x += (sin(f) * 9 + jx * 70) * w * vie; y += (sin(t * 11 + bx) * 7 * vie + jz * 30) * w * u + (y - by) * c.fl * w; continue }
      if (g === 'fleur') { const z = doux(0, .5, u) * doux(large, large * .6, lat); x = bx + (x - bx) * (1 + c.fl * 1.15 * z); y = by + (y - by) * (1 + (c.fl > 0 ? c.fl * .7 : -c.fl * .25) * z) }
      const a = g === 'oreille' ? (n % 2 ? 1 : -1) * (borne(jz * .6 + Math.abs(jx) * .2 - c.or, -.34, .42)) + (sin(t * 2.9 + n) > .985 ? .16 * vie : 0) + jx * .3 : g === 'pousse' ? jx * 1.2 + sin(t * 2.3) * .09 * vie : jx * .18 + sin(t * 1.4) * .018 * vie, p = tourne(x, y, [bx, by], a * w); x = p[0]; y = p[1]; n++ } return [x, y] };
    /* le corps : chaque patte tourne à la hanche, le pied reste au sol quand le dos s'abaisse */
    const court = .85 * Math.min(1, (P0(s) - 40) / 225), sinkA = c.ar * court, sinkV = c.av * court;
    /* assis : tout le corps bascule autour de l'épaule (la croupe descend, la poitrine monte), les pattes avant restent droites, les pieds arrière viennent se poser devant */
    const SI = P.length ? borne(c.si, 0, 1.1) : 0, pvS = SI ? [(P[1][0] + P[1][1] + P[3][0] + P[3][1]) / 4, (P[1][2] + P[3][2]) / 2 + 10] : null, thS = -(s.assise || 30) * RD * SI;
    /* s'abaisser sans jamais passer sous le sol : plus un point est bas, moins il descend. Le ventre se pose, son contour reste net */
    const pose = (y0, d) => { if (d <= 0) return y0 + d; const m = s.sol - y0; return m <= 1 ? Math.min(y0 + d, Math.max(y0, s.sol)) : s.sol - m * Math.exp(-d / m) };
    const corps0 = (x, y) => { let fx = 0, fy = 0, pied = 0; const x00 = x, y00 = y;
      for (let i = 0; i < P.length; i++) { const p = P[i], w0 = doux(p[0] - 34, p[0] + 8, x) * doux(p[1] + 34, p[1] - 8, x); if (!w0) continue; const w = w0 * doux(p[2] - 40, p[2] + (p[3] - p[2]) * .72, y); pied = Math.max(pied, w0 * doux(p[2] - 60, p[3] - 22, y)); if (!w) continue; const z = tourne(x, y, [(p[0] + p[1]) / 2, p[2]], -c.A[i] * RD * w); fx += z[0] - x; fy += z[1] - y - c.L[i] * w }
      const g = Math.exp(-(((x - s.ventre[0]) / 300) ** 2 + ((y - s.ventre[1]) / 190) ** 2)); const u = borne((x - G) / W, 0, 1), y1 = y; if (c.gon) y += (y - s.ventre[1]) * c.gon * g; x += fx + (x - s.ventre[0]) * (s0 * .035 + c.gon) * g; y += fy - c.dos * (4 * u * (1 - u) - .35) * (1 - pied) * doux(s.sol - 20, haut - 60, y1); { const d = (sinkA * (1 - u) + sinkV * u) * (1 - pied); y = tient ? y + d : pose(y, d) } y -= s0 * (10 * doux(s.sol - 60, haut - 200, y) + 7 * g);
      if (SI) { const av = doux(P[1][0] - 150, P[1][0] + 30, x00) * doux(pvS[1] - 60, pvS[1] + 130, y00), z = tourne(x, y, pvS, thS), nx = x + (z[0] - x) * (1 - av), ny = pose(y, (z[1] - y) * (1 - av)); let q = 0, dv = 0; for (const i of [0, 2]) { const p = P[i], h = p[3] - p[2], w = doux(p[0] - 40, p[0] + 10, x00) * doux(p[1] + 40, p[1] - 10, x00) * doux(p[3] - h * .62, p[3] - h * .3, y00); if (w > q) { q = w; dv = h * .42 } } x = nx + (x + dv * SI - nx) * q; y = ny + (y - ny) * q }
      if (!tient && y > s.sol) y = s.sol + Math.min(6, y - s.sol); /* rien ne passe sous le sol */
      return s.plis.length ? replis(s.plis, x, y, 0) : [x, y] };
    /* accrochée : ses deux pattes avant tiennent le bord. La plus loin y est posée, l'autre se lève ou se baisse jusqu'à la même hauteur */
    const main = i => tout(...corps0((P[i][0] + P[i][1]) / 2, P[i][3] - 34));
    /* sa patte avant proche, découpée à part : elle quitte sa place sous le ventre et vient se poser sur le bord, juste à côté de l'autre */
    const lp = s.c.patte && !tenu && acc <= .03 && Math.abs(c.pa) > 1.5, leve = s.c.patte && !tenu && acc > .03 || lp, /* il salue : la patte passe devant la joue */ haute = lp && c.pa > 62 && nom === 'coucou', pa = P[1], pl = P[3], ecart = s.ecart || 100;
    /* la patte levée (il salue, il montre, il s'étire, il dort dessus) : la même pièce tourne à l'épaule et ne passe jamais sous le sol */
    const hP = P.length ? [(pa[0] + pa[1]) / 2, pa[2] + 14] : null, dP = lp ? (() => { const b = corps0(...hP), d = [b[0] - hP[0], b[1] - hP[1]], bas = Math.max(...[[pa[0] + 30, pa[3]], [pa[1] - 20, pa[3]], [pa[0] + 30, (pa[2] + pa[3]) / 2]].map(q => tourne(q[0], q[1], hP, -c.pa * RD)[1])) + d[1]; if (bas > s.sol) d[1] -= bas - s.sol; return d })() : null;
    const patte = (x, y) => { if (lp) { const z = tourne(x, y, hP, -c.pa * RD); return tout(z[0] + dP[0], z[1] + dP[1]) } const h0 = [(pa[0] + pa[1]) / 2, pa[2]], b = corps0(x, y), a = -(c.A[3] + 6) * RD, u = tourne(x, y, [h0[0], pa[3]], a), f3 = corps0((pl[0] + pl[1]) / 2, pl[3]), C = cos(r), S = sin(r), d = [-ecart * C, ecart * S], v = [u[0] - h0[0] + f3[0] + d[0], u[1] - pa[3] + f3[1] + d[1]]; return tout(b[0] + (v[0] - b[0]) * acc, b[1] + (v[1] - b[1]) * acc) };
    const corps = (x, y) => { const p = corps0(x, y); return tout(p[0], p[1]) };
    const q0 = corps0(...s.qp), aq = (-c.qu * (1 - .4 * acc) + jz * 34 - jx * 44) * RD, aL = (-etat.lent * (1 - .4 * acc) + jz * 34 - jx * 44) * RD * 1.25, bout = s.flammeQ;
    const queue = (x, y) => { const d = Math.hypot(x - s.qp[0], y - s.qp[1]), l = Math.max(60, G > 0 ? s.qp[0] - G : 60); if (bout) { const u = borne((bout[1] - y) / (bout[1] - bout[3]), 0, 1); x += sin(u * 3.4 - t * 9 * vie) * 9 * u * vie; y += sin(t * 11) * 7 * u * u * vie - (bout[1] - y) * c.fl * u * (y < bout[1] ? 1 : 0) } const dd = doux(0, l, d), p = tourne(x, y, s.qp, aq * .4 * (1 - dd) + (aq * .35 + aL * .65) * dd); return tout(p[0] + q0[0] - s.qp[0], p[1] + q0[1] - s.qp[1]) };
    /* chaque tête garde son équilibre et suit avec un léger retard ; le cerbère en a trois, qui ne bougent jamais ensemble */
    const nT = s.cou.length, tetes = s.cou.map((co, j) => { const b = corps0(co[0], Math.min(co[1], haut - 30)), d0 = [b[0] - co[0], b[1] - Math.min(co[1], haut - 30)], ph = j * 2.1, mache = humeur === 'mange' ? .5 - .5 * cos(t * 13 + ph) : 0;
      const a = borne((c.te + (nT > 1 ? sin(t * 1.7 + ph) * 2.6 * vie : 0)) * RD + (nom === 'numero' && info.qui === 'cerbere' ? -19 * RD * hurle(j, T) : 0) - r * (tenu ? .2 : .4 + .15 * acc) + jx * .34 + (info.tete || 0) * .011 * (j ? cos(ph) : 1) + sin(t * 1.25 + ph) * .017 * vie, -.46, .46), voix = (info.voix || 0), saut = nT > 1 ? sin(t * 2.6 + ph) * 3 * vie : 0;
      const f = (x, y) => { const L = s.plisT[j]; if (L.length) { const p = replis(L, x, y, j); x = p[0]; y = p[1] } const p = tourne(x, y, co, a); return tout(p[0] + d0[0], p[1] + d0[1] + jz * 14 + c.ty + saut - s0 * 5 + (mache - voix * .4) * 9) }; return f });
    const parle = info.voix > .45 && !['mal', 'oh', 'dodo', 'effort'].includes(humeur), cil = info.cil < .5, mot0 = parle ? (humeur === 'joie' ? 'joie' : 'parle') : humeur === 'mange' ? (sin(t * 13) > 0 ? 'parle' : '') : VISAGE[humeur] || (cil ? 'clos' : ''), motDe = j => nom === 'numero' && info.qui === 'cerbere' && hurle(j, T) > .4 ? 'oh' : mot0;
    let o = 0; for (const [n, N] of plan(s)) { const j = +n.slice(4) || 0, ex = n[0] === 'e', mot = ex ? motDe(j) : '', c = s.c[n === 'corps' && leve ? 'corpsA' : n === 'patte' ? (leve && !haute ? 'patte' : '') : n === 'main' ? (haute ? 'patte' : '') : ex ? (mot && !(nT > 1 && parle && j !== Math.floor(t * 1.3) % nT) ? mot + j : '') : n === 'flanc' ? (E[1] > .4 ? 'corps' : '') : n], nv = (N + 1) * (N + 1) * 4; if (!c) { V.fill(0, o, o += nv); continue }
      const f = n === 'queue' ? queue : n === 'patte' || n === 'main' ? patte : n === 'corps' || n === 'flanc' ? corps : tetes[j]; for (let b = 0; b <= N; b++) for (let i = 0; i <= N; i++) { const p = f(c[0] + (c[2] - c[0]) * i / N, c[1] + (c[3] - c[1]) * b / N); V[o++] = 50 + (p[0] - s.mil) * k; V[o++] = 104 + (p[1] - s.sol) * k; V[o++] = (c[4] + c[6] * i / N) / 1024; V[o++] = (c[5] + c[7] * b / N) / (s.hT || 512) } }
    /* tenue, elle pend sous le doigt ; accrochée, ses pattes avant sont sur le bord ; penchée, elle repose sur son point le plus bas */
    let dx = 0, dy = 0; if (tenu) { const p = tout(...s.prise); dx = -(p[0] - s.mil) * k; dy = info.prise - 104 - (p[1] - s.sol) * k } else if (accroche) { const p = P.length ? main(3) : tout(...pivot); /* la patte avant est posée sur le bord */ dx = -(p[0] - s.mil) * k; dy = info.prise - 104 - (p[1] - s.sol) * k } else if (r) { let bas = -1e9; for (const p of s.bord) bas = Math.max(bas, tout(...p)[1]); dy = -(bas - s.sol - 6) * k }
    etat.tient = tient; etat.dx = dx * sg; etat.dy = dy;
    /* on pose chaque point entre le dessin (de trois quarts) et sa place de face, puis on choisit le côté. L'attache de la tête et de la queue suit toujours le corps. De face, la tête avance vers nous et la queue s'éloigne */
    const D = defaces(s), pres = 1 + .05 * borne(E[0], 0, 1), loin = 1 - .16 * borne(E[2], 0, 1), piq = borne(-jz * .5 + (info.versY || 0) * .012 + (c.te || 0) * .02 + sin(t * .8) * .12 * vie, -1, 1) * 30, tas = etat.tas, elar = 1 - tas * .8; let o2 = 0, o3 = 0;
    for (const [n, N] of plan(s)) { const nb = (N + 1) * (N + 1), tete = n[0] === 't' || n[0] === 'e', qu = n === 'queue', j = +n.slice(4) || 0, i = tete ? 0 : qu ? 2 : 1, e = E[i], co = cotes[i], ax = tete ? s.cou[j][0] : qu ? s.qp[0] : s.mil, ay = tete ? s.cou[j][1] : s.qp[1], ox = tete && s.tour.ox ? s.tour.ox[j] || 0 : 0, base = tete || qu ? cotes[1] * ((ax - s.mil) * (1 - E[1]) + ox * E[1]) : 0, z = tete ? pres : qu ? loin : 1, ya = 104 + (ay - s.sol) * k;
      if (n === 'flanc') { const g = .55 + .45 * doux(.45, 1, E[1]); for (let a = 0; a < nb; a++, o2 += 4, o3 += 2) { V[o2] = etat.dx + 50 - co * D[o3] * g * k * elar; V[o2 + 1] = etat.dy + 104 - (104 - V[o2 + 1]) * (1 + tas) } continue }
      for (let a = 0; a < nb; a++, o2 += 4, o3 += 2) { const x = (V[o2] - 50) / k + s.mil - ax; V[o2] = etat.dx + 50 + (base + co * (x + (D[o3] - x) * e) * z) * k * elar; let y = V[o2 + 1]; if (z !== 1) y = ya + (y - ya) * z; if (tete) y += (piq * D[o3 + 1] + 12 * borne(e, 0, 1)) * k; V[o2 + 1] = etat.dy + (tient ? y : 104 - (104 - y) * (1 + tas)) } }
    /* quand le point d'appui change (il s'agrippe, se hisse, on l'attrape), le corps part d'où il était et rejoint sa place */
    if (info.wx !== undefined) { const m = (compte({ plan: [['', 8], ...(s.pattes.length ? [['', NC]] : [])] }) + ((NC + 1) * (NC + 1) >> 1)) * 4, cx = info.wx + V[m], cy = info.wy + V[m + 1]; etat.rx = (etat.rx || 0) * Math.exp(-dt * 13); etat.ry = (etat.ry || 0) * Math.exp(-dt * 13);
      const ap = tient + (nom === 'grimpe'); if (etat.appui !== undefined && etat.appui !== ap && !neuve) { etat.rx = borne(etat.cx + (etat.vx || 0) - cx, -90, 90); etat.ry = borne(etat.cy + (etat.vy || 0) - cy, -90, 90) } etat.appui = ap;
      if (Math.abs(etat.rx) + Math.abs(etat.ry) > .1) for (let i = 0; i < o2; i += 4) { V[i] += etat.rx; V[i + 1] += etat.ry }
      const nx = cx + etat.rx, ny = cy + etat.ry; if (etat.cx !== undefined) { etat.vx = borne(nx - etat.cx, -14, 14); etat.vy = borne(ny - etat.cy, -14, 14) } etat.cx = nx; etat.cy = ny }
  }
  return { place, index, compte };
})();

/* ===== eclats.js ===== */
/* Ce que chaque créature sème quand elle joue : étoiles, pétales, éclairs, cristaux, flammes, feuilles, découpés dans son propre dessin (outils/creatures/peints/eclats.py), et la poussière sous ses pattes.
   Une petite toile posée derrière et devant elle, dessinée seulement quand quelque chose vole. */
window.ECLATS = function (boite, cote) {
  const CASE = { fennec: 0, tortue: 1, mouton: 2, chat: 3, cerbere: 4, panda: 5 }, cv = document.createElement('canvas'), g = cv.getContext('2d'), borne = (v, a, b) => Math.max(a, Math.min(b, v)), al = (a, b) => a + Math.random() * (b - a);
  cv.className = 'co-eclats'; cv.setAttribute('aria-hidden', 'true'); boite.prepend(cv); let l = [], im = null, peau = '', src = null, sale = false, d = 0;
  function charge() { if (im) return; im = new Image(); im.onload = () => { src = im; const p = peau; peau = ''; habille(p) }; im.src = 'persos/vif/eclats.webp' }
  let vert = null; function habille(p, teinte) { charge(); if (teinte !== undefined) vert = teinte; const k = p; if (!src || !k) { peau = k; return } peau = k; image = vert && vert.length > 3 && PANTIN.teint ? PANTIN.teint(src, vert) : src }
  let image = null;
  /* chaque matière vole à sa façon : [élan, montée, poids, frein, durée, taille, rotation] */
  const LOI = { fennec: [150, 170, 260, 1.6, 1.1, 13, 5], tortue: [80, 190, 120, 2.4, 1.9, 13, 2.4], mouton: [230, 120, 90, 2.6, .62, 15, 1.2], chat: [170, 150, 520, 1.2, .9, 10, 6], cerbere: [34, 95, -60, 1.1, .95, 12, .8], panda: [55, 90, 210, 2, 1.1, 10, 4] };
  return {
    habille,
    /* n éclats partis de (x, y) à l'écran ; sens : 0 tout autour, sinon vers ce côté */
    jette(qui, x, y, n, force = 1) { charge(); const L = LOI[qui]; if (!L || l.length > 40) return; cv.classList.toggle('devant', qui === 'panda'); for (let i = 0; i < n; i++) { const a = n > 2 ? borne((i + al(.15, .85)) / n * 2 - 1, -1, 1) : al(-1, 1), w = n > 2 ? qui === 'mouton' ? 50 : 26 : 13; l.push({ c: CASE[qui], x: x + a * w, y: y + al(-9, 9), vx: a * L[0] * force, vy: -(n > 2 ? .4 + .6 * Math.sqrt(1 - a * a) : al(.4, 1)) * L[1] * al(.8, 1.1) * force, p: L[2], f: L[3], t: 0, d: L[4] * al(.75, 1.2), s: L[5] * al(.7, 1.2), r: qui === 'cerbere' ? 0 : al(0, 6), vr: al(-1, 1) * L[6], b: al(0, 6) }) } },
    poussiere(x, y, n, sens = 0, force = 1) { if (l.length > 40) return; for (let i = 0; i < n; i++) { const a = sens ? -sens * al(.3, 1) : (i % 2 ? 1 : -1) * al(.45, 1); l.push({ c: -1, x: x + a * 12, y: y - 1, vx: a * 74 * force, vy: -al(6, 34) * force, p: 0, f: 3.6, t: 0, d: al(.28, .5), s: al(4, 7.5) * (.6 + .4 * force), r: 0, vr: 0, b: 0 }) } },
    /* (x, y) : le coin de la boîte à l'écran ; k : combien de pixels la boîte ajoute autour */
    image(dt, x, y) {
      if (!l.length) { if (sale) { g.clearRect(0, 0, cv.width, cv.height); sale = false } return false }
      const z = Math.min(devicePixelRatio || 1, 2); if (d !== z) { d = z; cv.width = cv.height = cote * z } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); sale = true;
      l = l.filter(e => (e.t += dt) < e.d);
      for (const e of l) { const u = e.t / e.d, fr = Math.exp(-e.f * dt); e.vx *= fr; e.vy = e.vy * fr + e.p * dt; e.x += (e.vx + (e.c === 1 || e.c === 5 ? Math.sin(e.t * 5 + e.b) * 26 : e.c === 4 ? Math.sin(e.t * 9 + e.b) * 16 : 0)) * dt; e.y += e.vy * dt; e.r += e.vr * dt;
        const px = e.x - x, py = e.y - y, a = Math.min(1, (1 - u) * 3), s = e.s * Math.min(1, e.t * 14 + .3) * (e.c === 4 ? 1.1 - .7 * u : e.c === -1 ? .7 + .8 * u : 1 - .35 * u * u);
        g.setTransform(z, 0, 0, z, px * z, py * z); g.globalAlpha = a;
        if (e.c < 0) { g.globalAlpha = a * .8; g.fillStyle = '#FFF6DF'; g.beginPath(); g.arc(0, -s * .45, s * .62, 0, 7); g.fill(); continue }
        if (!image) continue; if (e.c === 2 && Math.sin(e.t * 60 + e.b) < -.55) continue; g.rotate(e.c === 4 ? Math.sin(e.t * 12 + e.b) * .2 : e.r); g.drawImage(image, e.c * 64 * (image.width / 384), 0, image.width / 6, image.height, -s * .75, -s * .75, s * 1.5, s * 1.5) }
      g.globalAlpha = 1; return true
    }, vide() { l = [] }
  };
};

/* ===== peint.js ===== */
/* Les créatures peintes : un vrai dessin, coupé en calques (corps, tête, bras, expressions), déformé en douceur et jamais redessiné.
   Même porte d'entrée que pantin.js : PANTIN.atelier choisit tout seul le bon moteur d'après le nom. Données : peints.js.
   « assis » : la créature est dessinée assise ; elle avance en petits bonds et se pose sur les cartes sans s'y accrocher (voir mascotte.js). */
(function () {
  const D = window.PEINTS || {}, vieux = PANTIN.atelier, RD = Math.PI / 180, N = 14, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (a, b, v) => { v = borne((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
  const tourne = (x, y, c, a) => { const k = Math.cos(a), s = Math.sin(a); x -= c[0]; y -= c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k] };
  const VISAGE = { joie: 'joie', effort: 'effort', mal: 'oh', oh: 'oh', dodo: 'clos', compte: 'clos', mange: 'clos' };
  const I = (() => { const l = []; for (let c = 0; c < 5; c++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = c * (N + 1) * (N + 1) + j * (N + 1) + i; l.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1) } return new Uint16Array(l) })();
  const NB = (N + 1) * (N + 1) * 4;

  function place(s, q, humeur, etat, info, t, V) {
    const m = etat.flip < 0, k = PANTIN.TAILLE[1] / (s.sol - s.haut), tient = info.tient === 'tete', vie = info.vie, mange = info.mange || 0, dodo = humeur === 'dodo' ? 1 : 0;
    const r = (m ? -q.r : q.r) * RD, px = m ? -q.px : q.px, pz = q.pz || 0, main = m ? [100 - q.hlx, q.hly] : [q.hrx, q.hry], creux = q.cy - 59;
    const kx = borne(q.sx + creux * .004, .7, 1.4), ky = borne(q.sy - creux * .0055, .6, 1.3), pli = borne(q.pit, -20, 20) * .006 + px * .12, s0 = Math.sin(t * (dodo ? 1.9 : 2.5)) * (dodo ? 1.1 : .55) * vie * (tient ? 0 : 1);
    const mache = mange > .9 ? .5 - .5 * Math.cos(t * 16) : 0, bat = tient ? Math.sin(t * 12) * .2 : 0, pivot = tient ? s.prise : [s.mil, s.sol - 60];
    const aT = borne(-r * .4 + px * .32 + (info.tete || 0) * .012 + mange * .1 + Math.sin(t * 1.25) * .018 * vie, -.3, .3), aB = -1.32 * mange + (1 - mange) * borne((main[0] - 86) * .03 + (main[1] - 79) * .0022 + px * .5 + bat + Math.sin(t * 2.1 + .6) * .03 * vie, -.34, .3), aP = Math.sin(t * 2.6) * .05 * vie + px * .5 + bat * 1.6 + (mache ? Math.sin(t * 8) * .1 : 0), oreille = borne(pz * .5 + Math.abs(px) * .15, -.35, .35) + (Math.sin(t * 2.9) > .985 ? .2 * vie : 0);
    const tout = (x, y) => { const h = s.sol - y; x = s.mil + (x - s.mil) * (1 + (kx - 1) * (.45 + .75 * doux(300, 1000, y))) + pli * h * h / 1000; y = s.sol - h * ky; return r ? tourne(x, y, pivot, r) : [x, y] };
    const corps = (x, y) => { const g = Math.exp(-(((x - s.ventre[0]) / 360) ** 2 + ((y - s.ventre[1]) / 230) ** 2)); x += (x - s.ventre[0] + 60) * s0 * .05 * g; y -= s0 * (16 * doux(s.sol - 50, s.cou[1] - 80, y) + 10 * g); const d = doux(s.pied[0], s.pied[0] + 70, x) * doux(s.pied[1] - 220, s.pied[1] - 150, y); if (d) { const p = tourne(x, y, s.pied, aP); x += (p[0] - x) * d; y += (p[1] - y) * d } return tout(x, y) };
    const tete = (x, y) => { const a = doux(230, 130, Math.hypot(x - 270, y - 260)) * doux(420, 300, x), b = doux(190, 110, Math.hypot(x - 760, y - 130)) * doux(215, 150, y); if (a) { const p = tourne(x, y, [330, 330], -oreille); x += (p[0] - x) * a; y += (p[1] - y) * a } if (b) { const p = tourne(x, y, [730, 220], oreille); x += (p[0] - x) * b; y += (p[1] - y) * b }
      const j = Math.exp(-(((x - s.bouche[0]) / 210) ** 2 + ((y - s.bouche[1]) / 120) ** 2)); y += (mache * 30 + (info.voix || 0) * 14) * j; const p = tourne(x, y, s.cou, aT); return tout(p[0], p[1] + pz * 14 + mange * 4 + dodo * 12 - s0 * 16) };
    const mx = s.main[0] - s.ep[0], my = s.main[1] - s.ep[1], cB = Math.cos(aB), sB = Math.sin(aB), poing = [s.ep[0] + mx * cB - my * sB, s.ep[1] + mx * sB + my * cB], tige = -.12 * mange + mache * .06 + px * .6 + Math.sin(t * 2.1) * .03 * vie;
    const bras = (x, y) => { const f = doux(500, 250, y); let p = tourne(x, y, s.ep, aB); p = tourne(p[0], p[1], poing, tige * f); return tout(p[0] - 20 * mange, p[1] + 30 * mange - mache * 10 - s0 * 13) };
    const v = info.voix > .45 && !['mal', 'oh', 'dodo', 'effort'].includes(humeur) ? (humeur === 'joie' ? 'joie' : 'parle') : VISAGE[humeur] || (info.eveil ? 'rond' : ''), F = { corps, tete, bras, cache: corps };
    const ordre = mange > .12 ? ['corps', 'tete', v, 'bras', 'cache'] : ['corps', 'bras', 'tete', v, 'cache']; let o = 0;
    for (const n of ordre) { const c = s.c[n]; if (!c) { V.fill(0, o, o += NB); continue } const f = F[n] || tete; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const p = f(c[0] + (c[2] - c[0]) * i / N, c[1] + (c[3] - c[1]) * j / N); V[o++] = 50 + (p[0] - s.mil) * k; V[o++] = 104 + (p[1] - s.sol) * k; V[o++] = (c[4] + c[6] * i / N) / 1024; V[o++] = (c[5] + c[7] * j / N) / 512 } }
    /* penchée, elle repose toujours sur son point le plus bas ; tenue, elle pend sous le doigt */
    let dx = 0, dy = 0; if (tient) { const p = tout(...s.prise); dx = -(p[0] - s.mil) * k; dy = info.prise - 104 - (p[1] - s.sol) * k } else if (r) { let bas = -1e9; for (const p of s.bord) bas = Math.max(bas, tout(...p)[1]); dy = -(bas - s.sol - 10) * k }
    etat.dx = dx * (m ? -1 : 1); etat.dy = dy; /* demi-tour : elle se tasse un peu, sans jamais devenir plate comme une feuille */ const fl = (m ? -1 : 1) * (.62 + .38 * Math.abs(etat.flip)); for (let i = 0; i < o; i += 4) { V[i] = 50 + (V[i] + dx - 50) * fl; V[i + 1] += dy }
  }

  /* une famille de couleurs du dessin change de teinte (voir PELAGES) ; le trait et le reste ne bougent pas */
  function repeint(d, [h0, h1, s0, s1, dh, ks, kl]) {
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const R = d[i], V = d[i + 1], B = d[i + 2], M = Math.max(R, V, B), n = M - Math.min(R, V, B); if (n < 3 || M < 26) continue; let h = 60 * (M === R ? (V - B) / n : M === V ? 2 + (B - R) / n : 4 + (R - V) / n); while (h < h0 - 20) h += 360; const s = n / M;
      const w = borne((h - h0) / 7 + 1, 0, 1) * borne((h1 - h) / 7 + 1, 0, 1) * borne((s - s0) / .04 + 1, 0, 1) * borne((s1 - s) / .08 + 1, 0, 1); if (!w) continue;
      const H = (((h + dh) % 360 + 360) % 360) / 60, S = Math.min(1, s * ks), L = Math.min(255, M * kl), c = k => { const f = (k + H) % 6; return L - L * S * borne(Math.min(f, 4 - f), 0, 1) }; d[i] = R + (c(5) - R) * w; d[i + 1] = V + (c(3) - V) * w; d[i + 2] = B + (c(1) - B) * w }
  }
  function teint(im, [r, v, b, ...suite]) {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const I = g.getImageData(0, 0, c.width, c.height), d = I.data; if (suite.length) { repeint(d, [r, v, b, ...suite]); g.putImageData(I, 0, 0); return c }
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const R = d[i], V = d[i + 1], B = d[i + 2], ma = Math.max(R, V, B), l = (R + V + B) / 3; if (l > 105 || l < 20) continue; const w = borne((105 - l) / 35, 0, 1) * borne((.42 - (ma - Math.min(R, V, B)) / Math.max(ma, 1)) / .12, 0, 1) * borne((l - 20) / 16, 0, 1), k = l / 52; d[i] = R + (r * k - R) * w; d[i + 1] = V + (v * k - V) * w; d[i + 2] = B + (b * k - B) * w }
    g.putImageData(I, 0, 0); return c;
  }
  /* assis : elle avance en petits bonds ; pattes : elle marche et court sur ses quatre pattes */
  const fiche = id => { const s = D[id + '-1'] || {}; return s.debout ? D[s.debout] : s };
  PANTIN.teint = teint; PANTIN.assis = id => !!fiche(id).assis; PANTIN.pattes = id => !!fiche(id).q4 && !fiche(id).assis;
  PANTIN.atelier = function (cv, garde) {
    const a = vieux(cv, garde); if (!a) return a; const gl = a.gl, P = gl.getParameter(gl.CURRENT_PROGRAM), uc = gl.getUniformLocation(P, 'c'), um = gl.getUniformLocation(P, 'm'), tex = {}, assez = Math.max(NB * 5, ...Object.values(D).filter(s => s.q4).map(s => BETES.compte(s) * 4)), V = new Float32Array(assez);
    let S = null, nomS = '', imgs = {}, coul = [0, 1, 1], etat = { flip: 1, cote: 1, face: 1, tour: 0, dx: 0, dy: 0 }, avant = 0, tasse = 0, elan = 0, vt = 0;
    /* une peau par couleur : le dessin d'origine, dont seul le pelage foncé est teint (le contour, les yeux, le bambou ne bougent pas) */
    const cle = (nom, p) => nom + (p ? p.join('-') : ''), peau0 = (nom, p) => { if (tex[cle(nom, p)]) return tex[cle(nom, p)]; const im = p ? teint(imgs[nom], p) : imgs[nom], lie = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, lie); return tex[cle(nom, p)] = t };
    /* la même créature dans une autre pose (Pandodo debout, Pandodo assis) : l'autre dessin arrive pendant qu'elle se tasse */
    let base = '', nI = 0; function pose(nom) { S = D[nom]; nomS = nom; if (S.q4 && !S.I) S.I = BETES.index(S); const i = S.q4 ? S.I : I; nI = i.length; gl.bindTexture(gl.TEXTURE_2D, peau0(nom, coul[3])); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW) }
    const ASSISE = { mange: 1, assis: 1, dodo: 1, sonne: 1, compte: 1 };
    return Object.assign({}, a, {
      prepare(nom, ok) { if (!D[nom]) return a.prepare(nom, ok); const l = [nom, D[nom].debout].filter(n => n && !imgs[n]); if (!l.length) return ok(nom); let n = l.length; for (const x of l) { const im = new Image(); im.onload = () => { imgs[x] = im; peau0(x, null); if (!--n) ok(nom) }; im.src = 'persos/vif/' + x + '.webp' } },
      peau(nom) { if (!D[nom]) { S = null; return a.peau(nom) } if (!imgs[nom]) return false; base = nom; pose(nom); etat.dx = etat.dy = 0; return true },
      dessine(q, humeur, cil, cadre, info) {
        if (!S) return a.dessine(q, humeur, cil, cadre, info); const t = garde ? 0 : performance.now() / 1000, dt = borne(t - avant, 0, .05); avant = t; const y = Math.sin(q.yaw * RD); if (y > .2) etat.cote = 1; else if (y < -.2) etat.cote = -1;
        /* assise, elle se relève pour se tourner : le tour en volume (betes.js) se fait debout */
        const tourne1 = D[base].debout && !garde && (etat.cote !== etat.face || etat.tour); if (!D[base].debout || garde || nomS !== base) etat.face = etat.cote; if (!S.q4) { etat.flip = etat.face; etat.tour = 0; etat.Y = null }
        if (D[base].debout && !garde) { const n = (ASSISE[info.etat] || !info.etat) && !tourne1 ? base : D[base].debout; /* elle se tasse d'abord, l'autre dessin prend la place au plus bas, puis elle se déplie comme un ressort */ if (n !== nomS) { elan += dt / .085; vt = 0; tasse = Math.min(1, elan * elan); if (elan >= 1) { pose(n); elan = 0; tasse = 1 } } else { elan = 0; vt += (-tasse * 380 - vt * 17) * dt; tasse += vt * dt } } if (Math.abs(tasse) > .004) q = Object.assign({}, q, { sy: q.sy * (1 - .3 * tasse), sx: q.sx * (1 + .17 * tasse) });
        info = Object.assign({ prise: 4, vie: garde ? 0 : 1, garde, cil, dt }, info); (S.q4 ? BETES.place : place)(S, S.q4 ? Object.assign({}, q) : q, humeur, etat, info, t, V);
        gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(uc, cadre[0], cadre[1], cadre[2]); gl.uniformMatrix3fv(um, false, PANTIN.matrice(coul[0], coul[1], coul[2])); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, nI, gl.UNSIGNED_SHORT, 0);
      },
      colore(c) { coul = c || [0, 1, 1]; a.colore(coul.slice(0, 3)); if (S) gl.bindTexture(gl.TEXTURE_2D, peau0(nomS, coul[3])) }, longueurs: () => S ? { G: 1, D: 1 } : a.longueurs(), decal: () => S ? [etat.dx, etat.dy] : a.decal(), portee: () => S ? S.q4 && S.assis ? 76 : 14 : a.portee()
    });
  };
})();

/* ===== mascotte.js ===== */
/* La mascotte vivante (rendu : pantin.js). Elle marche, saute, s'accroche aux cartes, grimpe, danse, roule,
   fait ses exercices, s'endort, se laisse attraper, secouer, lancer… et le dit. Une seule boucle d'images, arrêtée dès que rien ne se voit.
   Sans WebGL : la même mascotte en image fixe, déplacée et penchée. */
window.vieMascotte = function (boite, bouton, dessin, opt) {
  const K = .84, COTE = 248, MARGE = 74, DESSUS = 92 /* de la place au-dessus : accrochée, sa tête dépasse du bord */, L = 84, G = 1900, R0 = PANTIN.REPOS; let HAUT = 100 * K;
  const alea = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v)), tire = l => l[Math.floor(Math.random() * l.length)];
  const e = { x: 60, y: 0, vx: 0, vy: 0, sens: 1, etat: 'chute', t: 0, fin: 0, ap: null, ang: 0, vang: 0, but: 0, suite: null, h: 0, vh: 0 };
  let prets = [], id = '', nom = '', teinte = 0, forme = 1, P = Object.assign({}, R0), rafle = 0, avant = 0, cligne = 2, traine = 0, tz = 0, tenu = null, aGlisse = false, pas = 0, oy = 0, vu = 0;
  let parleJusqua = 0, secoue = 0, dernierSens = 0, chutes = 0, tourne = 0, guide = null, perche = 0, regard = null, humeurImg = '';

  /* ---- le dessin : canvas 3D quand il est prêt, image en attendant ou à défaut ---- */
  const cv = document.createElement('canvas'), im = document.createElement('img'); im.alt = ''; im.draggable = false; dessin.append(im, cv);
  let at = null, pret = false, echelle = 1, un = 0, lents = 0, mesures = 0, demi = false;
  function taille() { const c = COTE * K, d = Math.min(devicePixelRatio || 1, 2.5) * echelle; cv.width = cv.height = Math.max(96, Math.round(c * d)) }
  function prepare() {
    if (at !== null) return; if ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 2) echelle = .75;
    taille(); at = PANTIN.atelier(cv) || false; if (!at) return;
    cv.addEventListener('webglcontextlost', () => { at = false; pret = false; montre() });
  }
  function montre() { cv.style.opacity = pret ? 1 : 0; im.style.opacity = pret ? 0 : 1 }
  function charge() { prepare(); if (!at) return montre(); at.prepare(nom, i => { if (i !== nom) return; pret = !!at && at.peau(i); montre(); demande() }) }

  /* ---- décor : étoiles quand elle est sonnée, z quand elle dort ---- */
  const deco = document.createElement('span'); deco.className = 'co-deco'; deco.innerHTML = '<i></i><i></i><i></i>'; boite.append(deco);
  let decoEtat = ''; const ecl = window.ECLATS ? ECLATS(boite, 300) : null, ombre = document.createElement('span'); ombre.className = 'co-ombre'; boite.prepend(ombre);
  /* ce qui part d'elle : ses éclats à elle, à la hauteur voulue (0 le sol, 1 le haut de la tête), un peu devant */
  const seme = (n, haut, force, devant) => ecl && ecl.jette(id, e.x + e.sens * (devant || 0), e.y - e.h - haut * 78 * K, n, force), poudre = (n, force, sens) => ecl && ecl.poussiere(e.x, e.y, n, sens, force);
  const decore = d => { if (d !== decoEtat) { decoEtat = d; deco.className = 'co-deco ' + d; [...deco.children].forEach((x, i) => x.textContent = d === 'zzz' ? 'z' : d === 'etoiles' ? '★' : '') } };

  const sol = () => { const y = opt.sol(); return y > innerHeight * .25 && y < innerHeight + 5 ? y - 2 : innerHeight - 8 };
  const MARGE_X = () => quatre() ? 56 : assise() ? 52 : 34, G0 = () => Math.max(MARGE_X(), opt.gauche ? opt.gauche() : 0); /* téléphone couché : elle reste à droite de la règle, là où il n'y a pas de texte */
  /* un choc : le corps s'écrase, dépasse, puis se pose (ressort), au lieu de changer de taille d'un coup */
  const Pv = { sx: 0, sy: 0 }, choc = (sy, sx) => { Pv.sy += (sy - 1) * 36; Pv.sx += (sx - 1) * 36 };
  const X = v => { const m = guide ? 52 : MARGE_X(); return borne(v, guide ? m : G0(), innerWidth - m) };
  /* une carte penchée : la hauteur de son bord juste sous la patte, pas celle de son coin le plus haut */
  const pentes = new WeakMap(), ligne = (el, r, x) => { let p = pentes.get(el); if (p === undefined) { p = 0; const st = getComputedStyle(el), t = st.transform, q = parseFloat(st.rotate); if (t && t !== 'none' && !(el instanceof SVGElement)) { const m = new DOMMatrixReadOnly(t); p = Math.atan2(m.b, m.a) } if (q) p += q * Math.PI / 180; if (Math.abs(p) > .15) p = 0; pentes.set(el, p) }
    return p ? r.top + r.height / 2 - el.offsetHeight / 2 / Math.cos(p) + (borne(x, r.left, r.right) - r.left - r.width / 2) * Math.tan(p) : r.top };
  /* accrochée, tout son corps pend devant la carte, jamais à côté : ses pattes sont du côté où elle regarde, son corps derrière elles */
  const CORPS = 90, tient = (l, r, x, sens) => r - l < CORPS + 14 ? (l + r) / 2 + sens * 30 : sens > 0 ? borne(x, l + CORPS, r - 14) : borne(x, l + 14, r - CORPS);
  function bords() { const s = sol(), l = [];
    for (const el of opt.bords()) { const r = el.getBoundingClientRect(); if (r.width > 90 && r.top > HAUT * .7 && r.top < s - HAUT * .9) l.push({ el, g: r.left + 18, d: r.right - 18, y: r.top, debout: el.dataset.appui === 'debout' }) } /* « debout » : on y marche, mais il n'y a rien à attraper (le sol du décor) */
    return l }
  /* dessinée assise : pas de marche ni de galipette, elle avance en petits bonds. Sur ses quatre pattes : elle marche, court, s'agrippe aux cartes (betes.js), à son rythme (ALLURE) */
  const quatre = () => !!PANTIN.pattes && PANTIN.pattes(id), bete = () => assise() || quatre(), ALLURE = { tortue: .65, panda: .8, mouton: .8, chat: 1.05, cerbere: 1.1 }, train = () => quatre() ? ALLURE[id] || 1 : 1; let chemin = 0, avantSens = 1;
  const assise = () => !!PANTIN.assis && PANTIN.assis(id), BONDS = { marche: 1, course: 1, equilibre: 1 }, SANS = { roule: 1, pirouette: 1, pompes: 1, jacks: 1, boxe: 1, karate: 1 };
  const COURT = { marche: 1, course: 1, equilibre: 1 };
  /* elle démarre et s'arrête en douceur ; après un demi-tour, elle attend d'être tournée */
  function avance(v, dt) { if (e.ap && e.g < e.d) e.but = borne(e.but, e.g, e.d); if (!quatre()) return e.x += e.sens * v * dt; v *= train(); if (e.pause > 0) { e.pause -= dt; return } const but = Math.min(v, Math.sqrt(2 * 300 * Math.max(0, (e.but - e.x) * e.sens)) + 12); e.va = (e.va || 0) + borne(but - (e.va || 0), -900 * dt, 380 * dt); e.x += e.sens * e.va * dt }
  function va(etat, duree) { if (assise() && BONDS[etat]) etat = 'sautille'; else if (bete() && SANS[etat] && !(quatre() && etat === 'pompes')) { etat = 'coucou'; duree = 1.9 } if (!COURT[etat]) e.va = 0; if (etat !== 'chute') e.agrippe = null; e.etat = etat; e.t = 0; e.fin = duree || 0; e.n = 0 }
  function hauteurAppui() { if (!e.ap) return sol(); if (!e.ap.isConnected) return null; const r = e.ap.getBoundingClientRect();
    if (!r.width || r.top < (perche ? HAUT - 6 : HAUT * .45) || r.top > sol() - 14) return null; e.g = r.left + Math.min(18, r.width / 4); e.d = r.right - Math.min(18, r.width / 4); return ligne(e.ap, r, e.x) }
  function tombe(vx, vy) { e.file = 0; e.lache = e.ap; e.tl = .35; e.ap = null; e.vx = vx || 0; e.vy = vy || 0; e.haut = e.y; va('chute') }
  const dit = (quoi, tout) => opt.dit && opt.dit(quoi, tout);

  /* le geste préféré de chacun, en plus de la vie commune */
  const FAVORIS = { panda: ['assis'], tortue: ['numero'], fennec: ['numero'], cerbere: ['numero'], mouton: ['numero'], chat: ['numero'], braise: ['flambe', 'flambe', 'course'], pepin: ['roule', 'roule', 'pirouette'], bloc: ['pompes', 'jacks'], patate: ['boxe', 'boxe', 'sautille', 'karate'], nuage: ['flotte', 'flotte', 'sautille'], bulle: ['flotte', 'cherche', 'sautille'], glacon: ['glisse', 'glisse', 'danse'], roi: ['rugit', 'rugit', 'coucou'] };
  /* ---- sa place : jamais devant un texte ni un bouton. opt.genes() donne ce qu'il ne faut pas couvrir (rectangles à l'écran).
     Elle s'arrête, s'assoit, danse là où il n'y a rien derrière elle ; s'il n'y a de place nulle part, elle se cache derrière la règle et guette. ---- */
  const gene = (x, y, pendue) => { if (!opt.genes) return 0; const g = x - 46, d = x + 46, h = pendue ? y + 2 : y - 72, b = pendue ? y + 88 : y - 5; let a = 0; for (const q of opt.genes()) { const w = Math.min(d, q[2]) - Math.max(g, q[0]), z = Math.min(b, q[3]) - Math.max(h, q[1]); if (w > 3 && z > 3) a += w * z } return a };
  const auSec = (x, y) => gene(x, y) < 60, derriere = () => { const a = opt.abri ? opt.abri() : null; return a || [[60, innerWidth - 60]] };
  function places() { const l = [], m = MARGE_X(), essaie = (b, g, d, y) => { const xs = []; for (let x = g; x <= d; x += 9) if (auSec(x, y)) xs.push(x); if (xs.length) l.push({ b, el: b ? b.el : null, y, xs }) }; essaie(null, G0(), innerWidth - m, sol()); for (const b of bords()) if (b.y > HAUT * .8) essaie(b, Math.max(m, b.g), Math.min(innerWidth - m, b.d), b.y); return l }
  const proche = (xs, x) => xs.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
  /* autour d'elle, jusqu'où elle peut marcher sans passer devant un texte */
  function couloir(p) { if (!p) return null; let a = proche(p.xs, e.x), b = a; const S = new Set(p.xs.map(Math.round)); if (Math.abs(a - e.x) > 14) return null; while (S.has(Math.round(a - 9))) a -= 9; while (S.has(Math.round(b + 9))) b += 9; return [a, b] }
  function ecarte(pl) { const moi = pl.find(p => p.el === e.ap), x = moi && proche(moi.xs, e.x); if (moi && (Math.abs(x - e.x) < 150 || pl.length === 1)) { e.but = x; e.sens = x > e.x ? 1 : -1; if (Math.abs(x - e.x) < 9) { e.x = x; return va('repos', .4) } return va(Math.abs(x - e.x) > 80 ? 'course' : 'marche') }
    const l = pl.filter(p => p.b && p.el !== e.ap).sort((a, b) => Math.abs(a.y - e.y) + Math.abs(proche(a.xs, e.x) - e.x) - Math.abs(b.y - e.y) - Math.abs(proche(b.xs, e.x) - e.x)); if (l.length) return vise(l[0].b, true, proche(l[0].xs, e.x));
    if (e.ap) { e.sens = e.x > innerWidth / 2 ? 1 : -1; e.suite = () => tombe(e.sens * 60, -220); return va('elan', .15) } va('guette') }
  /* ---- décider quoi faire ensuite ---- */
  const DUREE = { tortue: 3, fennec: 2.6, mouton: 2.8, chat: 2.3, cerbere: 3 };
  let defile = -9e9, verif = 0; const POSEE = ['repos', 'assis', 'dodo', 'danse', 'cherche', 'coucou', 'mange', 'etire', 'etire2', 'numero', 'pompes', 'recu', 'jacks', 'boxe', 'colere', 'rugit', 'flambe'];
  let tDef = 0; addEventListener('scroll', () => { defile = performance.now(); if (opt.calme && opt.genes) { clearTimeout(tDef); tDef = setTimeout(vit, 160) } }, { passive: true });
  /* ce qu'un animal fait vraiment, dans l'ordre : il se promène et s'arrête pour regarder ; il s'assoit, puis se couche et dort ; il s'étire en se levant ; il renifle, puis repart.
     Une suite se joue jusqu'au bout avant d'en choisir une autre, jamais deux fois la même d'affilée. « 0 » : son geste à lui (FAVORIS). */
  const SUITES = [['marche', 'repos', 'marche', 'assis'], ['marche', 'cherche', 'marche', 'repos'], ['assis', 'coucou', 'repos', 'marche'], ['saute', 'repos', 'marche', 'assis'], ['marche', 'assis', 'dodo'], ['saute', 'marche', 'cherche', 'repos'], ['repos', 0, 'repos', 'marche'], ['course', 'repos', 'assis']];
  let suites = [], derSuite = -1, derGeste = ''; const suivant = () => { if (!suites.length) { let i; do i = Math.floor(Math.random() * SUITES.length); while (i === derSuite); derSuite = i; suites = [...SUITES[i]]; if (suites[0] === derGeste) suites.shift() } const q = suites.shift(); derGeste = q; return q === 0 ? tire(FAVORIS[id] || ['assis']) : q };
  let sac = [], pose = 0; const BOUGE = ['marche', 'sautille', 'course', 'equilibre', 'saute', 'roule'];
  /* « à son poste » (opt.poste) : il ne se promène pas. Il reste à sa place, tourné vers la page, et te regarde. Déplacé ou lancé, il retombe sur ses pattes et revient. */
  const chez = () => X(opt.poste()), GESTES = { panda: ['joie', 'coucou', 'etire2'] }; let dernier = '';
  function reste() { const d = chez() - e.x; e.ap = null; if (Math.abs(d) > 7) { e.but = chez(); e.sens = d > 0 ? 1 : -1; if (Math.abs(d) > 150) dit('retour'); return va(Math.abs(d) > 60 ? 'course' : 'marche') }
    e.x = chez(); e.sens = e.x > innerWidth / 2 ? -1 : 1; dernier = dernier === 'assis' ? 'repos' : 'assis'; va(dernier, dernier === 'assis' ? alea(9, 16) : alea(6, 11)) }
  function decide() {
    if (opt.poste) return reste();
    if (guide) return suitGuide(); const pl = opt.genes ? places() : null, moi = pl && pl.find(p => p.el === e.ap), long = pl && couloir(moi);
    if (pl && !auSec(e.x, e.y)) { e.encore = null; return ecarte(pl) }
    if (!sac.length) { sac = ['marche', 'sautille', 'saute', 'marche', 'course', 'saute', 'danse', 'sautille', 'marche', 'saute', 'equilibre', 'pompes', 'marche', 'pirouette', 'saute', 'course', 'roule', 'boxe', 'sautille', 'saute', 'jacks', 'marche', 'assis', 'cherche', 'saute', 'coucou']; if (assise()) sac = ['sautille', 'saute', 'mange', 'assis', 'sautille', 'saute', 'coucou', 'cherche', 'sautille', 'mange', 'danse', 'saute', 'glisse', 'repos', 'sautille', 'dodo']; else if (quatre()) sac = ['marche', 'saute', 'marche', 'assis', 'saute', 'course', 'saute', 'cherche', 'marche', 'saute', 'coucou', 'marche', 'saute', 'danse', 'sautille', 'saute', 'repos', 'marche', 'pompes', 'saute', 'glisse', 'saute', 'dodo']; else if (Math.random() < .5) sac.push('dodo'); for (let i = sac.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[sac[i], sac[j]] = [sac[j], sac[i]] } }
    /* la prise a glissé : elle s'y remet, et cette fois elle tient */
    if (e.encore) { const el = e.encore, b = bords().find(k => k.el === el); e.encore = null; if (b && e.ap !== el) return vise(b, false) }
    /* jamais deux gestes sur place à la suite : elle se balade toujours entre les deux */
    let quoi; if (bete()) { quoi = suivant(); if (assise() && (quoi === 'marche' || quoi === 'course')) quoi = 'sautille' } else { quoi = Math.random() < .22 ? tire(FAVORIS[id] || ['danse']) : sac.pop(); if (pose && !BOUGE.includes(quoi)) { if (!sac.includes(quoi)) sac.unshift(quoi); quoi = tire(assise() ? ['sautille', 'saute'] : ['marche', 'marche', 'saute', 'course']) } pose = !BOUGE.includes(quoi) }
    let g = e.ap ? e.g : G0(), dr = e.ap ? e.d : innerWidth - 34;
    if (pl) { if (long) { g = Math.max(g, long[0]); dr = Math.min(dr, long[1]) } /* pas la place de marcher : elle saute ailleurs, ou fait un geste sur place */ if (dr - g < 90 && BOUGE.includes(quoi) && quoi !== 'saute') quoi = bete() ? tire(['assis', 'cherche', 'repos', 'saute']) : Math.random() < .5 ? 'saute' : tire(['assis', 'coucou', 'cherche', 'repos']); if (dr - g < 130 && quoi === 'glisse') quoi = 'coucou' }
    if (['marche', 'sautille', 'course', 'equilibre'].includes(quoi)) { e.but = X(alea(g, dr)); if (Math.abs(e.but - e.x) < 70) e.but = X(e.x - g > dr - e.x ? g + alea(0, Math.min(20, (dr - g) / 4)) : dr - alea(0, Math.min(20, (dr - g) / 4))); e.sens = e.but > e.x ? 1 : -1; e.pas0 = pas = 0; return va(quoi) }
    if (quoi === 'saute') { /* seulement à sa portée : un animal ne traverse pas tout l'écran d'un bond */ const l = bords().filter(b => b.el !== e.ap && Math.abs(b.y - e.y) > 40 && (!bete() || (e.y - b.y < 190 && b.y - e.y < 260)) && (!pl || pl.some(p => p.el === b.el))), m = l.filter(b => !b.debout); if (l.length) return vise(tire(m.length && Math.random() < .8 ? m : l)); return bete() ? va('assis', alea(3, 5)) : va('danse', 3) }
    if (quoi === 'roule') { const place = e.sens > 0 ? dr - e.x : e.x - g; if (place < 130) e.sens *= -1; if ((e.sens > 0 ? dr - e.x : e.x - g) < 130) return va('pirouette', .8); dit('roule'); return va('roule', .95) }
    if (quoi === 'dodo') { dit('dodo'); return quatre() ? va('dodo', alea(6, 10)) : va('etire', 1.7) }
    if (['danse', 'pompes', 'assis', 'cherche', 'jacks', 'boxe', 'flambe', 'flotte', 'glisse', 'rugit', 'karate', 'mange'].includes(quoi) && Math.random() < .5) dit(quoi);
    va(quoi, { danse: 4, pompes: alea(3.6, 5), assis: bete() ? alea(4, 8) : alea(3, 5), pirouette: .8, cherche: 3, jacks: 3.4, coucou: 1.9, boxe: 3.2, flambe: 2.4, flotte: 4.5, glisse: 1.5, rugit: 1.9, karate: 2.6, mange: 4.6, repos: bete() ? alea(1.6, 3.4) : 1.5, colere: 1.4, etire2: 1.3, numero: DUREE[id] || 2 }[quoi]);
  }
  /* un texte vient d'arriver derrière elle : elle ne traîne pas. Au sol, elle se baisse derrière la règle ; en hauteur, elle se laisse glisser jusqu'en bas, sans s'arrêter en route */
  function range() { e.encore = null; e.suite = null; if (!e.ap) return va('guette'); e.ap = null; e.agrippe = null; e.haut = e.y; e.vx = 0; e.vy = 480; e.file = 1; va('chute') }
  function suitGuide() { const r = guide.getBoundingClientRect(); if (!r.width) return va('repos', .5); const bx = X(borne(e.x, r.left + 24, r.right - 24)), surNav = r.top > sol() - 20;
    if (surNav) { if (e.ap) { e.sens = r.left + r.width / 2 > e.x ? 1 : -1; e.suite = () => tombe(e.sens * 120, -260); return va('elan', .2) } const but = X(r.left + r.width / 2); if (Math.abs(but - e.x) > 12) { e.but = but; e.sens = but > e.x ? 1 : -1; return va('marche') } return va('montre', 2.4) }
    /* perchée sur une fenêtre ouverte : elle s'assoit au bord, regarde, salue ; elle danse si on essaie une musique */
    if (perche && e.ap === guide) { if (opt.musique && opt.musique()) return va('danse', 3); const q = tire(['assis', 'assis', 'coucou', 'repos', 'cherche']); return va(q, { assis: alea(3.5, 6), coucou: 1.9, repos: alea(1, 2), cherche: 3 }[q]) }
    if (e.ap === guide) { if (Math.abs(bx - e.x) > 10) { e.but = bx; e.sens = bx > e.x ? 1 : -1; return va('marche') } return va(Math.random() < .6 ? 'montre' : 'repos', 2) }
    vise({ el: guide, g: r.left + Math.min(18, r.width / 4), d: r.right - Math.min(18, r.width / 4), y: r.top }, true) }
  function vise(b, droit, voulu) { const sur = droit === false; droit = droit || assise() || b.debout || (!sur && bete() && Math.random() < .15); let rate = !droit && !sur && bete() && !guide && Math.random() < .25; /* saut en cloche : la main arrive pile sur le bord (ou les pieds, si « droit ») */
    const m = Math.min(46, (b.d - b.g) / 2); let bx = X(Math.random() < .5 ? b.g + alea(0, m) : b.d - alea(0, m)); if (opt.genes && !guide) { const g = Math.max(MARGE_X(), b.g), d = Math.min(innerWidth - MARGE_X(), b.d); if (!droit) { /* pendue, son corps passe devant la carte : seulement là où la carte est vide */ const l = []; for (let x = g; x <= d; x += 9) if (gene(x - (x > e.x ? 1 : -1) * 38, b.y, 1) < 160) l.push(x); if (l.length) bx = tire(l); else if (!sur) droit = true } if (droit) { const xs = []; for (let x = g; x <= d; x += 9) if (auSec(x, b.y)) xs.push(x); if (xs.length) bx = voulu !== undefined ? voulu : tire(xs) } }
    if (!droit) bx = tient(Math.max(4, b.g - 18), Math.min(innerWidth - 4, b.d + 18), bx, bx > e.x ? 1 : -1); const y0 = ligne(b.el, b.el.getBoundingClientRect(), bx), by = droit ? y0 : y0 + prise(), monte = Math.max(30, e.y - by + 34), v = Math.sqrt(2 * G * monte), T = v / G + Math.sqrt(2 * Math.max(4, by - (e.y - monte)) / G);
    e.sens = bx > e.x ? 1 : -1; va('elan', quatre() ? id === 'chat' ? .52 : id === 'tortue' ? .4 : .3 : .26); e.suite = () => { poudre(3, .7, e.sens); e.ap = null; e.vx = (bx - e.x) / T; e.vy = -v; e.cible = { el: b.el, x: bx, T, droit, rate: rate && !droit }; va('saut') } }
  /* hauteur des mains levées au-dessus des pieds, en pixels */
  const prise = () => (104 - (pret ? at.portee() : 14)) * K;
  /* tenue ou lâchée : le bord qu'elle peut attraper, juste au-dessus de ses pattes ou un peu plus bas */
  function aPortee() { if (!pret || guide) return null; const m = e.y - prise(); let r = null, n = 1e9;
    for (const b of bords()) { if (b.debout) continue; const d = ligne(b.el, b.el.getBoundingClientRect(), e.x) - m; if (d < -62 || d > prise() + 110 || e.x < b.g - 36 || e.x > b.d + 36) continue; if (Math.abs(d) < n) { n = Math.abs(d); r = { el: b.el, x: X(borne(e.x, b.g, b.d)), d } } }
    return r }
  function sAgrippe(b) { if (assise()) b.d -= prise(); /* elle se pose : ce sont ses pieds qui visent le bord */ e.agrippe = b; e.vx = borne((b.x - e.x) * 5, -160, 160); e.vy = b.d < -8 ? -Math.sqrt(2 * G * (12 - b.d)) : Math.max(0, Math.min(e.vy, 260)); e.lancee = false }
  function accroche(el, x) { const r = el.getBoundingClientRect(), g = Math.max(4, r.left), d = Math.min(innerWidth - 4, r.right); if (x < g + CORPS && e.sens > 0) e.sens = -1; else if (x > d - CORPS && e.sens < 0) e.sens = 1; /* trop près d'un coin : elle se retourne pour que son corps reste devant la carte */
    e.ap = el; e.x = tient(g, d, x, e.sens); e.y = ligne(el, r, e.x) + HAUT; /* tout de suite, sinon le corps descend d'un coup à l'image suivante */ e.h = 0; e.ang = borne(e.vx * .05, -20, 20); e.vang = borne(e.vx * .8, -190, 190); e.vx = e.vy = 0; e.rate = null; va('pend', alea(1.5, 2.4)); if (Math.random() < .3) dit('pend') }
  /* en quittant une prise, le corps reste où on le voit */
  function quittePrise() { if (!pret) return; const d = at.decal(); e.x += d[0] * K; e.y += d[1] * K }

  /* ---- une image ---- */
  function image(t) {
    rafle = 0; if (boite.hidden || document.hidden) return; if (opt.occupe()) { setTimeout(vit, 700); return }
    const brut = (t - avant) / 1000, dt = borne(brut || .016, .001, .034); avant = t; e.t += dt;
    const c = Object.assign({}, R0), T = e.t, px = e.x, py = e.y; if (e.sens !== avantSens) { avantSens = e.sens; e.pause = .17; e.va = 0 } const s = e.sens; let h = '', calmeYeux = false;
    const lac = P.yaw * Math.PI / 180, cl = Math.cos(lac), sl = Math.sin(lac);
    /* membre posé dans le repère du corps : i = côté, j = hauteur depuis le sol, k = devant (1 = un rayon) */
    const debout = !['roule', 'sonne', 'assis', 'dodo'].includes(e.etat) ? .32 : 0;
    const met = (n, i, j, k) => { if (n[0] === 'h') j += debout; c[n + 'x'] = 50 + (i * cl + k * sl) * 30; c[n + 'z'] = (k * cl - i * sl) * 30; c[n + 'y'] = 104 - j * 30 };
    const mains = (i, j, k) => { met('hl', -i, j, k); met('hr', i, j, k) }, pieds = (i, j, k) => { met('fl', -i, j, k); met('fr', i, j, k) };
    if (e.tl > 0) e.tl -= dt; else e.lache = null;
    let ya = null; if (!['chute', 'saut', 'tenu'].includes(e.etat)) { ya = hauteurAppui(); if (ya === null) { if (perche && e.ap) { perche = 0; guide = null; opt.lache && opt.lache() } const c = guide && guide.getBoundingClientRect(); if (c && c.width && c.top < sol() - 20) { e.ap = null; e.y = borne(e.y, HAUT, sol()); e.h = 0; vise({ el: guide, g: c.left + 18, d: c.right - 18, y: c.top }, true); const f = e.suite; e.suite = null; f() } else { tombe(); if (opt.genes && t - defile < 900) { e.file = 1; e.vy = Math.max(e.vy, 480) } } } }
    const pend = e.etat === 'pend' || e.etat === 'grimpe';
    if (ya !== null && !pend) { e.y = ya; if (e.ap && (e.x < e.g - 14 || e.x > e.d + 14)) e.x = borne(e.x, e.g, e.d); else if (!e.ap) e.x = X(e.x) }
    const saute2 = v => { e.vh = v }, vol = () => { e.vh -= G * dt; e.h = Math.max(0, e.h + e.vh * dt); if (e.h <= 0 && e.vh < 0) { const f = e.vh; e.vh = 0; if (f < -120) { choc(.82, 1.14); if (f < -330) poudre(2, .5) } return true } return false };
    c.yaw = s * 24; mains(1.22, .52, .2); pieds(.4, .24, .1);
    if (e.h > 0 && !['sautille', 'pirouette', 'joie', 'flotte'].includes(e.etat)) vol(); /* interrompue en l'air : elle retombe */
    switch (e.etat) {
      case 'repos': { if (quatre() && regard && t - regard.t < 1200 && T > .25 && Math.abs(regard.x - e.x) > 46 && (regard.x - e.x) * s < 0) e.sens = -s; const b = Math.sin(t / 420); c.cy += b * .9; c.sy = 1 + b * .02; c.sx = 1 - b * .015; mains(1.22, .52 + b * .05, .2); c.yaw = s * 20 + Math.sin(T * .9 + e.fin * 9) * 12;
        if (regard && t - regard.t < 2500) { const dx = regard.x - e.x, dy = regard.y - (e.y - 34 * K); c.yaw = borne(dx * .28, -55, 55); c.pit = borne(dy * .05, -16, 14) } else c.lx = Math.sin(T * 1.7 + e.fin) * .06; if (T > e.fin) decide(); break }
      /* cachée derrière la règle : on ne voit que le haut de ses oreilles ; dès qu'une place se libère, elle revient */
      case 'guette': { const k = borne(T / .22, 0, 1), a = derriere(), z = a.find(q => e.x >= q[0] && e.x <= q[1]); if (!z) { const q = a.reduce((m, q) => Math.min(Math.abs(q[0] - e.x), Math.abs(q[1] - e.x)) < Math.min(Math.abs(m[0] - e.x), Math.abs(m[1] - e.x)) ? q : m); e.x = borne(e.x, q[0], q[1]) } if (e.glis && k === 1) { const d = e.va2 - e.x, w = Math.sign(d) * Math.min(Math.abs(d), 260 * dt); e.sens = d > 0 ? 1 : -1; e.x += w; /* elle file derrière la règle jusqu'à la place libre */ const g2 = a.some(q => e.x >= q[0] && e.x <= q[1]); if (!g2 || Math.abs(d) < 3) { e.glis = 0; if (auSec(e.va2, ya)) { e.x = e.va2; e.va2 = null; e.y = ya; va('recu', .3); choc(1.12, .92); break } e.va2 = null } } e.y = ya + k * k * (HAUT - 8) - (k === 1 ? Math.max(0, Math.sin(T * 1.3)) * 5 : 0); c.yaw = s * 20; if (T > .5 && t - defile > 260 && !e.glis && T - e.n > .3) { e.n = T; const pl = places(); if (pl.length) { const so = pl.find(p => !p.el), bx = so && proche(so.xs, e.x); if (so && Math.abs(bx - e.x) > 40 && e.va2 !== bx) { e.va2 = bx; e.glis = 1 } else if (so) { e.glis = 0; e.va2 = null; e.x = bx; e.y = ya; va('sort') } else if (T > 1.1 && t - defile > 900) { e.y = ya; /* le saut se calcule depuis la règle, pas depuis la cachette */ ecarte(pl) } } } break }
      /* il remonte de derrière la règle */
      case 'sort': { const k = borne(T / .42, 0, 1); e.y = ya + (1 - k) * (1 - k) * (HAUT - 8); c.yaw = s * 20; h = ''; if (k === 1) va('repos', alea(.6, 1.2)); break }
      case 'marche': { pas += dt * 12; avance(quatre() ? 66 : 82, dt); const a = Math.sin(pas), k = Math.cos(pas); c.yaw = s * 58; c.pit = 6;
        met('fl', -.4, .27 + Math.max(0, k) * .3, a * .48); met('fr', .4, .27 + Math.max(0, -k) * .3, -a * .48); met('hl', -1.02, .8 + Math.abs(a) * .12, -a * .62); met('hr', 1.02, .8 + Math.abs(a) * .12, a * .62);
        c.cy -= Math.abs(k) * 3.4; c.r = a * 4; if ((e.but - e.x) * s <= 0) va('repos', guide ? .1 : alea(.15, .9)); break }
      case 'course': { pas += dt * 19; avance(opt.poste ? 165 + borne(Math.abs(e.but - e.x) * .5, 0, 170) : 165, dt); /* il rentre de loin : il presse le pas */ if (quatre() && e.va > 90 && (e.pou = (e.pou || 0) - dt) < 0) { e.pou = .2; poudre(1, .5, s) } const a = Math.sin(pas), k = Math.cos(pas); c.yaw = s * 66; c.pit = 16; met('fl', -.38, .3 + Math.max(0, k) * .42, a * .62); met('fr', .38, .3 + Math.max(0, -k) * .42, -a * .62); met('hl', -.98, .95 + a * .1, -a * .7); met('hr', .98, .95 - a * .1, a * .7); c.cy -= 2 + Math.abs(k) * 5; c.r = a * 3; h = 'joie'; if ((e.but - e.x) * s <= 0) { choc(.86, 1.14); poudre(3, .7, -s); va('repos', alea(.4, 1)) } break }
      case 'sautille': { if (e.ap && e.g < e.d) e.but = borne(e.but, e.g, e.d); const bond = v => { saute2(v); e.vb = assise() ? Math.min(125, Math.max(0, (e.but - e.x) * s) * G / (2 * v)) : 105 }; /* assise, elle retombe pile où elle va */ if (!e.n) { e.n = 1; bond(300) } if (e.h > 0 || e.vh > 0) e.x += s * e.vb * dt; const pose = vol(); if (pose) { e.n++; if ((e.but - e.x) * s <= (assise() ? 6 : 0)) { e.h = 0; va('repos', guide ? .1 : alea(.2, .9)); break } bond(e.n % 3 ? 300 : 400) } const u = borne(e.h / 26, 0, 1); c.yaw = s * 46; c.sy = 1 + u * .09; c.sx = 1 - u * .05; mains(1.1, .6 + u * .95, .2); pieds(.4, .27 - u * .12, .1 - u * .3); h = e.n % 3 ? '' : 'joie'; break }
      case 'equilibre': { pas += dt * 7; avance(46, dt); const a = Math.sin(pas), k = Math.cos(pas), v = Math.sin(T * 3.1) * 8; c.yaw = s * 50; c.r = v; met('fl', -.2, .27 + Math.max(0, k) * .2, a * .42); met('fr', .2, .27 + Math.max(0, -k) * .2, -a * .42); met('hl', -1.5, 1.15 + v * .03, 0); met('hr', 1.5, 1.15 - v * .03, 0); h = Math.abs(v) > 6.5 ? 'oh' : ''; if ((e.but - e.x) * s <= 0) va('coucou', 1.1); break }
      case 'boxe': { const a = T * 9, g = Math.max(0, Math.sin(a)), d = Math.max(0, -Math.sin(a)); c.yaw = s * 34 + (g - d) * 16; c.cy -= Math.abs(Math.cos(a)) * 3; met('hl', -.7, 1.05, .8 + g * .9); met('hr', .7, 1.05, .8 + d * .9); met('fl', -.45, .27, .3); met('fr', .45, .27, -.2); h = 'effort'; if (T > e.fin) va('joie'); break }
      case 'numero': { const n = v => T >= v && T - dt < v; c.yaw = s * 24; e.graine = (e.graine || 0) - dt; const pluie = (a, b, d, ...x) => { if (T > a && T < b && e.graine <= 0) { e.graine = d; seme(...x) } };
        if (id === 'tortue') { h = T > .78 && T < 2.4 ? 'joie' : T < .75 ? 'effort' : ''; if (n(.78)) { seme(9, .8, 1.15); choc(1.14, .92) } pluie(.9, 1.9, .16, 1, .85, .6) }
        else if (id === 'fennec') { h = T > .4 && T < 2.3 ? 'joie' : ''; if (n(.62)) { seme(6, .35, 1.1, 6); choc(1.1, .95) } pluie(.8, 2, .14, 1, .4, .9, 6) }
        else if (id === 'mouton') { h = T < 1.12 ? 'effort' : T < 1.7 ? 'oh' : 'joie'; pluie(.35, 1.05, .15, 1, .6, .55); if (n(1.13)) { seme(13, .55, 1.35); e.vh = 330; e.h = .1; choc(1.2, 1.1) } }
        else if (id === 'chat') { h = T < .95 ? '' : 'joie'; calmeYeux = T < .95; if (n(.95)) { e.vh = 420; e.h = .1; e.vb = X(e.x + s * 92) - e.x; if (e.ap) e.vb = borne(e.x + e.vb, e.g, e.d) - e.x } if (T > .95 && e.h > 0) { e.x += e.vb / .44 * dt; if (e.vh - G * dt < 0 && e.h + e.vh * dt <= 0) { seme(11, .05, 1.1, 14); poudre(4, .8) } } }
        else if (id === 'cerbere') { h = T > 2.5 ? 'joie' : ''; pluie(.5, 2.4, .07, 1, .95, 1.1, alea(-22, 26)) }
        else { h = 'joie'; pluie(.2, 1.6, .16, 1, .7, .8) }
        if (T > e.fin) va('repos', 1); break }
      case 'elan': c.cy = 72; c.sy = .8; c.sx = 1.17; c.yaw = s * 40; mains(1.15, .5, -.6); c.ly = .08; h = 'effort'; if (T > e.fin) { const f = e.suite; e.suite = null; f ? f() : decide() } break;
      case 'saut': case 'chute': {
        e.vy += G * dt; e.x += e.vx * dt; e.y += e.vy * dt - G * dt * dt / 2 /* exact, même quand l'appareil rame : elle arrive pile */; if (e.haut === undefined || e.y < e.haut) e.haut = e.y; const lim = X(e.x); if (lim !== e.x) { if (Math.abs(e.vx) > 380) { choc(1.2, .74); dit('mur') } e.x = lim; e.vx *= -.55; e.sens *= -1 }
        const u = borne(e.vy / 900, -1, 1), bat = Math.sin(T * 26); c.sy = 1 + Math.abs(u) * .16; c.sx = 1 - Math.abs(u) * .1; c.yaw = s * 40; c.pit = -u * 14; c.r = borne(e.vx * .03, -24, 24);
        if (e.etat === 'saut') { mains(.9, 2.1, .4); h = 'joie' } else { met('hl', -1.15, 1.75 + bat * .35, .2); met('hr', 1.15, 1.75 - bat * .35, .2); h = u > .3 ? 'oh' : '' }
        pieds(.42, .12 - u * .1, -.25 * u);
        if (e.etat === 'saut') { const q = e.cible, r = q.el.isConnected && q.el.getBoundingClientRect(); if (T >= q.T) { const l = r ? ligne(q.el, r, q.x) : 0, y = r ? l + (q.droit ? 0 : prise()) : 0; if (r && r.width && Math.abs(y - e.y) < (perche && q.droit ? 400 : 60)) { /* une fenêtre qui grandit pendant son saut : elle atterrit quand même dessus */ if (q.droit) { e.y = l; e.ap = q.el; e.vx = e.vy = 0; choc(.76, 1.2); poudre(4, .8); va('recu', .3); if (perche === 1) { perche = 2; opt.arrive && opt.arrive() } } else { accroche(q.el, q.x); if (q.rate) { e.rate = q.el; e.fin = .75 } } } else { e.haut = e.y; va('chute') } } break }
        /* un bord à portée : elle ne se laisse pas tomber, elle l'attrape avec ses pattes */
        if (e.agrippe && !e.file) { const b = e.agrippe, k = b.el.isConnected && b.el.getBoundingClientRect(), m = e.y - prise(), l = k && k.width ? ligne(b.el, k, e.x) : 0, d = k && k.width ? m - l : 999; if (assise() && k && k.width) { /* dessinée assise : elle se rattrape en se posant sur le bord */ if (e.vy >= 0 && e.y >= l - 3 && e.y < l + 60) { e.y = l; e.ap = b.el; e.vx = e.vy = 0; e.agrippe = null; e.lancee = false; choc(.76, 1.2); poudre(4, .8); dit('agrippe', true); va('recu', .3); break } if (e.y > l + 60 && e.vy > 0) e.agrippe = null } else if (Math.abs(d) < 14 || (e.vy >= 0 && d > -14 && d < 70)) { const v = e.vy; accroche(b.el, borne(e.x + s * 34, k.left + 14, k.right - 14)); e.fin = alea(2, 3.6); e.vang += borne(v * .25, 40, 150) * s; choc(1.13, .9); poudre(3, .6); dit('agrippe', true); break } if (d > 70 && e.vy > 0) e.agrippe = null }
        const y0 = sol(); let pose = null;
        if (e.vy > 0) { if (e.y >= y0) pose = { y: y0, el: null }; else if (!guide && !e.file) for (const k of bords()) if (k.el !== e.lache && !(e.agrippe && e.agrippe.el === k.el) && py <= k.y + 3 && e.y >= k.y && e.x > k.g - 14 && e.x < k.d + 14) { pose = { y: k.y, el: k.el }; break } }
        /* lancée doucement, elle se rattrape au passage une fois sur deux */
        if (pose && pose.el && pose.el.dataset.appui !== 'debout' && e.lancee && pret && quatre() && !assise() && e.vy < 900 && Math.random() < .5) { e.agrippe = { el: pose.el, x: e.x }; e.lancee = false; pose = null }
        if (pose) { const f = e.vy, tete = tourne > 2.5; e.y = pose.y; e.ap = pose.el; e.vy = e.vx = 0; e.haut = undefined; choc(1 - Math.min(.46, f / 2100), 1 + Math.min(.38, f / 2600)); if (f > 260) poudre(f > 900 ? 7 : 4, Math.min(1.5, f / 700)); P.cy = 60 + Math.min(16, f / 65);
          const mal = !pose.el && !guide && !auSec(e.x, e.y); e.file = 0; if (guide) va('recu', .25); else if (mal) { chutes = 0; va('guette') } else if (tete) { dit('vertige', true); va('sonne', 2.6) } else if (f > 1050 && (e.lancee || Math.random() < .2)) { chutes++; dit(chutes > 2 ? 'encore' : 'mal', true); va('sonne', 2.2) } else { if (e.lancee) dit('ouf', true); va('recu', .4) } e.lancee = false; tourne = 0 }
        break }
      case 'recu': if (T > e.fin) va('repos', guide ? .1 : alea(.3, 1)); break;
      case 'sonne': { c.cy = 76; c.sy = .92; c.sx = 1.08; const a = T * 5; c.yaw = Math.sin(a) * 26; c.r = Math.cos(a) * 9; met('fl', -.58, .16, 1.25); met('fr', .58, .16, 1.25); mains(1.2, .32, .1); if (T > .9) met('hr', .8, 2.1, .35); h = 'mal'; if (T > e.fin) { chutes = Math.max(0, chutes - .4); va('repos', 1) } break }
      case 'pend': case 'grimpe': { /* pendue au bord par les deux mains : elle se balance, fait ses tractions, puis se hisse */
        const W = e.etat === 'pend', r = e.ap.getBoundingClientRect(), haut = ligne(e.ap, r, e.x); e.y = haut + HAUT; e.vang += (-e.ang * 34 - e.vang * 2) * dt; e.ang += e.vang * dt; c.yaw = s * 30; c.r = -e.ang; pendantes(c, -e.ang * 1.5, Math.sin(T * 4) * 3);
        tract = W ? .5 - .5 * Math.cos(Math.max(0, T - .5) * 4.2) : borne(tract + dt / .22, 0, 1); h = !W || tract > .35 ? 'effort' : ''; if (!W) c.sy = .95;
        if (W && e.rate) { h = 'oh'; e.y += borne((T - .3) / .45, 0, 1) ** 2 * 16 } /* ses pattes glissent… */ if (T > e.fin) { quittePrise(); if (W && e.rate) { e.encore = e.rate; e.rate = null; dit('rate', true); tombe(e.vang * .3, 40) } else if (W && Math.random() < .12) tombe(e.vang * .6, 0); else if (W) { e.fin = .3; e.etat = 'grimpe'; e.t = 0; e.y = haut + HAUT } else { e.ap = null; e.lache = null; e.ang = 0; e.haut = e.y; e.vx = 0; e.vy = -Math.sqrt(2 * G * Math.max(20, e.y - haut + 20)); P.cy = c.cy; va('chute') } }
        break }
      case 'pompes': { const k = .5 - .5 * Math.cos(T * 5), a = 52 + k * 9; c.yaw = s * 46; c.r = s * a; c.cx = 50 - s * 6; c.cy = 79 + k * 8; c.sx = .86; c.flx = 50 - s * 48; c.frx = 50 - s * 30; if (s < 0) [c.flx, c.frx] = [c.frx, c.flx]; c.fly = c.fry = 97; h = k > .25 ? 'effort' : ''; if (T > e.fin) { P.r *= .5; va('coucou', 1.4) } break }
      case 'jacks': { const k = .5 - .5 * Math.cos(T * 9), o = Math.abs(Math.sin(T * 9)); c.yaw = s * 8; c.cy -= o * 9; mains(1.25 - k * .35, .5 + k * 1.75, .1); pieds(.32 + k * .38, .27 + o * .3, .05); h = 'joie'; if (T > e.fin) va('repos', 1.5); break }
      case 'danse': { const a = T * 7, b = Math.sin(a), o = Math.abs(Math.cos(a)); c.yaw = b * 34 + (T > 1.8 && T < 2.5 ? (T - 1.8) / .7 * 360 : T >= 2.5 ? 360 : 0); c.cy -= o * 6; c.cx += b * 4; c.r = b * 9; c.sy = 1 + (o - .5) * .1; met('hl', -1.1, b > 0 ? 2.0 : .7, .35); met('hr', 1.1, b > 0 ? .7 : 2.0, .35); met('fl', -.45, .27 + Math.max(0, b) * .35, .1); met('fr', .45, .27 + Math.max(0, -b) * .35, .1); h = 'joie'; if (T > e.fin) { P.yaw -= 360; va('repos', 1.2) } break }
      case 'pirouette': { if (!e.n) { e.n = 1; saute2(470) } vol(); const k = borne(T / .62, 0, 1); c.yaw = s * 24 + s * 360 * (k * k * (3 - 2 * k)); mains(1.2, 1.5, 0); pieds(.3, .1, -.1); h = 'joie'; if (T > e.fin) { P.yaw -= s * 360; e.h = 0; va('coucou', 1.1) } break }
      case 'roule': { const k = borne(T / e.fin, 0, 1); e.x += s * 130 * dt; if (X(e.x) !== e.x) e.x = X(e.x); c.yaw = s * 76; c.pit = 360 * k; c.cy = 75; const a = k * 2 * Math.PI, f = (n, i, b) => met(n, i, .97 + Math.cos(b) * .92, Math.sin(b) * .92); f('hl', -.6, a + 1); f('hr', .6, a + 1); f('fl', -.36, a + 2.5); f('fr', .36, a + 2.5); h = 'joie'; if (T > e.fin) { P.pit -= 360; va('sonnette', 1) } break }
      case 'sonnette': c.yaw = Math.sin(T * 9) * 14 * (1 - T); c.r = Math.sin(T * 9) * 8 * (1 - T); h = T < .7 ? 'oh' : 'joie'; if (T > e.fin) va('repos', 1); break;
      case 'assis': { const a = Math.sin(T * 3.2); c.cy = 76; c.yaw = s * 30; c.r = quatre() ? 0 : Math.sin(T * 1.6) * 4; met('fl', -.56, .14 + a * .09, 1.25); met('fr', .56, .14 - a * .09, 1.25); mains(1.25, .28, .1); c.lx = Math.sin(T * .8) * .05; h = !bete() && T % 4 > 2.6 ? 'joie' : ''; if (T > e.fin) { if (suites[0] === 'dodo') { suites.shift(); dit('dodo'); return va('dodo', alea(6, 10)) } if (!bete()) choc(1.12, .94); va('repos', bete() ? alea(.8, 1.6) : 1) } break }
      case 'cherche': { const g = T < 1.5 ? -1 : 1; c.yaw = g * 62; c.pit = 8; c.cy -= 1; c.sy = 1.04; met(g < 0 ? 'hl' : 'hr', g * .72, 1.62, .78); calmeYeux = true; if (T > e.fin) va('repos', 1); break }
      case 'montre': { const cote = e.x < innerWidth / 2 ? 1 : -1; c.yaw = cote * 14; const a = Math.sin(T * 8) * 3; c[cote > 0 ? 'hrx' : 'hlx'] = 50 + cote * 46; c[cote > 0 ? 'hry' : 'hly'] = 96 + a; c.r = cote * 5; c.cy -= Math.abs(Math.sin(T * 4)) * 2.5; h = T % 2 > 1.2 ? 'joie' : ''; if (T > e.fin) va('repos', .8); break }
      case 'etire': { const k = Math.sin(borne(T / e.fin, 0, 1) * Math.PI); c.sy = 1 + k * .13; c.sx = 1 - k * .07; c.cy -= k * 4; mains(1.17 - k * .2, .63 + k * 1.6, .2); h = 'baille'; if (T > e.fin) va('dodo', alea(4, 6)); break }
      case 'dodo': { const q = Math.sin(T * 1.9); c.yaw = s * 14; c.pit = 9 + q * 3; c.r = s * (11 + q * 3); c.cy = 77 - q; c.sy = .95 + q * .035; c.sx = 1.03 - q * .015; met('fl', -.58, .16, 1.25); met('fr', .58, .16, 1.25); mains(1.16, .22, .3); h = 'dodo'; if (T > e.fin) { choc(1.16, .93); dit('reveil'); va('etire2', 1.1) } break }
      /* ---- le geste de chacun ---- */
      case 'flambe': { const k = Math.max(0, Math.sin(T * 5.2)); c.sy = .94 + k * .24; c.sx = 1.05 - k * .13; c.cy -= k * 5; c.yaw = s * 10 + Math.sin(T * 26) * 3; mains(1.15, .5 + k * 1.3, .2); h = k > .4 ? 'joie' : 'effort'; if (T > e.fin) va('repos', .8); break }
      case 'flotte': { const f = T < e.fin - .5; if (f) { e.h += (34 + Math.sin(T * 2.4) * 9 - e.h) * Math.min(1, dt * 3.4); e.vh = 0; e.x += s * 34 * dt; const x = X(e.x); if (x !== e.x || (e.ap && (e.x < e.g || e.x > e.d))) { e.x = e.ap ? borne(x, e.g, e.d) : x; e.sens *= -1 } } else { e.h = Math.max(0, e.h - 70 * dt); e.vh = 0 } c.yaw = s * 26; c.r = Math.sin(T * 2.4) * 7; const a = Math.sin(T * 6) * .16; mains(1.35, .95 + a, 0); pieds(.36, .12 + a * .4, -.25); h = 'joie'; if (T > e.fin && e.h <= 0) va('recu', .3); break }
      case 'glisse': { const v = 250 * Math.max(0, 1 - T / e.fin), mur = e.ap ? [e.g, e.d] : [G0(), innerWidth - MARGE_X()]; e.x += e.sens * v * dt; if (e.x < mur[0] || e.x > mur[1]) { e.x = borne(e.x, mur[0], mur[1]); e.sens *= -1 } c.yaw = s * 52; c.r = -s * 12 * (v / 250); c.cy += 2; mains(1.4, .95 + Math.sin(T * 13) * .14, 0); met('fl', -.42, .24, -.35); met('fr', .42, .24, .5); h = 'joie'; if (T > e.fin) va('repos', .8); break }
      case 'rugit': { const k = borne((T - .35) / .15, 0, 1) * borne((e.fin - T) / .25, 0, 1); c.yaw = s * 12 + k * Math.sin(T * 44) * 3; c.pit = -k * 12; c.sy = 1 + k * .1 - (T < .35 ? .1 : 0); c.sx = 1 + k * .05; mains(1.2, .5 + k * 1.25, .3); pieds(.46, .24, .1); h = k > .3 ? 'rugit' : ''; if (T > e.fin) va('coucou', 1.1); break }
      case 'karate': { const n = T % 1.3, k = borne(n / .16, 0, 1) * borne((.62 - n) / .2, 0, 1); c.yaw = s * (34 - k * 22); c.r = -s * k * 20; met('hl', -.75, 1.05, .8); met('hr', .75, .95, .8); if (s > 0) met('fr', .5 + k * 1.2, .24 + k * .75, .15); else met('fl', -.5 - k * 1.2, .24 + k * .75, .15); h = k > .2 ? 'effort' : ''; if (T > e.fin) va('joie'); break }
      case 'mange': { c.yaw = s * 22; if (T > .7 && T < e.fin - .6 && (e.graine = (e.graine || 0) - dt) < 0) { e.graine = .42; seme(1, .5, .6, 14) } h = T > .4 && T < e.fin - .5 ? 'mange' : ''; if (T > e.fin) va(Math.random() < .4 ? 'coucou' : 'repos', 1.6); break }
      case 'etire2': { const k = Math.sin(borne(T / e.fin, 0, 1) * Math.PI); c.sy = 1 + k * .12; mains(1.1, .63 + k * 1.5, .1); h = 'joie'; if (T > e.fin) va('repos', 1.5); break }
      case 'coucou': { const a = Math.sin(T * 15) * .28; c.yaw = s * 12; met(s > 0 ? 'hr' : 'hl', s * (1.2 + a), 1.95, .3); c.r = -s * 6; c.cy -= Math.abs(Math.sin(T * 7.5)) * 3; h = 'joie'; if (T > e.fin) va('repos', alea(1, 2)); break }
      case 'joie': { if (!e.n) { e.n = 1; saute2(430); if (bete()) seme(6, .5, 1) } if (vol() && T < .95 && !quatre()) { e.n++; saute2(430) } mains(1.05, 2.05, .2); if (e.h > 3) pieds(.5, .1, -.1); c.sy = 1.05; c.yaw = e.n > 1 ? s * 20 + 360 * borne((T - .47) / .42, 0, 1) : s * 20; h = 'joie'; if (T > 1.25 && e.h <= 0) { if (P.yaw > 200) P.yaw -= 360; e.h = 0; va('repos', 1.3) } break }
      case 'colere': { c.yaw = Math.sin(T * 30) * 8; c.cy -= Math.abs(Math.sin(T * 16)) * 4; mains(.95, .8, .75); met('fl', -.43, .27 + Math.max(0, Math.sin(T * 16)) * .3, .1); met('fr', .43, .27 + Math.max(0, -Math.sin(T * 16)) * .3, .1); h = 'mal'; if (T > e.fin) va('repos', 1); break }
      case 'tenu': { e.file = 0; const nx = bete() ? borne(tenu.x, 52, innerWidth - 52) : tenu.x, ny = tenu.y + HAUT - 6; e.vx = e.vx * .7 + ((nx - e.x) / dt) * .3; e.vy = e.vy * .7 + ((ny - e.y) / dt) * .3; e.x = nx; e.y = ny; e.vang += (-e.ang * 60 - e.vang * 3 - e.vx * 1.1) * dt; e.ang = borne(e.ang + e.vang * dt, -80, 80);
        const v = Math.abs(e.vx), d = Math.sign(e.vx), pres = aPortee(); e.tend = (e.tend || 0) + ((pres && v < 520 ? 1 : 0) - (e.tend || 0)) * Math.min(1, dt * 12); if (v > 420 && d !== dernierSens) { dernierSens = d; secoue += 1 } secoue = Math.max(0, secoue - dt * 1.1); if (secoue > 5) { secoue = 2; tourne = 3; dit('secoue', true) } tourne = Math.max(0, tourne - dt * .25);
        c.r = -e.ang; c.yaw = s * 30 * (tourne > 2.5 && T * 3 % 2 < 1 ? -1 : 1); { const j = Math.sin(T * 12) * 5; pendantes(c, -e.ang * 1.35, j); mains(1.15, .75 + Math.sin(T * 10) * .16, .1) } h = tourne > 2.5 ? 'mal' : v > 500 ? 'oh' : e.tend > .5 ? 'effort' : T % 3 > 1.6 ? 'joie' : ''; break }
    }
    /* la page a bougé, ou un texte est arrivé derrière elle : elle s'écarte (et pendant qu'on fait défiler, elle se baisse) */
    if (opt.genes && !guide && !perche && t - verif > (t - defile < 900 ? 60 : 180)) { const bouge = t - defile < 900; if (POSEE.includes(e.etat) || e.etat === 'sonne' || (bouge && (BOUGE.includes(e.etat) || ['elan', 'glisse', 'joie'].includes(e.etat)))) { verif = t; if (!auSec(e.x, e.y)) { if (bouge || !e.ap) range(); else if (e.t > .2) decide() } else if (e.etat === 'elan' && t - defile < e.t * 1000) { e.suite = null; va('repos', .3) } /* la page a glissé pendant son élan : le saut serait faux */ } }
    chemin += Math.abs(e.x - px) / K; if (quatre() && ['marche', 'course', 'equilibre', 'dodo', 'assis', 'coucou'].includes(e.etat)) c.r = c.pit = 0; if (quatre() && e.etat === 'pompes') { c.r = 0; c.cx = 50; c.cy = R0.cy; c.sx = 1 }
    if (bete()) { if (!['tenu', 'pend', 'grimpe'].includes(e.etat)) e.x = X(e.x); if (['assis', 'dodo', 'sonne'].includes(e.etat)) c.cy = 60; if (quatre() && e.etat === 'elan') { c.sy = .93; c.sx = 1.05 } if (!['cherche', 'montre'].includes(e.etat)) c.yaw = s * 24; P.yaw = (P.yaw + 540) % 360 - 180 }
    /* le corps rattrape la pose voulue : c'est ce qui rend tout souple */
    const vif = ['pend', 'grimpe', 'tenu', 'roule', 'pompes'].includes(e.etat), q = 1 - Math.exp(-dt * 17), qm = vif ? 1 - Math.exp(-dt * 42) : 1 - Math.exp(-dt * 20), qy = 1 - Math.exp(-dt * (['danse', 'pirouette', 'joie', 'roule'].includes(e.etat) ? 34 : 9));
    traine = traine * .86 + borne((e.x - px) * -.09, -.7, .7) * .14; tz = tz * .86 + borne((e.y - py) * .05 - (e.vh > 0 ? .3 : 0), -.5, .5) * .14;
    for (const k of ['sx', 'sy']) { Pv[k] += ((c[k] - P[k]) * 500 - 17 * Pv[k]) * dt; P[k] = borne(P[k] + Pv[k] * dt, .55, 1.5) }
    for (const k in c) if (k in P && k !== 'sx' && k !== 'sy') P[k] += (c[k] - P[k]) * (k === 'yaw' ? qy : k === 'pit' ? (vif ? .9 : q) : k[0] === 'h' || k[0] === 'f' || k === 'cx' || k === 'cy' ? qm : q);
    P.px = traine; P.pz = tz;
    cligne -= dt; if (cligne < -.12) cligne = Math.random() < .2 ? .12 : alea(1.6, 4.6); const cil = cligne < 0 ? .1 : 1;
    decore(e.etat === 'sonne' ? 'etoiles' : e.etat === 'dodo' ? 'zzz' : '');
    /* bouche : suit les paroles */
    let bou = null; if (t < parleJusqua && h !== 'dodo') { const a = Math.abs(Math.sin(t / 74) * Math.sin(t / 193 + 1)); bou = [1.05, .16 + a * .95, h === 'mal' || h === 'oh' ? 1 : 0] }
    if (h === 'rugit') { bou = [1.5, 1.5 + Math.sin(T * 40) * .12, 1]; h = 'mal' }
    if (h === 'baille') { bou = [.8, Math.sin(borne(T / e.fin, 0, 1) * Math.PI) * 1.25, 1]; h = T > .3 ? 'dodo' : '' }
    un++; if (!demi || un % 2) peins(h, cil, bou, calmeYeux);
    if (pret && brut < .2) { mesures++; if (brut > .024) lents++; if (mesures >= 70) { if (lents > 35) { if (echelle > .6) { echelle *= .75; taille(); peins(h, cil, bou, calmeYeux) /* changer de taille efface la toile : on redessine tout de suite */ } else demi = true } mesures = lents = 0 } }
    place(dt); demande(e.etat === 'dodo' ? 60 : e.etat === 'guette' && e.t > .3 ? 90 : opt.poste && (e.etat === 'repos' || e.etat === 'assis') && e.t > 1 && t > parleJusqua && !(regard && t - regard.t < 2500) ? 18 : 0);
  }
  /* jambes qui suivent le corps penché de a degrés (pendantes, ou tendues derrière) ; j : elles s'agitent */
  let tract = 0;
  function pendantes(c, a, j) { a *= Math.PI / 180; const ca = Math.cos(a), sa = Math.sin(a); for (const [n, x, d] of [['fl', -12, j], ['fr', 12, -j]]) { c[n + 'x'] = c.cx + (x + d) * ca - 38 * sa; c[n + 'y'] = c.cy + (x + d) * sa + (38 - Math.abs(d) * .6) * ca } }
  let om = 0;
  function peins(h, cil, bou, droit) {
    if (pret) { const barre = e.etat === 'pend' || e.etat === 'grimpe', tenue = e.etat === 'tenu', haut = 104 - HAUT / K; at.dessine(P, h, cil, [-MARGE, -DESSUS, COTE], { etat: e.etat, T: e.t, h: e.h, chemin, tient: barre ? 'mains' : tenue ? 'tete' : '', prise: tenue ? haut + 7 : haut, mange: e.etat === 'mange' ? borne(e.t / .5, 0, 1) * borne((e.fin - e.t) / .5, 0, 1) : 0, voix: bou ? bou[1] : 0, eveil: e.etat === 'cherche' || e.etat === 'recu' || e.etat === 'coucou' || (regard && performance.now() - regard.t < 2500), tire: tract, tend: tenue ? e.tend || 0 : 0, qui: id, guette: id === 'chat' && e.fin > .5, vy: e.vy, wx: e.x / K, wy: (e.y - e.h) / K, versY: regard && performance.now() - regard.t < 2500 ? borne(regard.y - (e.y - 40), -200, 200) : undefined, sol: e.etat === 'pompes', pose: !barre && !tenue && e.etat !== 'saut' && e.etat !== 'chute', tete: bou ? Math.sin(performance.now() / 95) * 3.2 * bou[1] : 0 }); return }
    const k = h === 'joie' ? 'joie' : h === 'effort' || h === 'mal' ? 'effort' : ''; if (humeurImg !== nom + k + teinte) { humeurImg = nom + k + teinte; im.src = persoImg(id, k, tenue(teinte, forme)); im.style.filter = persoFiltre(id, teinte) }
    const y = P.yaw * Math.PI / 180; im.style.transform = 'translate(' + ((P.cx - 50) * K).toFixed(1) + 'px,' + ((P.cy - 59) * K).toFixed(1) + 'px) rotate(' + (P.r + P.pit * Math.sin(y)).toFixed(1) + 'deg) scale(' + (P.sx * (e.sens < 0 ? -1 : 1)).toFixed(3) + ',' + P.sy.toFixed(3) + ')';
  }
  function place(dt) { boite.style.transform = 'translate3d(' + (e.x - L / 2).toFixed(1) + 'px,' + (e.y - e.h - 104 * K).toFixed(1) + 'px,0)';
    /* l'ombre reste au sol quand elle saute, et s'efface quand plus rien ne la porte */
    const vole = ['saut', 'chute', 'tenu', 'pend', 'grimpe'].includes(e.etat), cible = vole ? 0 : 1 - borne(e.h / 90, 0, .7); om += (cible - om) * (dt ? 1 - Math.exp(-dt * (vole ? 30 : 16)) : 1); ombre.style.transform = 'translate(0,' + e.h.toFixed(1) + 'px) scale(' + ((.7 + .3 * om) * (quatre() ? 1 : .86) * P.sx).toFixed(3) + ')'; ombre.style.opacity = e.etat === 'guette' ? 0 : om.toFixed(2);
    if (ecl && dt) ecl.image(dt, e.x - 150, e.y - e.h - 40 * K - 150); if (opt.suit) opt.suit(e.x, e.y - e.h, e.etat === 'pend' || e.etat === 'grimpe') }
  function demande(ms) { if (opt.calme) return vit(); /* « réduire les animations » : une pose, jamais de boucle */ if (rafle) return; rafle = 1; if (ms) setTimeout(() => { requestAnimationFrame(image) }, ms); else requestAnimationFrame(image) }
  function immobile() { if (opt.poste) { e.x = chez(); e.y = sol(); e.sens = e.x > innerWidth / 2 ? -1 : 1 } else if (guide) { const r = guide.getBoundingClientRect(); e.x = X(r.right - 40); e.y = Math.min(sol(), Math.max(HAUT, r.top)) } else { e.x = X(opt.gauche && opt.gauche() ? innerWidth * .66 : 44); e.y = sol(); if (opt.genes && !auSec(e.x, e.y)) { const p = places().sort((a, b) => b.y - a.y)[0]; if (p) { e.x = proche(p.xs, e.x); e.y = p.y } else { e.x = derriere()[0][0]; e.y = sol() + HAUT - 8 } } } P = Object.assign({}, R0, { yaw: opt.poste ? e.sens * 24 : 14 }); peins('', 1, null); place() }
  function vit() { if (!id || boite.hidden) return; if (opt.calme) return immobile(); if (!vu && opt.poste) { vu = 1; e.x = chez(); e.y = sol(); e.sens = e.x > innerWidth / 2 ? -1 : 1; va('coucou', 1.9) } if (!vu) { vu = 1; e.x = X(opt.depart ? opt.depart() : innerWidth * .2); const chez = opt.genes && !guide && places().find(p => p.b && p.b.debout); if (chez) { /* elle est chez elle : sur le sol du décor, à côté du bocal, et elle salue */ e.x = proche(chez.xs, e.x); e.ap = chez.el; e.y = chez.y; e.g = chez.b.g; e.d = chez.b.d; e.sens = e.x > innerWidth / 2 ? -1 : 1; suites = ['assis', 'repos', 'marche']; va('coucou', 2.2) } else if (opt.genes && !guide) { /* elle sort de derrière la règle, sans traverser le titre */ e.y = sol(); va('guette'); e.t = .3 } else { e.y = -10; va('chute') } } demande() }

  /* ---- le téléphone : penché, elle glisse du côté qui descend ; secoué, elle décolle (les bords de l'écran l'arrêtent). Sur iPhone, Safari veut un accord, demandé une seule fois, quand on touche la créature. ---- */
  let accord = 0; bouton.addEventListener('click', () => { if (accord || opt.calme || opt.poste) return; accord = 1; for (const C of [window.DeviceMotionEvent, window.DeviceOrientationEvent]) if (C && C.requestPermission) C.requestPermission().catch(() => { }) });
  let penche = 0, repit = 0; const LIBRE = ['guette', 'recu', 'repos', 'assis', 'marche', 'course', 'sautille', 'cherche', 'coucou', 'mange', 'danse', 'etire', 'dodo', 'equilibre'], dispo = () => pret && !opt.poste && !opt.calme && !guide && !tenu && !boite.hidden && !document.hidden && LIBRE.includes(e.etat) && performance.now() > repit;
  addEventListener('deviceorientation', ev => { if (ev.gamma === null || Math.abs(ev.beta) > 100) return; const a = ((screen.orientation && screen.orientation.angle) || 0) % 360, g = a === 90 ? ev.beta : a === 270 ? -ev.beta : a === 180 ? -ev.gamma : ev.gamma; if (Math.abs(g) < 32) { penche = 0; return } if (!penche) penche = performance.now(); if (performance.now() - penche > 260 && dispo()) { e.h = 0; e.sens = g > 0 ? 1 : -1; const bord = g > 0 ? innerWidth - MARGE_X() : G0(); repit = performance.now() + 1700; if (Math.abs(bord - e.x) > 30) { e.glis = 0; va('glisse', 1.5); demande() } } });
  addEventListener('devicemotion', ev => { const q = ev.acceleration; if (!q || q.x === null) return; const n = Math.hypot(q.x, q.y, q.z); if (n > 17 && dispo()) { repit = performance.now() + 2600; e.h = 0; e.glis = 0; if (e.etat === 'guette') e.y = sol(); const c = q.x > 0 ? -1 : 1; e.sens = c; tombe(c * Math.min(620, 150 + n * 14), -Math.min(900, 380 + n * 16)); dit('secoue', true); demande() } });

  /* ---- le doigt ---- */
  bouton.addEventListener('pointerdown', ev => { if (opt.calme && !opt.poste || ev.button) return; aGlisse = false; oy = { x: ev.clientX, y: ev.clientY }; bouton.setPointerCapture(ev.pointerId) });
  bouton.addEventListener('pointermove', ev => { if (!oy) return; if (!aGlisse) { if (Math.hypot(ev.clientX - oy.x, ev.clientY - oy.y) < 8) return; aGlisse = true; if (opt.calme) { dit('tenu', true); bouton.classList.add('tenu') } } if (opt.calme) { e.x = X(ev.clientX); e.y = borne(ev.clientY + HAUT / 2, HAUT, sol()); return place() } if (e.etat !== 'tenu') { const dort = e.etat === 'dodo'; e.ap = null; e.vx = e.vy = e.vang = e.ang = e.h = 0; secoue = 0; tenu = {}; va('tenu'); dit(dort ? 'reveille' : 'tenu', true); bouton.classList.add('tenu') } tenu.x = ev.clientX; tenu.y = ev.clientY });
  const lache = () => { const bougeait = oy && aGlisse; oy = 0; bouton.classList.remove('tenu'); if (opt.calme) { if (bougeait) vit(); return } if (tenu && e.etat === 'tenu') { tenu = null; quittePrise(); e.x = X(e.x); const vx = borne(e.vx, -1100, 1100), vy = borne(e.vy, -1300, 900), pres = Math.hypot(vx, vy) < 520 && aPortee(); e.tend = 0; tombe(vx, vy); if (pres) { sAgrippe(pres); demande(); return } e.lancee = true; if (Math.hypot(vx, vy) > 700) dit('lance', true); if (Math.abs(vx) > 30) e.sens = vx > 0 ? 1 : -1 } };
  bouton.addEventListener('pointerup', lache); bouton.addEventListener('pointercancel', lache);
  addEventListener('pointermove', ev => { regard = { x: ev.clientX, y: ev.clientY, t: performance.now() } }, { passive: true });
  addEventListener('pointerdown', ev => { regard = { x: ev.clientX, y: ev.clientY, t: performance.now() } }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) vit() }); addEventListener('resize', vit);
  const libre = () => !['pend', 'grimpe', 'saut', 'chute', 'tenu', 'elan'].includes(e.etat);
  return {
    habille(i, t, st) { teinte = t || 0; forme = st || 1; const n = i + '-' + (st || 1); if (n !== nom) { id = i; nom = n; HAUT = PANTIN.TAILLE[st || 1] * K; pret = false; charge() } if (at) at.colore(teintDe(id, teinte)); if (ecl) ecl.habille(id, teintDe(id, teinte)[3] || null); if (!at) prets = ['', 'joie', 'effort'].map(k => { const x = new Image(); x.src = persoImg(id, k, tenue(teinte, forme)); x.decode && x.decode().catch(() => {}); return x }); vit() }, vit, membres: () => at && at.longueurs ? at.longueurs() : null,
    joie() { if (opt.calme || !id) return; if (!libre()) { if (e.etat === 'pend') { e.vang += 260; e.fin = e.t + 1.6 } return } e.h = 0; va('joie'); demande() },
    /* touché : un geste, jamais deux fois le même de suite */
    reagit() { if (opt.calme || !id || !libre()) return; const l = (GESTES[id] || ['joie', 'coucou', 'numero']).filter(g => g !== derGeste); derGeste = tire(l); e.h = 0; va(derGeste, { coucou: 1.9, etire2: 1.3, numero: DUREE[id] || 2 }[derGeste]); demande() },
    fache() { if (!opt.calme && libre()) { va('colere', 1.4); demande() } },
    parle(ms) { parleJusqua = performance.now() + ms },
    perche(el) { perche = el ? 1 : 0; guide = el || null; if (opt.calme) { if (el && opt.arrive) opt.arrive(); /* la fenêtre glisse encore ? on se replace quand elle est arrivée */ if (el) { const f = () => guide === el && vit(); Promise.allSettled(el.getAnimations().map(a => a.finished)).then(f); setTimeout(f, 450) } return vit() } if (libre()) va('repos', .05); else if (el && e.etat !== 'tenu') tombe(e.vx * .3, Math.max(0, e.vy)); vit() }, perchee: () => !!perche,
    guide(el) { perche = 0; guide = el || null; if (opt.calme) return vit(); if (libre() || !guide) { if (libre()) va('repos', .05) } vit() },
    glisse: () => aGlisse, gene: () => opt.genes && e.etat !== 'guette' ? Math.round(gene(e.x, e.y, e.etat === 'pend' || e.etat === 'grimpe')) : 0, places: () => places().map(p => ({ y: p.y, sol: !p.el, n: p.xs.length, xs: p.xs })), etat: () => e.etat, vivante: () => pret, ou: () => ({ x: e.x, y: e.y - e.h }),
    force(s, d) { e.but = X(e.x + (e.x > innerWidth / 2 ? -1 : 1) * 190); e.sens = e.but > e.x ? 1 : -1; va(s, d || 3) }, vise() { const l = bords(); if (l.length) vise(l[l.length - 1], bete() ? false : undefined); return l.length }, bords: () => bords().map(b => ({ g: b.g, d: b.d, y: b.y, debout: b.debout }))
  };
};

/* ===== gestes.js ===== */
'use strict';
/* Le modèle : une silhouette qui montre chaque exercice, en volume, au rythme à suivre. Aucun dessin : un squelette de longueurs fixes, des poses clés, et les coudes et les genoux se calculent tout seuls.
   Mètres. x devant, y en haut, z à droite de la personne. Une pose = {h bassin, t buste penché en avant (90 : à plat ventre, -90 : sur le dos), b dos rond (+) ou creux (-), n tête,
   m [main gauche, main droite], p [cheville gauche, cheville droite], c [vers où pointent les coudes], g [les genoux], o [inclinaison des pieds], y buste tourné, a buste penché sur le côté}.
   Un geste = {v angle de vue (0 de côté, 90 de face), s décor, k [[pose, secondes pour y aller], …], n répétitions par boucle}. */
const GESTE = (() => {
  const RD = Math.PI / 180, { sin, cos, hypot, max, min, PI } = Math;
  const TIBIA = .43, CUISSE = .43, DOS = .5, BRAS = .29, AVANT = .27, HAN = .1, EPA = .18;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], moins = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norme = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] };
  /* les articulations du milieu : a -> b, os l1 puis l2, du côté p */
  function plie(a, b, l1, l2, p) { let d = moins(b, a), l = hypot(...d); const u = norme(d); if (l > (l1 + l2) * .998) { l = (l1 + l2) * .998; b = add(a, u, l) } const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l || 1), h = Math.sqrt(max(0, l1 * l1 - x * x)); let q = add(p, u, -dot(p, u)); if (hypot(...q) < 1e-3) q = croix(u, [0, 0, 1]); return [add(add(a, u, x), norme(q), h), b] }

  /* ---- des poses toutes faites ---- */
  const deux = (x, y, z) => [[x, y, -z], [x, y, z]], P = (o, q) => Object.assign({}, o, q);
  const DEBOUT = { h: [0, .91, 0], t: 0, m: deux(.05, .87, .25), p: deux(0, .07, .11), o: [0, 0] };
  /* bras tendus ou pliés, le corps droit comme une planche, des chevilles aux épaules (e = hauteur des épaules) */
  const PLANCHE = (e, q = {}) => { const cx = q.cx === undefined ? -1.28 : q.cx, a = Math.asin((e - .1) / 1.36); return P({ h: [cx + .86 * cos(a), .1 + .86 * sin(a), 0], t: 90 - a / RD, n: -14, m: deux(q.mx || 0, .04, q.z || .25), p: deux(cx, .1, .08), o: [-78, -78], c: [[-.7, .5, -.6], [-.7, .5, .6]] }, q.q) };
  const COUDES = PLANCHE(.33, { cx: -1.33, q: { m: deux(.27, .04, .16), c: [[-.4, -1, 0], [-.4, -1, 0]] } });
  const DOS_ = { h: [0, .11, 0], t: -90, n: 6, m: deux(-.04, .05, .32), p: deux(.42, .07, .1), g: [[.2, 1, 0], [.2, 1, 0]], o: [0, 0], c: [[0, 0, -1], [0, 0, 1]] };
  const QUATRE = { h: [0, .48, 0], t: 78, n: -20, m: deux(.5, .04, .17), p: deux(-.43, .06, .1), g: [[1, -1, 0], [1, -1, 0]], o: [-84, -84], c: [[-1, 0, -.3], [-1, 0, .3]] };
  const SQUAT = P(DEBOUT, { h: [-.29, .5, 0], t: 36, n: -24, m: deux(.5, 1, .16), p: deux(0, .07, .16), g: [[1, .2, -.35], [1, .2, .35]] }), LARGE = P(DEBOUT, { p: deux(0, .07, .16) });
  const FACE = q => P(DEBOUT, q), moitie = (a, b, k) => entre(a, b, k);
  /* la même chose de l'autre côté */
  const miroir = q => { const z = v => v && [v[0], v[1], -v[2]], w = l => l && [z(l[1]), z(l[0])], r = P(q, { h: z(q.h), m: w(q.m), p: w(q.p) }); if (q.c) r.c = w(q.c); if (q.g) r.g = w(q.g); if (q.o) r.o = [q.o[1], q.o[0]]; if (q.y) r.y = -q.y; if (q.a) r.a = -q.a; return r };
  const alterne = l => l.concat(l.map(([q, s]) => [miroir(q), s]));
  const GARDE = P(DEBOUT, { h: [0, .86, 0], t: 6, m: [[.27, 1.34, -.1], [.22, 1.32, .12]], p: [[.17, .07, -.14], [-.2, .09, .16]], o: [0, -16], c: [[-.2, -1, -.4], [-.2, -1, .4]] });
  const COURSE = P(DEBOUT, { h: [0, .93, 0], t: 6, m: [[.3, 1.2, -.2], [-.16, .98, .24]], p: [[0, .1, -.1], [.27, .56, .1]], o: [-14, -20], c: [[-1, -.4, -.2], [-1, -.2, .2]] });
  const TALON = P(COURSE, { p: [[0, .1, -.1], [-.36, .62, .1]], o: [-14, -80], g: [[1, 0, 0], [.6, -.6, 0]] });
  const PENTE = P(DEBOUT, { h: [0, .885, 0], t: 140, n: 6, m: deux(.55, .04, .2), p: deux(-.35, .1, .1), o: [-30, -30], c: [[-.4, .5, -.7], [-.4, .5, .7]] });
  const ACCROUPI = P(DEBOUT, { h: [-.24, .38, 0], t: 74, n: -30, m: deux(.32, .04, .2), p: deux(0, .1, .14), o: [-24, -24], g: [[1, .3, -.4], [1, .3, .4]] });
  const SAUT = P(DEBOUT, { h: [0, 1.14, 0], m: deux(.12, 1.95, .2), p: deux(-.02, .29, .11), o: [-50, -50], c: [[0, 0, -1], [0, 0, 1]] });
  const TABLE = P(DOS_, { m: deux(-.5, .66, .16), p: deux(.43, .55, .1), c: [[1, 0, 0], [1, 0, 0]] });
  const ASSIS = { h: [0, .1, 0], t: 6, m: deux(.42, .22, .14), p: deux(.85, .08, .07), g: [[0, 1, 0], [0, 1, 0]], o: [62, 62], c: [[-.3, -.4, -1], [-.3, -.4, 1]] };
  const cercle = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 2 * PI));

  /* ---- les décors : [x0, x1, y0, y1, z0, z1] ---- */
  const CHAISE = [[-.62, -.14, .4, .46, -.25, .25], [-.62, -.57, 0, .4, -.25, -.2], [-.62, -.57, 0, .4, .2, .25], [-.2, -.15, 0, .4, -.25, -.2], [-.2, -.15, 0, .4, .2, .25], [-.64, -.58, .46, .95, -.25, .25]], mur = (x, h) => [[x, x + .05, 0, h, -.5, .5]], MARCHE = [[.18, .62, 0, .2, -.36, .36]];

  const G = {
    pompes: { v: 28, k: [[PLANCHE(.57), .8], [PLANCHE(.2), 1.1]] },
    serrees: { v: 28, k: [[PLANCHE(.57, { z: .1, q: { c: [[-1, .4, -.1], [-1, .4, .1]] } }), .9], [PLANCHE(.21, { z: .1, q: { c: [[-1, .4, -.1], [-1, .4, .1]] } }), 1.3]] },
    dips: { v: 24, s: CHAISE, k: [[P(DEBOUT, { h: [.08, .44, 0], t: 4, m: deux(-.12, .48, .22), p: deux(.68, .07, .1), g: [[0, 1, 0], [0, 1, 0]], c: [[-1, .1, 0], [-1, .1, 0]] }), .9], [P(DEBOUT, { h: [.1, .2, 0], t: 6, m: deux(-.12, .48, .22), p: deux(.68, .07, .1), g: [[0, 1, 0], [0, 1, 0]], c: [[-1, .1, 0], [-1, .1, 0]] }), 1.2]] },
    pic: { v: 22, k: [[PENTE, 1], [P(PENTE, { h: [.12, .8, 0], t: 149 }), 1.3]] },
    epaules: { v: 34, n: 2, k: alterne([[PLANCHE(.57), .45], [PLANCHE(.57, { q: { m: [[0, .04, -.2], [.04, .56, -.13]] } }), .5]]) },
    nageur: { v: 30, tient: 1, k: alterne([[{ h: [0, .12, 0], t: 81, n: -22, m: [[1, .2, -.2], [1, .42, .2]], p: [[-.84, .32, -.1], [-.86, .12, .1]], o: [-100, -100], c: [[0, .2, -1], [0, .2, 1]] }, .38]]) },
    boxe: { v: 38, tient: 1, k: [[GARDE, .3], [P(GARDE, { y: 22, m: [[.72, 1.36, -.02], [.2, 1.32, .12]] }), .2], [GARDE, .25], [P(GARDE, { y: -30, h: [.04, .85, 0], m: [[.24, 1.34, -.1], [.74, 1.36, .02]] }), .22]] },
    squats: { v: 30, k: [[LARGE, .9], [SQUAT, 1.3]] },
    fentes: { v: 22, n: 2, k: alterne([[DEBOUT, .5], [P(DEBOUT, { h: [.04, .88, 0], p: [[0, .08, -.1], [.3, .26, .1]] }), .3], [P(DEBOUT, { h: [.02, .5, 0], m: deux(.04, .5, .24), p: [[-.52, .15, -.1], [.42, .07, .1]], o: [-52, 0], g: [[.6, -.8, 0], [1, .4, 0]] }), .55], [P(DEBOUT, { h: [.02, .5, 0], m: deux(.04, .5, .24), p: [[-.52, .15, -.1], [.42, .07, .1]], o: [-52, 0], g: [[.6, -.8, 0], [1, .4, 0]] }), .15], [P(DEBOUT, { h: [.02, .88, 0], p: [[0, .08, -.1], [.26, .24, .1]] }), .45]]) },
    chaise: { v: 26, tient: 1, s: mur(-.19, 1.35), k: [[P(DEBOUT, { h: [0, .5, 0], m: deux(.12, .53, .24), p: deux(.43, .07, .12), g: [[1, 1, 0], [1, 1, 0]] }), 1.6], [P(DEBOUT, { h: [0, .49, 0], n: -4, m: deux(.12, .52, .24), p: deux(.43, .07, .12), g: [[1, 1, 0], [1, 1, 0]] }), 1.6]] },
    pont: { v: 24, k: [[DOS_, .9], [P(DOS_, { h: [-.07, .37, 0], t: -121, n: 30 }), 1.1], [P(DOS_, { h: [-.07, .37, 0], t: -121, n: 30 }), .4]] },
    mollets: { v: 26, k: [[DEBOUT, .8], [P(DEBOUT, { h: [.05, 1.01, 0], m: deux(.08, .97, .25), p: deux(0, .17, .11), o: [-52, -52] }), .7], [P(DEBOUT, { h: [.05, 1.01, 0], m: deux(.08, .97, .25), p: deux(0, .17, .11), o: [-52, -52] }), .5]] },
    sautes: { v: 28, k: [[SQUAT, .7], [P(SAUT, { p: deux(-.02, .29, .15) }), .4], [P(LARGE, { h: [-.08, .8, 0], t: 14, m: deux(.2, 1.1, .3) }), .32]] },
    marche: { v: 24, s: MARCHE, n: 1, k: alterne([[P(DEBOUT, { h: [-.12, .91, 0], m: deux(-.07, .87, .25), p: deux(-.12, .07, .1) }), .45], [P(DEBOUT, { h: [-.08, .92, 0], t: 8, m: [[.2, 1.05, -.24], [-.2, .92, .24]], p: [[-.12, .09, -.1], [.32, .3, .1]] }), .4], [P(DEBOUT, { h: [.3, 1.11, 0], m: deux(.34, 1.07, .25), p: [[.3, .32, -.1], [.36, .27, .1]] }), .55], [P(DEBOUT, { h: [.33, 1.11, 0], m: deux(.38, 1.07, .25), p: deux(.34, .27, .1) }), .25], [P(DEBOUT, { h: [.05, .98, 0], t: 8, m: deux(.12, .95, .25), p: [[.32, .3, -.1], [-.14, .12, .1]] }), .5]]) },
    planche: { v: 24, tient: 1, k: [[COUDES, 1.6], [P(COUDES, { h: [COUDES.h[0], COUDES.h[1] + .012, 0] }), 1.6]] },
    cote: { v: 8, tient: 1, k: [0, .02].map(d => [{ h: [-.49, .37 + d, 0], u: [.97, .24, 0], f: [0, 0, 1], m: [[.02, .04, .27], [-.05, 1.2, .02]], p: [[-1.31, .08, 0], [-1.31, .17, 0]], g: [[0, 0, 1], [0, 0, 1]], o: [0, 0], c: [[0, -1, -.4], [1, 0, 0]] }, 1.6]) },
    crunch: { v: 24, k: [[P(DOS_, { m: deux(-.66, .2, .13), c: [[-.2, .3, -1], [-.2, .3, 1]] }), .9], [P(DOS_, { t: -60, b: .06, n: 26, m: deux(-.52, .56, .13), c: [[-.2, .3, -1], [-.2, .3, 1]] }), 1]] },
    scarabee: { v: 26, n: 2, k: alterne([[TABLE, .7], [P(TABLE, { m: [[-.98, .22, -.17], [-.5, .66, .16]], p: [[.43, .55, -.1], [.84, .22, .1]], o: [0, 20] }), 1]]) },
    opposes: { v: 26, n: 2, k: alterne([[QUATRE, .7], [P(QUATRE, { n: -10, m: [[.5, .04, -.17], [1.03, .62, .17]], p: [[-.85, .54, -.1], [-.43, .06, .1]], g: [[0, -1, 0], [1, -1, 0]], o: [-80, -84] }), .9], [P(QUATRE, { n: -10, m: [[.5, .04, -.17], [1.03, .62, .17]], p: [[-.85, .54, -.1], [-.43, .06, .1]], g: [[0, -1, 0], [1, -1, 0]], o: [-80, -84] }), .5]]) },
    jambes: { v: 24, k: [[P(DOS_, { m: deux(.02, .05, .16), p: deux(.86, .15, .07), o: [40, 40] }), 1.6], [P(DOS_, { m: deux(.02, .05, .16), p: deux(.1, .96, .07), o: [80, 80] }), 1.1]] },
    ascenseur: { v: 26, n: 1, k: alterne([[COUDES, .6], [PLANCHE(.42, { cx: -1.32, q: { m: [[.24, .04, -.16], [.04, .04, .24]] } }), .55], [PLANCHE(.57, { cx: -1.3 }), .55], [PLANCHE(.42, { cx: -1.32, q: { m: [[.04, .04, -.24], [.27, .04, .16]] } }), .55]]) },
    jacks: { v: 72, k: [[P(DEBOUT, { m: deux(.02, .9, .34), c: [[0, 0, -1], [0, 0, 1]] }), .42], [P(DEBOUT, { h: [0, .9, 0], m: deux(.02, 1.86, .2), p: deux(0, .07, .42), c: [[0, 0, -1], [0, 0, 1]] }), .42]] },
    genoux: { v: 26, tient: 1, k: alterne([[COURSE, .17], [P(COURSE, { h: [0, .9, 0], m: deux(.12, 1.06, .22), p: [[-.02, .16, -.1], [.03, .1, .1]] }), .16]]) },
    grimpeur: { v: 26, tient: 1, k: alterne([[PLANCHE(.57, { q: { p: [[-1.28, .1, -.08], [-.46, .16, .1]], g: [[0, -1, 0], [1, .1, .2]] } }), .36]]) },
    burpees: { v: 26, k: [[DEBOUT, .4], [ACCROUPI, .5], [PLANCHE(.57, { mx: .32, cx: -.96 }), .42], [PLANCHE(.57, { mx: .32, cx: -.96 }), .25], [ACCROUPI, .42], [SAUT, .42], [P(DEBOUT, { h: [-.05, .84, 0], t: 8 }), .3]] },
    corde: { v: 34, tient: 1, k: [[P(DEBOUT, { h: [0, .88, 0], m: deux(.14, 1, .38), c: [[-1, 0, 0], [-1, 0, 0]] }), .2], [P(DEBOUT, { h: [0, 1, 0], m: deux(.2, 1.08, .4), p: deux(0, .17, .09), o: [-44, -44], c: [[-1, 0, 0], [-1, 0, 0]] }), .22]] },
    chasses: { v: 66, tient: 1, k: alterne([[P(DEBOUT, { h: [-.1, .74, -.3], t: 20, n: -14, m: deux(.3, 1.1, .16).map(v => [v[0], v[1], v[2] - .3]), p: [[0, .07, -.62], [0, .07, 0]] }), .3], [P(DEBOUT, { h: [-.08, .8, 0], t: 18, n: -12, m: deux(.3, 1.14, .16), p: [[0, .12, -.12], [0, .1, .1]] }), .26]]) },
    talons: { v: 24, tient: 1, k: alterne([[TALON, .17], [P(COURSE, { h: [0, .9, 0], m: deux(.12, 1.06, .22), p: [[-.04, .16, -.1], [.02, .1, .1]] }), .15]]) },
    danse: { v: 58, tient: 1, k: alterne([[P(DEBOUT, { h: [0, .86, .08], a: 8, y: 16, m: [[.2, 1.62, -.34], [.26, 1.05, .32]], p: deux(0, .07, .2), c: [[0, -.6, -1], [0, -.6, 1]] }), .42], [P(DEBOUT, { h: [0, .9, 0], m: [[.25, 1.3, -.32], [.25, 1.3, .32]], p: deux(0, .07, .2), c: [[0, -.6, -1], [0, -.6, 1]] }), .3]]) },
    chat: { v: 22, tient: 1, k: [[P(QUATRE, { b: .11, n: 46 }), 2], [P(QUATRE, { b: -.07, n: -44 }), 2]] },
    boule: { v: 24, tient: 1, k: [[{ h: [-.36, .18, 0], t: 84, n: 18, m: deux(.62, .04, .16), p: deux(-.4, .05, .1), g: [[1, -.2, 0], [1, -.2, 0]], o: [-96, -96], c: [[0, .4, -1], [0, .4, 1]] }, 2.2], [{ h: [-.38, .17, 0], t: 87, n: 18, b: .03, m: deux(.63, .04, .16), p: deux(-.4, .05, .1), g: [[1, -.2, 0], [1, -.2, 0]], o: [-96, -96], c: [[0, .4, -1], [0, .4, 1]] }, 2.2]] },
    cuisse: { v: 20, tient: 1, s: mur(.5, 1.62), k: [[P(DEBOUT, { m: [[.47, 1.25, -.18], [-.24, .74, .13]], p: [[0, .07, -.09], [-.22, .8, .11]], o: [0, -96], g: [[1, 0, 0], [.3, -1, 0]] }), 2], [P(DEBOUT, { h: [.02, .91, 0], m: [[.47, 1.25, -.18], [-.22, .78, .13]], p: [[0, .07, -.09], [-.2, .84, .11]], o: [0, -96], g: [[1, 0, 0], [.2, -1, 0]] }), 2]] },
    arriere: { v: 24, tient: 1, k: [[P(ASSIS, { t: 14 }), 1.8], [P(ASSIS, { t: 52, n: 6, m: deux(.8, .22, .1) }), 2.4], [P(ASSIS, { t: 54, n: 8, m: deux(.82, .22, .1) }), 1.6]] },
    basse: { v: 22, tient: 1, k: [[{ h: [-.04, .46, 0], t: 0, m: deux(.32, .56, .1), p: [[-.68, .06, -.1], [.46, .07, .1]], g: [[0, -1, 0], [1, 1, 0]], o: [-92, 0], c: [[-.4, .2, -1], [-.4, .2, 1]] }, 1.8], [{ h: [.08, .38, 0], t: -4, m: deux(.4, .56, .1), p: [[-.68, .06, -.1], [.46, .07, .1]], g: [[0, -1, 0], [1, 1, 0]], o: [-92, 0], c: [[-.4, .2, -1], [-.4, .2, 1]] }, 2]] },
    bras: { v: 58, tient: 1, k: [[P(DEBOUT, { p: deux(0, .07, .13), m: [[.27, 1.44, .12], [.3, 1.33, -.32]], c: [[.6, -.8, 0], [.6, -.4, .4]] }), 1.8], [P(DEBOUT, { p: deux(0, .07, .13), y: 6, m: [[.24, 1.44, .1], [.25, 1.34, -.36]], c: [[.6, -.8, 0], [.6, -.4, .4]] }), 1.8]] },
    papillon: { v: 56, tient: 1, k: [[P(ASSIS, { t: 6, m: deux(.3, .12, .05), p: deux(.31, .07, .04), g: [[.2, .75, -1], [.2, .75, 1]], o: [10, 10] }), 1.8], [P(ASSIS, { t: 14, m: deux(.3, .12, .05), p: deux(.31, .07, .04), g: [[.2, .12, -1], [.2, .12, 1]], o: [10, 10] }), 1.8]] },
    torsion: { v: 40, tient: 1, k: alterne([[P(DOS_, { m: deux(-.46, .05, .72), n: 4, p: [[.36, .1, .3], [.36, .08, .4]], g: [[.1, .3, 1], [.1, .1, 1]], c: [[1, 0, 0], [1, 0, 0]] }), 1.7], [P(DOS_, { m: deux(-.46, .05, .72), n: 4, p: [[.36, .1, .3], [.36, .08, .4]], g: [[.1, .3, 1], [.1, .1, 1]], c: [[1, 0, 0], [1, 0, 0]] }), 1.6], [P(DOS_, { m: deux(-.46, .05, .72) }), .9]]) },
    mur: { v: 20, tient: 1, s: mur(.62, 1.6), k: [[P(DEBOUT, { h: [0, .84, 0], t: 18, m: deux(.6, 1.28, .18), p: [[-.52, .07, -.1], [.22, .07, .1]], c: [[0, -1, -.2], [0, -1, .2]] }), 1.8], [P(DEBOUT, { h: [.07, .82, 0], t: 19, m: deux(.6, 1.28, .18), p: [[-.52, .07, -.1], [.22, .07, .1]], c: [[0, -1, -.2], [0, -1, .2]] }), 1.8]] },
    cercles: { v: 40, tient: 1, lisse: 1, k: cercle(8, a => [P(DEBOUT, { p: deux(0, .07, .13), m: deux(sin(a) * .5, 1.42 + cos(a) * .5, .28), c: [[0, 0, -1], [0, 0, 1]] }), .28]) },
    place: { v: 26, tient: 1, k: alterne([[P(DEBOUT, { m: [[.26, 1.08, -.23], [-.2, .92, .24]], p: [[0, .07, -.1], [.18, .4, .1]], o: [0, -20], c: [[-1, -.3, 0], [-1, -.3, 0]] }), .3], [P(DEBOUT, { m: deux(.06, .96, .24), p: [[0, .07, -.1], [.02, .09, .1]], c: [[-1, -.3, 0], [-1, -.3, 0]] }), .26]]) },
    hanches: { v: 52, tient: 1, lisse: 1, k: cercle(8, a => [P(DEBOUT, { h: [cos(a) * .09, .89, sin(a) * .1], a: -sin(a) * 9, t: -cos(a) * 9, m: deux(cos(a) * .09 + .02, .97, .19).map(v => [v[0], v[1], v[2] + sin(a) * .1]), p: deux(0, .07, .16), c: [[-.2, 0, -1], [-.2, 0, 1]] }), .3]) },
    demi: { v: 30, tient: 1, k: [[LARGE, .9], [moitie(LARGE, SQUAT, .55), 1.1]] },
    flexions: { v: 30, tient: 1, k: [[P(DEBOUT, { h: [-.03, .85, 0], t: 5, m: deux(.16, 1, .28) }), .26], [P(DEBOUT, { h: [0, .99, 0], m: deux(.1, .98, .3), p: deux(0, .16, .1), o: [-44, -44] }), .26]] },
    souffle: { v: 40, tient: 1, k: [[P(DEBOUT, { t: 3, n: 8, p: deux(0, .07, .13) }), 1.7], [P(DEBOUT, { h: [0, .915, 0], t: -4, n: -8, m: deux(.12, 1.02, .42), p: deux(0, .07, .13) }), 1.9]] }
  };

  /* ---- les versions plus faciles, quand le mouvement change vraiment ---- */
  const GENOUX = (e, q = {}) => { const kx = -.92, a = Math.asin((e - .06) / .93); return P({ h: [kx + .43 * cos(a), .06 + .43 * sin(a), 0], t: 90 - a / RD, n: -14, m: deux(-.02, .04, q.z || .25), p: deux(kx - .3, .34, .08), g: [[.3, -1, 0], [.3, -1, 0]], o: [-120, -120], c: q.c || [[-.7, .5, -.6], [-.7, .5, .6]] }, q.q) };
  const serre = [[-1, .4, -.1], [-1, .4, .1]], CG = GENOUX(.33, { q: { m: deux(.27, .04, .16), c: [[-.4, -1, 0], [-.4, -1, 0]] } });
  Object.assign(G, {
    pompes_f: { v: 28, k: [[GENOUX(.56), .8], [GENOUX(.22), 1.1]] },
    serrees_f: { v: 28, k: [[GENOUX(.56, { z: .1, c: serre }), .9], [GENOUX(.23, { z: .1, c: serre }), 1.3]] },
    epaules_f: { v: 34, n: 2, k: alterne([[GENOUX(.56), .5], [GENOUX(.56, { q: { m: [[0, .04, -.2], [.04, .55, -.13]] } }), .6]]) },
    planche_f: { v: 24, tient: 1, k: [[CG, 1.6], [P(CG, { h: [CG.h[0], CG.h[1] + .012, 0] }), 1.6]] },
    ascenseur_f: { v: 26, n: 1, k: alterne([[CG, .7], [GENOUX(.42, { q: { m: [[.24, .04, -.16], [.02, .04, .24]] } }), .65], [GENOUX(.56), .65], [GENOUX(.42, { q: { m: [[.02, .04, -.24], [.27, .04, .16]] } }), .65]]) },
    sautes_f: { v: 28, k: [[SQUAT, 1], [P(DEBOUT, { h: [.05, 1.01, 0], m: deux(.12, 1.95, .2), p: deux(0, .17, .16), o: [-52, -52], c: [[0, 0, -1], [0, 0, 1]] }), .9], [LARGE, .4]] },
    jacks_f: { v: 72, k: alterne([[P(DEBOUT, { m: deux(.02, .9, .34), c: [[0, 0, -1], [0, 0, 1]] }), .5], [P(DEBOUT, { h: [0, .89, .12], m: deux(.02, 1.7, .4), p: [[0, .07, -.12], [0, .07, .42]], c: [[0, 0, -1], [0, 0, 1]] }), .55]]) },
    genoux_f: G.place, corde_f: G.place, talons_f: { v: 24, tient: 1, k: alterne([[TALON, .42], [P(DEBOUT, { m: deux(.06, .96, .24) }), .34]]) },
    burpees_f: { v: 26, k: [[DEBOUT, .6], [ACCROUPI, .7], [PLANCHE(.57, { mx: .32, cx: -.96 }), .6], [PLANCHE(.57, { mx: .32, cx: -.96 }), .3], [ACCROUPI, .6], [DEBOUT, .5]] },
    jambes_f: { v: 24, n: 2, k: alterne([[P(DOS_, { m: deux(.02, .05, .16), p: [[.42, .07, -.1], [.86, .15, .07]], o: [0, 40] }), 1.5], [P(DOS_, { m: deux(.02, .05, .16), p: [[.42, .07, -.1], [.1, .96, .07]], o: [0, 80] }), 1.1]]) },
    scarabee_f: { v: 26, n: 2, k: alterne([[P(DOS_, { p: deux(.43, .55, .1) }), .7], [P(DOS_, { p: [[.43, .55, -.1], [.84, .22, .1]], o: [0, 20] }), 1]]) },
    opposes_f: { v: 26, n: 2, k: alterne([[QUATRE, .7], [P(QUATRE, { p: [[-.85, .54, -.1], [-.43, .06, .1]], g: [[0, -1, 0], [1, -1, 0]], o: [-80, -84] }), 1]]) },
    squats_f: { v: 30, s: CHAISE, k: [[P(DEBOUT, { h: [-.02, .91, 0], p: deux(0, .07, .16) }), 1], [P(SQUAT, { h: [-.36, .55, 0] }), 1.3], [P(SQUAT, { h: [-.36, .55, 0], t: 22, n: -12 }), .4]] },
    cote_f: { v: 8, tient: 1, k: [0, .02].map(d => [{ h: [-.47, .32 + d, 0], u: [.95, .32, 0], f: [0, 0, 1], m: [[.02, .04, .27], [-.05, 1.12, .02]], p: [[-1.18, .07, -.3], [-1.2, .15, -.3]], g: [[-.6, -.5, .8], [-.6, .2, .8]], o: [0, 0], c: [[0, -1, -.4], [1, 0, 0]] }, 1.6]) }
  });

  /* ---- les gestes en plus de « Stay Cold » : la traction, la course, la marche, la nuit, la douche, les dips jambes tendues et la chaise moins basse. Placés dans la boîte des gestes par monde.cjs ---- */
  const FER = ['#D5DAEE', '#B4BCD9', '#98A1C4'], DRAP = ['#FFFFFF', '#E9E4F4', '#D3CBE6'], LIT = ['#FFB86B', '#F09A45', '#D67F2C'], BARRE = 2.16, traits = (g, e, c, l = 1) => { g.lineWidth = e * l; g.strokeStyle = c; g.lineCap = 'round' };
  const PENDU = (y, q = {}) => P(DEBOUT, { h: [-.03, y, 0], t: -3, n: -6, m: deux(.05, BARRE, .27), p: deux(-.24, y - .74, .08), g: [[1, -.2, 0], [1, -.2, 0]], o: [-58, -58], c: [[-.5, -1, -.5], [-.5, -1, .5]], ...q });
  /* un pas de course : l'appui, le passage, la poussée, l'envol */
  const PAS = [
    [P(DEBOUT, { h: [0, .865, 0], t: 11, m: [[-.24, .98, -.23], [.3, 1.16, .2]], p: [[.3, .1, -.08], [-.42, .44, .1]], o: [16, -70], c: [[-1, -.2, -.3], [-1, -.5, .2]], g: [[1, .1, 0], [1, -.3, 0]] }), .15],
    [P(DEBOUT, { h: [0, .862, 0], t: 12, m: [[.02, .98, -.25], [.1, 1.02, .25]], p: [[-.04, .07, -.06], [-.18, .5, .1]], o: [0, -60], c: [[-1, -.2, -.3], [-1, -.2, .3]], g: [[1, .1, 0], [1, .2, 0]] }), .13],
    [P(DEBOUT, { h: [0, .9, 0], t: 13, m: [[.31, 1.2, -.19], [-.26, 1, .24]], p: [[-.42, .19, -.07], [.2, .46, .1]], o: [-62, -8], c: [[-1, -.5, -.2], [-1, -.2, .3]], g: [[1, 0, 0], [1, .5, 0]] }), .14],
    [P(DEBOUT, { h: [0, .945, 0], t: 12, m: [[.27, 1.2, -.19], [-.25, 1, .24]], p: [[-.5, .42, -.08], [.38, .32, .09]], o: [-74, 12], c: [[-1, -.5, -.2], [-1, -.2, .3]], g: [[1, -.2, 0], [1, .3, 0]] }), .12]
  ];
  /* un pas de marche : le talon se pose, le corps passe au-dessus du pied, l'autre pied s'avance */
  const MARCHEUR = [
    [P(DEBOUT, { h: [0, .885, 0], t: 4, m: [[.2, .93, -.24], [-.2, .9, .24]], p: [[-.3, .13, -.08], [.31, .1, .09]], o: [-40, 18], c: [[-1, -.4, -.2], [-1, -.4, .2]], g: [[1, .1, 0], [1, .1, 0]] }), .3],
    [P(DEBOUT, { h: [0, .912, 0], t: 4, m: [[.05, .88, -.25], [-.04, .87, .25]], p: [[-.02, .2, -.08], [.02, .07, .09]], o: [-14, 0], c: [[-1, -.3, -.2], [-1, -.3, .2]], g: [[1, .3, 0], [1, .1, 0]] }), .28]
  ];
  const DIP = y => P(DEBOUT, { h: [y > .3 ? .08 : .1, y, 0], t: 4, m: deux(-.12, .48, .22), p: deux(.86, .1, .1), o: [38, 38], g: [[0, 1, 0], [0, 1, 0]], c: [[-1, .1, 0], [-1, .1, 0]] }), HAUTE = (y, n) => P(DEBOUT, { h: [0, y, 0], n, m: deux(.1, y - .02, .24), p: deux(.34, .07, .12), g: [[1, .4, 0], [1, .4, 0]] });
  const COUCHE = k => ({ h: [.02, .47, 0], t: -90, n: 8, b: k, m: [[.12, .62, -.09], [-.12, .64 + k, .08]], p: deux(.86, .46, .1), g: [[0, 1, 0], [0, 1, 0]], o: [60, 60], c: [[.2, .2, -1], [.2, .2, 1]] });
  const FROID = d => P(DEBOUT, { h: [d, .89, 0], t: 5, n: 8, m: [[.17, 1.27, .13], [.19, 1.21, -.13]], p: deux(0, .07, .09), g: [[1, .1, -.1], [1, .1, .1]], c: [[.2, -1, -.35], [.2, -1, .35]] });
  const PRES = (g, V, T, e) => boite(g, V, [.03, .09, 0, BARRE + .03, .74, .8], e * .8, FER), PORTIQUE = [[.03, .09, 0, BARRE + .03, -.8, -.74, FER], [.03, .09, BARRE - .03, BARRE + .03, -.8, .8, FER]];
  Object.assign(G, {
    tractions: { v: 32, s: PORTIQUE, fin: PRES, k: [[PENDU(1.12), 1.3], [PENDU(1.12), .3], [PENDU(1.6, { t: -8, n: -10 }), .95], [PENDU(1.6, { t: -8, n: -10 }), .25]] },
    tractions_f: { v: 32, s: [...PORTIQUE, [-.5, -.02, .4, .46, -.25, .25], [-.5, -.45, 0, .4, -.25, -.2], [-.5, -.45, 0, .4, .2, .25], [-.07, -.02, 0, .4, -.25, -.2], [-.07, -.02, 0, .4, .2, .25]], fin: PRES, k: [[PENDU(1.12, { h: [-.1, 1.13, 0], p: deux(-.24, .53, .1), o: [0, 0] }), 1.3], [PENDU(1.12, { h: [-.1, 1.13, 0], p: deux(-.24, .53, .1), o: [0, 0] }), .3], [PENDU(1.5, { h: [-.06, 1.42, 0], p: deux(-.22, .6, .1), o: [-40, -40], n: -8 }), .95], [PENDU(1.5, { h: [-.06, 1.42, 0], p: deux(-.22, .6, .1), o: [-40, -40], n: -8 }), .25]] },
    course: { v: 20, tient: 1, k: alterne(PAS) },
    course_f: { v: 20, tient: 1, k: alterne(PAS.map(([q, s]) => [q, s * 1.55])) },
    balade: { v: 22, tient: 1, k: alterne(MARCHEUR) },
    dips_t: { v: 24, s: CHAISE, k: [[DIP(.44), .9], [DIP(.22), 1.2]] },
    chaise_f: { v: 26, tient: 1, s: mur(-.19, 1.6), k: [[HAUTE(.74, 0), 1.6], [HAUTE(.73, -4), 1.6]] },
    sommeil: { v: 24, tient: 1, s: [[-1.02, 1.12, .08, .26, -.46, .46, LIT], [-1, 1.1, .26, .38, -.44, .44, DRAP], [-.98, -.5, .38, .47, -.34, .34, ['#C9B8FF', '#AD98EE', '#957FDC']], [-1.1, -1.02, 0, .86, -.48, .48, LIT]], k: [[COUCHE(0), 1.9], [COUCHE(.02), 1.9]],
      fin(g, V, T, e) { /* la couette suit la respiration, trois « z » montent */
        const r = .02 * (.5 - .5 * cos(T / 3.8 * 2 * PI)), haut = [[-.2, .66 + r], [.2, .68 + r], [.62, .63], [1.08, .58]], a = haut.map(([x, y]) => V([x, y, .3])), d = haut.map(([x, y]) => V([x, y, -.36])), c = haut.map(([x]) => V([x, .3, .47]));
        const forme = l => { g.beginPath(); l.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath() }; g.lineJoin = 'round'; forme([...d, ...[...a].reverse()]); g.fillStyle = '#7CC7F2'; g.fill(); traits(g, e, ENCRE, .8); g.stroke(); forme([...a, ...[...c].reverse()]); g.fillStyle = '#4FA6DB'; g.fill(); g.stroke();
        const b = [a[0], V([-.06, .67 + r, .3]), V([-.06, .3, .47]), c[0]], b2 = [d[0], V([-.06, .67 + r, -.36]), V([-.06, .67 + r, .3]), a[0]]; g.fillStyle = '#FFF9EA'; forme(b2); g.fill(); g.stroke(); forme(b); g.fill(); g.stroke();
        for (let i = 0; i < 3; i++) { const k = (T / 3.8 + i / 3) % 1, z = V([-.52 + k * .66, .98 + k * .78, 0]), t = .04 + k * .06; g.globalAlpha = k < .15 ? k / .15 : k > .75 ? (1 - k) / .25 : 1; g.beginPath(); g.moveTo(z[0] - t, z[1] - t); g.lineTo(z[0] + t, z[1] - t); g.lineTo(z[0] - t, z[1] + t); g.lineTo(z[0] + t, z[1] + t); traits(g, e, ENCRE, 1.3); g.stroke() } g.globalAlpha = 1 } },
    douche: { v: 34, tient: 1, s: [[-.44, -.38, 0, 2.22, -.06, 0, FER], [-.44, .12, 2.16, 2.22, -.06, 0, FER], [-.14, .2, 2.06, 2.15, -.2, .14, FER]], k: [[FROID(-.012), .16], [FROID(.012), .16]],
      fin(g, V, T, e) { /* l’eau tombe devant et derrière, quelques gouttes rebondissent sur le sol */
        for (let i = 0; i < 20; i++) { const x = -.13 + (i % 4) * .11, z = -.19 + Math.floor(i / 4) * .095, k = (T * 1.4 + (i * 7 % 20) / 20) % 1, y = 2.02 - k * 1.9, a = V([x, y, z]), b = V([x, max(.04, y - .24), z]); if (y > 1.1 + .5 * (i % 2) || i % 3 === 0) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); traits(g, e, ENCRE, 2.5); g.stroke(); traits(g, e, '#BFE6FF', 1.35); g.stroke() } }
        for (let i = 0; i < 4; i++) { const k = (T * 1.7 + i / 4) % 1, s = i % 2 ? 1 : -1, p = V([.04 + s * (.2 + k * .2), .05 + sin(k * PI) * .14, .2 - i * .12]); g.beginPath(); g.arc(p[0], p[1], .032 * (1 - k * .5), 0, 7); g.fillStyle = '#BFE6FF'; g.fill(); traits(g, e, ENCRE, .6); g.stroke() } } }
  });

  /* ---- d'une pose à l'autre ---- */
  function entre(a, b, k) { const f = (x, y) => Array.isArray(x) || Array.isArray(y) ? (x || y).map((_, i) => f((x || y)[i], (y || x)[i])) : (x || 0) + ((y || 0) - (x || 0)) * k, r = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { let x = a[n], y = b[n]; if (n === 'c' || n === 'g') { const d = n === 'c' ? [[-1, -.2, -.4], [-1, -.2, .4]] : null; if (!x && !y) continue; x = x || d || y; y = y || d || x } r[n] = f(x, y) } return r }
  const duree = g => g.k.reduce((s, k) => s + k[1], 0), doux = k => k * k * (3 - 2 * k);
  function pose(g, T) { const D = duree(g); let u = ((T % D) + D) % D; for (let i = 0; i < g.k.length; i++) { const d = g.k[(i + 1) % g.k.length][1]; if (u <= d || i === g.k.length - 1) { const k = min(1, u / d); return entre(g.k[i][0], g.k[(i + 1) % g.k.length][0], g.lisse ? k : doux(k)) } u -= d } }

  /* ---- le squelette d'une pose ---- */
  function squelette(q) {
    let u, f; if (q.u) { u = norme(q.u); f = norme(q.f) } else { const t = (q.t || 0) * RD; u = [sin(t), cos(t), 0]; f = [cos(t), -sin(t), 0] }
    let d = croix(f, u); if (q.a) { const a = q.a * RD, u2 = add(u.map(v => v * cos(a)), d, sin(a)); u = norme(u2); d = croix(f, u) }
    let de = d; if (q.y) { const a = q.y * RD; de = norme(add(d.map(v => v * cos(a)), f, sin(a))) } const fe = croix(u, de);
    const H = q.h, E = add(H, u, DOS), M = add(add(H, u, DOS * .5), fe, -(q.b || 0) * 1.4), hs = [add(H, d, -HAN), add(H, d, HAN)], es = [add(E, de, -EPA), add(E, de, EPA)], n = (q.n || 0) * RD, hu = norme(add(u.map(v => v * cos(n)), fe, sin(n))), hf = norme(add(fe.map(v => v * cos(n)), u, -sin(n)));
    const C = q.c || [[-1, -.2, -.4], [-1, -.2, .4]], K = q.g || [f, f], br = [0, 1].map(i => { const [c, m] = plie(es[i], q.m[i], BRAS, AVANT, C[i]); return [es[i], c, m] }), ja = [0, 1].map(i => { const [c, p] = plie(hs[i], q.p[i], CUISSE, TIBIA, K[i]), o = ((q.o || [0, 0])[i] || 0) * RD; const av = q.u ? norme([0, 0, 1]) : [cos(o), sin(o), 0]; return [hs[i], c, p, add(p, q.u ? av : av, .15)] });
    return { H, E, M, u, f: fe, d, hs, es, br, ja, cou: add(E, u, .05), tete: add(add(E, hu, .22), hf, .02), hu, hf, hd: croix(hf, hu) } }

  /* ---- le dessin : chaque membre est un ruban arrondi, cerné d'encre, du plus loin au plus près ---- */
  const ENCRE = '#2B1660', T0 = { peau: '#F2B48C', peau2: '#D9936C', haut: '#3CCFC3', haut2: '#25A69C', bas: '#4B3BA6', bas2: '#382B85', chaussure: '#FFF9EA', chaussure2: '#D9CFE8', cheveux: '#3A2230' };
  function ruban(g, a, b, ra, rb) { const x = b[0] - a[0], y = b[1] - a[1], l = hypot(x, y), an = Math.atan2(y, x); if (l < Math.abs(ra - rb) + .01) { const [c, r] = ra > rb ? [a, ra] : [b, rb]; g.moveTo(c[0] + r, c[1]); g.arc(c[0], c[1], r, 0, 7); return } const p = Math.acos(max(-1, min(1, (ra - rb) / l))); g.moveTo(a[0] + cos(an + p) * ra, a[1] + sin(an + p) * ra); g.arc(a[0], a[1], ra, an + p, an - p + 2 * PI); g.arc(b[0], b[1], rb, an - p, an + p); g.closePath() }
  function vue(v) { const a = v * RD, e = 11 * RD, ca = cos(a), sa = sin(a), ce = cos(e), se = sin(e); return p => { const z = p[2] * ca + p[0] * sa; return [p[0] * ca - p[2] * sa, -(p[1] * ce - z * se), z * ce + p[1] * se] } }
  const coins = b => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2 & 1)]]);
  /* la place qu'il faut pour toute la boucle : la silhouette garde la même taille du début à la fin */
  function cadre(g, v) { const V = vue(v); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const met = (p, r) => { const q = V(p); x0 = min(x0, q[0] - r); x1 = max(x1, q[0] + r); y0 = min(y0, q[1] - r); y1 = max(y1, q[1] + r) }, D = duree(g); for (let i = 0; i < 24; i++) { const s = squelette(pose(g, D * i / 24)); met(s.tete, .15); s.br.forEach(b => b.forEach(p => met(p, .07))); s.ja.forEach(b => b.forEach(p => met(p, .07))) } for (const b of g.s || []) coins(b).forEach(p => met(p, .03)); met([(x0 + x1) / 2, 0, .3], .02); return { x0, x1, y0, y1 } }
  function boite(g, V, b, e, coul) { const c = coins(b).map(V), F = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5], [2, 3, 7, 6]], t = [coul[1], coul[1], coul[1], coul[2], coul[0]]; F.map((f, i) => [f, i, f.reduce((s, k) => s + c[k][2], 0)]).sort((a, z) => a[2] - z[2]).slice(2).forEach(([f, i]) => { g.beginPath(); f.forEach((k, j) => g[j ? 'lineTo' : 'moveTo'](c[k][0], c[k][1])); g.closePath(); g.fillStyle = t[i]; g.fill(); g.lineWidth = e; g.strokeStyle = ENCRE; g.stroke() }) }

  function dessine(cv, id, T, o = {}) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, ge = G[id] || G.souffle, v = o.v === undefined ? ge.v : o.v, V = vue(v), c = ge['_' + v] || (ge['_' + v] = cadre(ge, v)), marge = o.marge === undefined ? .06 : o.marge, k = min(W * (1 - 2 * marge) / (c.x1 - c.x0), H * (1 - 2 * marge) / (c.y1 - c.y0), (o.max || 1) * H / 1.3), S = squelette(o.pose || (o.miroir ? miroir(pose(ge, T)) : pose(ge, T))), t = Object.assign({}, T0, o.t), e = max(1.4 / k, .021);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, W / 2 - (c.x0 + c.x1) / 2 * k, H * (1 - marge) - c.y1 * k); g.lineJoin = 'round'; g.lineCap = 'round';
    /* l'ombre au sol, puis le décor */
    const pts = [S.H, S.E, ...S.br.map(b => b[2]), ...S.ja.map(b => b[2])], xs = pts.map(p => V([p[0], 0, p[2]])[0]), mx = (min(...xs) + max(...xs)) / 2, l = (max(...xs) - min(...xs)) / 2 + .16, bas = min(...S.ja.map(b => b[2][1]), ...S.br.map(b => b[2][1])); g.fillStyle = 'rgba(43,22,96,' + (.2 - min(.1, bas * .3)) + ')'; g.beginPath(); g.ellipse(mx, V([0, 0, 0])[1] + .02, l, .1, 0, 0, 7); g.fill();
    for (const b of ge.s || []) boite(g, V, b, e * .8, b[6] || (b[3] > 1 ? ['#FFF1C9', '#F6DE9E', '#EBCB7E'] : ['#FFD98A', '#F0B95A', '#D99A3E']));
    const p2 = a => a.map(V), B = p2(S.br[0]), B2 = p2(S.br[1]), J = p2(S.ja[0]), J2 = p2(S.ja[1]), [h1, h2] = p2(S.hs), [e1, e2] = p2(S.es), M = V(S.M), cou = V(S.cou), tt = V(S.tete), hf = moins(V(add(S.tete, S.hf)), tt), hu = moins(V(add(S.tete, S.hu)), tt), z = a => a.reduce((s, p) => s + p[2], 0) / a.length;
    const bloc = L => { g.strokeStyle = ENCRE; g.lineWidth = e * 2; for (const [f] of L) { g.beginPath(); f(); g.stroke() } for (const [f, q] of L) { g.beginPath(); f(); g.fillStyle = q; g.fill() } }, R = (a, b, ra, rb) => () => ruban(g, a, b, ra, rb), mi = (a, b, x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x];
    const bras = (b, loin) => { const s = loin ? 2 : '', m = mi(b[1], b[2], 1.12); bloc([[R(b[0], b[1], .056, .044), t['peau' + s]], [R(b[1], b[2], .044, .034), t['peau' + s]], [R(b[2], m, .044, .04), t['peau' + s]], [R(b[0], mi(b[0], b[1], .42), .064, .06), t['haut' + s]]]) };
    const jambe = (j, loin) => { const s = loin ? 2 : ''; bloc([[R(mi(j[1], j[2], 0), j[2], .058, .042), t['peau' + s]], [R(j[0], j[1], .088, .062), t['bas' + s]], [R(j[2], j[3], .05, .038), t['chaussure' + s]]]) };
    const buste = () => bloc([[() => { ruban(g, h1, h2, .088, .088) }, t.bas], [() => { ruban(g, mi(h1, h2, .5), M, .1, .112) }, t.haut], [() => { ruban(g, M, mi(e1, e2, .5), .112, .1) }, t.haut], [() => { ruban(g, e1, e2, .066, .066) }, t.haut], [() => { ruban(g, mi(h1, M, .55), e1, .07, .066) }, t.haut], [() => { ruban(g, mi(h2, M, .55), e2, .07, .066) }, t.haut]]);
    const tete = () => { const r = .112, ce = [tt[0], tt[1]], pro = hf[2]; bloc([[R(mi(cou, tt, -.2), mi(cou, tt, .5), .046, .044), t.peau2], [R(ce, ce, r, r), t.peau], [() => { g.moveTo(ce[0] + hf[0] * r + .022, ce[1] + hf[1] * r + .01); g.arc(ce[0] + hf[0] * r * 1.02 - hu[0] * .012, ce[1] + hf[1] * r * 1.02 - hu[1] * .012, .02, 0, 7) }, t.peau]]);
      /* les cheveux : une calotte derrière le visage, une mèche devant quand on la voit de face ; l'oreille du côté qu'on voit */
      const pose2 = (a, b) => [ce[0] + hf[0] * a + hu[0] * b, ce[1] + hf[1] * a + hu[1] * b], dos = pro < -.2;
      g.save(); g.beginPath(); g.arc(ce[0], ce[1], r, 0, 7); g.clip(); g.fillStyle = t.cheveux; g.fillRect(ce[0] - r, ce[1] - r, r * 2, r * 2); if (!dos) { const c1 = pose2(.05, -.045 - max(0, pro) * .012); g.fillStyle = t.peau; g.beginPath(); g.arc(c1[0], c1[1], r * .86, 0, 7); g.fill() } g.restore();
      if (!dos && pro < .82) { const o1 = pose2(-.046, -.03); g.beginPath(); g.arc(o1[0], o1[1], .025, 0, 7); g.fillStyle = t.peau; g.fill(); g.lineWidth = e * .7; g.strokeStyle = ENCRE; g.stroke() }
      g.beginPath(); g.arc(ce[0], ce[1], r + e / 2, 0, 7); g.lineWidth = e; g.strokeStyle = ENCRE; if (dos || pro > .82) g.stroke() };
    const zb = z([h1, h2, e1, e2]), L = [[z(B) + (z(B) > zb ? .06 : -.06), () => bras(B, z(B) < zb)], [z(B2) + (z(B2) > zb ? .06 : -.06), () => bras(B2, z(B2) < zb)], [z(J.slice(0, 3)), () => jambe(J, z(J) < z(J2) - .02)], [z(J2.slice(0, 3)), () => jambe(J2, z(J2) < z(J) - .02)], [zb, buste], [tt[2] + .01, tete]]; L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); if (ge.fin) ge.fin(g, V, T, e); return S }

  /* ---- une silhouette vivante dans un canvas : fait(id), rythme r (1 normal), pause ; compte les répétitions ---- */
  function modele(cv, id, o = {}) {
    let cote = false, raf = 0, T = 0, av = performance.now(), ge = G[id] || G.souffle, vit = o.vite || 1, stop = false, n = 0, v = ge.v, dv = 0, sig = ''; const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const taille = () => { const r = cv.getBoundingClientRect(), d = min(devicePixelRatio || 1, 2) * (window.FAIBLE ? .75 : 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; sig = '' } return w };
    const image = t => { raf = requestAnimationFrame(image); if (document.hidden) { av = t; return } const dt = max(0, min(.05, (t - av) / 1000)); av = t; if (!stop) T += dt * vit; const tour = Math.floor(T / duree(ge)); if (tour !== n) { n = tour } if (!taille()) return; const D = duree(ge), P = calme ? Math.floor(T / D * 2) * D / 2 : T /* sans animation : une pose, puis l'autre, au bon rythme */, s = P.toFixed(3) + v.toFixed(1) + cote; if (s === sig) return; sig = s; dessine(cv, id, P, { v, max: o.max, marge: o.marge, miroir: cote }) };
    /* on peut la faire tourner du doigt pour voir le mouvement de face ou de dos */
    if (o.tourne) { let x = null; cv.style.touchAction = 'pan-y'; cv.addEventListener('pointerdown', e => { x = e.clientX; cv.setPointerCapture(e.pointerId) }); cv.addEventListener('pointermove', e => { if (x === null) return; dv = (e.clientX - x) * .6; x = e.clientX; v = max(-20, min(170, v - dv)); const c = ge; if (!c['_' + v]) c['_' + v] = c['_' + ge.v] || cadre(ge, ge.v) }); cv.addEventListener('pointerup', () => { x = null }) }
    raf = requestAnimationFrame(image);
    return { fait(x, vite) { cote = false; id = G[x] ? x : 'souffle'; ge = G[id]; T = 0; n = 0; v = ge.v; vit = vite || 1; sig = '' }, vite(k) { vit = k }, pause(p) { stop = p }, cote(c) { cote = c }, reps: () => Math.floor(T / duree(ge) * (ge.n || 1)), fraction: () => T / duree(ge) * (ge.n || 1), stop() { cancelAnimationFrame(raf) } } }
  /* le rythme naturel : combien de secondes pour une répétition */
  const parRep = id => G[id] ? duree(G[id]) / (G[id].n || 1) : 0;
  return { G, modele, dessine, parRep, duree, tient: id => !!(G[id] || {}).tient };
})();

return { PERSOS, persoSur, persoImg, persoHumeur, persoSVG, tenue, teintDe, BILLES, billeDe, motif, lumiere, tampon, peintBille, creeBocal, rayonBille, billeHTML, peintBilles, GESTE, COULEURS_PERSO: COULEURS, mascotte: (...a) => window.vieMascotte(...a) };
})();
