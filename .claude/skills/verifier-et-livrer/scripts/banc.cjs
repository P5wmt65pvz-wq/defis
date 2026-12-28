#!/usr/bin/env node
/* banc.cjs : le seul outil de captures et de contrôles, pour tous les sites.
   Il sert le dossier, ouvre chaque écran à plusieurs tailles, de jour et de nuit, mesure ce qui cloche, et range les images sur des planches :
   on regarde une planche au lieu de trente captures. Pour un nouveau site, on écrit un fichier de réglages, jamais un nouveau programme.

   node banc.cjs <dossier du site ou adresse> [options]
     --reglages=fichier.json   par défaut : tests/banc.json ou banc.json dans le dossier du site
     --tailles=safari,petit    parmi : petit se safari telephone tablette ordinateur, ou 412x915
     --lumiere=jour            par défaut : jour,nuit
     --seul=mot,autre          seulement les écrans dont le nom contient un de ces mots (le chemin pour y arriver est quand même suivi)
     --sortie=dossier          par défaut : un dossier neuf dans le dossier temporaire
     --avant=dossier           compare avec un passage précédent et ne montre que les écrans qui ont changé
     --plein                   ajoute les pages entières
     --fluide                  mesure la vitesse (processeur ralenti quatre fois) au lieu de photographier
     --anime                   laisse les animations se jouer et cherche, pendant qu'elles jouent, les textes qui passent l'un sur l'autre
     --images                  captures sans contrôles
     --net                     captures deux fois plus fines, sans contrôles : une planche à montrer à quelqu'un
     --film=mot                l'animation qui mène à cet écran, image par image, sur une planche (--duree=2000, en millisecondes)

   Le fichier de réglages (tout est facultatif) :
   { "bouton": ".fort",                 le gros bouton de l'écran : il doit se voir sans défiler
     "couches": ["#plein"],             ce qui recouvre la page sans être un <dialog>
     "sauf": [".decor"],                ce qu'on ne contrôle pas
     "passe": ["api/rappel"],          messages à taire (dire pourquoi dans les notes du site)
     "date": "2026-12-27T10:00:00",     arrête l'horloge du site
     "donnees": { "cle.v1": {} },       la mémoire du site au départ
     "ferme": "ferme()",                du code lancé avant chaque geste, pour refermer la feuille d'avant
     "tailles": [...], "lumieres": [...],
     "parcours": [ étapes… ]  ou, s'il y en a plusieurs :
     "parcours": { "première visite": [ { "ecran": "arrivée" }, { "clic": "[data-a=commence]", "ecran": "question 1" } ],
                   "au milieu": { "donnees": {...}, "etapes": [ ... ] },
                   "les feuilles": { "donnees": "au milieu", "etapes": [ ... ] } } }   (la même mémoire que l'autre)
   Le robot pressé, quand le site a un chemin à suivre : il ne touche que ce qui est évident (il remplit les champs obligatoires, choisit une réponse, appuie sur le gros bouton),
   photographie chaque écran, et doit arriver au bout. S'il s'arrête en route, une vraie personne s'arrêterait aussi. Aucune étape à écrire :
     "robot": { "fin": ".carte.ok",       ce qui se voit quand le chemin est terminé
                "choix": ".option",        les réponses qu'on peut toucher
                "rangs": [0, 1, -1],       trois visites : la première réponse à chaque question, la deuxième, la dernière
                "remplis": { "[name=heure]": "12 h 30" },  sinon il met l'exemple du champ
                "pages": ["#liste"] }      les pages à ouvrir ensuite ; par défaut, tous les liens du menu
   Une étape fait une ou plusieurs de ces choses, dans cet ordre, puis photographie si elle a un "ecran" :
     va, donnees, fait (du code), geste ("ajoute" ou ["semaine", {"w": 1}] : ce que ferait un bouton data-a, sans aller le chercher), clic, tient, remplis {champ: valeur}, choisis {liste: valeur}, touche, attends (sélecteur ou millisecondes), bas
   et peut porter "bouton": false, "plein": true, "passe": ["début du message"] pour cet écran seulement.
   Pour écrire les étapes sans tâtonner : textes.txt donne, écran par écran, ce qui se lit et ce qui se touche (avec son sélecteur). */
const fs = require('fs'), path = require('path'), os = require('os'), { createHash } = require('crypto');
const { sert, lance, telephone } = require('./telephone.cjs');

const TAILLES = { petit: [320, 568], se: [375, 553], safari: [390, 664], telephone: [390, 844], tablette: [820, 1180], ordinateur: [1280, 800] };
const arg = process.argv.slice(2), cible = arg.find(a => !a.startsWith('--'));
const opt = Object.fromEntries(arg.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)] }));
if (!cible || opt.aide) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^.*\n\/\* ?/, '')); process.exit(cible ? 0 : 2) }
if (!/^https?:/.test(cible) && !fs.existsSync(path.join(cible, 'index.html'))) { console.error('Pas de index.html dans ' + path.resolve(cible)); process.exit(2) }
const enLigne = /^https?:/.test(cible), liste = v => String(v).split(',').map(x => x.trim()).filter(Boolean);
const net = opt.net ? 2 : 1, seul = opt.seul ? liste(opt.seul) : [''], voulu = nom => seul.some(m => nom.includes(m)); if (opt.net) opt.images = true;
const R = (() => {
  const essais = opt.reglages ? [opt.reglages] : enLigne ? [] : [path.join(cible, 'tests/banc.json'), path.join(cible, 'banc.json')], f = essais.find(x => fs.existsSync(x));
  if (opt.reglages && !f) { console.error('Réglages introuvables : ' + opt.reglages); process.exit(2) }
  return f ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
})();
const ROBOT = R.robot && { fin: '', choix: '.option', rangs: [0], max: 80, ...(R.robot === true ? {} : R.robot) };
const PARCOURS = [...(ROBOT ? ROBOT.rangs.map((rang, i) => ({ nom: i ? 'robot ' + (i + 1) : 'robot', rang, robot: true, etapes: [] })) : []), ...Object.entries(Array.isArray(R.parcours) ? { visite: R.parcours } : R.parcours || (ROBOT ? {} : { page: [{ ecran: 'accueil' }] })).map(([nom, x]) => ({ nom, ...(Array.isArray(x) ? { etapes: x } : x) }))];
for (const P of PARCOURS) if (typeof P.donnees === 'string') { const Q = PARCOURS.find(q => q.nom === P.donnees); if (!Q) { console.error('Pas de parcours nommé ' + P.donnees); process.exit(2) } P.donnees = Q.donnees }
const taille = t => TAILLES[t] || (/^\d+x\d+$/.test(t) ? t.split('x').map(Number) : (console.error('Taille inconnue : ' + t), process.exit(2)));
const LES_TAILLES = opt.tailles ? liste(opt.tailles) : opt.fluide ? ['safari'] : R.tailles || ['petit', 'safari', 'tablette', 'ordinateur'], LUM = opt.lumiere ? liste(opt.lumiere) : opt.fluide ? ['jour'] : R.lumieres || ['jour', 'nuit'];
const sortie = path.resolve(opt.sortie || fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'banc-'))); fs.mkdirSync(sortie, { recursive: true });
const fichier = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ecran';

