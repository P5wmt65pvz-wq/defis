/* L’arrivée (on tient le doigt, la bille grossit et tombe dans le bocal), puis les questions, une à la fois, posées par ton perso. */

/* ---------- l’arrivée ---------- */
function arrivee(page = 0) {
  return new Promise(fin => {
    const pages = 3, AMI = AMIS.attend(); let n = page; /* AMI : quelqu’un m’a envoyé son lien */
    const haut = () => `<div class="p-haut">${n ? `<button type="button" class="rond" id="av" aria-label="Page précédente">${P('caret-left')}</button>` : ''}<div class="seg" role="img" aria-label="Page ${n + 1} sur ${pages}">${Array.from({ length: pages }, (_, i) => `<i class="${i <= n ? 'ok' : ''}"></i>`).join('')}</div></div>`, bas = t => `<div class="p-bas"><button type="button" class="gros" id="ap">${t}</button></div>`;
    const S = [
      () => `${haut()}<div class="a-bocal">${perso('panda', '', 'gauche')}<div id="ab"></div>${perso('fennec', '', 'droite')}</div><div class="mot"><h1>Une règle validée, une bille gagnée.</h1><p id="dit">Garde le doigt appuyé sur la bille pour essayer.</p></div><button type="button" class="empreinte" id="emp" aria-label="Garder le doigt appuyé">${bille('coccinelle')}</button><div class="p-bas"><button type="button" class="gros" id="ap" hidden>Continuer</button><button type="button" class="lien centre" id="saute">Passer</button></div>`,
      () => `${haut()}<div class="scene"><div class="eventail">${[13, 38, 61, 96, 80].map((c, k) => `<img src="cartes/${c}.webp" alt="" style="--i:${k - 2};--k:${k}">`).join('')}</div><h1>Une journée réussie, un paquet de cartes.</h1><p>Il y a 96 cartes à collectionner. Elles se gagnent, elles ne s’achètent pas.</p></div>${bas('Continuer')}`,
      () => `${haut()}<div class="scene">${AMI ? `<div class="foule seul">${perso(AMI.e.k, 'joie')}</div><h1>${esc(AMI.e.p)} t’invite.</h1><p>${AMI.g ? 'Chacun garde ses règles, et vous suivez vos journées ensemble.' : 'Vous gardez chacun vos règles et vous remplissez le même bocal.'}</p>` : `<div class="foule">${['tortue', 'chat', 'panda', 'mouton', 'fennec', 'cerbere'].map(p => perso(p)).join('')}</div><h1>En solo ou à plusieurs.</h1><p>Tu peux inviter un ami pour remplir le même bocal, ou créer un groupe.</p>`}</div>${bas('Commencer')}`
    ];
    const va = i => { n = i; dessine() };
    function dessine() {
      const c = plein(S[n](), 'arrivee', { nom: 'Bienvenue', retour: () => n ? va(n - 1) : null }), ap = $('#ap', c); if ($('#av', c)) $('#av', c).onclick = () => va(n - 1); if (ap) ap.onclick = () => n < pages - 1 ? va(n + 1) : fin(); if (n) return;
      const L = MES_BILLES.concat(MES_BILLES.slice(1, 6)).map(b => ({ id: b.id, o: 'x', v: 1, r: 19 })), J = COUR.pose($('#ab', c), L), e = $('#emp', c), b = $('.bj', e); $('#saute', c).onclick = () => va(1);
      empreinte(e, 1300, k => b.style.setProperty('--z', .34 + .66 * k), async () => { const r = e.getBoundingClientRect(), v = $('.appui', J.z).getBoundingClientRect(); e.classList.add('parti'); if (!CALME) await COUR.lance(r.x + r.width / 2, r.y + r.height / 2, v.x + v.width / 2, v.y, { id: 'coccinelle', t: 62, k: .6 }); if (!e.isConnected) return; J.b.verse([{ id: 'coccinelle', o: 'moi', v: 1, r: 19 }], 60); $$('.a-bocal .perso', c).forEach(i => { i.src = MONDE.persoHumeur(i.getAttribute('src'), 'joie'); i.classList.add('content') });
        $('.mot h1', c).textContent = 'Voilà, tu sais t’en servir.'; $('#dit', c).textContent = 'Chaque jour, garde le doigt appuyé sur les règles que tu as respectées. Quand le bocal est plein, ta semaine est réussie.'; e.hidden = true; $('#saute', c).hidden = true; ap.hidden = false; ap.focus({ preventScroll: true }) });
    }
    dessine();
  });
}
/* la bille qu’on tient : avance(0..1) pendant, puis fait() ; on relâche trop tôt, elle redescend */
function empreinte(b, ms, avance, fait) {
  let k = 0, bas = false, der = 0, fini = false, tourne = false; const maj = () => { b.style.setProperty('--p', k); avance(doux(k)) };
  const pas = t => { if (!b.isConnected || fini) return; const d = Math.min(60, t - der); der = t; k = Math.max(0, Math.min(1, k + (bas ? d / ms : -d / 420))); maj(); if (k >= 1) { fini = true; tourne = false; SON.stop(); SON.pose(); vibre([18, 40, 30]); b.classList.remove('tient'); b.classList.add('fait'); const r = b.getBoundingClientRect(); pouf(r.x + r.width / 2, r.y + r.height / 2, '#FFC928', 16); return fait() } if (bas || k > 0) requestAnimationFrame(pas); else tourne = false };
  const part = () => { if (fini) return; bas = true; b.classList.add('tient'); SON.roule(); vibre(8); if (!tourne) { tourne = true; der = performance.now(); requestAnimationFrame(pas) } }, leve = () => { bas = false; b.classList.remove('tient'); SON.stop() };
  b.addEventListener('pointerdown', e => { if (e.button) return; b.setPointerCapture(e.pointerId); part() }); b.addEventListener('pointerup', leve); b.addEventListener('pointercancel', leve);
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); part() } }); b.addEventListener('keyup', leve); b.addEventListener('click', e => { if (e.detail === 0 && !fini && !bas) { k = .999; bas = true; if (!tourne) { tourne = true; der = performance.now(); requestAnimationFrame(pas) } } });
}

