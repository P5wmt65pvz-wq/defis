/* 365 pompes : jour 1, une pompe ; jour 2, deux pompes ; jusqu'à 365. À deux. Une page, un gros bouton. */
const $ = s => document.querySelector(s), CLE = 'pompes365.v1', NS = 'http://www.w3.org/2000/svg';
const VIDE = { secret: '', moi: '', nom: '', debut: '', e: {}, v: {}, file: [], ami: null, vu: {}, sale: 0 };
let E = { ...VIDE }; try { E = { ...VIDE, ...JSON.parse(localStorage.getItem(CLE) || '{}') } } catch { }
const ecrit = () => { try { localStorage.setItem(CLE, JSON.stringify(E)) } catch { } };
const sel = (n, f) => { $(n).hidden = !f }, ech = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), propre = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 16);
let motT; function mot(t, ms = 3600) { const m = $('#mot'); m.textContent = t; m.classList.add('on'); clearTimeout(motT); motT = setTimeout(() => m.classList.remove('on'), ms) }
const FMT = (j, o) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o }).format(new Date(j + 'T12:00Z'));
const amiNom = () => E.ami ? E.ami.nom : 'ton ami', carnet = () => ({ nom: E.nom, debut: E.debut, e: E.e, v: E.v });

/* ---------- l'arrivée ---------- */
let INV = null; /* { secret, qui?, nom, debut } : on vient d'un lien */
const premierJanvier = () => { const a = C.auj(), n = +a.slice(0, 4) + 1; return a.slice(5) >= '12-01' ? n + '-01-01' : '' };
function arrivee() {
  sel('#accueil', 0); sel('#arrivee', 1); const jan = premierJanvier(), ch = $('#choix'); ch.innerHTML = `<button type="button" data-j="${C.auj()}">Aujourd’hui</button>` + (jan ? `<button type="button" data-j="${jan}">Le 1er janvier</button>` : ''); sel('#quand', !INV && !!jan);
  const L = [...ch.children]; L.forEach(b => { b.onclick = () => L.forEach(x => x.setAttribute('aria-pressed', x === b)) }); L[L.length - 1].click(); montagne($('#arrMont'), null, null, 0, 1);
  if (INV) { $('#arrTitre').textContent = INV.nom + ' t’invite au défi des 365 jours'; $('#arrGo').textContent = 'Rejoindre ' + INV.nom; sel('#dejaLa', 0) }
}
$('#arrForm').onsubmit = async ev => {
  ev.preventDefault(); const nom = propre($('#nom').value); if (!nom) return $('#nom').focus();
  E = { ...structuredClone(VIDE), nom, moi: DUO.hasard(6), secret: INV ? INV.secret : DUO.hasard(16), debut: INV ? INV.debut : $('#choix [aria-pressed=true]').dataset.j, sale: 1 };
  if (INV) E.ami = { q: INV.qui, nom: INV.nom, e: INV.e, v: INV.v }; INV = null; ecrit(); await demarre(); navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { });
};
$('#dejaLa').onclick = () => demande('Reprendre ton défi', 'Sur ton ancien téléphone : Réglages, puis «\u00a0Changer de téléphone\u00a0». Ouvre ici le lien copié.', 'J’ai compris', () => { }, 1);
/* #i=secret : invitation. #r=secret.qui : mon défi, sur un autre téléphone */
async function lien() {
  const h = location.hash.slice(1), m = h.match(/^(i|r)=([\w-]{22})(?:\.([\w-]{8}))?$/); if (!m) return false; history.replaceState(null, '', location.pathname + location.search); const [, genre, secret, qui] = m;
  if (E.secret === secret) return false; if (E.secret) { mot('Tu as déjà un défi ici. Quitte-le d’abord dans les réglages.', 6000); return false }
  try {
    await DUO.ouvre(secret, qui || ''); const t = await DUO.lit(), Q = Object.keys(t);
    if (genre === 'r') { if (!t[qui]) throw new Error('vide'); E = { ...structuredClone(VIDE), ...t[qui], secret, moi: qui }; ecrit(); return false }
    if (!Q.length) throw new Error('vide'); if (Q.length > 1) { mot('Ce défi a déjà ses deux personnes.', 6000); return false } const x = t[Q[0]]; INV = { secret, qui: Q[0], ...x }; return true;
  } catch (e) { mot(e.message === 'vide' ? 'Ce lien ne marche plus. Demande-en un nouveau.' : 'Pas de connexion. Rouvre le lien dans un instant.', 6000); return false }
}