/* ---------- ce qui se passe dans la page ---------- */
function DANS_LA_PAGE(R) {
  const tous = (s, d = document) => [...d.querySelectorAll(s)], css = (e, q) => getComputedStyle(e, q);
  const SAUF = ['script', 'style', 'noscript', 'template', '[hidden]', ...(R.sauf || [])].join(','), hors = e => !!e.closest(SAUF);
  const visible = e => { if (e.checkVisibility && !e.checkVisibility()) return false; /* dans un repli fermé, un texte a une place mais ne se voit pas */ for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const s = css(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false } return e.getClientRects().length > 0 };
  const court = t => (t || '').trim().replace(/\s+/g, ' ').slice(0, 34), classe = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const nom = e => { const t = court(e.getAttribute('aria-label') || e.textContent); return t ? '« ' + t + ' »' : classe(e) };
  /* un texte réduit à un point : il est là pour les lecteurs d'écran, on ne le juge pas à l'œil */
  const pourLecteur = e => { for (let x = e; x && x.nodeType === 1; x = x.parentElement) if (x.offsetWidth <= 2 && x.offsetHeight <= 2 && css(x).position === 'absolute') return true; return false };
  /* l'écran du dessus : une feuille ouverte, une couche, sinon la page */
  const racine = () => tous('dialog[open]').pop() || (R.couches || []).flatMap(s => tous(s)).filter(visible).pop() || document.body;
  const defileur = () => { const r = racine(); if (r === document.body) return document.scrollingElement; return [r, ...tous('*', r)].find(e => /auto|scroll/.test(css(e).overflowY) && e.scrollHeight > e.clientHeight + 4) || r };
  /* la boîte dessinée (fond ou contour) qui porte ce texte. Ce qui est posé exprès par-dessus, ce qui défile et ce qui est déjà coupé n'en a pas */
  const boite = (e, r) => { for (let x = e; x && x !== r && x !== document.body; x = x.parentElement) { const s = css(x), a = (s.backgroundColor.match(/[\d.]+/g) || []).map(Number); if (x.ownerSVGElement || x.tagName === 'svg' || s.overflowX !== 'visible') return; if (a.length && (a.length < 4 || a[3] > .1) || s.backgroundImage !== 'none' || parseFloat(s.borderLeftWidth) && parseFloat(s.borderRightWidth)) return x; if (/absolute|fixed/.test(s.position)) return } };
  const bande = (e, r) => { for (let x = e.parentElement; x && x !== r; x = x.parentElement) if (/auto|scroll/.test(css(x).overflowX) && x.scrollWidth > x.clientWidth + 1) return x };
  const replie = e => { const d = e.closest('details:not([open])'); return !!d && !e.closest('summary') && visible(d) };
  function* textes(replis) {
    const w = document.createTreeWalker(racine(), NodeFilter.SHOW_TEXT); let n;
    while (n = w.nextNode()) { if (!/\S/.test(n.data)) continue; const e = n.parentElement; if (hors(e) || !visible(e) && !(replis && replie(e)) || pourLecteur(e)) continue; const g = document.createRange(); g.selectNodeContents(n); const L = [...g.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (L.length && L.some(r => r.right > 0)) yield [e, L, n] } /* rangé à gauche hors de l'écran : c'est voulu, pour les lecteurs d'écran */
  }
  const nomme = e => {
    const id = e.getAttribute('aria-labelledby'); if (id && id.split(/\s+/).some(i => document.getElementById(i)?.textContent.trim())) return true;
    if (e.getAttribute('aria-label')?.trim() || e.getAttribute('title')?.trim()) return true;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) return e.type === 'hidden' || !!(e.labels && [...e.labels].some(l => l.textContent.trim())) || /^(submit|button)$/.test(e.type) && !!e.value;
    return !!e.textContent.trim() || tous('img[alt],svg[aria-label],svg title', e).some(i => (i.getAttribute('alt') || i.getAttribute('aria-label') || i.textContent).trim());
  };
  /* la chose fixe (barre du bas, personnage dans un coin) qui porte cet élément, s'il y en a une */
  const couche = e => { for (let z = e; z && z.nodeType === 1; z = z.parentElement) if (/fixed|sticky/.test(css(z).position)) return z };
  window.BANC = {
    defilement: () => { const d = defileur(); return { haut: d.scrollHeight, fenetre: d === document.scrollingElement ? innerHeight : d.clientHeight, y: d.scrollTop } },
    defileA: y => { defileur().scrollTo({ top: y, behavior: 'instant' }) },
    /* plus rien ne bouge dans la page depuis 120 ms : une feuille qui s'ouvre un instant après le clic est bien ouverte */
    calme: () => new Promise(f => { let t = setTimeout(fin, 120), m = setTimeout(fin, 1500); const o = new MutationObserver(() => { clearTimeout(t); t = setTimeout(fin, 120) }); o.observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); function fin() { clearTimeout(t); clearTimeout(m); o.disconnect(); f() } }),
    /* les animations qui ont une fin sont finies, les polices et les images sont là */
    pose: () => Promise.race([new Promise(f => setTimeout(f, 2500)), Promise.all([document.fonts.ready, ...tous('img').filter(i => !i.complete && i.loading !== 'lazy').map(i => new Promise(f => { i.onload = i.onerror = f })), ...document.getAnimations().filter(a => { const t = a.effect?.getComputedTiming(); return t && isFinite(t.endTime) && t.endTime < 2500 }).map(a => a.finished.catch(() => { }))])]).then(() => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)))),
    /* ce qui se touche sur cet écran, avec un sélecteur à recopier dans les réglages */
    touches: () => tous('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=switch]', racine()).filter(e => !hors(e) && visible(e) && !e.disabled).map(e => { const d = Object.entries(e.dataset).slice(0, 3).map(([k, v]) => '[data-' + k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()) + '="' + v + '"]').join(''); return (e.id ? '#' + e.id : d || (e.name ? '[name="' + e.name + '"]' : e.getAttribute('href') ? 'a[href="' + e.getAttribute('href') + '"]' : 'text="' + court(e.textContent) + '"')) + '  ' + nom(e) }),
    /* ce qu'une personne pressée ferait ici, et rien d'autre */
    evident: ({ bouton, choix, fin, rang, remplis = {} }) => {
      const r = racine(), T = (s, d = r) => s ? tous(s, d).filter(e => visible(e) && !hors(e)) : [], pris = e => e.matches('[aria-pressed=true],[aria-checked=true],[aria-selected=true],:checked') || !!e.querySelector(':checked');
      const lu = document.activeElement, titre = (r.contains(lu) && lu.tabIndex < 0 && lu !== document.body && lu.textContent.length < 160 ? lu : T('h1,h2,h3')[0])?.textContent || document.title, champs = T('input,select,textarea'), cases = T(choix), gros = T(bouton).filter(e => !e.disabled)[0];
      const X = { titre: titre.trim().replace(/\s+/g, ' ').slice(0, 60), signe: [...textes()].map(([e, , n]) => n.data.trim()).join('|') + champs.map(e => e.value).join() + cases.map(pris).join(), fini: T(fin, document).length > 0, fait: '' };
      tous('[data-banc]').forEach(e => e.removeAttribute('data-banc')); const vise = (e, fait) => { e.setAttribute('data-banc', ''); X.fait = fait; return X };
      if (X.fini) return X; const vide = champs.find(e => e.required && !e.value);
      if (vide) { const voulu = Object.entries(remplis).find(([s]) => vide.matches(s)), j = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); X.valeur = vide.tagName === 'SELECT' ? vide.options[Math.min(1, vide.options.length - 1)].value : voulu ? voulu[1] : { date: j, time: '12:30', number: vide.min > 3 ? vide.min : '3', email: 'nom@exemple.fr', tel: '0600000000' }[vide.type] || vide.placeholder || 'Exemple'; return vise(vide, vide.tagName === 'SELECT' ? 'choisit' : 'remplit') }
      if (cases.length && !cases.some(pris)) return vise(cases.at(rang < 0 ? rang : Math.min(rang, cases.length - 1)), 'touche'); return gros ? vise(gros, 'touche') : X;
    },
    signe: () => [...textes()].map(([e, , n]) => n.data.trim()).join('|') + tous('input,select,textarea', racine()).map(e => e.value).join(),
    pages: () => tous('nav a[href^="#"],header a[href^="#"]').filter(e => visible(e) && !hors(e) && e.hash.length > 1 && !e.hasAttribute('aria-current')).map(e => e.hash),
    lignes: () => [...new Set([...textes(true)].map(([e]) => e))].map(e => (visible(e) ? '' : '(replié) ') + e.textContent.trim().replace(/\s+/g, ' ')),
    mesure: bouton => {
      const r0 = racine(), rate = [], voir = [], W = R.largeur || innerWidth, /* sur un téléphone, une page trop large agrandit innerWidth : on compare à la vraie largeur */ fr = /^fr/.test(document.documentElement.lang || 'fr'), dans = r0 !== document.body;
      /* la largeur : qui dépasse ? */
      const d = Math.max(innerWidth, document.documentElement.scrollWidth) - W;
      if (d > 0) { const q = tous('body *').filter(e => visible(e) && !bande(e, null) && e.getBoundingClientRect().right > W + 1).pop(); rate.push('déborde de ' + d + ' px sur le côté' + (q ? ', à cause de ' + classe(q) + ' ' + nom(q) : '')) }
      /* les textes : coupés, hors de l'écran, trop petits, mal tapés */
      const C = new Set, P = new Set, A = new Set;
      for (const [e, L, n] of textes()) {
        const b = bande(e, r0);
        if (b) { const q = b.getBoundingClientRect(); if (q.left < -1 || q.right > W + 1) C.add('bande hors de l’écran : ' + nom(e)) }
        else {
          let x = e; while (x && x !== r0 && !/hidden|clip/.test(css(x).overflowX + css(x).overflowY)) x = x.parentElement;
          const q = x && x !== r0 && x.getBoundingClientRect(); /* la boîte qui coupe ce texte, s'il y en a une */
          if (L.some(r => r.left < -1 || r.right > W + 1) && !(q && q.left >= -1 && q.right <= W + 1)) C.add('hors de l’écran : ' + nom(e));
          else if (q && L.some(r => r.right > q.right + 2 || r.left < q.left - 2 || (/hidden|clip/.test(css(x).overflowY) && r.top + r.height * .5 > q.bottom && q.height > 0))) C.add('texte coupé : ' + nom(e));
        }
        const t = parseFloat(css(e).fontSize), z = !b && boite(e, r0); if (z) { const q = z.getBoundingClientRect(); if (L.some(r => r.right > q.right + 2 || r.left < q.left - 2 || r.top < q.top - t * .4 || r.bottom > q.bottom + t * .4)) C.add('texte qui sort de sa boîte : ' + nom(e) + ' hors de ' + classe(z));
          else { const s = css(z), a = (s.backgroundColor.match(/[\d.]+/g) || []).map(Number), g = Math.min(...L.map(r => Math.min(r.left - q.left - parseFloat(s.borderLeftWidth), q.right - parseFloat(s.borderRightWidth) - r.right))); if (g < 1.5 && s.display !== 'inline' && q.width > 40 && (a.length && (a.length < 4 || a[3] > .1) || parseFloat(s.borderLeftWidth))) A.add('texte au ras de sa boîte : ' + nom(e) + ' dans ' + classe(z)) } }
        if (t < 12) P.add(nom(e) + ' ' + Math.round(t * 10) / 10 + ' px');
        if (L.length > 1) for (const w of n.data.matchAll(/[\p{L}\d]{4,}/gu)) { const g = document.createRange(); g.setStart(n, w.index); g.setEnd(n, w.index + w[0].length); const h = [...g.getClientRects()].filter(r => r.width > 1).map(r => r.top); if (h.length > 1 && Math.max(...h) - Math.min(...h) > t * .6) rate.push('mot coupé au milieu : « ' + w[0] + ' » dans ' + nom(e)) }
        const m = n.data.match(/undefined|\[object|\bNaN\b|Invalid Date|\{\w+\}|\$\{/); if (m) rate.push('texte cassé (' + m[0] + ') : ' + nom(e));
        if (/\p{Emoji_Presentation}/u.test(n.data)) A.add('emoji : ' + nom(e));
        if (fr) {
          if (/\p{L}'\p{L}/u.test(n.data)) A.add('apostrophe droite : ' + nom(e));
          for (const p of n.data.matchAll(/ ([?!:;»€%])/g)) { const g = document.createRange(); g.setStart(n, p.index + 1); g.setEnd(n, p.index + 2); const a = g.getBoundingClientRect(); g.setStart(n, Math.max(0, p.index - 1)); g.setEnd(n, Math.max(1, p.index)); const z = g.getBoundingClientRect(); if (a.height && z.height && a.top > z.top + z.height * .6) rate.push('« ' + p[1] + ' » seul en début de ligne (mettre une espace insécable) : ' + nom(e)) }
        }
      }
      rate.push(...C); if (P.size) voir.push('texte sous 12 px : ' + [...P].slice(0, 4).join(', ')); voir.push(...[...A].slice(0, 4));
      /* ce qui se touche : assez grand, et nommé pour qui n'y voit pas */
      const petits = new Set, muets = new Set;
      for (const e of tous('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=switch],[role=tab]', r0)) {
        if (hors(e)) continue; const z = e.matches('input') && (e.closest('label') || e.labels?.[0]) || e; if (!visible(z) || e.disabled) continue;
        if (!nomme(e) && !e.closest('[aria-hidden=true]')) muets.add(classe(e));
        if (e.tabIndex < 0 && !e.matches('input')) continue; const [r1, r2] = [z, e].map(x => x.getBoundingClientRect()), r = { width: Math.max(r1.width, r2.width), height: Math.max(r1.height, r2.height), right: r1.right }; if (r.width < 2 || r.height < 2 || r.right <= 0) continue;
        if (e.tagName === 'A' && css(e).display === 'inline' && e.parentElement.textContent.trim().length > e.textContent.trim().length + 3) continue; /* un lien dans une phrase */
        const plus = c => Math.max(0, ...['::before', '::after'].map(q => { const a = css(e, q); return a.content !== 'none' && a.position === 'absolute' ? -parseFloat(a[c]) || 0 : 0 }));
        const w = r.width + plus('left') + plus('right'), h = r.height + plus('top') + plus('bottom'); if (w < 40 || h < 40) petits.add(nom(e) + ' ' + Math.round(w) + '×' + Math.round(h));
      }
      /* l'exemple d'un champ : on l'y met un instant, pour voir s'il dépasse */
      for (const e of tous('input[placeholder]', r0)) if (visible(e) && !hors(e) && !e.value && !/^(number|date|time|month|week|color|range|file)$/.test(e.type)) { e.value = e.placeholder; const trop = e.scrollWidth - e.clientWidth; e.value = ''; if (trop > 1) rate.push('exemple coupé dans le champ (il manque ' + trop + ' px) : « ' + e.placeholder + ' »') }
      /* une date coupée ne se lit nulle part dans la page : on compare le champ à sa largeur naturelle, moins le vide que Chrome laisse avant le petit calendrier */
      for (const e of tous(['date', 'time', 'month', 'week', 'datetime-local'].map(t => 'input[type=' + t + ']').join(), r0)) if (visible(e) && !hors(e)) { const c = e.cloneNode(); c.removeAttribute('id'); c.style.cssText = 'position:absolute;visibility:hidden;width:max-content;min-width:0;max-width:none'; e.after(c); const trop = Math.round(c.offsetWidth - (e.type === 'time' ? 5 : 30) - e.offsetWidth); c.remove(); if (trop > 0) rate.push((e.type === 'time' ? 'heure' : 'date') + ' coupée dans son champ (il manque ' + trop + ' px) : ' + classe(e) + (e.labels?.[0] ? ' ' + nom(e.labels[0]) : '')) }
      if (petits.size && W < 900) voir.push('petit pour un doigt (viser 44) : ' + [...petits].slice(0, 5).join(', ')); if (muets.size) rate.push('sans nom pour un lecteur d’écran : ' + [...muets].slice(0, 5).join(', '));
      for (const i of tous('img', r0)) if (visible(i) && i.complete && !i.naturalWidth) rate.push('image absente : ' + i.getAttribute('src'));
      if (!dans && !tous('h1').some(visible)) voir.push('pas de titre h1'); if (dans && r0.tagName === 'DIALOG' && !r0.getAttribute('aria-label') && !r0.getAttribute('aria-labelledby')) voir.push('feuille sans nom (aria-labelledby)');
      /* le gros bouton : un seul, et visible sans défiler */
      if (bouton) {
        const L = tous(bouton, r0).filter(e => visible(e) && !hors(e)); if (L.length > 1) voir.push(L.length + ' gros boutons sur un écran : ' + L.slice(0, 3).map(nom).join(', '));
        if (L.length) { const b = L[0], r = b.getBoundingClientRect(), x = r.left + r.width / 2, vu = y => { const q = y >= 0 && y < innerHeight && document.elementFromPoint(x, y); return q && (q === b || b.contains(q)) }; for (const n of b.childNodes) if (W >= 375 && n.nodeType === 3 && /\S/.test(n.data)) { const g = document.createRange(); g.selectNodeContents(n); const h = [...g.getClientRects()].map(x => x.top); if (h.length && Math.max(...h) - Math.min(...h) > 10) voir.push('le bouton ' + nom(b) + ' tient sur deux lignes : trouver plus court') }
          if (![r.top + 3, r.top + r.height / 2, r.bottom - 3].every(vu)) rate.push('le bouton ' + nom(b) + ' ne se voit pas sans défiler (il finit à ' + Math.round(r.bottom) + ' px, l’écran en montre ' + innerHeight + ')');
          else { const g = document.createRange(); g.selectNodeContents(b); const cache = [...[.1, .25, .75, .9].map(k => [r.left + r.width * k, r.top + r.height / 2]), ...[...g.getClientRects()].filter(q => q.width > 8).flatMap(q => [.06, .35, .65, .94].flatMap(k => [.3, .8].map(j => [q.left + q.width * k, q.top + q.height * j])))].map(([x, y]) => document.elementFromPoint(x, y)).find(q => q && q !== b && !b.contains(q) && !q.contains(b)); if (cache) rate.push('le bouton ' + nom(b) + ' est en partie caché par ' + nom(cache)) } }
      }
      /* la page défile dans le vide */
      const s = defileur(); if (s.scrollHeight > s.clientHeight + 4) { const y0 = s.scrollTop; s.scrollTop = 1e6; const bas = Math.max(0, ...tous('*', r0).filter(e => !hors(e) && css(e).position !== 'fixed' && visible(e) && (e.matches('img,svg,canvas,button,input') || e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && /\S/.test(n.data)))).map(e => e.getBoundingClientRect().bottom)), v = Math.round(s.scrollHeight - s.scrollTop + (s === document.scrollingElement ? 0 : s.getBoundingClientRect().top) - bas); s.scrollTop = y0; if (v > 170) voir.push(v + ' px de vide en bas de page') }
      return { rate: [...new Set(rate)], voir: [...new Set(voir)] };
    },
    /* ce qui apparaît en défilant est posé tout de suite, comme sur la capture : sinon on mesure un texte déjà recouvert */
    pose: () => new Promise(fini => requestAnimationFrame(() => requestAnimationFrame(() => { for (const a of document.getAnimations()) { const f = a.effect?.getComputedTiming().endTime; if (typeof f === 'number' && isFinite(f)) try { a.finish() } catch { } } requestAnimationFrame(fini) }))),
    /* les gros titres qu'un dessin touche : on vérifie ensuite, pixel par pixel, qu'il n'en mange rien */
    titres: () => {
      const G = [], D = defileur(), reste = D.scrollHeight - D.scrollTop - (D === document.scrollingElement ? innerHeight : D.clientHeight); tous('[data-banc-t],[data-banc-c]').forEach(e => { e.removeAttribute('data-banc-t'); e.removeAttribute('data-banc-c') }); const mots = tous('body *').filter(e => { const s = css(e); return s.pointerEvents === 'none' && s.position === 'fixed' && visible(e) }).map(e => e.getBoundingClientRect()); /* un petit mot qui passe ne compte pas */
      for (const [e, L] of textes()) {
        const s = css(e); if (G.length > 2 || parseFloat(s.fontSize) < 28 || e.ownerSVGElement || e.dataset.bancT || /text/.test(s.webkitBackgroundClip)) continue;
        const g = Math.max(0, Math.min(...L.map(r => r.left))), h = Math.min(...L.map(r => r.top)), d = Math.min(innerWidth, Math.max(...L.map(r => r.right))), b = Math.max(...L.map(r => r.bottom)); if (h < 0 || b > innerHeight || d - g < 8 || mots.some(q => q.left < d && q.right > g && q.top < b && q.bottom > h)) continue;
        const C = tous('body *').filter(q => { if (q.contains(e) || e.contains(q) || hors(q)) return; const a = q.getBoundingClientRect(); if (!(a.left < d - 2 && a.right > g + 2 && a.top < b - 2 && a.bottom > h + 2) || !visible(q)) return; if (/^(IMG|CANVAS|VIDEO|svg)$/.test(q.tagName)) return true; const z = css(q), k = (z.backgroundColor.match(/[\d.]+/g) || []).map(Number); return z.backgroundImage !== 'none' || k.length && (k.length < 4 || k[3] > .3) });
        /* une barre fixe passe normalement devant la page : elle ne compte que si le titre ne peut pas en sortir en défilant */
        const F = C.filter(q => { const z = couche(q); if (!z || z.contains(e)) return true; const y = z.getBoundingClientRect().top; if (y < b - h || reste < b - y) return true; z.setAttribute('data-banc-c', '') });
        if (F.length) { e.setAttribute('data-banc-t', G.length); G.push({ n: nom(e), par: classe(F.at(-1)), clip: { x: g, y: h, width: d - g, height: b - h } }) }
      }
      return G;
    },
    /* deux textes peints l'un sur l'autre, quelle que soit leur couche : un message sur un titre, une bulle transparente sur un bouton, une barre sans fond. Rien n'est mis de côté, pas même « sauf ».
       Deux lignes se croisent, on regarde ce qu'il y a entre elles sous six points : si rien n'est plein, on lit les deux à la fois. */
    superpose: () => {
      const T = [], W = innerWidth, H = innerHeight, opa = e => { let o = 1; for (let z = e; z && z.nodeType === 1; z = z.parentElement) o *= +css(z).opacity; return o };
      const coupe = (e, r) => { let a = { l: r.left, t: r.top, r: r.right, b: r.bottom }; for (let z = e; z && z !== document.documentElement; z = z.parentElement) { const s = css(z); if (/hidden|auto|scroll|clip/.test(s.overflowX + s.overflowY) && s.display !== 'inline' && z !== document.body) { const q = z.getBoundingClientRect(); a = { l: Math.max(a.l, q.left), t: Math.max(a.t, q.top), r: Math.min(a.r, q.right), b: Math.min(a.b, q.bottom) } } if (s.position === 'fixed') break } a = { l: Math.max(a.l, 0), t: Math.max(a.t, 0), r: Math.min(a.r, W), b: Math.min(a.b, H) }; return a.r - a.l > 2 && a.b - a.t > 3 ? a : null };
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), modale = [...document.querySelectorAll('dialog[open]')].pop();
      for (let n; n = w.nextNode();) { if (!/\S/.test(n.data)) continue; const e = n.parentElement; if (e.closest('script,style,noscript,template') || modale && !modale.contains(e)) continue; const s = css(e); if (s.visibility !== 'visible' || parseFloat(s.fontSize) < 5) continue; const g = document.createRange(); g.selectNodeContents(n); let o = -1; for (const r of g.getClientRects()) { if (r.width < 3 || r.height < 5 || r.bottom < 0 || r.top > H) continue; if (o < 0) o = opa(e); if (o < .2) break; const h = r.height * .2, a = coupe(e, { left: r.left, right: r.right, top: r.top + h, bottom: r.bottom - h }); if (a) T.push({ e, n, a }) } }
      const X = []; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const p = T[i], q = T[j]; if (p.n === q.n) continue; const l = Math.max(p.a.l, q.a.l), r = Math.min(p.a.r, q.a.r), t = Math.max(p.a.t, q.a.t), b = Math.min(p.a.b, q.a.b); if (r - l >= 4 && b - t >= Math.min(p.a.b - p.a.t, q.a.b - q.a.t) * .22) X.push([p, q, l, t, r, b]) }
      if (!X.length) return [];
      const st = document.createElement('style'); st.textContent = '*{pointer-events:auto!important}'; document.head.append(st); const inertes = [...document.querySelectorAll('[inert]')]; for (const e of inertes) e.inert = false;
      const fond = s => { const a = (s.backgroundColor.match(/[\d.]+/g) || []).map(Number); return (a.length === 3 ? 1 : a.length > 3 ? a[3] : 0) > .82 || /url\(/.test(s.backgroundImage) || /gradient/.test(s.backgroundImage) && !/transparent|, 0\)/.test(s.backgroundImage) };
      const plein = z => opa(z) > .82 && (fond(css(z)) || /^(IMG|CANVAS|VIDEO)$/.test(z.tagName) || ['::before', '::after'].some(q => { const s = css(z, q); return s.content !== 'none' && s.position === 'absolute' && +s.opacity > .82 && fond(s) && parseFloat(s.width) >= z.clientWidth * .9 && parseFloat(s.height) >= z.clientHeight * .8 }));
      const dit = z => '« ' + z.n.data.trim().slice(0, 40) + ' »', R = [];
      for (const [p, q, l, t, r, b] of X) { let vus = 0, tot = 0; for (const i of [.15, .5, .85]) for (const j of [.3, .7]) { const E = document.elementsFromPoint(l + (r - l) * i, t + (b - t) * j), a = E.indexOf(p.e), c = E.indexOf(q.e); if (a < 0 || c < 0) continue; tot++; const [h, k] = a < c ? [a, c] : [c, a]; if (!E.slice(h, k).some(m => !m.contains(E[k]) && plein(m))) vus++ } if (vus && vus >= tot / 2) R.push('textes superposés : ' + dit(p) + ' et ' + dit(q)) }
      st.remove(); for (const e of inertes) e.inert = true; return [...new Set(R)];
    },
    /* les textes à l'écran et que rien ne cache, avec leur couleur : de quoi mesurer le contraste réel. Et ceux que quelque chose recouvre */
    ici: () => {
      const X = new Set, U = [], lies = (a, b) => a === b || a.contains(b) || b.contains(a);
      /* y a-t-il vraiment de l'encre à cet endroit ? Le vide d'un dessin ou d'une image détourée ne cache rien */
      const un = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
      const peint = (q, x, y) => { if (![...q.getClientRects()].some(r => x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 1 && y <= r.bottom + 1)) return false; /* une zone de touche agrandie par ::after */ let o = 1; for (let z = q; z && z.nodeType === 1; z = z.parentElement) o *= +css(z).opacity; if (o < .5) return false; if (q.ownerSVGElement || /^(CANVAS|VIDEO|INPUT|SELECT|TEXTAREA)$/.test(q.tagName)) return true;
        if (q.tagName === 'IMG') { const r = q.getBoundingClientRect(); try { un.clearRect(0, 0, 1, 1); un.drawImage(q, (x - r.left) / r.width * q.naturalWidth, (y - r.top) / r.height * q.naturalHeight, 1, 1, 0, 0, 1, 1); return un.getImageData(0, 0, 1, 1).data[3] > 100 } catch { return true } }
        const s = css(q), a = (s.backgroundColor.match(/[\d.]+/g) || []).map(Number); if (a.length && (a.length < 4 || a[3] > .3) || s.backgroundImage !== 'none') return true; return [...q.childNodes].some(n => { if (n.nodeType !== 3 || !/\S/.test(n.data)) return; const g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()].some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) }) };
      /* un petit mot qui passe devant, sans arrêter le doigt : ce qu'il cache un instant n'est pas un défaut */
      const T = [], voiles = [...tous('*').filter(e => { const s = css(e); return s.pointerEvents === 'none' && s.position === 'fixed' && visible(e) }), ...(R.sauf || []).flatMap(s => tous(s).flatMap(e => [e, ...tous('*', e)])).filter(visible)].map(e => [e, e.getBoundingClientRect()]);
      /* un titre qui laisse passer le doigt ne répond pas à elementFromPoint : on le rend touchable le temps de la mesure, sinon le décor d'en dessous a l'air de le recouvrir */
      const muets = [...textes()].filter(([e]) => css(e).pointerEvents === 'none' && !voiles.some(([v]) => v.contains(e)) /* sauf un petit mot en train de s'effacer */).map(([e]) => [e.style, e.style.getPropertyValue('pointer-events'), e.style.getPropertyPriority('pointer-events')]); for (const [s] of muets) s.setProperty('pointer-events', 'auto', 'important');
      /* une ligne qui a défilé hors de sa feuille ou de sa bande n'est pas à l'écran */
      /* une bande pleine posée sur la page par body::before ou ::after : elle ne répond pas à elementFromPoint, ce qu'elle cache n'est pas à l'écran */
      const bandes = ['::before', '::after'].map(q => css(document.body, q)).filter(s => s.content !== 'none' && s.position === 'fixed' && +s.opacity > .9 && (s.backgroundColor.match(/[\d.]+/g) || [])[3] !== '0').map(s => [parseFloat(s.top), innerHeight - parseFloat(s.bottom), +s.zIndex || 0]);
      const dedans = (e, r) => { if (bandes.some(([h, b]) => r.bottom > h - 1 && r.top < b + 1) && !lies(e, document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('nav,dialog,[role=dialog]') || document.createElement('i')) && !e.closest('nav,dialog,[role=dialog]')) return false; for (let z = e; z && z !== document.body && z !== document.documentElement; z = z.parentElement) if (css(z).overflowY !== 'visible' && css(z).display !== 'inline') { const q = z.getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < q.left - 1 || r.right > q.right + 1) return false } return true };
      for (const [e, L] of textes()) for (const r of L.slice(0, 3)) {
        if (!dedans(e, r)) continue;
        if (voiles.some(([v, q]) => !v.contains(e) && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top)) continue;
        const x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.top < 0 || r.bottom > innerHeight) continue;
        /* recouvert : un cinquième du texte ou plus, par une chose de la même couche (une barre fixe, elle, passe normalement par-dessus la page) */
        const sur = []; for (const i of [.04, .27, .5, .73, .96]) for (const j of [.3, .5, .7]) { const a = r.left + r.width * i, b = r.top + r.height * j, q = document.elementFromPoint(a, b); if (q && !lies(q, e) && !hors(q) && couche(q) === couche(e) && visible(q) && peint(q, a, b)) sur.push(q) } if (sur.length > 2) X.add('texte recouvert : ' + nom(e) + ' sous ' + nom(sur[0]));
        for (const [f, q] of U) if (!lies(f, e) && couche(f) === couche(e)) { const m = .22 /* le vide au-dessus et au-dessous des lettres */, l = Math.min(q.right, r.right) - Math.max(q.left, r.left), h = Math.min(q.bottom - q.height * m, r.bottom - r.height * m) - Math.max(q.top + q.height * m, r.top + r.height * m); if (l > 4 && h > Math.min(q.height, r.height) * .25) X.add('deux textes l’un sur l’autre : ' + nom(f) + ' et ' + nom(e)) } U.push([e, r]);
        if (e.closest(':disabled,[aria-disabled=true]')) continue;
        if (![[x, y], [r.left + 1, y], [r.right - 1, y], [x, r.top + 2], [x, r.bottom - 2]].every(([x, y]) => { const q = document.elementFromPoint(x, y); return q && (q === e || q.contains(e) || e.contains(q)) })) continue;
        const s = css(e); let o = 1; for (let z = e; z; z = z.parentElement) o *= +css(z).opacity;
        T.push({ x: r.left, y: r.top, w: r.width, h: r.height, c: e.ownerSVGElement ? s.fill : s.webkitTextFillColor || s.color, t: parseFloat(s.fontSize), g: +s.fontWeight >= 700, o, n: nom(e) });
      }
      for (const [s, v, i] of muets) s.setProperty('pointer-events', v, i); return [T, [...X]];
    }
  };
}