/* ---------- le fil des questions : une réponse mène à la suivante, et on peut toujours revenir en arrière ---------- */
const RETOUR = { retour: 1 };
async function fil(script, total) {
  const R = [];
  for (;;) {
    let i = 0; const dem = async (k, spec) => { if (i < R.length) { if (R[i].k === k) return R[i++].v; R.length = i } const r = await question(typeof spec === 'function' ? spec() : spec, R, total); if (r === RETOUR) throw RETOUR; R.push({ k, v: r.v }); i++; return r.v };
    try { return await script(dem) } catch (x) { if (x !== RETOUR) throw x; if (!R.length) return null; R.pop() }
  }
}
function question(q, R, total) {
  return new Promise(ok => {
    const c = plein(`<div class="p-haut"><button type="button" class="rond" id="av" aria-label="Revenir en arrière">${P('caret-left')}</button><div class="seg" aria-hidden="true">${Array.from({ length: total || 6 }, (_, i) => `<i class="${i <= R.length ? 'ok' : ''}"></i>`).join('')}</div></div><div class="fil"><div class="demande">${perso(E.perso, q.h || '')}<div><h1>${uni(esc(q.q))}</h1>${q.sous ? `<p class="sous">${q.sous}</p>` : ''}</div></div><div class="rep">${q.choix ? choix(q.choix.map((x, i) => ({ ...x, a: `data-i="${i}"` }))) : q.html || ''}</div></div>${q.pied ? `<div class="p-bas">${q.pied}</div>` : ''}`, 'questions', { nom: q.q, retour: () => ok(RETOUR) });
    $('#av', c).onclick = () => ok(RETOUR); let pris = false; const rep = v => { if (!pris) { pris = true; ok({ v }) } };
    $$('.choix [data-i]', c).forEach(b => b.onclick = async () => { if (pris) return; b.classList.add('pris'); vibre(8); SON.pose(); await attends(240); rep(q.choix[b.dataset.i].v) }); if (q.fait) q.fait(c, rep);
  });
}
/* une liste de réponses sur papier : pictogramme, titre, précision */
const choix = L => `<div class="choix">${L.map(x => `<button type="button" ${x.a} class="${x.pris ? 'pris' : ''}" style="--c:${x.c || '#FFD84D'}"><i>${P(x.p)}</i><span><b>${esc(x.t)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}</span></button>`).join('')}</div>`;