/* ---------- la page ---------- */
const etat = () => { const n = C.num(E.debut, C.auj()), T = C.parJour(E.debut, E.e), A = E.ami ? C.parJour(E.debut, E.ami.e) : null; return { n, but: C.but(n), T, A, fait: T[n] || 0, sien: A ? A[n] || 0 : 0 } };
function rendre() {
  if (!E.secret) return; sel('#arrivee', 0); sel('#accueil', 1); const { n, but, T, A, fait, sien } = etat(), avant = n < 1, fini = n > C.JOURS;
  $('#jour').innerHTML = avant ? `Début ${n === 0 ? 'demain' : 'le ' + ech(FMT(E.debut, { day: 'numeric', month: 'long' }).replace(/^1 /, '1er '))}` : fini ? '365 jours, c’est fait' : `Jour ${n} <span>sur 365</span>`;
  const cote = (p, nom, x) => {
    $(`#${p}Nom`).textContent = nom; const N = $(`#${p}N`), S = $(`#${p}Sur`), b = N.parentElement; N.hidden = avant; b.classList.toggle('total', fini); b.classList.toggle('long', x > 99);
    N.textContent = fini ? C.total(p === 'moi' ? T : A).toLocaleString('fr-FR') : x; S.textContent = avant ? p === 'moi' ? 'Une seule pompe pour commencer' : 'a rejoint le défi' : fini ? 'pompes' : x >= but ? 'Réussi' : 'sur ' + but; S.classList.toggle('ok', !avant && !fini && x >= but);
  };
  cote('moi', E.nom, fait); if (A) cote('ami', E.ami.nom, sien);
  montagne($('#mont'), T, A, n); $('#mont').setAttribute('aria-label', avant ? 'Les 365 jours à venir' : `${E.nom} : ${C.reussis(T, n)} jours réussis.` + (A ? ` ${E.ami.nom} : ${C.reussis(A, n)}.` : ''));
  const r = but - fait; const t = avant ? 'Essayer la caméra' : fini ? 'Filmer une série' : r <= 0 ? 'Filmer une série de plus' : r === 1 ? fait ? 'Filmer la dernière' : 'Filmer ma pompe' : fait ? `Filmer les ${r} qui restent` : `Filmer mes ${r} pompes`;
  /* seul, et rien à faire tout de suite : le gros bouton devient l'invitation */
  const seul = !A && (avant || r <= 0); $('#filmer').textContent = seul ? 'Inviter ton ami' : t; $('#filmer').onclick = seul ? invite : filme; $('#aussi').textContent = t; sel('#aussi', seul); sel('#inviter', !A && !seul); sel('#amiBloc', !!A || seul); if (seul) { $('#amiNom').textContent = 'Ton ami'; $('#amiSur').textContent = 'pas encore là'; $('#amiSur').classList.remove('ok'); $('#amiN').hidden = true }
  videos(); const g = !avant && (C.total(T) || (A && C.total(A))); for (const s of ['#b14', '#cumul', '#chiffres']) $(s).closest('section').hidden = !g; if (g) { barres(Math.min(n, C.JOURS), T, A); courbe(Math.min(n, C.JOURS), T, A); chiffres(n, T, A) } dire();
}
/* l'année : une marche par semaine, la tienne monte, la sienne descend en miroir. Pâle : à faire. Plein : fait. */
function montagne(svg, T, A, n, seul) {
  const W = 358, H = seul ? 132 : 372, bord = seul ? 0 : 16, w = (W - 2 * bord) / 52, m = seul ? H : H / 2, max = seul ? H - 4 : H / 2 - bord; let s = '';
  for (let i = 0; i < 52; i++) {
    const a = i * 7 + 1, z = i === 51 ? 365 : a + 6; let but = 0, moi = 0, ami = 0; for (let j = a; j <= z; j++) { but += j; if (T) moi += Math.min(j, T[j]); if (A) ami += Math.min(j, A[j]) }
    const h = Math.max(5, max * z / 365), x = bord + i * w, l = w - 1.6, B = (c, y, k) => k > 0 ? `<rect class="${c}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${l.toFixed(2)}" height="${k.toFixed(2)}" rx="1.6"/>` : '', f = p => p ? Math.max(3, h * p / but) : 0;
    if (seul) { s += B(i < 5 ? 'm' : 'mp', m - h, h); continue }
    s += B('mp', m - 1.5 - h, h) + B('m', m - 1.5 - f(moi), f(moi)) + B('ap', m + 1.5, h) + B('a', m + 1.5, f(ami));
    if (n >= a && n <= z) s += `<rect x="${(x - 1.6).toFixed(2)}" y="${m - h - 7}" width="${(l + 3.2).toFixed(2)}" height="${2 * h + 14}" rx="3.4" fill="none" stroke="var(--encre)" stroke-width="1.8"/>`;
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s;
}
const rond = v => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 5, 10].map(k => k * p).find(k => k >= v) || v };
let choisi = 0;
function barres(n, T, A) {
  const d = Math.max(1, n - 13), W = 358, H = 176, bas = H - 28, haut = 14, x0 = 14, w = (W - 28) / 14, J = Array.from({ length: 14 }, (_, i) => d + i).filter(j => j <= C.JOURS), max = Math.max(...J.map(j => Math.max(j <= n ? T[j] : 0, A && j <= n ? A[j] : 0, j)), 4), y = v => bas - (bas - haut) * v / max;
  let s = `<line class="gl" x1="${x0}" x2="${W - 14}" y1="${bas}" y2="${bas}"/>`; const l = A ? (w - 7) / 2 : w - 9, barre = (c, x, v) => v ? `<path class="${c}" d="M${x.toFixed(1)} ${bas}V${(y(v) + 3).toFixed(1)}q0-3 3-3h${(l - 6).toFixed(1)}q3 0 3 3V${bas}z"/>` : '';
  J.forEach((j, i) => { const x = x0 + i * w; s += `<rect class="touche" data-j="${j}" x="${x}" y="2" width="${w}" height="${H - 4}" rx="7"/>`; if (j <= n) s += barre('m', x + 2.5, T[j]) + (A ? barre('a', x + 4.5 + l, A[j]) : ''); s += `<line x1="${x + 3}" x2="${x + w - 3}" y1="${y(j)}" y2="${y(j)}" stroke="var(--encre)" stroke-width="1.6" stroke-linecap="round" opacity="${j <= n ? .85 : .3}" pointer-events="none"/>`; if (i % 3 === 0 || j === n) if (j === n || Math.abs(n - j) > 1) s += `<text x="${x + w / 2}" y="${H - 9}" text-anchor="middle" pointer-events="none">${j}</text>` });
  const v = $('#b14'); v.setAttribute('viewBox', `0 0 ${W} ${H}`); v.innerHTML = s; v.previousElementSibling.querySelector('h2').textContent = `Jours ${d} à ${J[J.length - 1]}`; v.setAttribute('aria-label', 'Pompes par jour. Le trait marque le nombre à faire.');
  const montre = j => { choisi = j; v.querySelectorAll('.touche').forEach(r => r.classList.toggle('on', +r.dataset.j === j)); $('#b14Dit').innerHTML = j > n ? `Jour ${j} : ${C.mot(j, 'pompe')} à faire` : `Jour ${j} : <i></i>toi ${T[j]}` + (A ? `, <i class="am"></i>${ech(E.ami.nom)} ${A[j]}` : '') };
  v.onclick = e => { const r = e.target.closest('.touche'); if (r) montre(+r.dataset.j) }; montre(J.includes(choisi) ? choisi : n);
}
function courbe(n, T, A) {
  const W = 358, H = 190, g = 16, dr = 96, bas = H - 28, haut = 18, fin = Math.max(n, 2), som = X => { let a = 0; const r = [0]; for (let j = 1; j <= n; j++) r.push(a += X[j]); return r }, M = som(T), B = A && som(A), O = som(Array.from({ length: 366 }, (_, j) => j)), max = Math.max(M[n], B ? B[n] : 0, O[n], 1), x = j => g + (W - g - dr) * j / fin, y = v => bas - (bas - haut) * v / max, tr = r => r.map((v, j) => (j ? 'L' : 'M') + x(j).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
  let s = `<line class="gl" x1="${g}" x2="${W - g}" y1="${bas}" y2="${bas}"/><path class="but" d="${tr(O)}"/>`; if (B) s += `<path class="co" stroke="var(--ami)" d="${tr(B)}"/>`; s += `<path class="co" stroke="var(--moi)" d="${tr(M)}"/>`;
  const F = [['m', E.nom, M[n]], ...(B ? [['a', E.ami.nom, B[n]]] : [])].map(f => [...f, y(f[2])]).sort((a, b) => a[3] - b[3]); let P = F.map(f => Math.max(24, Math.min(bas - 14, f[3]))); if (P.length > 1 && P[1] - P[0] < 38) { const c = Math.max(43, Math.min(bas - 33, (P[0] + P[1]) / 2)); P = [c - 19, c + 19] }
  F.forEach((f, i) => { s += `<circle class="${f[0]}" cx="${x(n)}" cy="${f[3]}" r="5" stroke="var(--carte)" stroke-width="2"/><text class="fin" x="${x(n) + 12}" y="${P[i] + 1}">${f[2].toLocaleString('fr-FR')}</text><text x="${x(n) + 12}" y="${P[i] + 16}">${ech(f[1].length > 11 ? f[1].slice(0, 10) + '…' : f[1])}</text>` });
  s += `<text x="${g}" y="${H - 9}">jour 1</text>` + (n > 3 ? `<text x="${x(n)}" y="${H - 9}" text-anchor="middle">jour ${n}</text>` : '');
  const v = $('#cumul'); v.setAttribute('viewBox', `0 0 ${W} ${H}`); v.innerHTML = s; v.setAttribute('aria-label', `Total de pompes : ${F.map(f => f[1] + ' ' + f[2]).join(', ')}. En pointillé, le nombre prévu : ${O[n]}.`);
}
function chiffres(n, T, A) { const c = (X, e) => [C.reussis(X, n), C.serie(X, n), C.record(e)], a = c(T, E.e), b = A && c(A, E.ami.e); $('#chiffres').innerHTML = `<thead><tr><td></td><th scope="col">Toi</th>${b ? `<th scope="col">${ech(E.ami.nom)}</th>` : ''}</tr></thead><tbody>` + ['Jours réussis', 'Jours de suite', 'Plus longue série'].map((t, i) => `<tr><th scope="row">${t}</th><td>${a[i]}</td>${b ? `<td>${b[i]}</td>` : ''}</tr>`).join('') + '</tbody>' }

/* ---------- les vidéos ---------- */
function videos() {
  const L = [...Object.entries(E.v).map(([t, x]) => ['moi', t, x]), ...Object.entries(E.ami ? E.ami.v || {} : {}).filter(x => x[1][3]).map(([t, x]) => ['ami', t, x])] /* chez l'ami : seulement les vidéos arrivées en entier */.filter(x => /^\d{13}$/.test(x[1])).sort((a, b) => b[1] - a[1]).slice(0, 20); sel('#vidBloc', L.length > 0);
  $('#vids').innerHTML = L.map(([q, t, x]) => { const j = C.num(E.debut, x[0]), neuf = q === 'ami' && !E.vu[t], vig = /^data:image\/jpeg;base64,[\w+/=]+$/.test(x[2]) ? x[2] : ''; return `<button class="vid ${q}" data-q="${q}" data-t="${t}"><em${vig ? ` style="background-image:url('${vig}')"` : ''}></em>${neuf ? '<i>Nouveau</i>' : ''}<span><b>${ech(q === 'moi' ? 'Toi' : E.ami.nom)}</b>Jour ${j}, ${C.mot(+x[1] || 0, 'pompe')}</span></button>` }).join('');
}
$('#vids').onclick = e => { const b = e.target.closest('.vid'); if (b) regarde(b.dataset.q, b.dataset.t) };
let LU = null;
async function regarde(q, t) {
  const x = (q === 'moi' ? E.v : E.ami.v)[t], k = (q === 'moi' ? E.moi : E.ami.q) + '|' + t, moi = LU = { q, t }; if (!x) return; const v = $('#lit'), dit = s => { if (LU === moi) $('#litDit').textContent = s }; ouvrePlein('#lecteur'); sel('#litPartage', 0); dit('');
  let b = await VID.lit(k);
  if (!b && q === 'ami') try { dit('Réception de la vidéo…'); b = await DUO.recoit(E.ami.q, t, x[3], x[4], p => dit(`Réception de la vidéo, ${Math.round(p * 100)} %`)); const g = await VID.garde(k, b, attente()); if (g) DUO.efface(E.ami.q, t).catch(() => { }) } catch (e) { return dit(e.code === 404 ? 'Cette vidéo n’est plus disponible.' : 'La vidéo n’arrive pas. Vérifie ta connexion et réessaie.') }
  if (!b) return dit('Cette vidéo n’est plus sur ce téléphone.'); if (LU !== moi) return; dit(''); if (q === 'ami' && !E.vu[t]) { E.vu[t] = 1; ecrit(); videos() } LU.b = b; LU.n = x[1]; LU.j = C.num(E.debut, x[0]); v.src = URL.createObjectURL(b); v.play().catch(() => { }); sel('#litPartage', 1);
}
$('#litFerme').onclick = () => { LU = null; lache($('#lit')); fermePlein('#lecteur') };
const lache = v => { v.pause(); if (v.src) URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load() };
$('#litPartage').onclick = async () => { if (!LU || !LU.b) return; const f = new File([LU.b], `pompes-jour-${LU.j}.${/mp4/.test(LU.b.type) ? 'mp4' : 'webm'}`, { type: LU.b.type }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }) } catch { } return } const a = document.createElement('a'); a.href = $('#lit').src; a.download = f.name; a.click() };