/* ---------- la page blanche qui lit les pixels ---------- */
const SANS_TEXTE = '*,*::before,*::after,::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important;transition:none!important;text-decoration-color:transparent!important}svg text{fill:transparent!important}';
const CONTRASTE = async ([png, T]) => {
  const b = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()), c = new OffscreenCanvas(b.width, b.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0);
  const u = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true }), rgba = k => { u.clearRect(0, 0, 1, 1); u.fillStyle = k; u.fillRect(0, 0, 1, 1); return [...u.getImageData(0, 0, 1, 1).data] };
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lum = q => .2126 * lin(q[0]) + .7152 * lin(q[1]) + .0722 * lin(q[2]), R = [];
  for (const t of T) {
    const x = Math.max(0, Math.round(t.x)), y = Math.max(0, Math.round(t.y)), w = Math.min(b.width - x, Math.round(t.w)), h = Math.min(b.height - y, Math.round(t.h)); if (w < 2 || h < 2) continue;
    const k = rgba(t.c); if (k[3] < 20) continue; const d = g.getImageData(x, y, w, h).data, P = []; for (let i = 0; i < d.length; i += 4 * Math.max(1, Math.floor(d.length / 3600))) P.push([d[i], d[i + 1], d[i + 2]]); P.sort((a, b) => lum(a) - lum(b));
    const f = P[P.length >> 1], a = k[3] / 255 * t.o, m = [0, 1, 2].map(i => k[i] * a + f[i] * (1 - a)), l1 = lum(m), l2 = lum(f), r = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05), min = t.t >= 24 || t.t >= 18.5 && t.g ? 3 : 4.5;
    if (r < min - .03) R.push('se lit mal, contraste ' + r.toFixed(1) + ' au lieu de ' + min + ' : ' + t.n);
  }
  return [...new Set(R)];
};
const DIFFERENCE = async ([a, b]) => {
  const lit = async s => createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), [p, q] = [await lit(a), await lit(b)]; if (p.width !== q.width || p.height !== q.height) return 1;
  const d = [p, q].map(i => { const g = new OffscreenCanvas(i.width, i.height).getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data }); let n = 0;
  for (let i = 0; i < d[0].length; i += 4) if (Math.abs(d[0][i] - d[1][i]) + Math.abs(d[0][i + 1] - d[1][i + 1]) + Math.abs(d[0][i + 2] - d[1][i + 2]) > 36) n++; return n / (d[0].length / 4);
};