/* ---------- qui es-tu : prénom, perso, bille ---------- */
const etapePrenom = { q: 'Bonjour ! Comment t’appelles-tu ?', html: `<label class="cache" for="pn">Ton prénom</label><input class="champ" id="pn" maxlength="14" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" placeholder="Prénom ou surnom">`, pied: '<button type="button" class="gros" id="ok" disabled>Continuer</button>', fait(c, rep) { const i = $('#pn', c), b = $('#ok', c), v = () => { b.disabled = !i.value.trim() }; i.value = E.prenom; v(); i.oninput = v; b.onclick = () => rep(i.value.trim().replace(/\s+/g, ' ')); i.onkeydown = e => { if (e.key === 'Enter' && !b.disabled) b.click() }; if (!/Android|iPhone|iPad/i.test(navigator.userAgent)) i.focus({ preventScroll: true }) } };
const lesSix = (id, extra = '') => `<div class="six" role="radiogroup" aria-label="Les personnages">${MONDE.PERSOS.map(p => `<button type="button" role="radio" aria-checked="${p.id === id}" data-p="${p.id}" ${extra}>${perso(p.id)}<b>${PERSOS[p.id]}</b></button>`).join('')}</div>`;
const lesBilles = (id, extra = '') => `<div class="dix" role="radiogroup" aria-label="Les billes">${MES_BILLES.map(b => `<button type="button" role="radio" aria-checked="${b.id === id}" data-b="${b.id}" ${extra}>${bille(b.id)}<span>${b.nom}</span></button>`).join('')}</div>`;
const etapePerso = () => ({ q: `${E.prenom}, choisis ton personnage.`, sous: 'Il t’accompagnera sur l’accueil. Tu pourras en changer plus tard.', html: lesSix(E.vu.persoPris ? E.perso : ''), fait(c, rep) { let p = 0; $$('[data-p]', c).forEach(b => b.onclick = async () => { if (p) return; p = 1; b.setAttribute('aria-checked', 'true'); const i = $('img', b); i.src = persoImg(b.dataset.p, 'joie'); vibre(8); SON.pose(); await attends(420); rep(b.dataset.p) }) } });
const etapeBille = { q: 'Choisis ta bille.', h: 'joie', sous: 'Elle tombera dans le bocal à chaque règle validée.', html: lesBilles(''), fait(c, rep) { let p = 0; $$('[data-b]', c).forEach(b => b.onclick = async () => { if (p) return; p = 1; b.setAttribute('aria-checked', 'true'); vibre(8); SON.tinte(.9, 14); await attends(420); rep(b.dataset.b) }) } };

