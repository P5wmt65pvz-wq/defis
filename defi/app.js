/* Défis entre amis, version simple. Une règle : une vidéo par jour, et qui rate le plus de jours tient la promesse (le resto…).
   Tout est dans ce navigateur : localStorage « defi.etat » et la base « defi » (vidéos). Ne jamais renommer ces clés. */
(() => {
  'use strict';
  const CLE = 'defi.etat', $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)], esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const la = () => Date.now() + (window.DECALE || 0), calme = matchMedia('(prefers-reduced-motion:reduce)');
  const hasard = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => String(x % 1e9).padStart(9, '0')).join('');
  let E; try { E = JSON.parse(localStorage.getItem(CLE)) } catch { } if (!E || typeof E !== 'object' || !E.parts) E = { v: 1, id: 'defi-' + hasard(2), nom: '', perso: '', teinte: 0, parts: {}, cur: '', lus: {}, fetes: {} };
  let plein = false; const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); plein = false } catch { if (!plein) mot('Ce navigateur refuse d’enregistrer.'); plein = true } };

  /* ---- les jours, en heure locale ---- */
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), date = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j) };
  const plus = (s, n) => { const d = date(s); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)) }, auj = () => iso(new Date(la())), jour = n => plus(auj(), n);
  const ecart = (a, b) => { const x = date(a), y = date(b); return Math.round((Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) - Date.UTC(y.getFullYear(), y.getMonth(), y.getDate())) / 864e5) };
  const beau = s => date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(s.slice(0, 4) !== auj().slice(0, 4) ? { year: 'numeric' } : {}) }).replace(/^1 /, '1er '), quand = s => { const n = ecart(auj(), s); return n === 0 ? 'aujourd’hui' : n === 1 ? 'hier' : 'le ' + beau(s) };
  const pl = (n, u) => n.toLocaleString('fr-FR') + ' ' + u + (Math.abs(n) > 1 ? 's' : '');

  /* ---- la règle du jeu, en quelques fonctions ---- */
  const P = () => E.parts[E.cur] || Object.values(E.parts)[0] || null, defDe = p => p.x ? { id: 'mien', f: 'Filme-toi, comme tu veux.', c: '#FFC928', i: ETOILE, libre: 1, son: 1, ...p.x } : DEFIS.find(d => d.id === p.d) || DEFIS[0];
  const ETOILE = '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.500l6.3-.8z"/>';
  const total = p => ecart(p.fin, p.debut) + 1, num = (p, j = auj()) => ecart(j, p.debut) + 1, objectif = (d, n) => d.libre || !d.u ? 0 : Math.min(d.max, d.base + d.pas * (n - 1));
  const fini = p => auj() > p.fin, avant = p => auj() < p.debut, moi = p => p.membres[E.id];
  const actifs = p => Object.entries(p.membres).filter(([i]) => !(p.vires || {})[i]).map(([i, m]) => ({ i, m, moi: i === E.id }));
  const tenus = m => Object.keys(m.faits).length;
  /* un jour raté : passé, sans vidéo, depuis l'arrivée de la personne */
  const rates = (p, m) => { const a = m.arr > p.debut ? m.arr : p.debut, z = fini(p) ? p.fin : jour(-1); let n = 0; for (let j = a; j <= z; j = plus(j, 1)) if (!m.faits[j]) n++; return n };
  /* la marche où l'on se tient : une par jour tenu, et l'on arrive à la hauteur du jour où l'on entre */
  const marche = (p, m) => Math.max(0, Math.min(total(p), Math.max(0, num(p) - 1)) - rates(p, m) + (!fini(p) && m.faits[auj()] ? 1 : 0));
  const perdants = p => { const l = actifs(p).map(x => ({ ...x, r: rates(p, x.m) })), h = Math.max(...l.map(x => x.r)); return h && l.some(x => x.r < h) ? l.filter(x => x.r === h) : [] };
  const nomDe = x => x.moi ? 'Toi' : x.m.nom, liste = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
  const verbe = (t, n) => n > 1 ? t.replace(/^\S+/, v => ({ paie: 'paient', offre: 'offrent', apporte: 'apportent', cuisine: 'cuisinent', fait: 'font', chante: 'chantent' })[v] || v) : t;
  const record = p => Math.max(0, ...Object.values(moi(p).faits).map(f => f.n)), meilleur = () => Math.max(0, ...Object.values(E.parts).map(p => tenus(moi(p))));
  const persos = () => [...DEPART, ...PALIERS.filter(x => x.perso && meilleur() >= x.j).map(x => x.perso)], teintes = () => [0, ...PALIERS.filter(x => x.teinte && meilleur() >= x.j).map(x => x.teinte)];
  const image = (m, h = '') => 'persos/' + m.perso + (m.teinte ? '-c' + m.teinte : '') + (h ? '-' + h : '') + '.webp';

  /* ---- petits outils d'affichage ---- */
  const ic = t => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + t + '</svg>', I = {
    cam: '<rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 11l6-3.500v9l-6-3.5"/>', defi: '<path d="M3 20h5v-5h5v-5h5V5h3"/>', film: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>', prog: '<path d="M4 20V12M10 20V7M16 20v-6M21 20H3M20 4l-4.5 4-4-2"/>',
    bas: '<path d="M6 9l6 6 6-6"/>', plus: '<path d="M12 5v14M5 12h14"/>', envoi: '<path d="M12 15V3M7.5 7.500L12 3l4.5 4.500M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', tour: '<path d="M4 9a8.5 8.5 0 0 1 15-1.500M20 3v5h-5M20 15a8.5 8.5 0 0 1-15 1.500M4 21v-5h5"/>', croix: '<path d="M6 6l12 12M18 6L6 18"/>', micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V21"/>', ok: '<path d="M5 13l4.5 4.500L19 7"/>', cloche: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>' };
  let tM; const mot = (t, b, f) => { const m = $('#mot'); m.textContent = t; if (b) { const x = document.createElement('button'); x.type = 'button'; x.textContent = b; x.onclick = () => { m.classList.remove('on'); f() }; m.append(x) } (($('dialog[open]:last-of-type') || document.body)).append(m); m.classList.add('on'); clearTimeout(tM); tM = setTimeout(() => m.classList.remove('on'), b ? 7000 : 3800) };
  const F = $('#feuille'), feuille = (t, c, s = '') => { $('#f-corps').innerHTML = '<div class="f-tete"><h2 id="f-t">' + t + '</h2><button type="button" class="rond" data-a="ferme" aria-label="Fermer">' + ic(I.croix) + '</button></div>' + (s ? '<p class="sous">' + s + '</p>' : '') + c; if (!F.open) F.showModal(); F.scrollTop = 0 };
  for (const d of [F, $('#lecteur')]) d.addEventListener('click', e => { if (e.target === d) d.close() });
  const bouton = (a, t, cl = 'fort', v = '') => '<button type="button" class="' + cl + '" data-a="' + a + '" data-v="' + esc(v) + '">' + t + '</button>';

  /* ================= choisir un défi ================= */
  const choisir = () => '<div class="etroit choisir"><h1>' + (Object.keys(E.parts).length ? 'Un défi de plus ?' : 'Choisis un défi. Tiens plus longtemps que tes potes.') + '</h1><p class="sous">Une vidéo par jour. Qui rate le plus de jours paie le resto.</p>' +
    ['Sport', 'Apprendre', 'Se tenir'].map(g => '<section><h2>' + g + '</h2><div class="cartes">' + DEFIS.filter(d => d.g === g).map(d => '<button type="button" class="carte" style="--c:' + d.c + '" data-a="defi" data-v="' + d.id + '">' + ic(d.i) + '<b>' + d.nom + '</b><span>' + d.r + '</span></button>').join('') + '</div></section>').join('') +
    '<section><h2>Ou le tien</h2><button type="button" class="carte large" style="--c:#FFF9EA" data-a="defi" data-v="mien">' + ic(ETOILE) + '<b>Inventer un défi</b><span>Ce que tu veux, tant que ça se filme</span></button></section></div>';
  const an = () => { const [a, m] = auj().split('-').map(Number); return m >= 11 ? a + 1 : a };
  const choix = (n, l, v) => '<div class="puces">' + l.map(([k, t]) => '<label><input type="radio" name="' + n + '" value="' + esc(k) + '"' + (k === v ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div>';
  const qui = () => E.nom && E.perso ? '' : '<label class="champ">Ton prénom<input name="nom" maxlength="16" required autocomplete="given-name" value="' + esc(E.nom) + '"></label><fieldset><legend>Qui monte pour toi ?</legend><div class="persos">' + persos().map((k, i) => '<label><input type="radio" name="perso" value="' + k + '"' + (i ? '' : ' checked') + '><img src="persos/' + k + '.webp" alt="' + PERSOS[k] + '" width="320" height="320"></label>').join('') + '</div></fieldset>';
  function regles(id) {
    const d = DEFIS.find(x => x.id === id), m = !d, dec = +auj().slice(5, 7) >= 11;
    feuille(m ? 'Ton défi à toi' : d.nom, '<form id="f-defi" data-d="' + id + '">' + (m ? '<label class="champ">Chaque jour, il faut…<input name="x" maxlength="40" required placeholder="Apprendre un mot d’argot"></label><label class="champ">Ça se compte en quoi ? (facultatif)<input name="u" maxlength="14" placeholder="page, mot, tour…"></label>' : '') +
      '<fieldset><legend>Pendant</legend>' + choix('duree', [['30', '30 jours'], ['100', '100 jours'], ['an', 'Toute l’année ' + an()]], '30') + '</fieldset>' + (dec ? '<fieldset><legend>On commence</legend>' + choix('debut', [['auj', 'Aujourd’hui'], ['an', 'Le 1er janvier']], 'auj') + '</fieldset>' : '') +
      '<fieldset><legend>Qui rate le plus de jours…</legend>' + choix('promesse', [...PROMESSES.map(p => [p, p]), ['', 'autre chose']], PROMESSES[0]) + '<label class="champ" id="autre" hidden><input name="autre" maxlength="60" placeholder="lave la voiture de Sam" aria-label="Ta promesse"></label></fieldset>' + qui() +
      (d && d.g === 'Sport' ? '<p class="sous">Une douleur ? On s’arrête, le défi attendra.</p>' : '') + '<button class="fort">C’est parti</button></form>', m ? 'Une vidéo par jour, comme les autres.' : d.r + '.');
  }
  function prendsQui(o) { if (o.nom !== undefined) E.nom = o.nom.trim().slice(0, 16); if (o.perso) E.perso = o.perso }
  const nouveau = arr => ({ nom: E.nom, perso: E.perso, teinte: E.teinte, arr, faits: {}, reac: {}, vu: la() });
  function cree(f) {
    const o = Object.fromEntries(new FormData(f)), id = f.dataset.d, pr = (o.promesse || o.autre || '').trim(); if (!pr) { mot('Il manque la promesse.'); return f.autre.focus() } prendsQui(o);
    const y = an(), deb = o.debut === 'an' ? y + '-01-01' : auj(), fin = o.duree === 'an' ? y + '-12-31' : plus(deb, +o.duree - 1), p = { id: hasard(1) + hasard(1), d: id, debut: deb, fin, promesse: pr.replace(/[.!]+$/, '').slice(0, 60), par: E.id, membres: {}, vires: {} };
    if (id === 'mien') p.x = { nom: o.x.trim(), u: o.u.trim().replace(/s$/, ''), r: 'Une fois par jour' }; p.membres[E.id] = nouveau(deb); E.parts[p.id] = p; E.cur = p.id; garde(); F.close(); va('defi'); inviter(true);
  }

  /* ================= inviter, accepter ================= */
  const adresse = () => window.ADRESSE || location.href.split('#')[0].split('?')[0], b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), d64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  const lien = p => adresse() + '#d=' + b64(JSON.stringify({ i: p.id, d: p.d, a: p.debut, z: p.fin, p: p.promesse, x: p.x, h: E.id, m: actifs(p).slice(0, 12).map(x => [x.i, x.m.nom, x.m.perso, x.m.arr]) }));
  function lisLien() {
    const h = /#d=([\w-]+)/.exec(location.hash); if (!h) return null;
    try { const o = JSON.parse(d64(h[1])); const X = AMIS.texte; if (!/^\d{10,30}$/.test(o.i) || !AMIS.JOUR.test(o.a) || !AMIS.JOUR.test(o.z) || o.z < o.a || ecart(o.z, o.a) > 400 || !AMIS.ID.test(o.h) || !(o.x ? X(o.x.nom, 40) : DEFIS.some(d => d.id === o.d))) return null;
      const m = {}; for (const [i, n, k, a] of (o.m || []).slice(0, 12)) if (AMIS.ID.test(i)) m[i] = AMIS.propre({ nom: n, perso: k, arr: a }); return { p: { id: o.i, d: o.x ? 'mien' : o.d, debut: o.a, fin: o.z, promesse: X(o.p, 60) || PROMESSES[0], par: o.h, membres: m, vires: {}, lien: 1, ...(o.x ? { x: { nom: X(o.x.nom, 40), u: X(o.x.u, 14), r: 'Une fois par jour' } } : {}) }, de: o.h } } catch { return null }
  }
  let recuLien = null;
  function invitation() {
    const { p, de } = recuLien, d = defDe(p), n = p.membres[de] ? p.membres[de].nom : 'Quelqu’un', ob = objectif(d, 1);
    return '<div class="etroit invite" style="--c:' + d.c + '"><div class="duel">' + actifs(p).slice(0, 4).map(x => '<img src="' + image(x.m, 'joie') + '" alt="" width="320" height="320">').join('') + '</div><h1>' + esc(n) + ' te met au défi.</h1><div class="resume"><b>' + esc(d.nom) + '</b><span>' + d.r.replace(/\.$/, '') + '</span><span>' + (avant(p) ? 'Du ' + beau(p.debut) + ' au ' : 'Jusqu’au ') + beau(p.fin) + '</span><span>Qui rate le plus de jours ' + esc(p.promesse) + '.</span></div><form id="f-accepte">' + qui() + '<button class="fort">Je relève le défi</button>' + (Object.keys(E.parts).length ? bouton('refuse', 'Pas cette fois', 'lien') : '') + '</form></div>';
  }
  function accepte(f) { prendsQui(Object.fromEntries(new FormData(f))); const { p, de } = recuLien; p.membres[E.id] = nouveau(auj() > p.debut ? auj() : p.debut); E.parts[p.id] = p; E.cur = p.id; garde(); recuLien = null; history.replaceState(null, '', adresse2()); va('defi'); AMIS.ouvre(); mot('C’est noté. ' + (p.membres[de] || {}).nom + ' le verra dès que vous serez en ligne ensemble.') }
  const adresse2 = () => location.pathname + location.search;
  async function inviter(neuf) {
    const p = P(); p.lien = 1; garde(); AMIS.ouvre(); const u = lien(p);
    feuille(neuf === true ? 'Tu défies qui ?' : 'Inviter', '<p class="sous">Envoie le lien dans votre groupe. Chacun choisit son perso et c’est parti.</p>' + bouton('envoie', ic(I.envoi) + 'Envoyer le lien') + bouton('copie', 'Copier le lien', 'doux') + '<div id="qr" class="qr" hidden></div>' + (neuf === true ? bouton('ferme', 'Plus tard', 'lien') : ''));
    try { const { generate } = await import('./lib/lean-qr-nano.mjs'), c = document.createElement('canvas'); generate(u).toCanvas(c, { on: [43, 22, 96], off: [255, 249, 234], pad: 2 }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Carré à viser avec un autre téléphone'); const q = $('#qr'); if (q) { q.append(c, Object.assign(document.createElement('p'), { textContent: 'Ou fais viser ce carré au téléphone d’à côté.' })); q.hidden = false } } catch { }
  }
  const phrase = p => { const d = defDe(p); return 'Je te défie : ' + d.nom.toLowerCase() + ', ' + total(p) + ' jours. Une vidéo par jour. Qui rate le plus de jours ' + p.promesse + '. Cap ? ' + lien(p) };
  async function partage(t) { if (navigator.share && !window.ESSAI) try { return await navigator.share({ text: t }) } catch (e) { if (e.name === 'AbortError') return } if (window.ESSAI) return ESSAI.partage(t); open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener') }

  /* ================= l'écran du défi : l'escalier ================= */
  let cam = 0, vueCam = null, saut = null; const PAS = () => innerWidth < 700 ? 94 : 112, HAUT = () => innerWidth < 700 ? 38 : 44;
  function escalier(p) {
    const T = total(p), W = PAS(), H = HAUT(), d = defDe(p), a = Math.round(cam), n0 = Math.max(0, a - 9), n1 = Math.min(T + 1, a + 14), j = num(p), h = []; let s = '';
    if (n0 === 0) s += '<div class="marche depart" style="left:' + -2400 + 'px;width:' + (2400 + W) + 'px;top:0"><b style="right:12px">Départ</b></div>';
    for (let i = Math.max(1, n0); i <= Math.min(T, n1); i++) { const x = PALIERS.find(q => q.j === i), at = i === j && !fini(p); s += '<div class="marche' + (at ? ' la' : '') + (i % 2 ? ' i' : '') + '" style="left:' + i * W + 'px;width:' + (W + 1) + 'px;top:' + -i * H + 'px"><b>' + i + '</b>' + (at ? '<em>aujourd’hui</em>' : '') + '</div>';
      if (x && marche(p, moi(p)) < i) s += '<div class="attend" style="left:' + (i + .5) * W + 'px;top:' + -i * H + 'px">' + (x.perso ? '<img src="persos/' + x.perso + '.webp" alt="" width="320" height="320">' : '<span class="medaille">' + (x.medaille ? i : '') + '</span>') + '</div>' }
    if (n1 > T) s += '<div class="marche arrivee" style="left:' + (T + 1) * W + 'px;width:2400px;top:' + -(T + 1) * H + 'px"><b>Arrivée</b></div><div class="drapeau" style="left:' + (T + 2.2) * W + 'px;top:' + -(T + 1) * H + 'px"><span>Qui a perdu ' + esc(p.promesse) + '</span></div>';
    /* sur la même marche, on se porte : moi en haut */
    const tas = {}; for (const x of actifs(p)) (tas[Math.min(marche(p, x.m), T)] ||= []).push(x); const taille = innerWidth < 700 ? 92 : 112, ici = Math.min(marche(p, moi(p)), T);
    for (const [k, l] of Object.entries(tas)) { if (+k < n0 - 1 || +k > n1) continue; l.sort((x, y) => x.moi - y.moi || y.i.localeCompare(x.i)); const e = l.length > 4 ? .8 : 1, z = taille * e; l.forEach((x, r) => { const dort = !x.m.faits[auj()] && !fini(p) && !avant(p); s += '<button type="button" class="grimpeur' + (x.moi ? ' moi' : '') + (+k === ici + 1 ? ' dr' : '') + (x.i === saut ? ' saute' : '') + '" data-a="fiche" data-v="' + x.i + '" style="left:' + (+k + .5) * W + 'px;top:' + (-k * H - r * z * .6) + 'px;--z:' + z + 'px;z-index:' + (20 + r) + ';--d:' + (r * -.7) + 's" aria-label="' + esc(nomDe(x)) + ', marche ' + k + '"><img src="' + image(x.m, x.m.faits[auj()] ? 'joie' : '') + '" alt="" width="320" height="320"><span>' + esc(nomDe(x)) + '</span></button>' }) }
    return s;
  }
  function placeCam() { const m = $('#monde'); if (m) m.style.transform = 'translate3d(' + -(cam + .5) * PAS() + 'px,' + cam * HAUT() + 'px,0)' }
  let bornes = ''; function bougeCam(c) { const p = P(); cam = Math.max(0, Math.min(total(p) + 1.5, c)); const b = String(Math.round(cam / 4)); if (b !== bornes) { bornes = b; const m = $('#monde'); if (m) m.innerHTML = escalier(p) } placeCam(); const r = $('#recentre'); if (r) r.hidden = Math.abs(cam - vueCam) < 2 }
  function glisse(vers, ms = 700) { const de = cam, t0 = performance.now(); if (calme.matches) return bougeCam(vers); const f = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); bougeCam(de + (vers - de) * e); if (k < 1 && $('#monde')) requestAnimationFrame(f) }; requestAnimationFrame(f) }
  function prendsScene() {
    const s = $('#scene'); if (!s) return; let x0, c0, v = 0, xd, td, on = false, bouge = false;
    s.onpointerdown = e => { x0 = xd = e.clientX; c0 = cam; td = e.timeStamp; v = 0; on = true; bouge = false };
    s.onpointermove = e => { if (!on) return; if (!bouge && Math.abs(e.clientX - x0) > 6) { bouge = true; try { s.setPointerCapture(e.pointerId) } catch { } } if (bouge) { v = (e.clientX - xd) / Math.max(1, e.timeStamp - td); xd = e.clientX; td = e.timeStamp; bougeCam(c0 - (e.clientX - x0) / PAS()) } };
    s.onpointerup = s.onpointercancel = () => { if (on && bouge && Math.abs(v) > .15) glisse(cam - v * 420 / PAS(), 900); on = false }; s.addEventListener('click', e => { if (bouge) { e.stopPropagation(); e.preventDefault(); bouge = false } }, true);
    s.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); glisse(cam + (e.key === 'ArrowRight' ? 3 : -3), 300) } };
  }
  const prevue = p => { const m = marche(p, moi(p)); return Math.max(.6, m + (innerWidth < 700 ? .1 : 1.2)) };
  function defi() {
    const p = P(), d = defDe(p), m = moi(p), t = auj(), n = num(p), o = objectif(d, n), fait = m.faits[t], l = actifs(p), seul = l.length < 2; vueCam = prevue(p); if (saut === null) cam = vueCam; bornes = String(Math.round(cam / 4));
    let h = '<div class="ecran" style="--c:' + d.c + '"><section id="scene" tabindex="0" aria-label="L’escalier : ' + l.map(x => esc(nomDe(x)) + ', marche ' + marche(p, x.m)).join(' ; ') + '"><i class="nuage n1"></i><i class="nuage n2"></i><i class="nuage n3"></i><div id="monde">' + escalier(p) + '</div><button type="button" id="recentre" data-a="recentre" hidden>Me retrouver</button></section><div class="sol"><div class="etroit">';
    if (avant(p)) { const k = ecart(p.debut, t); h += '<section class="tete2"><h1>Départ ' + (k === 1 ? 'demain' : 'dans ' + k + ' jours') + '</h1><p class="sous">Le ' + beau(p.debut) + ', tout le monde filme son jour 1. D’ici là, trouve des adversaires.</p></section>' }
    else if (fini(p)) h += verdict(p);
    else if (!fait) h += '<button type="button" class="filmer" data-a="filmer"><i></i><span><b>Filmer le jour ' + n + '</b>' + (o ? '<small>' + pl(o, d.u) + '</small>' : d.u && record(p) ? '<small>Ton record : ' + pl(record(p), d.u) + '</small>' : '<small>' + d.f + '</small>') + '</span></button>';
    else h += '<section class="poste"><h1>Jour ' + n + ', c’est fait.</h1><p class="sous">' + (n < total(p) ? 'Demain : ' + (objectif(d, n + 1) ? pl(objectif(d, n + 1), d.u) : 'jour ' + (n + 1)) + '.' : 'C’était le dernier.') + '</p>' + (VID.index.has(cle(p, E.id, t)) ? bouton('envoieVideo', ic(I.envoi) + 'Envoyer ma vidéo au groupe', 'doux', cle(p, E.id, t)) : '') + '</section>';
    if (seul && !fini(p)) h += '<section class="bloc seul"><h2>Personne en face.</h2><p>Un défi sans adversaire, ça s’abandonne le mardi.</p>' + bouton('inviter', 'Défier un ami') + '</section>';
    else if (!avant(p) && !fini(p)) h += '<section><h2>Aujourd’hui</h2><div class="rangee">' + l.sort((x, y) => (y.m.faits[t] ? 1 : 0) - (x.m.faits[t] ? 1 : 0)).map(x => vignette(p, x, t)).join('') + '</div></section>';
    if (!seul) h += '<section class="bloc enjeu"><h2>Qui rate le plus de jours ' + esc(p.promesse) + '.</h2>' + (avant(p) ? '<ul>' + l.map(x => '<li><img src="' + image(x.m) + '" alt="" width="320" height="320"><b>' + esc(nomDe(x)) + '</b><span>dans la partie</span></li>').join('') + '</ul>' : '<ul>' + l.map(x => ({ ...x, r: rates(p, x.m) })).sort((x, y) => y.r - x.r).map(x => '<li><img src="' + image(x.m, x.r ? '' : 'joie') + '" alt="" width="320" height="320"><b>' + esc(nomDe(x)) + '</b><span>' + (x.r ? pl(x.r, 'jour') + ' raté' + (x.r > 1 ? 's' : '') : 'aucun raté') + (!x.moi && ecart(t, iso(new Date(x.m.vu || la()))) > 2 ? ', sans nouvelles depuis ' + ecart(t, iso(new Date(x.m.vu))) + ' jours' : '') + '</span></li>').join('') + '</ul>' + (fini(p) ? '' : '<p class="pour">' + pourLinstant(p) + '</p>')) + bouton('inviter', ic(I.plus) + 'Ajouter quelqu’un', 'doux') + '</section>';
    return h + '</div></div></div>';
  }
  function pourLinstant(p) { const l = perdants(p); if (!l.length) return 'Pour l’instant, égalité.'; const toi = l.some(x => x.moi); return 'Si ça s’arrêtait là, ' + (l.length === 1 && toi ? 'ce serait pour toi.' : 'ce serait pour ' + esc(liste(l.map(x => x.moi ? 'toi' : x.m.nom))) + '.') }
  function verdict(p) {
    const l = perdants(p), n = tenus(moi(p)), toi = l.length === 1 && l[0].moi; return '<section class="verdict"><h1>' + (actifs(p).length < 2 ? pl(n, 'jour') + ' sur ' + total(p) + '.' : l.length ? (toi ? 'Bon. C’est pour toi.' : esc(liste(l.map(x => x.moi ? 'Toi' : x.m.nom))) + ' ' + esc(verbe(p.promesse, l.length)) + '.') : 'Égalité parfaite. Chacun sa part.') + '</h1><p class="sous">' + (toi ? 'Promesse : ' + esc(p.promesse) + '. Tu as quand même tenu ' + pl(n, 'jour') + ' sur ' + total(p) + '.' : actifs(p).length < 2 ? 'Le défi est terminé.' : 'Tu as tenu ' + pl(n, 'jour') + ' sur ' + total(p) + '.') + '</p>' + bouton('film', ic(I.film) + 'Faire le film du défi') + bouton('nouveau', 'On remet ça', 'doux') + '</section>';
  }
  const cle = (p, i, j) => p.id + '|' + i + '|' + j;
  function vignette(p, x, j) {
    const k = cle(p, x.i, j), f = x.m.faits[j], v = VID.index.get(k), d = defDe(p); if (!f) return '<div class="vig vide"><img src="' + image(x.m) + '" alt="" width="320" height="320"><b>' + esc(nomDe(x)) + '</b>' + (x.moi ? '<span>pas encore</span>' : bouton('secoue', 'Secouer', 'mini', x.i)) + '</div>';
    if (!v) return '<div class="vig arrive"><img src="' + image(x.m, 'joie') + '" alt="" width="320" height="320"><b>' + esc(nomDe(x)) + '</b><span>' + (f.v ? 'vidéo en route' : 'fait') + '</span></div>';
    return '<button type="button" class="vig' + (E.lus[k] || x.moi ? '' : ' neuve') + '" data-a="lire" data-v="' + k + '" aria-label="Voir la vidéo de ' + esc(x.moi ? 'toi' : x.m.nom) + '">' + (v.vig ? '<img class="im" src="' + v.vig + '" alt="">' : '') + '<b>' + esc(nomDe(x)) + '</b><span>' + (d.u && f.n ? pl(f.n, d.u) : 'jour ' + num(p, j)) + '</span></button>';
  }

  /* ================= les vidéos ================= */
  const toutes = p => actifs(p).flatMap(x => Object.keys(x.m.faits).map(j => ({ ...x, j, k: cle(p, x.i, j) }))).filter(x => VID.index.has(x.k)).sort((a, b) => b.j.localeCompare(a.j) || (E.lus[a.k] || a.moi ? 1 : 0) - (E.lus[b.k] || b.moi ? 1 : 0) || b.m.faits[b.j].t - a.m.faits[a.j].t);
  function videos() {
    const p = P(), l = toutes(p), g = {}; l.forEach(x => (g[x.j] ||= []).push(x)); const c = '<div class="etroit page"><h1>Vidéos</h1>';
    if (!l.length) return c + '<section class="bloc"><h2>Rien à voir pour l’instant.</h2><p>La première, c’est la tienne.</p>' + (avant(p) || fini(p) ? '' : bouton('filmer', 'Filmer le jour ' + num(p))) + '</section></div>';
    return c + Object.entries(g).slice(0, 40).map(([j, v]) => '<section><h2>' + (j === auj() ? 'Aujourd’hui' : j === jour(-1) ? 'Hier' : 'Jour ' + num(p, j)) + '</h2><div class="grille">' + v.map(x => vignette(p, x, j)).join('') + '</div></section>').join('') + '</div>';
  }
  let listeL = [], ou = 0;
  async function lire(k) {
    const p = P(); listeL = toutes(p).map(x => x.k); ou = Math.max(0, listeL.indexOf(k)); const L = $('#lecteur'); await montre(); if (!L.open) L.showModal(); rend();
  }
  async function montre() {
    const k = listeL[ou], [, i, j] = k.split('|'), p = P(), x = { i, m: p.membres[i], moi: i === E.id }, d = defDe(p), f = x.m.faits[j], u = await VID.url(k); E.lus[k] = 1; garde();
    const rk = i + '|' + j, qui = [0, 1, 2].map(r => actifs(p).filter(y => y.m.reac && y.m.reac[rk] === r));
    $('#l-corps').innerHTML = '<div class="l-tete"><div><b>' + esc(nomDe(x)) + '</b><span>Jour ' + num(p, j) + (d.u && f.n ? ', ' + pl(f.n, d.u) : '') + ', ' + quand(j) + '</span></div><button type="button" class="rond" data-a="fermeL" aria-label="Fermer">' + ic(I.croix) + '</button></div><video src="' + u + '" playsinline controls loop></video><div class="reacs">' +
      (x.moi ? (qui.some(q => q.length) ? REACS.map(([im, t], r) => qui[r].length ? '<span class="r-lu"><img src="persos/' + im + '.webp" alt="' + t + '" width="320" height="320">' + esc(liste(qui[r].map(y => y.m.nom))) + '</span>' : '').join('') : '<p>Personne n’a encore réagi.</p>') : REACS.map(([im, t], r) => '<button type="button" data-a="reac" data-v="' + r + '" aria-pressed="' + (moi(p).reac[rk] === r) + '"><img src="persos/' + im + '.webp" alt="" width="320" height="320"><span>' + t + '</span></button>').join('')) + '</div><div class="l-bas">' + (x.moi ? bouton('envoieVideo', ic(I.envoi) + 'Envoyer', 'doux', k) + bouton('jetteVideo', 'Refaire', 'lien', k) : '') + (ou < listeL.length - 1 ? bouton('suivante', 'Suivante', 'doux') : '') + '</div>';
    const v = $('#l-corps video'); v.play().catch(() => { v.muted = true; v.play().catch(() => { }) });
  }
  $('#lecteur').addEventListener('close', () => { $('#l-corps').innerHTML = ''; rend() });
  const nomFichier = (k, t) => { const [i, , j] = k.split('|'), p = E.parts[i]; return 'defi-jour-' + num(p, j) + (t.includes('webm') ? '.webm' : '.mp4') };
  async function telecharge(blob, nom) { if (window.ESSAI) return ESSAI.telecharge(blob, nom); const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); mot('La vidéo est dans tes téléchargements.') }
  async function envoieFichier(blob, nom) { const f = new File([blob], nom, { type: blob.type }); if (!window.ESSAI && navigator.canShare && navigator.canShare({ files: [f] })) try { return await navigator.share({ files: [f] }) } catch (e) { if (e.name === 'AbortError') return } telecharge(blob, nom) }

  /* ================= la progression ================= */
  function progres() {
    const p = P(), d = defDe(p), m = moi(p), js = Object.keys(m.faits).sort(), n = js.length, T = total(p), somme = js.reduce((t, j) => t + m.faits[j].n, 0), bout = Math.min(T, Math.max(0, num(p))), vids = js.filter(j => VID.index.has(cle(p, E.id, j))), proch = PALIERS.find(x => x.j > n && (x.j <= T || !x.medaille));
    let h = '<div class="etroit page"><div class="chiffres">' + (d.u ? '<div><strong>' + somme.toLocaleString('fr-FR') + '</strong><span>' + esc(d.u) + (somme > 1 ? 's' : '') + ' en tout</span></div><div><strong>' + record(p).toLocaleString('fr-FR') + '</strong><span>ton record</span></div>' : '') + '<div><strong>' + n + '</strong><span>' + (n > 1 ? 'jours tenus' : 'jour tenu') + ' sur ' + T + '</span></div></div>';
    if (d.u && n) h += '<section><div class="deuxt"><h2>' + esc(d.u.replace(/^./, c => c.toUpperCase())) + 's par jour</h2><output id="lu"></output></div>' + courbe(p, d, m, bout) + '</section>';
    if (vids.length > 1) h += '<section><h2>Le premier jour, et maintenant</h2><div class="compare"><figure><video data-k="' + cle(p, E.id, vids[0]) + '" muted loop playsinline></video><figcaption>Jour ' + num(p, vids[0]) + (d.u ? ', ' + pl(m.faits[vids[0]].n, d.u) : '') + '</figcaption></figure><figure><video data-k="' + cle(p, E.id, vids[vids.length - 1]) + '" muted loop playsinline></video><figcaption>Jour ' + num(p, vids[vids.length - 1]) + (d.u ? ', ' + pl(m.faits[vids[vids.length - 1]].n, d.u) : '') + '</figcaption></figure></div>' + bouton('film', ic(I.film) + 'Faire le film de mon défi', 'doux') + '</section>';
    h += '<section><h2>Petits objectifs</h2>' + (proch ? '<div class="prochain">' + (proch.perso ? '<img src="persos/' + proch.perso + '.webp" alt="" width="320" height="320">' : '<span class="medaille">' + (proch.medaille ? proch.j : '') + '</span>') + '<p><b>Encore ' + pl(proch.j - n, 'jour') + '</b>' + (proch.perso ? PERSOS[proch.perso] + ' t’attend sur la marche ' + proch.j + '.' : proch.teinte ? 'Une nouvelle couleur pour tes persos.' : proch.t + '.') + '</p></div>' : '<p>Plus rien à débloquer. Respect.</p>') + '<div class="paliers">' + PALIERS.filter(x => x.j <= Math.max(T, 50)).map(x => '<span class="' + (n >= x.j ? 'eu' : '') + '">' + (n >= x.j ? ic(I.ok) : '') + x.j + '</span>').join('') + '</div></section>';
    h += '<section><h2>Jour par jour</h2><div class="cal">' + Array.from({ length: T }, (_, i) => { const j = plus(p.debut, i), f = m.faits[j], c = f ? 'eu' : j < m.arr ? 'hors' : j < auj() ? 'rate' : j === auj() ? 'la' : ''; return '<i class="' + c + '" title="Jour ' + (i + 1) + '">' + (T <= 100 ? i + 1 : '') + '</i>' }).join('') + '</div><p class="legende"><span><i class="eu"></i>tenu</span><span><i class="rate"></i>raté</span></p></section>'; return h + '</div>';
  }
  /* un jour = une barre ; un jour raté = un trou. On touche pour lire. */
  function courbe(p, d, m, bout) {
    const deb = Math.max(1, bout - 59), n = bout - deb + 1, W = 640, H = 220, B = 26, M = Math.max(1, ...Object.values(m.faits).map(f => f.n)), l = Math.min(46, (W - 44) / n), t = [M, Math.round(M / 2)].filter((x, i, a) => x > 0 && a.indexOf(x) === i); let s = '';
    for (const v of t) { const y = H - B - v / M * (H - B - 18); s += '<line x1="40" x2="' + W + '" y1="' + y + '" y2="' + y + '"/><text x="32" y="' + (y + 5) + '" text-anchor="end">' + v + '</text>' }
    for (let i = 0; i < n; i++) { const j = plus(p.debut, deb + i - 1), f = m.faits[j], x = 44 + i * l, e = Math.min(3, l * .15), h = f ? Math.max(4, f.n / M * (H - B - 18)) : 0, r = Math.min(5, (l - e) / 2, h); s += '<g data-j="' + (deb + i) + '" data-n="' + (f ? f.n : '') + '"><rect class="z" x="' + x + '" y="0" width="' + l + '" height="' + (H - B) + '"/>' + (f ? '<path d="M' + x + ' ' + (H - B) + 'v' + -(h - r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (l - e - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - r) + 'z"/>' : '') + '</g>'; if (i === 0 || i === n - 1 && n > 3) s += '<text x="' + (x + (l - e) / 2) + '" y="' + (H - 6) + '" text-anchor="' + (i ? 'end' : 'start') + '">jour ' + (deb + i) + '</text>' }
    return '<svg id="courbe" class="courbe" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(d.u) + 's par jour, de ' + (Object.values(m.faits)[0] || { n: 0 }).n + ' à ' + M + '">' + s + '</svg>';
  }
  async function branchePage() {
    const c = $('#courbe'); if (c) { const lis = e => { const g = document.elementFromPoint(e.clientX, e.clientY)?.closest('#courbe g'); if (!g) return; $$('g.ici', c).forEach(x => x.classList.remove('ici')); g.classList.add('ici'); $('#lu').textContent = 'jour ' + g.dataset.j + ' : ' + (g.dataset.n || 'raté') }; c.onpointermove = c.onpointerdown = lis }
    for (const v of $$('video[data-k]')) { v.src = await VID.url(v.dataset.k); v.play().catch(() => { }) }
  }

  /* ================= filmer ================= */
  const C = $('#camera'); let CA = null, verrou = null, brouillon = null, tic = 0;
  const fermeCam = () => { clearInterval(tic); if (CA) CA.ferme(); CA = null; try { verrou && verrou.release() } catch { } verrou = null; if (brouillon) URL.revokeObjectURL(brouillon.u); brouillon = null; if (C.open) C.close(); $('#c-corps').innerHTML = '' };
  C.addEventListener('close', () => { if (CA || brouillon) fermeCam() });
  const secours = t => '<div class="c-seul"><h2>' + t + '</h2><p>Filme avec ton téléphone, puis choisis la vidéo ici.</p><label class="fort">Choisir une vidéo<input type="file" accept="video/*" id="c-fichier"></label>' + (window.ESSAI ? bouton('essaiVideo', 'Prendre une vidéo d’essai', 'doux') : '') + bouton('fermeCam', 'Annuler', 'lien') + '</div>';
  async function filmer() {
    const p = P(), d = defDe(p), n = num(p); if (!C.open) C.showModal(); if (!VID.peutFilmer()) { $('#c-corps').innerHTML = secours('La caméra ne marche pas ici.'); return }
    $('#c-corps').innerHTML = '<canvas id="c-vue" width="480" height="640"></canvas><div class="c-haut">' + bouton('fermeCam', ic(I.croix), 'rond') + bouton('micro', ic(I.micro), 'rond' + (d.son ? ' on' : '')) + bouton('retourne', ic(I.tour), 'rond') + '</div><p id="c-mot">' + d.f + '</p><div class="c-bas"><button type="button" id="c-go" data-a="tourne" aria-label="Lancer la vidéo"><i></i></button><label class="c-import">Choisir une vidéo<input type="file" accept="video/*" id="c-fichier"></label></div>';
    const [a, b, c] = $$('.c-haut button'); a.setAttribute('aria-label', 'Fermer'); b.setAttribute('aria-label', 'Micro'); b.setAttribute('aria-pressed', !!d.son); c.setAttribute('aria-label', 'Changer de caméra');
    await document.fonts.load('44px Bagel').catch(() => { }); CA = new VID.Camera($('#c-vue'), { titre: 'Jour ' + n, sous: d.nom, chrono: d.s, son: d.son }); const x = CA; try { await x.ouvre() } catch { if (CA === x) { x.ferme(); CA = null; $('#c-corps').innerHTML = secours('Pas d’accès à la caméra.') } }
  }
  const MAX = 180;
  async function tourne() {
    const g = $('#c-go'), t = $('#c-mot'); if (!CA || !CA.flux) return; if (CA.debut) return coupe(); if (g.dataset.k) return; g.dataset.k = 1; const x = CA; $('.c-import').hidden = true; $$('.c-haut button').slice(1).forEach(b => b.hidden = true); t.className = 'compte';
    for (const k of [3, 2, 1]) { t.textContent = k; await new Promise(r => setTimeout(r, 800)); if (CA !== x) return } t.className = ''; t.textContent = ''; x.demarre(); g.classList.add('on'); g.setAttribute('aria-label', 'Arrêter la vidéo'); try { verrou = await navigator.wakeLock.request('screen') } catch { }
    tic = setInterval(() => { const s = x.secondes(); t.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (s >= MAX) coupe() }, 250);
  }
  async function coupe() { clearInterval(tic); const x = CA; if (!x) return; const b = await x.arrete(); CA = null; x.ferme(); if (!b || b.size < 2000) { mot('La vidéo est vide. On recommence.'); return filmer() } relit(b, x.duree) }
  async function relit(blob, duree) {
    const p = P(), d = defDe(p), o = objectif(d, num(p)); if (blob.size > 6e7) { mot('Cette vidéo est trop lourde. Une minute suffit.'); return } if (CA) { CA.ferme(); CA = null } const u = URL.createObjectURL(blob); brouillon = { blob, u, n: d.s && duree ? duree : o || (d.u ? 1 : 0) };
    $('#c-corps').innerHTML = '<video id="c-relit" src="' + u + '" autoplay loop muted playsinline></video><div class="c-poste">' + (d.u ? '<div class="combien"><button type="button" data-a="moins" aria-label="Un de moins">−</button><label><input id="c-n" inputmode="numeric" maxlength="5" value="' + brouillon.n + '" aria-label="Combien de ' + esc(d.u) + 's"><span>' + esc(d.u) + 's</span></label><button type="button" data-a="encore" aria-label="Un de plus">+</button></div>' : '') + bouton('poste', 'Poster') + bouton('refaire', 'Refaire', 'lien') + '</div>';
  }
  const compte = v => { const i = $('#c-n'); if (i) i.value = Math.max(0, Math.min(99999, (parseInt(i.value) || 0) + v)) };
  async function poste(btn) {
    const p = P(), d = defDe(p), t = auj(), m = moi(p), b = brouillon; if (!b || btn.disabled) return; const n = d.u ? Math.max(0, Math.min(99999, parseInt($('#c-n').value) || 0)) : 0; if (d.u && !n) { mot('Combien ? Même une, ça compte.'); return $('#c-n').focus() } if (fini(p) || avant(p)) { fermeCam(); return rend() } btn.disabled = true; btn.textContent = 'Un instant';
    const av = marche(p, m), k = cle(p, E.id, t), vig = await VID.vignette(b.blob), T = la(), ok = await VID.range(k, { blob: b.blob, vig, n, t: T }, E.id); m.faits[t] = { n, t: T, v: ok ? 1 : 0 }; m.vu = T; garde(); fermeCam(); if (!ok) mot('Jour validé, mais plus de place pour garder la vidéo.'); try { navigator.storage && navigator.storage.persist && navigator.storage.persist() } catch { }
    page = 'defi'; cam = Math.max(.6, av + .6); saut = E.id; rend(); scrollTo(0, 0); saut = undefined; glisse(vueCam, 900); AMIS.diffuse(); setTimeout(() => { saut = null; fete(p) }, calme.matches ? 0 : 1300);
  }
  function fete(p) {
    const n = tenus(moi(p)), x = PALIERS.find(q => q.j === n); if (!x || E.fetes[p.id + n]) return; E.fetes[p.id + n] = 1; garde(); const im = x.perso ? '<img class="gros" src="persos/' + x.perso + '-joie.webp" alt="" width="320" height="320">' : x.teinte ? '<img class="gros" src="' + image({ perso: E.perso, teinte: x.teinte }, 'joie') + '" alt="" width="320" height="320">' : '<span class="medaille grosse">' + x.j + '</span>';
    feuille(x.perso ? PERSOS[x.perso] + ' te rejoint.' : x.teinte ? 'Nouvelle couleur.' : x.j + ' jours.', '<div class="fete">' + im + '<p>' + pl(n, 'jour') + ' tenus.</p></div>' + (x.perso ? bouton('prend', 'Monter avec ' + PERSOS[x.perso], 'fort', x.perso) : x.teinte ? bouton('teinte', 'La porter', 'fort', x.teinte) : '') + bouton('ferme', 'Continuer', x.medaille ? 'fort' : 'lien'));
  }
  async function film() {
    const p = P(), d = defDe(p), l = Object.keys(moi(p).faits).sort().map(j => ({ k: cle(p, E.id, j), j })).filter(x => VID.index.has(x.k)); if (!l.length) return mot('Il faut au moins une vidéo.'); let stop = false; feuille('Ton film se prépare', '<p class="sous" id="f-av">Un petit bout de chaque jour, dans l’ordre. Garde cette page ouverte.</p><div class="jauge"><i id="f-j"></i></div>'); F.addEventListener('close', () => stop = true, { once: true });
    try { await document.fonts.load('58px Bagel'); const b = await VID.film(l, { couleur: d.c, titre: d.nom, sous: pl(l.length, 'jour'), fin: 'Tu tiens combien, toi ?', stop: () => stop }, (i, n) => { const j = $('#f-j'); if (j) j.style.width = i / n * 100 + '%' }); if (stop) return; const u = URL.createObjectURL(b); feuille('Ton film', '<video class="filmv" src="' + u + '" controls autoplay loop muted playsinline></video>' + bouton('envoieFilm', ic(I.envoi) + 'Envoyer')); FILM = b; F.addEventListener('close', () => URL.revokeObjectURL(u), { once: true }) } catch { if (!stop) feuille('Le film n’a pas marché', '<p class="sous">Ce navigateur ne sait pas l’assembler. Essaie avec Chrome ou Safari à jour.</p>') }
  }
  let FILM = null;

  /* ================= moi, mes défis ================= */
  function reglages() {
    const tt = teintes(); feuille('Toi', '<form id="f-moi"><label class="champ">Ton prénom<input name="nom" maxlength="16" required value="' + esc(E.nom) + '"></label><fieldset><legend>Ton perso</legend><div class="persos">' + Object.keys(PERSOS).map(k => { const a = persos().includes(k), q = PALIERS.find(x => x.perso === k); return '<label' + (a ? '' : ' class="ferme"') + '><input type="radio" name="perso" value="' + k + '"' + (k === E.perso ? ' checked' : '') + (a ? '' : ' disabled') + '><img src="' + image({ perso: k, teinte: a ? E.teinte : 0 }) + '" alt="' + PERSOS[k] + '" width="320" height="320">' + (a ? '' : '<span>' + q.j + ' jours</span>') + '</label>' }).join('') + '</div></fieldset>' + (tt.length > 1 ? '<fieldset><legend>Sa couleur</legend>' + choix('teinte', tt.map(t => [String(t), ['D’origine', 'Menthe', 'Rubis', 'Cosmos'][t]]), String(E.teinte)) + '</fieldset>' : '') + '<button class="fort">Enregistrer</button></form>' +
      '<section><h3>Ne pas oublier</h3><label class="champ">Un rappel tous les jours à<input type="time" id="h-rappel" value="' + (E.rappel || '18:30') + '"></label>' + bouton('rappel', ic(I.cloche) + 'Le mettre dans mon agenda', 'doux') + '</section><section><h3>Où vont tes vidéos ?</h3><p class="sous">Sur ton appareil et ceux de tes adversaires, nulle part ailleurs. Elles passent quand vous êtes sur l’appli en même temps, ou par quelqu’un du groupe qui les a déjà. Pour vous trouver, l’appli utilise un service gratuit, 0.peerjs.com : il voit ton adresse Internet, pas tes vidéos.</p></section>' + bouton('efface', 'Tout effacer', 'lien'));
  }
  const mesDefis = () => feuille('Tes défis', '<div class="mesdefis">' + Object.values(E.parts).map(p => { const d = defDe(p); return '<button type="button" class="undefi" style="--c:' + d.c + '" data-a="prendsDefi" data-v="' + p.id + '"' + (p === P() ? ' aria-current="true"' : '') + '>' + ic(d.i) + '<span><b>' + esc(d.nom) + '</b><small>' + (avant(p) ? 'commence le ' + beau(p.debut) : fini(p) ? 'terminé' : 'jour ' + num(p) + ' sur ' + total(p) + (moi(p).faits[auj()] ? ', fait' : ', à filmer')) + '</small></span></button>' }).join('') + '</div>' + bouton('nouveau', ic(I.plus) + 'Commencer un autre défi', 'doux') + bouton('quitte', 'Quitter « ' + esc(defDe(P()).nom) + ' »', 'lien'));
  function ficheAmi(i) { const p = P(), m = p.membres[i]; if (!m) return; if (i === E.id) return reglages(); const d = defDe(p), js = Object.keys(m.faits), s = js.reduce((t, j) => t + m.faits[j].n, 0), v = toutes(p).filter(x => x.i === i); feuille(esc(m.nom), '<div class="fete"><img class="gros" src="' + image(m, 'joie') + '" alt="" width="320" height="320"><p>' + pl(js.length, 'jour') + ' tenu' + (js.length > 1 ? 's' : '') + ', ' + (rates(p, m) || 'aucun') + ' raté' + (rates(p, m) > 1 ? 's' : '') + (d.u && s ? '. ' + pl(s, d.u) + ' en tout' : '') + '.</p></div>' + (v.length ? bouton('lire', 'Voir sa dernière vidéo', 'fort', v[0].k) : '') + (m.faits[auj()] || avant(p) || fini(p) ? '' : bouton('secoue', 'Secouer ' + esc(m.nom), 'doux', i)) + bouton('retire', 'Retirer ' + esc(m.nom) + ' du défi', 'lien', i), AMIS.relie(i) ? 'En ligne en ce moment' : '') }
  const ics = h => { const [a, b] = h.split(':'), j = auj().replace(/-/g, ''), p = P(); return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Defis entre amis//FR', 'BEGIN:VEVENT', 'UID:' + (p ? p.id : 'defi') + '@defis', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + j + 'T' + a + b + '00', 'DURATION:PT5M', 'RRULE:FREQ=DAILY' + (p ? ';UNTIL=' + p.fin.replace(/-/g, '') + 'T235959' : ''), 'SUMMARY:Filmer mon défi', 'DESCRIPTION:' + adresse(), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Filmer mon défi', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') };

  /* ================= assembler l'écran ================= */
  let page = 'defi', neufDefi = false; const VUES = { defi: ['Le défi', I.defi, defi], videos: ['Vidéos', I.film, videos], progres: ['Progrès', I.prog, progres] };
  function va(p) { page = p; neufDefi = false; saut = null; rend(); scrollTo(0, 0) }
  function rend() {
    const p = P(), vide = !p || neufDefi || recuLien, t = $('#tete'), b = $('#barre'); document.body.dataset.vue = recuLien ? 'invite' : vide ? 'choisir' : page; document.body.style.setProperty('--c', p && !vide ? defDe(p).c : recuLien ? defDe(recuLien.p).c : '#3E7BF2');
    const actif = document.activeElement, foc = actif && actif.dataset && actif.dataset.a ? '[data-a="' + actif.dataset.a + '"][data-v="' + CSS.escape(actif.dataset.v || '') + '"]' : '';
    if (vide) { b.hidden = true; t.innerHTML = p && neufDefi ? bouton('retour', 'Retour', 'lien') : ''; $('#page').innerHTML = recuLien ? invitation() : choisir(); return }
    const d = defDe(p), nb = toutes(p).filter(x => !x.moi && !E.lus[x.k]).length;
    t.innerHTML = '<button type="button" id="quel" data-a="mesDefis">' + ic(d.i) + '<span>' + esc(d.nom) + '</span>' + ic(I.bas) + '</button><button type="button" id="moi" data-a="reglages" aria-label="' + esc(E.nom) + ', réglages"><img src="' + image(E) + '" alt="" width="320" height="320"></button>';
    b.hidden = false; b.innerHTML = Object.entries(VUES).map(([k, [n, i]]) => '<button type="button" data-a="va" data-v="' + k + '"' + (k === page ? ' aria-current="page"' : '') + '>' + ic(i) + '<span>' + n + '</span>' + (k === 'videos' && nb ? '<em aria-label="' + nb + ' à voir">' + nb + '</em>' : '') + '</button>').join('');
    const garder = cam; $('#page').innerHTML = VUES[page][2](); if (page === 'defi') { if (tenu !== p.id + auj()) tenu = p.id + auj(); else if (saut !== null || derniere === page) { cam = garder; bornes = ''; bougeCam(cam) } placeCam(); prendsScene() } derniere = page; branchePage(); if (foc && document.activeElement === document.body) $(foc)?.focus({ preventScroll: true });
  }
  let tenu = '', derniere = '', enRend = 0; const rendDoux = () => { clearTimeout(enRend); enRend = setTimeout(() => { if (!$('dialog[open]') && !recuLien && !neufDefi && P()) rend() }, 120) };

  /* ---- les gestes ---- */
  const A = {
    ferme: () => F.close(), fermeL: () => $('#lecteur').close(), fermeCam, defi: regles, inviter, mesDefis, reglages, filmer, tourne, poste: (v, b) => poste(b), film, lire: k => { if (F.open) F.close(); lire(k) }, fiche: ficheAmi,
    va, retour: () => va('defi'), recentre: () => glisse(vueCam), nouveau() { if (F.open) F.close(); neufDefi = true; rend(); scrollTo(0, 0) }, refuse() { recuLien = null; history.replaceState(null, '', adresse2()); rend() },
    prendsDefi(i) { E.cur = i; garde(); F.close(); tenu = ''; va('defi') }, envoie: () => partage(phrase(P())), async copie() { try { await navigator.clipboard.writeText(lien(P())); mot('Lien copié.') } catch { feuille('Le lien', '<textarea readonly rows="5" aria-label="Lien">' + esc(lien(P())) + '</textarea>'); $('#feuille textarea').select() } if (window.ESSAI) ESSAI.partage() },
    refaire: () => { URL.revokeObjectURL(brouillon.u); brouillon = null; filmer() }, moins: () => compte(-1), encore: () => compte(1), essaiVideo: async () => relit(await ESSAI.video(E.perso, num(P())), 0),
    async retourne() { if (!CA) return; CA.face = CA.face === 'user' ? 'environment' : 'user'; try { await CA.ouvre() } catch { CA.face = 'user'; CA.ouvre().catch(() => { }) } }, async micro(v, b) { if (!CA) return; CA.son = !CA.son; await CA.ouvre().catch(() => { }); if (!CA) return; b.classList.toggle('on', CA.son); b.setAttribute('aria-pressed', CA.son); mot(CA.son ? 'On t’entendra.' : 'Sans le son.') },
    async envoieVideo(k) { const v = await VID.lit(k); if (v) envoieFichier(v.blob, nomFichier(k, v.blob.type)) }, envoieFilm: () => FILM && envoieFichier(FILM, 'mon-defi' + (FILM.type.includes('webm') ? '.webm' : '.mp4')), suivante() { ou++; montre() },
    async jetteVideo(k) { const [i, , j] = k.split('|'); if (j !== auj()) return mot('Seule la vidéo du jour peut être refaite.'); $('#lecteur').close(); E.cur = i; filmer() },
    reac(v) { const [, i, j] = listeL[ou].split('|'), m = moi(P()), k = i + '|' + j; if (m.reac[k] === +v) delete m.reac[k]; else m.reac[k] = +v; m.vu = la(); garde(); AMIS.diffuse(); $$('.reacs button').forEach((b, r) => b.setAttribute('aria-pressed', m.reac[k] === r)) },
    secoue(i) { const p = P(), m = p.membres[i]; if (AMIS.relie(i)) { AMIS.dit(i, { t: 'secoue', p: p.id }); mot(m.nom + ' a reçu la secousse.') } else partage(m.nom + ', ton jour ' + num(p) + ' t’attend. Il reste jusqu’à minuit. ' + adresse()) },
    prend(k) { E.perso = k; maj(); F.close(); rend() }, teinte(t) { E.teinte = +t; maj(); F.close(); rend() },
    retire(i) { const p = P(), n = p.membres[i].nom; feuille('Retirer ' + esc(n) + ' ?', '<p class="sous">Ses vidéos disparaissent de ton appareil, et il n’y aura plus d’échange entre vous dans ce défi.</p>' + bouton('retireOui', 'Retirer', 'fort', i) + bouton('ferme', 'Annuler', 'lien')) },
    async retireOui(i) { const p = P(); (p.vires ||= {})[i] = 1; for (const k of [...VID.index.keys()]) if (k.startsWith(p.id + '|' + i + '|')) await VID.jette(k); garde(); F.close(); rend() },
    quitte() { const p = P(); feuille('Quitter ce défi ?', '<p class="sous">Tes vidéos de ce défi seront effacées de cet appareil. Tes amis gardent celles qu’ils ont reçues.</p>' + bouton('quitteOui', 'Quitter', 'fort', p.id) + bouton('ferme', 'Je reste', 'lien')) },
    async quitteOui(i) { for (const k of [...VID.index.keys()]) if (k.startsWith(i + '|')) await VID.jette(k); delete E.parts[i]; E.cur = Object.keys(E.parts)[0] || ''; garde(); F.close(); tenu = ''; va('defi') },
    efface: () => feuille('Tout effacer ?', '<p class="sous">Tes défis et toutes les vidéos de cet appareil. Impossible de revenir en arrière.</p>' + bouton('effaceOui', 'Tout effacer') + bouton('ferme', 'Non, je garde', 'lien')), async effaceOui() { for (const k of [...VID.index.keys()]) await VID.jette(k); localStorage.removeItem(CLE); location.reload() },
    rappel() { const h = $('#h-rappel').value; if (!h) return; E.rappel = h; garde(); const b = new Blob([ics(h)], { type: 'text/calendar' }); if (window.ESSAI) return ESSAI.telecharge(b, 'rappel-defi.ics'); const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'rappel-defi.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); mot('Ouvre le fichier pour l’ajouter.') }
  };
  function maj() { for (const p of Object.values(E.parts)) Object.assign(moi(p), { nom: E.nom, perso: E.perso, teinte: E.teinte, vu: la() }); garde(); AMIS.diffuse() }
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b) });
  document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.id === 'f-defi') cree(f); if (f.id === 'f-accepte') accepte(f); if (f.id === 'f-moi') { const o = Object.fromEntries(new FormData(f)); prendsQui(o); if (o.teinte) E.teinte = +o.teinte; maj(); F.close(); rend() } });
  document.addEventListener('change', e => { const t = e.target; if (t.name === 'promesse') { const a = $('#autre'); a.hidden = t.value !== ''; if (!a.hidden) $('input', a).focus() } if (t.id === 'c-fichier' && t.files[0]) relit(t.files[0], 0) });
  /* minuit passe, ou l'on revient sur l'appli : les compteurs se remettent à l'heure, et les amis savent qu'on est là */
  let dernier = auj(); const reveil = () => { if (document.hidden) return; for (const p of Object.values(E.parts)) moi(p).vu = la(); garde(); AMIS.ouvre(); AMIS.diffuse(); if (dernier !== auj()) { dernier = auj(); rendDoux() } }; document.addEventListener('visibilitychange', reveil); setInterval(reveil, 60000);
  addEventListener('resize', () => { if (page === 'defi' && P() && !neufDefi && !recuLien) { bornes = ''; bougeCam(cam) } }); addEventListener('hashchange', () => { recuLien = lisLien(); if (recuLien && E.parts[recuLien.p.id]) recuLien = null; rend() });

  const outils = { etat: () => E, garde, rend: rendDoux, rendLiens: () => { }, la, jour, secoue: (p, i) => mot(p.membres[i].nom + ' te secoue : ton jour ' + num(p) + ' t’attend.', 'Filmer', () => { E.cur = p.id; page = 'defi'; rend(); filmer() }),
    nouvelles(p, i, a, b) { if (!a) mot(b.nom + ' relève le défi.'); else if (!a.faits[auj()] && b.faits[auj()]) mot(b.nom + ' vient de poster son jour ' + num(p) + '.') }, arrivee: () => rendDoux() };
  window.APPLI = { E: () => E, rend, va, auj, plus, rates, marche, perdants, objectif, total, num, garde, cle, lien, film, poste, relit, remet: () => { tenu = ''; saut = null; rend() } };
  (async () => { if (window.ESSAI && ESSAI.prepare) await ESSAI.prepare(); await VID.charge(); const l = lisLien(); if (l) { if (E.parts[l.p.id]) { E.cur = l.p.id; history.replaceState(null, '', adresse2()) } else recuLien = l } for (const p of Object.values(E.parts)) moi(p).vu = la(); garde(); /* les vidéos des autres ne restent que quinze jours */ for (const k of [...VID.index.keys()]) { const [p, i, j] = k.split('|'); if (i !== E.id && j < jour(-15) || !E.parts[p]) await VID.jette(k) } rend(); AMIS.lance(outils);
    if ('serviceWorker' in navigator && !window.ESSAI && !window.claude && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }) })();
})();