/* la part d'un titre qu'on voit vraiment : dans la page (avec et sans ses lettres), puis tout seul sur du blanc */
const RESTE = async P => {
  const D = []; for (const s of P) { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), g = new OffscreenCanvas(i.width, i.height).getContext('2d'); g.drawImage(i, 0, 0); D.push(g.getImageData(0, 0, i.width, i.height).data) }
  const e = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); let t = 0, v = 0; for (let i = 0; i < D[0].length; i += 4) if (e(D[2], D[3], i) > 500) { t++; if (e(D[0], D[1], i) > 36) v++ } return t ? v / t : 1;
};
async function rognes(p, lecteur) {
  const X = []; for (const [i, g] of (await p.evaluate(() => BANC.titres())).entries()) {
    const q = `[data-banc-t="${i}"]`, base = `${q}{text-shadow:none!important;transition:none!important}[data-banc-c],[data-banc-c] *{visibility:hidden!important}` + (R.sauf || []).map(s => s + '{visibility:hidden!important}').join(''), vide = `${q}{color:transparent!important;-webkit-text-fill-color:transparent!important}`, seul = `html,body{background:#fff!important}body *{visibility:hidden!important}body ${q}{visibility:visible!important;background:none!important;border-color:transparent!important}`, noir = `${q}{color:#000!important;-webkit-text-fill-color:#000!important}`, P = [];
    for (const content of [base, base + vide, base + seul + noir, base + seul + vide]) { const s = await p.addStyleTag({ content }); P.push((await p.screenshot({ clip: g.clip, animations: 'disabled' })).toString('base64')); await s.evaluate(e => e.remove()) }
    const reste = await lecteur.evaluate(RESTE, P); if (reste < .97) X.push('titre en partie caché (' + Math.round((1 - reste) * 100) + ' %) : ' + g.n + ', un dessin passe devant (' + g.par + ')');
  }
  return X;
}