/* ---------- les étapes ---------- */
const DEBUTS = c => { const o = [[c, 'Aujourd’hui'], [D.plus(c, 1), 'Demain']], l = D.plus(D.lundi(c), 7); if (l > D.plus(c, 1)) o.push([l, 'Lundi']); const d = D.date(c), p = D.prochainDepart(c), m = D.ecart(c, p) <= MAXD ? p : D.cle(new Date(d.getFullYear(), d.getMonth() + 1, 1, 12)); if (!o.some(x => x[0] === m)) o.push([m, 'Le ' + D.dit(m)]); return o };
/* le premier jour : les départs les plus courants, ou n’importe quelle date dans les 90 jours */
const MAXD = 90, choixDate = (id, deb) => { const c = D.auj(), L = DEBUTS(c), a = L.some(x => x[0] === deb); return `<div class="puces" role="radiogroup" aria-label="Le premier jour" id="${id}">${L.map(([k, t]) => `<button type="button" class="puce" role="radio" data-c="${k}" aria-checked="${k === deb}">${t}</button>`).join('')}<label class="puce date-l" aria-checked="${!a}"><span>${a ? 'Une autre date' : 'Le ' + D.dit(deb)}</span><input type="date" min="${c}" max="${D.plus(c, MAXD)}" value="${deb}" aria-label="Une autre date"></label></div>` };
const brancheDate = (z, prend) => {
  const l = $('.date-l', z), i = $('input', l), choisi = (v, el) => { $$('.puce', z).forEach(o => o.setAttribute('aria-checked', o === el)); prend(v) };
  $$('button', z).forEach(b => b.onclick = () => { $('span', l).textContent = 'Une autre date'; choisi(b.dataset.c, b) }); i.onclick = () => { try { i.showPicker() } catch { } };
  i.onchange = () => { const v = i.value; if (!/^\d{4}-\d\d-\d\d$/.test(v) || v < i.min || v > i.max) return dis('Choisis une date dans les 90 jours.'); $('span', l).textContent = 'Le ' + D.dit(v); choisi(v, l) };
};
const ORDRE_PAS = ['table', 'dehors', 'dodo', 'soda', 'lire', 'merci', 'ecran', 'sport', 'pas'];
const frequence = f => f >= 7 ? 'Tous les jours' : f + ' fois par semaine';
/* une ligne de cahier qu’on garde ou qu’on barre d’un toucher */
const aGarder = (r, s) => `<button type="button" class="regle va ${r.on ? 'ok' : ''}" role="checkbox" aria-checked="${r.on}" data-id="${esc(r.id)}" style="--c:${r.c}"><i class="sceau">${P(r.p)}</i><span><b>${esc(r.n)}</b><small>${s}</small></span><i class="coche">${r.on ? CHECK : ''}</i></button>`;
const RESOLUTIONS = ['lire', 'ecran', 'sport', 'clope', 'reviser', 'couche', 'ranger', 'soda', 'dehors', 'cote'], MAXR = 12, tropR = () => dis('Douze au maximum, c’est déjà beaucoup.');
const etapeRegles = (mode, prog = 'tout', res = prog === 'resolution') => ({
  q: res ? 'Quelles sont tes résolutions ?' : 'Voici tes premières règles.', sous: res ? 'Touche celles que tu veux tenir, ou écris la tienne. Une seule suffit pour commencer.' : 'Touche celles que tu veux retirer. Tu pourras tout modifier plus tard.', html: `<div id="lr"${res ? ' class="libre-choix"' : ''}></div>`, pied: `<button type="button" class="gros" id="ok"></button><button type="button" class="lien centre" id="plus">${P('plus')}${res ? 'Écrire la mienne' : 'Ajouter une règle'}</button>`,
  fait(c, rep) {
    const nom = res ? 'résolution' : 'règle', L = (res ? RESOLUTIONS : prog !== 'tout' ? PROGRAMMES.find(x => x.id === prog).r : mode === 'pas' ? ORDRE_PAS : DEPART).map(id => ({ ...REGLES.find(r => r.id === id), on: !res })), pas = r => { const i = L.filter(x => x.on).indexOf(r); return !r.on ? '' : i < 3 ? 'Dès le premier jour' : 'À partir du jour ' + (1 + 2 * (i - 2)) };
    const vue = () => { const on = L.filter(r => r.on); $('#lr', c).innerHTML = `<section class="cahier">${mode === 'pas' ? `<div class="regles">${L.map(r => aGarder(r, pas(r))).join('')}</div>` : Object.keys(GROUPES).map(g => { const l = L.filter(r => r.g === g); return l.length ? `<h2>${GROUPES[g]}</h2><div class="regles">${l.map(r => aGarder(r, r.f < 7 ? frequence(r.f) : '')).join('')}</div>` : '' }).join('')}</section>`; const b = $('#ok', c); b.disabled = !on.length; b.textContent = on.length > 1 ? 'Garder ces ' + on.length + ' ' + nom + 's' : on.length ? 'Garder cette ' + nom : 'Choisis au moins une ' + nom; $$('#lr [data-id]', c).forEach(b => b.onclick = () => { const r = L.find(r => r.id === b.dataset.id); if (!r.on && on.length >= MAXR) return tropR(); r.on = !r.on; vibre(6); vue(); const f = $(`#lr [data-id="${CSS.escape(r.id)}"]`, c); if (f) f.focus({ preventScroll: true }) }) };
    vue(); $('#plus', c).onclick = () => { if (L.filter(r => r.on).length >= MAXR) return tropR(); const prend = r => { L.push({ ...r, on: true }); vue() }; if (res) ecrisRegle(prend); else ajouteRegle(L.map(r => r.id), prend) }; $('#ok', c).onclick = () => rep(L.filter(r => r.on).map(({ on, ...r }) => r));
  }
});
/* la bibliothèque de règles, et la sienne */
function ajouteRegle(deja, prend) {
  const L = REGLES.filter(r => !deja.includes(r.id)); feuille('Ajouter une règle', `<button type="button" class="gros vide petit" id="moi">${P('pencil-simple')}Écrire ma propre règle</button>` + Object.keys(GROUPES).map(g => { const l = L.filter(r => r.g === g); return l.length ? `<h3 class="t">${GROUPES[g]}</h3><div class="bloc lignes">${l.map(r => `<button type="button" class="ligne" data-id="${r.id}"><i class="sceau" style="--c:${r.c}">${P(r.p)}</i><span><b>${esc(r.n)}</b>${r.f < 7 ? `<small>${frequence(r.f)}</small>` : ''}</span>${P('plus')}</button>`).join('')}</div>` : '' }).join(''));
  $('#moi').onclick = () => ecrisRegle(prend); $$('#feuille [data-id]').forEach(b => b.onclick = () => { const r = REGLES.find(r => r.id === b.dataset.id); fermeFeuille(); prend({ ...r }); dis('Règle « ' + r.n + ' » ajoutée.') });
}
function ecrisRegle(prend) {
  const r = { id: 'm' + Date.now().toString(36), n: '', g: 'fais', p: 'star', c: '#FFC928', f: 7, s: '' }, puce = (v, t, on, x = '') => `<button type="button" class="puce" data-v="${v}" aria-pressed="${on}" ${x}>${t}</button>`;
  feuille('Ta règle', `<label class="cache" for="nr">Ta règle</label><input class="champ" id="nr" maxlength="40" placeholder="Exemple : arroser les plantes" autocomplete="off"><h3 class="t">Type de règle</h3><div class="puces" id="gr">${Object.entries(GROUPES).map(([k, v]) => puce(k, v, r.g === k)).join('')}</div><h3 class="t">À quelle fréquence ?</h3><div class="puces" id="fr">${[7, 5, 3, 2, 1].map(f => puce(f, frequence(f), r.f === f)).join('')}</div><h3 class="t">Choisis un dessin</h3><div class="dessins" id="pr">${PICTOS_LIBRES.map((p, i) => `<button type="button" data-v="${p}" data-c="${COULEURS[i % COULEURS.length]}" aria-pressed="${r.p === p}" aria-label="Dessin ${i + 1}" class="sceau" style="--c:${COULEURS[i % COULEURS.length]}">${P(p)}</button>`).join('')}</div>`, '<button type="button" class="gros" id="ok" disabled>Ajouter cette règle</button>');
  const v = () => { $('#ok').disabled = $('#nr').value.trim().length < 2 }; $('#nr').oninput = v; v(); setTimeout(() => $('#nr') && $('#nr').focus(), 350); for (const [s, f] of [['#gr', x => r.g = x.v], ['#fr', x => r.f = +x.v], ['#pr', x => { r.p = x.v; r.c = x.c }]]) $$(s + ' button').forEach(b => b.onclick = () => { f(b.dataset); $$(s + ' button').forEach(o => o.setAttribute('aria-pressed', o === b)) });
  $('#ok').onclick = () => { r.n = $('#nr').value.trim(); fermeFeuille(); prend(r); dis('Règle « ' + r.n + ' » ajoutée.') };
}