/* ---------- filmer, vérifier, envoyer ---------- */
let avantPlein = null; const PLEINS = ['#cam', '#fin', '#lecteur'];
function ouvrePlein(s) { if (PLEINS.every(p => $(p).hidden)) avantPlein = document.activeElement; PLEINS.forEach(p => sel(p, p === s)); $('#accueil').inert = true; document.body.style.overflow = 'hidden'; const b = $(s + ' button'); b && b.focus({ preventScroll: true }) }
function fermePlein(s) { sel(s, 0); $('#accueil').inert = false; document.body.style.overflow = ''; avantPlein && avantPlein.isConnected && avantPlein.focus({ preventScroll: true }) }
let PRISE = null, but0 = 0;
async function filme() {
  if (!CAM.possible()) return demande('Pas de caméra ici', 'Ouvre le site dans Safari ou dans Chrome, sur ton téléphone.', 'J’ai compris', () => { }, 1);
  const { n, but, fait } = etat(); but0 = n < 1 ? 1 : Math.max(0, but - fait); PRISE = { jour: C.auj(), essai: n < 1 }; ouvrePlein('#cam'); $('#rec').classList.remove('on'); $('#rec').setAttribute('aria-label', 'Enregistrer'); $('#recDit').textContent = 'Enregistrer'; $('#camSur').textContent = but0 ? 'sur ' + but0 : 'pompes'; $('#rec').disabled = true;
  try { await Promise.race([CAM.ouvre({ but: but0, titre: n < 1 ? 'Essai' : n > 365 ? 'Après 365' : 'Jour ' + n }), new Promise(ok => { const i = setInterval(() => { if ($('#vue').width > 300 || $('#cam').hidden) { clearInterval(i); ok() } }, 100) })]); $('#rec').disabled = false }
  catch (e) { CAM.ferme(); fermePlein('#cam'); demande('La caméra est bloquée', /NotAllowed/.test(e.name) ? 'Autorise la caméra pour ce site dans les réglages de ton navigateur, puis réessaie.' : 'Une autre application l’utilise peut-être. Ferme-la, puis réessaie.', 'J’ai compris', () => { }, 1) }
}
$('#aussi').onclick = filme;
$('#camFerme').onclick = () => { const f = () => { CAM.ferme(); fermePlein('#cam') }; CAM.filme() && CAM.essai.n() ? demande('Arrêter sans garder ?', `Tes ${C.mot(CAM.essai.n(), 'pompe')} ne seront pas comptées.`.replace('Tes 1 pompe ne seront pas comptées', 'Ta pompe ne sera pas comptée'), 'Arrêter', f) : f() };
let occupe = 0;
$('#rec').onclick = async () => {
  if (occupe) return; if (!CAM.filme()) { CAM.demarre(); $('#rec').classList.add('on'); $('#rec').setAttribute('aria-label', 'Terminer'); $('#recDit').textContent = 'Terminer'; return }
  occupe = 1; try { const r = await CAM.arrete(); Object.assign(PRISE, r); ouvrePlein('#fin'); const v = $('#revoir'); lache(v); v.src = URL.createObjectURL(r.blob); v.muted = true; v.play().catch(() => { }); $('#finN').value = r.n == null ? but0 : r.n; nombre(0); $('#envoyer').textContent = PRISE.essai ? 'Terminer l’essai' : E.ami ? 'Envoyer à ' + E.ami.nom : 'Valider' } finally { occupe = 0 }
};
const lisN = () => Math.max(0, Math.min(2000, parseInt($('#finN').value, 10) || 0));
function nombre(d) { const n = Math.max(0, lisN() + d); if (d) $('#finN').value = n; $('#finMot').textContent = n > 1 ? 'pompes' : 'pompe'; $('#envoyer').disabled = !n && !PRISE.essai }
$('#moins').onclick = () => nombre(-1); $('#plus').onclick = () => nombre(1); $('#finN').oninput = () => { $('#finN').value = $('#finN').value.replace(/\D/g, ''); nombre(0) }; $('#finN').onfocus = () => $('#finN').select();
$('#refaire').onclick = () => { lache($('#revoir')); filme() };
$('#envoyer').onclick = async () => {
  if (occupe) return; lache($('#revoir')); if (PRISE.essai) { fermePlein('#fin'); return mot('La caméra marche. Rendez-vous le premier jour.') } occupe = 1;
  const t = String(Date.now()), n = lisN(), av = etat(); E.e[t] = [PRISE.jour, n, +t]; E.sale = 1; ecrit();
  const g = await VID.garde(E.moi + '|' + t, PRISE.blob, attente()); if (g) { E.v[t] = [PRISE.jour, n, PRISE.vig, 0, PRISE.blob.type]; if (DUO.trop(PRISE.blob)) mot('Cette vidéo est trop longue pour partir toute seule. Ouvre-la pour la partager.', 6000); else E.file.push(t); const L = Object.keys(E.v).sort().reverse(); for (const x of L.slice(12)) if (!E.file.includes(x)) delete E.v[x] } else mot('Ton téléphone n’a plus de place : tes pompes sont comptées, sans la vidéo.', 6000);
  ecrit(); VID.range(40, attente()).catch(() => { }); PRISE = null; occupe = 0; fermePlein('#fin'); rendre(); scrollTo(0, 0); const ap = etat(); if (g && ap.fait >= ap.but && av.fait < av.but && ap.n <= 365) mot(`Jour ${ap.n} réussi.`); synchro();
};