/* une planche : des images rangées, chacune avec son titre */
const CASES = (cols, w, cases, racine) => `<style>body{margin:0;padding:10px;background:#777;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:10px;align-items:start;font:600 13px system-ui;color:#fff}figure{margin:0}figcaption{padding:3px 6px;background:#222;overflow:hidden;white-space:nowrap}img{display:block;width:100%}.mal{outline:4px solid #f33}.mal figcaption{background:#b00}</style>` + cases.map(([f, t, mal]) => `<figure class="${mal ? 'mal' : ''}"><figcaption>${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</figcaption>${f ? `<img src="${racine}${encodeURI(f.slice(1))}">` : ''}</figure>`).join('');

/* ---------- suivre un parcours ---------- */
async function agis(p, e, base) {
  const la = s => p.locator(s).locator('visible=true').first();
  if (e.va !== undefined) { const u = new URL(e.va, base).href; if (u === p.url()) await p.reload(); else await p.goto(u) } /* déjà sur cette page : on la rouvre, sinon une feuille resterait ouverte */
  if (e.donnees) { await p.evaluate(d => { for (const k in d) d[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])) }, e.donnees); await p.reload() }
  if (e.fait) await p.evaluate(e.fait);
  if (e.geste) {
    if (R.ferme) { await p.evaluate(R.ferme); await p.waitForTimeout(300) }
    await p.evaluate(([a, d]) => { const x = document.createElement('button'); x.dataset.a = a; Object.assign(x.dataset, d); (document.querySelector('#appli') || document.body).append(x); x.click(); x.remove() }, [[].concat(e.geste)[0], [].concat(e.geste)[1] || {}]); await p.waitForTimeout(350);
  }
  if (e.clic) for (const s of [].concat(e.clic)) await la(s).click();
  if (e.tient) await p.tient(e.tient, e.duree || 800);
  if (e.remplis) for (const [s, v] of Object.entries(e.remplis)) await la(s).fill(v);
  if (e.choisis) for (const [s, v] of Object.entries(e.choisis)) await p.locator(s).first().selectOption(v);
  if (e.touche) for (const t of [].concat(e.touche)) await p.keyboard.press(t);
  if (typeof e.attends === 'number') await p.waitForTimeout(e.attends); else if (e.attends) await la(e.attends).waitFor();
}
async function fais(p, e, base) {
  await agis(p, e, base);
  await p.evaluate(DANS_LA_PAGE, { ...R, largeur: p.viewportSize().width }); if (e.bas) await p.evaluate(() => BANC.defileA(1e6));
  if (opt.anime) for (let i = 0; i < 9; i++) { p.croises ||= new Set; for (const x of await p.evaluate(() => BANC.superpose()).catch(() => [])) p.croises.add(x); await p.waitForTimeout(70) }
  await p.evaluate(() => BANC.calme()); await p.evaluate(() => BANC.pose());
}
const PHOTO = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
/* rend la main à chaque écran à photographier : les étapes écrites, ou le robot */
async function* suis(p, P, base, etat) {
  if (!P.robot) { for (const e of P.etapes) { etat.ici = 'étape ' + JSON.stringify(e).slice(0, 200); await fais(p, e, base); if (e.ecran) yield e } return }
  const vus = new Map, regle = { bouton: R.bouton, choix: ROBOT.choix, fin: ROBOT.fin, remplis: ROBOT.remplis, rang: P.rang }; p.context().on('page', x => x !== p && x.close().catch(() => { })); /* un lien vers un autre site n'est pas suivi, sa page se referme ; une photo demandée est donnée */ await p.context().route(u => /^https?:$/.test(u.protocol) && u.origin !== new URL(base).origin, r => r.abort()); p.on('filechooser', c => c.setFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PHOTO }).catch(() => { }));
  for (let i = 0, avant = ''; ; i++) {
    await fais(p, {}, base); const x = await p.evaluate(r => BANC.evident(r), regle), n = (vus.get(x.signe) || 0) + 1; vus.set(x.signe, n); etat.ici = 'le robot s’arrête sur « ' + x.titre + ' »';
    if (n === 1) yield { ecran: x.titre, signe: x.signe }; if (x.fini || !x.fait && !ROBOT.fin) break;
    if (!x.fait) throw Error('rien n’indique quoi faire sur cet écran (ni gros bouton, ni réponse à toucher)'); if (n > 2 || i > ROBOT.max) throw Error('le robot tourne en rond : appuyer ne fait pas avancer');
    const b = p.locator('[data-banc]').first(); if (x.fait === 'remplit') await b.fill(x.valeur); else if (x.fait === 'choisit') await b.selectOption(x.valeur); else { avant = await p.evaluate(() => BANC.signe()); await b.click(); await p.waitForFunction(s => !window.BANC || BANC.signe() !== s, avant, { timeout: 1500 }).catch(() => { }) }
  }
  for (const h of ROBOT.pages || await p.evaluate(() => BANC.pages())) { etat.ici = 'page ' + h; await fais(p, { va: h }, p.url()); yield { ecran: 'page ' + h, signe: await p.evaluate(() => BANC.signe()) } }
}
async function contraste(p, lecteur) {
  const { haut, fenetre, y } = await p.evaluate(() => BANC.defilement()), fin = Math.max(0, haut - fenetre), pas = Math.max(180, fenetre * .7), T = [];
  for (let k = 0, z = 0; k < 9; k++, z = Math.min(fin, z + pas)) {
    await p.evaluate(z => BANC.defileA(z), z); await p.evaluate(() => BANC.pose()); const [l, X] = await p.evaluate(() => BANC.ici()); T.push(...X, ...(X.length ? [] : await p.evaluate(() => BANC.superpose())));
    if (l.length) { const s = await p.addStyleTag({ content: SANS_TEXTE }), png = await p.screenshot({ animations: 'disabled' }); await s.evaluate(e => e.remove()); T.push(...await lecteur.evaluate(CONTRASTE, [png.toString('base64'), l])) }
    if (z >= fin) break;
  }
  await p.evaluate(z => BANC.defileA(z), y); return [...new Set(T)];
}