/* la signature : un trait d’encre bleue, gardé en quelques points */
const ENCRE_B = '#1F3BB0';
const etapeSignature = (texte, dates = true) => ({
  q: 'Signe pour t’engager.', html: `<div class="promesse"><p id="texte"></p><div class="signe"><canvas aria-label="Zone de signature"></canvas><span>Signe ici, avec le doigt</span><button type="button" class="lien" id="ef" hidden>Effacer</button></div></div>${dates ? `<p class="sous" style="margin-top:20px">Quand veux-tu commencer ?</p>${choixDate('deb', D.auj())}` : ''}`, pied: '<button type="button" class="gros" id="ok" disabled>Je signe</button>',
  fait(c, rep) {
    let deb = D.auj(); const z = $('.signe', c), cv = $('canvas', z), dpr = Math.min(3, devicePixelRatio || 1), traits = []; let L = 0, cour = null; const t = () => $('#texte', c).textContent = texte(deb); t(); if (dates) brancheDate($('#deb', c), v => { deb = v; t() });
    const W = z.clientWidth, H = z.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ENCRE_B; const ok = v => { $('#ok', c).disabled = !v; $('#ef', c).hidden = !v; $('.signe span', c).hidden = !!(v || traits.length) };
    const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.x, e.clientY - r.y, e.timeStamp] }; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); cour = [pt(e)]; traits.push(cour); $('.signe span', c).hidden = true };
    cv.onpointermove = e => { if (!cour) return; for (const v of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { const a = cour[cour.length - 1], b = pt(v), d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1.6) continue; const vit = d / Math.max(1, b[2] - a[2]), w = Math.max(1.5, 4.4 - vit * 1.5); a[3] = a[3] ? a[3] * .7 + w * .3 : w; b[3] = a[3]; g.lineWidth = b[3]; g.beginPath(); const p = cour[cour.length - 2] || a; g.moveTo((p[0] + a[0]) / 2, (p[1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.stroke(); cour.push(b); L += d } if (L > 60) ok(true) };
    cv.onpointerup = cv.onpointercancel = () => cour = null; $('#ef', c).onclick = () => { traits.length = 0; L = 0; g.clearRect(0, 0, W, H); ok(false) };
    /* sans doigt ni souris : une croix au clavier */
    cv.tabIndex = 0; cv.onkeydown = e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); const y = H * .3, b = H * .75; traits.push([[W / 2 - 40, y, 0], [W / 2 + 40, b, 0]], [[W / 2 + 40, y, 0], [W / 2 - 40, b, 0]]); g.lineWidth = 3; g.beginPath(); for (const l of traits.slice(-2)) { g.moveTo(l[0][0], l[0][1]); g.lineTo(l[1][0], l[1][1]) } g.stroke(); L = 99; ok(true) };
    $('#ok', c).onclick = () => { vibre([14, 40, 22]); SON.pose(); rep({ deb, signe: trace(traits, W, H) }) };
  }
});
/* un tracé en « d » de svg, sur une boîte de 300 × 160, avec peu de points */
const trace = (T, W, H) => { const P = T.flat(), x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1])), k = Math.min(290 / Math.max(20, x1 - x0), 150 / Math.max(20, y1 - y0)), f = p => (5 + (p[0] - x0) * k).toFixed(0) + ' ' + (5 + (p[1] - y0) * k).toFixed(0); let d = ''; for (const t of T) { let der = null; t.forEach((p, i) => { if (der && i < t.length - 1 && Math.hypot(p[0] - der[0], p[1] - der[1]) < 3.4) return; d += (der ? 'L' : 'M') + f(p); der = p }); if (t.length === 1) d += 'l1 1' } return d.slice(0, 6000) };
const signature = (d, h = 70) => d ? `<svg class="sg" viewBox="0 0 300 160" style="height:${h}px" aria-label="Ta signature" role="img"><path d="${esc(d)}" fill="none" stroke="${ENCRE_B}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>` : '';