/* ---------- l'échange avec l'ami ---------- */
const attente = () => E.file.map(t => E.moi + '|' + t); let envoiDit = '', envoiRate = 0, enCours = 0, encore = 0;
function dire() { const z = $('#envoi'), n = E.file.length; let t = ''; if (envoiDit) t = envoiDit; else if (n && !E.ami) t = 'Ta vidéo partira dès que ton ami aura rejoint le défi.'; else if (n && envoiRate) t = 'Ta vidéo n’est pas encore partie.'; z.hidden = !t; if (z.dataset.t !== t) { z.dataset.t = t; z.textContent = t; if (n && envoiRate && !envoiDit && E.ami) { const b = document.createElement('button'); b.textContent = 'Réessayer'; b.onclick = () => synchro(); z.append(' ', b) } } }
async function synchro() {
  if (!E.secret || !window.crypto || !crypto.subtle) return; if (enCours) { encore = 1; return } enCours = 1; const s0 = E.secret, reste = () => E.secret === s0;
  try {
    if (E.sale) { E.sale = 0; await DUO.ecrit(carnet()).catch(e => { E.sale = 1; throw e }); if (!reste()) return; ecrit() }
    const t = await DUO.lit(); if (!reste()) return; const q = Object.keys(t).find(x => x !== E.moi), av = JSON.stringify(E.ami), la = v => Object.keys(v || {}).filter(k => v[k][3]), dv = E.ami ? la(E.ami.v) : null;
    if (t[E.moi]) { const f = C.fusionne(E.e, t[E.moi].e || {}); if (Object.keys(f).length !== Object.keys(E.e).length) { E.e = f; E.sale = 1 } } else E.sale = 1;
    if (q) { const x = t[q]; E.ami = { q, nom: propre(x.nom) || 'Ton ami', e: x.e || {}, v: x.v || {} } } else if (E.ami && t[E.moi]) E.ami = null;
    if (JSON.stringify(E.ami) !== av) { ecrit(); if (E.ami && dv === null) mot(E.ami.nom + ' a rejoint le défi.'); else if (E.ami && la(E.ami.v).some(k => !dv.includes(k))) mot(E.ami.nom + ' t’a envoyé une vidéo.'); rendre() }
    while (E.ami && E.file.length && reste()) {
      const f = E.file[0], b = await VID.lit(E.moi + '|' + f); if (!b || !E.v[f]) { E.file.shift(); ecrit(); continue }
      const n = await DUO.envoie(f, b, p => { envoiDit = `Envoi de ta vidéo à ${E.ami ? E.ami.nom : 'ton ami'}, ${Math.round(p * 100)} %`; dire() }); if (!reste()) return; E.v[f][3] = n; await DUO.ecrit(carnet()); E.file.shift(); envoiRate = 0; envoiDit = ''; ecrit(); dire(); mot('Vidéo envoyée à ' + amiNom() + '.');
    }
    envoiRate = 0;
  } catch (e) { envoiRate = 1; if (e.code === 403) mot('Ce défi a déjà ses deux personnes.', 6000) } finally { envoiDit = ''; enCours = 0; ecrit(); if (E.secret) dire(); if (encore) { encore = 0; synchro() } }
}
const partage = async (o, copie) => { if (navigator.share) { try { await navigator.share(o); return } catch (e) { if (e.name === 'AbortError') return } } try { await navigator.clipboard.writeText(o.url); mot(copie) } catch { demande('Copie ce lien', o.url, 'Fermer', () => { }, 1) } };
const adresse = h => location.origin + location.pathname.replace(/index\.html$/, '') + '#' + h;
const invite = async () => { if (E.sale) synchro(); await partage({ title: '365 pompes', text: 'On fait le défi des 365 jours de pompes à deux ? Une pompe de plus chaque jour.', url: adresse('i=' + E.secret) }, 'Lien copié. Envoie-le à ton ami.') };
$('#inviter').onclick = invite;