(async () => {
  const t0 = Date.now(), s = enLigne ? { url: cible, ferme() { } } : await sert(cible), b = await lance(), lecteur = await (await b.newContext()).newPage(); await lecteur.goto('about:blank');
  const ECRANS = [], PB = new Map, TEXTES = new Map, VUS = {}, RANGS = {}; let casse = 0;
  const note = (genre, quoi, ou) => { const k = genre + '|' + quoi; PB.has(k) || PB.set(k, []); PB.get(k).push(ou) };

  /* ---------- la vitesse ---------- */
  if (opt.fluide) {
    const mesures = new Set; let fluides = 0;
    for (const t of LES_TAILLES) for (const P of PARCOURS) {
      const [l, h] = taille(t), p = await telephone(b, { l, h, calme: false, date: P.date || R.date, donnees: P.donnees || R.donnees }), c = await p.context().newCDPSession(p), F = []; p.on('response', async r => { try { F.push([(await r.body()).length, new URL(r.url()).pathname.slice(1) || 'index.html']) } catch { } });
      await p.addInitScript(() => { window.SAUTS = 0; window.LCP = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) SAUTS += e.value }).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver(l => { LCP = l.getEntries().pop().startTime }).observe({ type: 'largest-contentful-paint', buffered: true }) });
      await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.goto(s.url); await p.waitForTimeout(1500);
      const o = await p.evaluate(() => ({ lcp: Math.round(LCP), sauts: +SAUTS.toFixed(3) })), poids = F.reduce((a, x) => a + x[0], 0);
      console.log(`\n${P.nom} : première image utile à ${o.lcp} ms, sauts de mise en page ${o.sauts}${o.sauts > .1 ? ' (trop, viser 0,1)' : ''}, ${F.length} fichiers, ${Math.round(poids / 1024)} Ko ; les plus lourds : ${F.sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1] + ' ' + Math.round(x[0] / 1024) + ' Ko').join(', ')}`);
      const etat = {}; try { for await (const e of suis(p, P, s.url, etat)) {
        if (!voulu(e.ecran) || mesures.has(t + e.ecran)) continue; mesures.add(t + e.ecran);
        const r = await p.evaluate(() => new Promise(f => { const T = []; let a = performance.now(), d = a, sens = 1; const pas = t => { T.push(t - a); a = t; const m = BANC.defilement(); if (m.y + m.fenetre >= m.haut - 2) sens = -1; if (m.y <= 0) sens = 1; BANC.defileA(m.y + 14 * sens); t - d < 1200 ? requestAnimationFrame(pas) : f(T.slice(2)) }; requestAnimationFrame(pas) }));
        const lentes = r.filter(x => x > 50).length; if (lentes > r.length * .1) process.exitCode = 1; if (!lentes) { fluides++; continue } console.log(`${lentes > r.length * .1 ? 'LENT ' : 'moyen'} ${e.ecran} : ${lentes} images sur ${r.length} au-delà de 50 ms, la plus longue ${Math.round(Math.max(0, ...r))} ms`);
      } } catch (x) { console.log('ARRÊT ' + x.message.split('\n')[0] + ' — ' + etat.ici); process.exitCode = 1 }
      await p.context().close();
    }
    console.log(`\n${fluides} écrans sur ${mesures.size} défilent sans accroc (aucune image au-delà de 50 ms).`);
    console.log('Processeur ralenti quatre fois, sans carte graphique : un vrai téléphone fait mieux. C’est la comparaison avant / après qui compte.'); await b.close(); return s.ferme();
  }

  /* ---------- une animation, image par image ---------- */
  if (opt.film) {
    const P = PARCOURS.find(P => P.etapes.some(e => e.ecran?.includes(opt.film))), n = P?.etapes.findIndex(e => e.ecran?.includes(opt.film)); if (!P) { console.error('Aucun écran des réglages ne porte ce nom : ' + opt.film); process.exit(2) }
    const [l, h] = taille(opt.tailles ? LES_TAILLES[0] : 'safari'), duree = +(opt.duree || 2000), p = await telephone(b, { l, h, lumiere: opt.lumiere ? LUM[0] : 'jour', calme: false, date: P.date || R.date, donnees: P.donnees || R.donnees }), depart = new URL(P.va || R.va || '', s.url).href;
    if (n) { await p.goto(depart); for (const e of P.etapes.slice(0, n)) await fais(p, e, s.url) }
    const c = await p.context().newCDPSession(p), V = []; c.on('Page.screencastFrame', f => { V.push([Date.now(), f.data]); c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => { }) }); await c.send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1 });
    const debut = Date.now(); if (!n) await p.goto(depart); await agis(p, { ...P.etapes[n], attends: undefined }, s.url); await p.waitForTimeout(duree); await c.send('Page.stopScreencast');
    const N = 18, I = Array.from({ length: N }, (_, i) => V.findLast(([x]) => x - debut <= duree * (i + 1) / N) || V[0]).filter((v, i, L) => v && v !== L[i - 1]).map(([x, d], i) => { const f = path.join(sortie, 'film-' + String(i + 1).padStart(2, '0') + '.jpg'); fs.writeFileSync(f, Buffer.from(d, 'base64')); return [f, Math.max(0, x - debut) + ' ms', 0] });
    const vis = await sert('/'), pl = await (await b.newContext()).newPage(); await pl.setViewportSize({ width: 6 * 266 + 10, height: 400 }); await pl.goto(vis.url + 'dev/null').catch(() => { }); await pl.setContent(CASES(6, 256, I, vis.url), { waitUntil: 'load' }); const f = path.join(sortie, 'planche-film.png'); await pl.screenshot({ path: f, fullPage: true });
    console.log(`${V.length} images en ${duree} ms, ${I.length} sur la planche :\n  ${f}`); if (p.erreurs.length) console.log('Erreurs : ' + p.erreurs.join(' | ')); await b.close(); s.ferme(); return vis.ferme();
  }

  /* ---------- les captures et les contrôles, quatre parcours à la fois ---------- */
  const TRAVAIL = LES_TAILLES.flatMap(t => LUM.flatMap(lum => PARCOURS.map((P, n) => ({ t, lum, P, n })))), suite = TRAVAIL.slice();
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length || 2) }, async () => {
    for (let w; w = suite.shift();) {
      const { t, lum, P, n } = w, [l, h] = taille(t), dos = path.join(sortie, t + '-' + lum); fs.mkdirSync(dos, { recursive: true });
      const p = await telephone(b, { l, h, net, lumiere: lum, calme: !opt.anime, date: P.date || R.date, donnees: P.donnees || R.donnees }); let k = 0, pos = 0; const etat = { ici: '' }, vus = VUS[t + lum] ||= new Set, rangs = RANGS[t + lum] ||= new Map;
      const photo = async (nom, plein) => { if (plein) await p.evaluate(() => Promise.race([new Promise(r => setTimeout(r, 2500)), Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(() => 0) }))])); const f = path.join(dos, `${n}-${String(++k).padStart(2, '0')}-${fichier(nom)}${plein ? '-plein' : ''}.png`); await p.screenshot({ path: f, fullPage: !!plein, animations: 'disabled', timeout: 40000 }); return f };
      try {
        await p.goto(new URL(P.va || R.va || '', s.url).href);
        for await (const e of suis(p, P, s.url, etat)) {
          /* chaque écran a une clé (son contenu) et un rang (la première visite qui y passe) : deux passages donnent les mêmes noms, donc une comparaison juste */
          const cle = createHash('sha1').update(e.signe || P.nom + ' / ' + e.ecran + ' / ' + pos).digest('hex').slice(0, 10); rangs.set(cle, Math.min(rangs.get(cle) ?? 1e9, n * 1000 + pos++));
          if (!voulu(e.ecran)) continue; if (e.signe) { if (vus.has(e.signe)) continue; vus.add(e.signe) } /* un écran déjà photographié par un autre robot */
          const E = { t, lum, cle, nom: e.ecran, f: await photo(e.ecran), mal: 0 }; ECRANS.push(E); if (opt.plein || e.plein) E.plein = (k--, await photo(e.ecran, true));
          if (!TEXTES.has(P.nom + ' / ' + e.ecran)) TEXTES.set(P.nom + ' / ' + e.ecran, await p.evaluate(() => [...BANC.lignes(), '— à toucher —', ...BANC.touches()]));
          if (opt.images) continue; const m = await p.evaluate(b => BANC.mesure(b), e.bouton ?? R.bouton), sauf = [].concat(e.passe || [], R.passe || []), garde = x => !sauf.some(y => x.includes(y)); if (!sauf.includes('contraste')) m.rate.push(...await contraste(p, lecteur)); m.rate.push(...await rognes(p, lecteur));
          if (p.croises) { m.rate.push(...[...p.croises].map(x => x + ', pendant un mouvement')); p.croises.clear() }
          m.rate.push(...p.erreurs.splice(0).map(x => 'erreur : ' + x), ...p.dehors.splice(0).map(x => 'parti vers un autre site : ' + x)); for (const g of ['rate', 'voir']) for (const x of m[g].filter(garde)) { note(g, x, `${t} ${lum}, ${e.ecran}`); if (g === 'rate') E.mal++ }
        }
      } catch (x) { casse++; note('arret', x.message.split('\n')[0].replace(/\x1b\[\d+m/g, '').slice(0, 200) + ' — ' + etat.ici + '\n        À l’écran à ce moment : ' + (await p.evaluate(() => BANC.touches().slice(0, 8).join(' | ')).catch(() => 'rien')), `${t} ${lum}, parcours « ${P.nom} »`); try { rangs.set('arret' + n, n * 1000 + 999); ECRANS.push({ t, lum, cle: 'arret' + n, nom: 'ARRÊT', f: await photo('arret'), mal: 1 }) } catch { } }
      await p.context().close();
    }
  }));

  /* ---------- ranger : 01, 02… dans l'ordre où une personne les voit ---------- */
  for (const g in RANGS) { const L = ECRANS.filter(E => E.t + E.lum === g).sort((a, b) => RANGS[g].get(a.cle) - RANGS[g].get(b.cle)); L.forEach((E, i) => { for (const c of ['f', 'plein']) if (E[c]) { const f = path.join(path.dirname(E[c]), String(i + 1).padStart(2, '0') + '-' + fichier(E.nom) + (c === 'plein' ? '-plein' : '') + '.png'); fs.renameSync(E[c], f); E[c] = f } }) }
  fs.writeFileSync(path.join(sortie, 'ecrans.json'), JSON.stringify(ECRANS.map(({ t, lum, cle, nom, f }) => ({ t, lum, cle, nom, f: path.relative(sortie, f) }))));

  /* ---------- avant / après : le même écran, sinon celui qui portait le même titre ---------- */
  const change = [], partis = []; if (opt.avant) {
    const A = JSON.parse(fs.readFileSync(path.join(opt.avant, 'ecrans.json'), 'utf8')), ici = (x, E) => x.t === E.t && x.lum === E.lum;
    for (const E of ECRANS) E.a = A.find(x => ici(x, E) && x.cle === E.cle); const libre = x => !ECRANS.some(E => E.a === x); for (const E of ECRANS) E.a ||= A.find(x => ici(x, E) && x.nom === E.nom && libre(x));
    for (const E of ECRANS) { if (!E.a) { change.push([null, E, 1]); continue } const a = path.join(path.resolve(opt.avant), E.a.f), d = await lecteur.evaluate(DIFFERENCE, [a, E.f].map(f => fs.readFileSync(f).toString('base64'))); if (d > .0008) change.push([a, E, d]) }
    partis.push(...A.filter(x => libre(x) && ECRANS.some(E => ici(x, E))));
  }

  /* ---------- les planches : assez grandes pour être lues, jamais plus d'une douzaine d'écrans par image ---------- */
  const vis = await sert('/'), pl = await (await b.newContext({ deviceScaleFactor: net })).newPage(), P = [];
  const planche = async (nom, cases, l) => { const cols = l >= 900 ? 3 : l >= 700 ? 4 : 6, w = l >= 900 ? 520 : l >= 700 ? 380 : 256, par = cols * (l >= 900 ? 3 : l >= 700 ? 2 : 2); for (let i = 0, k = 1; i < cases.length; i += par, k++) { const f = path.join(sortie, 'planche-' + nom + (cases.length > par ? '-' + k : '') + '.png'); await pl.setViewportSize({ width: cols * (w + 10) + 10, height: 400 }); await pl.goto(vis.url + 'dev/null').catch(() => { }); await pl.setContent(CASES(cols, w, cases.slice(i, i + par), vis.url)); await pl.waitForFunction(() => [...document.images].every(i => i.complete)); /* une longue page se lit en colonnes, pas en ruban */ await pl.evaluate(() => { for (const i of [...document.images]) { const w = i.clientWidth, h = i.clientHeight, H = 900; if (h <= H * 1.25) continue; const f = i.closest('figure'), n = Math.ceil(h / H), t = f.textContent, L = Array.from({ length: n }, (_, k) => { const g = document.createElement('figure'), c = document.createElement('figcaption'), d = document.createElement('div'); c.textContent = t + ' ' + (k + 1) + '/' + n; d.style.cssText = `width:${w}px;height:${Math.min(H, h - k * H)}px;background:url(${i.src}) 0 ${-k * H}px/${w}px auto no-repeat`; g.append(c, d); return g }); f.replaceWith(...L) } }); await pl.screenshot({ path: f, fullPage: true }); P.push(f) } };
  if (opt.avant) { for (const t of LES_TAILLES) { const L = change.filter(([, E]) => E.t === t); if (L.length) await planche('change-' + t, L.flatMap(([a, E, d]) => [...(a ? [[a, 'AVANT ' + E.nom + ' ' + E.lum, 0]] : []), [E.f, a ? 'APRÈS, ' + (d * 100).toFixed(1) + ' % changé' : 'NOUVEAU ' + E.nom, E.mal]]), taille(t)[0]) } }
  else for (const t of LES_TAILLES) for (const lum of LUM) { const L = ECRANS.filter(E => E.t === t && E.lum === lum).sort((a, b) => a.f < b.f ? -1 : 1); if (L.length) await planche(t + '-' + lum, L.map((E, i) => [E.f, (i + 1) + '. ' + E.nom, E.mal]), taille(t)[0]); const G = L.filter(E => E.plein); if (G.length) await planche(t + '-' + lum + '-plein', G.map(E => [E.plein, E.nom, 0]), taille(t)[0]) }
  fs.writeFileSync(path.join(sortie, 'textes.txt'), [...TEXTES].map(([k, l]) => '## ' + k + '\n' + l.join('\n')).join('\n\n') + '\n');
  await b.close(); s.ferme(); vis.ferme();

  /* ---------- le compte rendu : un problème par ligne, avec les écrans où il se voit ---------- */
  const dit = L => { const u = [...new Set(L)]; return u.slice(0, 5).join(' ; ') + (u.length > 5 ? ' ; et ' + (u.length - 5) + ' autres' : '') };
  for (const [g, T] of [['arret', 'ARRÊT'], ['rate', 'RATÉ '], ['voir', 'à voir']]) for (const [k, L] of PB) if (k.startsWith(g + '|')) console.log(T + ' ' + k.slice(g.length + 1) + '\n        ' + dit(L));
  const mal = [...PB.keys()].filter(k => !k.startsWith('voir|')).length; if (opt.avant) console.log((change.length ? 'A changé : ' + dit(change.map(([a, E, d]) => `${E.t} ${E.lum}, ${E.nom} (${a ? (d * 100).toFixed(1) + ' %' : 'nouveau'})`)) : 'Aucun écran n’a changé.') + (partis.length ? '\nN’existe plus : ' + dit(partis.map(x => `${x.t} ${x.lum}, ${x.nom}`)) : ''));
  console.log(`${mal ? 'RATÉ' : 'BON'} : ${ECRANS.length} écrans, ${mal} problème${mal > 1 ? 's' : ''}, ${[...PB.keys()].length - mal} à voir, ${Math.round((Date.now() - t0) / 1000)} s`);
  console.log((P.length ? 'Planches :\n' + P.map(f => '  ' + f).join('\n') + '\n' : '') + 'Textes à relire : ' + path.join(sortie, 'textes.txt')); process.exitCode = mal || casse ? 1 : 0;
})().catch(e => { console.error('ARRÊT ' + e.stack.split('\n').slice(0, 4).join('\n')); process.exit(2) });