/* ---------- la conversation ---------- */
const plage = d => 'Je m’engage à respecter mes règles pendant 90 jours, du ' + D.dit(d) + ' au ' + D.dit(D.plus(d, 89)) + '.';
async function questions(but) { if (!window.ESSAI) RAPPEL.serveur();
  const neuf = !E.vu.bienvenue || !E.prenom, base = { regles: 6, resolution: 4, pompes: 4, defi: 2 }[but] || 6, r = await fil(async dem => {
    if (neuf) { E.prenom = await dem('prenom', etapePrenom); E.perso = await dem('perso', etapePerso); E.vu.persoPris = 1; E.bille = await dem('bille', etapeBille); garde() }
    const b = but || await dem('but', { q: 'Par quoi veux-tu commencer ?', choix: [{ v: 'regles', t: 'Un parcours de 90 jours', d: 'Quelques règles à respecter chaque jour.', p: 'jar', c: '#FF8F6E' }, { v: 'resolution', t: 'Mes résolutions', d: 'Une ou plusieurs, à tenir pendant 90 jours.', p: 'flag-checkered', c: '#9BE3A8' }, { v: 'pompes', t: '365 pompes', d: 'Une pompe le premier jour, 365 le dernier.', p: 'hand-fist', c: '#7CC7F2' }, { v: 'defi', t: 'Un défi de 30 jours', d: 'Un exercice par jour, pendant 30 jours.', p: 'trophy', c: '#FFC928' }] });
    if (b === 'pompes') return { b, ...await scriptPompes(dem) };
    if (b === 'defi') return { b, id: await dem('lequel', { q: 'Quel défi veux-tu faire ?', sous: 'Une case par jour. Si tu manques un jour, tu gardes tes cases.', choix: DEFIS.map(d => ({ v: d.id, t: d.n, d: (d.q === d.n ? '' : d.q + '. ') + d.d, p: pictoDefi(d.id), c: d.c })) }) };
    let mode = 'fond', regles;
    if (b === 'resolution') regles = await dem('quoi', etapeRegles('fond', 'resolution'));
    else { const prog = await dem('prog', { q: 'Qu’est-ce que tu veux améliorer ?', sous: 'On te prépare une liste de règles. Tu pourras la modifier.', choix: PROGRAMMES.map(x => ({ v: x.id, t: x.n, d: x.d, p: x.p, c: x.c })) }); mode = await dem('mode', { q: 'À quel rythme veux-tu commencer ?', choix: Object.entries(MODES).map(([v, m], i) => ({ v, t: m.n, d: m.d, p: m.p, c: ['#FF8F6E', '#9BE3A8', '#7CC7F2'][i] })) }); regles = await dem('regles', etapeRegles(mode, prog)) }
    const sg = await dem('signe', etapeSignature(b === 'resolution' && regles.length === 1 ? d => '« ' + regles[0].n + ' », ' + frequence(regles[0].f).toLowerCase() + ' pendant 90 jours, du ' + D.dit(d) + ' au ' + D.dit(D.plus(d, 89)) + '.' : plage)), rappel = await dem('rappel', etapeRappel); return { b, mode, regles, debut: sg.deb, signe: sg.signe, rappel };
  }, base + (neuf ? 3 : 0));
  if (!r) return false; const premier = !E.vu.bienvenue;
  if (r.b === 'pompes') E.pompes = { debut: r.debut, faits: {}, enjeu: r.enjeu || '', avec: r.avec || '', signe: r.signe }; else if (r.b === 'defi') E.defis[r.id] = { debut: D.auj(), faits: {} }; else { creeSaison(r); RAPPEL.suit() }
  if (premier) { E.vu.bienvenue = 1; E.cartes.paquets += 5; E.cartes.gagnes.bienvenue = 5 } garde(); return { ...r, premier };
}
function creeSaison({ mode, regles, debut, signe }) { E.saison = { debut, mode, modes: [[debut, mode]], duree: 90, sansfin: 0, signe, regles: regles.map((r, i) => ({ ...r, d: mode === 'pas' && i > 2 ? D.plus(debut, 2 * (i - 2)) : debut })) } }