/* ---------- réglages ---------- */
let oui = null; function demande(t, p, b, f, seul) { $('#surT').textContent = t; $('#surP').textContent = p; $('#surOui').textContent = b; $('#surOui').style.background = seul ? 'var(--moi)' : ''; sel('#surNon', !seul); oui = f; $('#sur').showModal() }
$('#surOui').onclick = () => { $('#sur').close(); oui && oui() }; $('#surNon').onclick = () => $('#sur').close();
$('#ouvreRegl').onclick = () => { $('#nom2').value = E.nom; sel('#rInvite', !E.ami); $('#regl').showModal() };
$('#reglFerme').onclick = () => $('#regl').close(); $('#regl').onclick = e => { if (e.target === $('#regl')) $('#regl').close() };
$('#regl').addEventListener('close', () => { const n = propre($('#nom2').value); if (E.secret && n && n !== E.nom) { E.nom = n; E.sale = 1; ecrit(); rendre(); synchro() } });
$('#rInvite').onclick = () => { $('#regl').close(); invite() };
$('#rRetour').onclick = async () => { if (E.sale) synchro(); try { await navigator.clipboard.writeText(adresse('r=' + E.secret + '.' + E.moi)); $('#regl').close(); mot('Lien copié. Ouvre-le sur ton autre téléphone.', 5000) } catch { $('#regl').close(); demande('Copie ce lien', adresse('r=' + E.secret + '.' + E.moi), 'Fermer', () => { }, 1) } };
$('#rQuitte').onclick = () => { $('#regl').close(); demande('Quitter le défi ?', 'Tes pompes et tes vidéos seront effacées, ici et chez ' + amiNom() + '. C’est définitif.', 'Quitter', async () => { try { await DUO.quitte() } catch { return mot('Pas de connexion. Réessaie dans un instant.') } await VID.vide().catch(() => { }); E = structuredClone(VIDE); localStorage.removeItem(CLE); $('#nom').value = ''; arrivee(); scrollTo(0, 0) }) };

/* ---------- le départ ---------- */
async function demarre() { rendre(); scrollTo(0, 0); await DUO.ouvre(E.secret, E.moi); synchro() }
(async () => { const inv = await lien(); if (E.secret && !inv) demarre(); else arrivee() })();
let jourVu = C.auj(); setInterval(() => { if (document.hidden || !$('#cam').hidden) return; if (jourVu !== C.auj()) { jourVu = C.auj(); choisi = 0; rendre() } synchro() }, 3e4);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (jourVu !== C.auj()) { jourVu = C.auj(); choisi = 0; rendre() } synchro() } else if (!$('#cam').hidden && !CAM.filme()) $('#camFerme').click() });
addEventListener('online', () => synchro()); addEventListener('hashchange', () => { if (/^#(i|r)=/.test(location.hash)) location.reload() });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