async function scriptPompes(dem) {
  await dem('quoi', { q: 'Une pompe le premier jour, 365 le dernier.', sous: 'Tu ajoutes une pompe chaque jour, en autant de fois que tu veux. Le début est facile, pour prendre l’habitude.', html: `<div class="bloc"><div class="marches" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="height:${6 + 94 * (i + 1) / 12}%;animation-delay:${.3 + i * .05}s"></i>`).join('')}</div><div class="bouts"><span>1 pompe</span><span>365 pompes</span></div><div class="trois"><div><b>365</b><span>jours</span></div><div><b class="long">66 795</b><span>pompes en tout</span></div><div><b>1</b><span>de plus par jour</span></div></div></div><p class="mieux">Les pompes sur les genoux ou contre un mur comptent aussi. En cas de douleur à l’épaule ou au poignet, arrête-toi et repose-toi.</p>`, pied: '<button type="button" class="gros" id="ok">Continuer</button>', fait: (c, rep) => $('#ok', c).onclick = () => rep(1) });
  const a = await dem('avec', { q: 'En solo ou avec un ami ?', choix: [{ v: 'seul', t: 'En solo', d: 'Tu pourras inviter quelqu’un plus tard.', p: 'user', c: '#7CC7F2' }, { v: 'ami', t: 'Avec un ami', d: 'Chacun voit où en est l’autre.', p: 'users', c: '#FF8F6E' }] }); let enjeu = '';
  if (a === 'ami') enjeu = await dem('enjeu', { q: 'La première personne qui s’arrête…', html: choix(ENJEUX.map((t, i) => ({ a: `data-t="${esc(t)}"`, t: '… ' + t, p: ['fork-knife', 'ticket', 'hands-clapping', 'trophy'][i], c: ['#FFB86B', '#C9B8FF', '#7FE0D6', '#FFC928'][i] }))) + '<label class="cache" for="ej">Un autre enjeu</label><input class="champ" id="ej" maxlength="50" placeholder="… une autre idée" autocomplete="off" style="margin-top:14px">', pied: '<button type="button" class="gros" id="ok" disabled>Valider</button>', fait(c, rep) { $$('[data-t]', c).forEach(b => b.onclick = () => rep(b.dataset.t)); $('#ej', c).oninput = e => $('#ok', c).disabled = e.target.value.trim().length < 3; $('#ok', c).onclick = () => rep($('#ej', c).value.trim()) } });
  const s = await dem('signe', etapeSignature(d => 'Une pompe le ' + D.dit(d) + ', 365 pompes le ' + D.dit(D.plus(d, 364), { day: 'numeric', month: 'long', year: 'numeric' }) + '.')); return { avec: a, enjeu, debut: s.deb, signe: s.signe };
}

/* ---------- le premier jour : le bocal est fermé, on l’ouvre en trois touchers ---------- */
const aOuvrir = c => { const S = E.saison; return !!S && c === S.debut && !E.vu['o' + S.debut] && !Object.keys(E.jours[c] || {}).length };
function ouverture() {
  const S = E.saison; E.vu['o' + S.debut] = 1; garde();
  return new Promise(fin => {
    const clos = () => { fermePlein(); fin() }, c = plein(`<div class="scene ouvre"><h1>C’est le jour 1${E.prenom ? ', ' + esc(E.prenom) : ''}.</h1><p id="ot">Touche le bocal trois fois pour l’ouvrir.</p><div class="a-bocal">${perso(E.perso, 'effort', 'gauche')}<button type="button" class="clos" id="bo" aria-label="Ouvrir le bocal"><span id="ab"></span><i class="couv" aria-hidden="true"></i></button></div></div><div class="p-bas"><button type="button" class="gros" id="ok" hidden>Voir mes règles</button><button type="button" class="lien centre" id="saute">Passer</button></div>`, 'arrivee jour1', { nom: 'Jour 1', retour: () => clos() });
    const J = COUR.pose($('#ab', c), []), b = $('#bo', c); let n = 0; $('#saute', c).onclick = $('#ok', c).onclick = clos;
    b.onclick = () => {
      if (n > 2) return; n++; b.dataset.n = n; b.classList.remove('secoue'); void b.offsetWidth; b.classList.add('secoue'); vibre(12 * n); if (n < 3) { SON.pose(); $('#ot', c).textContent = n === 1 ? 'Encore deux fois.' : 'Encore une fois.'; return }
      SON.fete(); vibre([20, 50, 40]); const r = b.getBoundingClientRect(), i = $('.ouvre .perso', c); pouf(r.x + r.width / 2, r.y + r.height * .12, '#FFC928', 22); $('h1', c).textContent = S.sansfin ? 'Ton parcours commence.' : 'Tes 90 jours commencent.'; $('#ot', c).textContent = 'Chaque règle validée ajoute une bille dans ce bocal.'; i.src = persoImg(E.perso, 'joie'); i.classList.add('content');
      setTimeout(() => { if (b.isConnected) J.b.verse(Array.from({ length: 3 }, () => ({ id: E.bille, o: 'moi', v: 1, r: 19 })), 130) }, 260); $('#saute', c).hidden = true; $('#ok', c).hidden = false; $('#ok', c).focus({ preventScroll: true });
    };
  });
}
