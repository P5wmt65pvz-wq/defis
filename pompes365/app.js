/* 365 pompes : jour 1, une pompe ; jour 2, deux pompes ; jusqu'à 365. À deux, trois vies chacun. Une page : le nombre du jour, un gros bouton, le registre des vidéos. */
const $ = s => document.querySelector(s), CLE = 'pompes365.v1', NS = 'http://www.w3.org/2000/svg';
const VIDE = { secret: '', moi: '', nom: '', debut: '', e: {}, v: {}, file: [], la: '', ami: null, vu: {}, perdu: {}, lu: '', rappel: 0, heure: '18:00', sale: 0 };
let E = { ...VIDE }; try { E = { ...VIDE, ...JSON.parse(localStorage.getItem(CLE) || '{}') } } catch { }
const ecrit = () => { try { localStorage.setItem(CLE, JSON.stringify(E)) } catch { } };
const sel = (n, f) => { $(n).hidden = !f }, ech = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), propre = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 16);
let motT; function mot(t, ms = 3600) { const m = $('#mot'); m.textContent = t; m.classList.add('on'); clearTimeout(motT); motT = setTimeout(() => m.classList.remove('on'), ms) }
const FMT = (j, o) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o }).format(new Date(j + 'T12:00Z'));
const amiNom = () => E.ami ? E.ami.nom : 'ton ami', carnet = () => ({ nom: E.nom, debut: E.debut, la: E.la, e: E.e, v: E.v });

/* ---------- l'arrivée ---------- */
let INV = null; /* { secret, qui?, nom, debut } : on vient d'un lien */
const premierJanvier = () => { const a = C.auj(), n = +a.slice(0, 4) + 1; return a.slice(5) >= '12-01' ? n + '-01-01' : '' };
function arrivee() {
  sel('#accueil', 0); sel('#arrivee', 1); const jan = premierJanvier(), ch = $('#choix'); ch.innerHTML = `<button type="button" data-j="${C.auj()}">Aujourd’hui</button>` + (jan ? `<button type="button" data-j="${jan}">Le 1er janvier</button>` : ''); sel('#quand', !INV && !!jan);
  const L = [...ch.children]; L.forEach(b => { b.onclick = () => L.forEach(x => x.setAttribute('aria-pressed', x === b)) }); L[L.length - 1].click();
  if (INV) { $('#arrTitre').textContent = INV.nom + ' t’invite au défi des 365 jours'; $('#arrGo').textContent = 'Rejoindre ' + INV.nom; sel('#dejaLa', 0) }
}
$('#arrForm').onsubmit = async ev => {
  ev.preventDefault(); const nom = propre($('#nom').value); if (!nom) return $('#nom').focus();
  E = { ...structuredClone(VIDE), nom, moi: DUO.hasard(6), secret: INV ? INV.secret : DUO.hasard(16), debut: INV ? INV.debut : $('#choix [aria-pressed=true]').dataset.j, la: C.auj(), sale: 1 };
  if (INV) E.ami = { q: INV.qui, nom: INV.nom, la: INV.la, e: INV.e, v: INV.v }; INV = null; ecrit(); await demarre(); navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { });
};
$('#dejaLa').onclick = () => { $('#colL').value = ''; $('#colle').showModal() }; $('#colNon').onclick = () => $('#colle').close();
$('#colOui').onclick = () => { const m = $('#colL').value.match(/#r=[\w-]{22}\.[\w-]{8}/); $('#colle').close(); if (!m) return mot('Ce lien n’est pas le bon. Copie-le depuis « Changer de téléphone ».', 6000); history.replaceState(null, '', m[0]); location.reload() };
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
const etatJour = () => {
  const n = C.num(E.debut, C.auj()), T = C.parJour(E.debut, E.e), A = E.ami ? C.parJour(E.debut, E.ami.e) : null;
  return { n, but: C.but(n), T, A, fait: T[n] || 0, sien: A ? A[n] || 0 : 0, D: A && C.duel(E.debut, { t: T, la: E.la }, { t: A, la: E.ami.la }, n, E.lu ? C.num(E.debut, E.lu) : n) };
};
const CAMERA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6h9A2.5 2.5 0 0 1 16 8.5v7a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 2 15.5v-7A2.5 2.5 0 0 1 4.5 6zM17.5 10.3l3.200-2.300a.8.8 0 0 1 1.300.65v6.700a.8.8 0 0 1-1.300.65l-3.200-2.300z"/></svg>';
const COEUR = '<svg viewBox="0 0 24 24" class="CL"><path d="M12 20.6 3.9 12.7a5.2 5.2 0 0 1 7.4-7.4l.7.7.7-.7a5.2 5.2 0 0 1 7.4 7.4z"/></svg>', JOUE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
function rendre() {
  if (!E.secret) return; sel('#arrivee', 0); sel('#accueil', 1); const { n, but, T, A, fait, sien, D } = etatJour(), avant = n < 1, reste = Math.max(0, but - fait), fini = n > C.JOURS || !!(D && D.qui), fete = !avant && !fini && !reste, ami = ech(amiNom());
  $('#jour').innerHTML = avant ? 'Bientôt' : fini && D && D.qui ? 'Défi terminé' : n > C.JOURS ? 'Un an de pompes' : `Jour ${n} <span>sur 365</span>`;
  let gros, sous; const date = ech(FMT(E.debut, { day: 'numeric', month: 'long' }).replace(/^1 /, '1er '));
  if (avant) { gros = '1'; sous = `pompe ${n === 0 ? 'demain' : 'le ' + date}` }
  else if (D && D.qui) { gros = { moi: 'Tu as gagné', ami: ami + ' a gagné', deux: 'Vous avez tenu un an', aucun: 'Égalité' }[D.qui]; sous = { moi: `${ami} a raté un quatrième jour, le jour ${D.fin}.`, ami: `Tu as raté un quatrième jour, le jour ${D.fin}.`, deux: 'Il vous reste des vies à tous les deux.', aucun: `Vous avez raté votre quatrième jour en même temps, le jour ${D.fin}.` }[D.qui] }
  else if (n > C.JOURS) { gros = '365 jours'; sous = 'Les derniers chiffres de ' + ami + ' arrivent.' }
  else if (fete) { gros = 'C’est fait'; sous = n < C.JOURS ? `Demain, ${C.mot(n + 1, 'pompe')}.` : 'C’était le dernier jour.' }
  else { gros = reste; sous = fait ? `encore, sur ${but}` : reste > 1 ? 'pompes à faire' : 'pompe à faire' }
  $('#hN').innerHTML = gros; $('#hMot').innerHTML = sous; $('#nb').classList.toggle('dit', fete || fini); $('#nb').classList.toggle('long', !fete && !fini && reste > 99);
  /* un seul gros bouton : filmer ; une fois fait, inviter si l'ami n'est pas là, sinon WhatsApp */
  const wa = fete && DER(), F = [avant ? 'Essayer la caméra' : fini ? 'Filmer quand même' : fait ? 'Filmer la suite' : 'Me filmer', filme], I = ['Inviter ton ami', invite], W = ['Envoyer sur WhatsApp', () => whatsapp('moi', DER())], L = fini ? n <= C.JOURS ? [F] : [] : !A ? avant ? [I, F] : fete ? wa ? [I, W] : [I] : [F, I] : fete ? wa ? [W] : [] : [F];
  ['#filmer', '#aussi'].forEach((b, i) => { sel(b, !!L[i]); if (L[i]) { $(b).innerHTML = (L[i][1] === filme && !i ? CAMERA : '') + L[i][0]; $(b).onclick = L[i][1] } });
  /* les vies */
  const pers = (s, nom, l, ok) => { const v = D.vies(l); $(s).innerHTML = `<b>${nom}</b><div class="vies" role="img" aria-label="${C.mot(v, 'vie')} sur ${C.VIES}">${[0, 1, 2].map(i => COEUR.replace('CL', i < v ? '' : 'non')).join('')}</div>` + (avant || fini ? '' : `<span class="${ok ? 'ok' : ''}">${ok ? 'Fait' : 'Pas encore fait'}</span>`) };
  sel('.duo', !!A); if (A) { pers('#pMoi', 'Toi', D.moi, fait >= but); pers('#pAmi', ami, D.ami, sien >= but) }
  if (A) $('#regle').textContent = D.qui ? '' : !D.vies(D.moi) ? 'Tu n’as plus de vie. Au prochain jour raté, ' + E.ami.nom + ' gagne.' : !D.vies(D.ami) ? E.ami.nom + ' n’a plus de vie. Au prochain jour raté, tu gagnes.' : 'Un jour raté coûte une vie. Sans vie, le jour raté suivant fait gagner l’autre.'; sel('#regle', !!(A && !D.qui));
  const e = RAPPEL.etat(); sel('#rappel', !avant && !fini && (e === 'possible' || e === 'installer')); courbe(); registre(); dire(); RAPPEL.suit();
}

/* ---------- la courbe : le total de pompes, jour après jour. Le doigt dessus donne le détail d'un jour ---------- */
function courbe() {
  const { n, T, A } = etatJour(), N = Math.min(n, C.JOURS), som = X => { let a = 0; const r = [0]; for (let j = 1; j <= N; j++) r.push(a += X[j]); return r }, M = N > 0 ? som(T) : [0], B = N > 0 && A ? som(A) : null, haut = Math.max(M[M.length - 1], B ? B[N] : 0); sel('#progres', N >= 2 && haut > 0); if (N < 2 || !haut) return;
  const W = 340, H = 172, x0 = 6, x1 = W - (B ? Math.min(140, Math.max(78, 20 + 7.8 * E.ami.nom.length)) : 78), bas = H - 26, y0 = 12, x = j => x0 + (x1 - x0) * j / N, y = v => bas - (bas - y0) * v / haut, trace = r => r.map((v, j) => (j ? 'L' : 'M') + x(j).toFixed(1) + ' ' + y(v).toFixed(1)).join(''), nb = v => v.toLocaleString('fr-FR');
  /* les deux font souvent le même nombre : l'orange, plus large, reste visible sous le bleu */
  const F = [['m', 'Toi', M], ...(B ? [['a', E.ami.nom, B]] : [])], egal = B && B[N] === M[N], P = egal ? [['m', 'Toi et ' + E.ami.nom, M]] : [...F].sort((a, b) => b[2][N] - a[2][N]); let Y = P.map(f => Math.min(bas - 16, Math.max(y0 + 4, y(f[2][N])))); if (Y.length > 1 && Y[1] - Y[0] < 40) { const c = Math.min(bas - 36, Math.max(y0 + 24, (Y[0] + Y[1]) / 2)); Y = [c - 20, c + 20] }
  const v = $('#courbe'); v.setAttribute('viewBox', `0 0 ${W} ${H}`); v.setAttribute('aria-label', 'Total de pompes. ' + F.map(f => f[1] + ' : ' + f[2][N]).join(', '));
  v.innerHTML = `<line class="bas" x1="${x0}" x2="${x1}" y1="${bas}" y2="${bas}"/><line class="ici" y1="${y0 - 8}" y2="${bas}" visibility="hidden"/>` + [...F].reverse().map(f => `<path class="${f[0]}" d="${trace(f[2])}"/>`).join('') + [...F].reverse().map(f => `<circle class="${f[0]}" r="${f[0] === 'a' && egal ? 8 : 6}"/>`).join('') + P.map((f, i) => `<text class="fin" x="${x1 + 14}" y="${Y[i] + 2}">${nb(f[2][N])}</text><text x="${x1 + 14}" y="${Y[i] + 18}">${ech(egal ? 'à égalité' : f[1])}</text>`).join('') + `<text x="${x0}" y="${H - 6}">Jour 1</text><text x="${x1}" y="${H - 6}" text-anchor="end">Jour ${N}</text>`;
  const R = [...F].reverse(), montre = j => { const l = v.querySelector('.ici'); l.setAttribute('x1', x(j)); l.setAttribute('x2', x(j)); l.setAttribute('visibility', j < N ? 'visible' : 'hidden'); v.querySelectorAll('circle').forEach((c, i) => { c.setAttribute('cx', x(j)); c.setAttribute('cy', y(R[i][2][j])) }); $('#progDit').textContent = j === N ? 'Total de pompes' : `Jour ${j} : ` + F.map(f => `${f[1]} ${nb(f[2][j])}`).join(', ') };
  montre(N); v.onpointerdown = v.onpointermove = e => { if (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons) return; const r = v.getBoundingClientRect(); montre(Math.max(1, Math.min(N, Math.round(((e.clientX - r.left) * W / r.width - x0) / (x1 - x0) * N)))) }; v.onpointerleave = () => montre(N);
}

/* ---------- le registre : tous les jours, le plus récent en haut, les vidéos des deux côte à côte ---------- */
const films = q => Object.entries((q === 'moi' ? E.v : E.ami ? E.ami.v : null) || {}).filter(([t, x]) => /^\d{13}$/.test(t) && (q === 'moi' || x[3])).sort((a, b) => a[0] - b[0]); /* chez l'ami : seulement les vidéos arrivées en entier */
const duJour = (q, j) => films(q).filter(([, x]) => C.num(E.debut, x[0]) === j).map(x => x[0]), DER = () => duJour('moi', C.num(E.debut, C.auj())).pop();
let montres = 14;
function registre() {
  const { n, T, A, D } = etatJour(), N = Math.min(n, C.JOURS), par = { moi: {}, ami: {} }; for (const q of ['moi', 'ami']) for (const [t, x] of films(q)) { const j = C.num(E.debut, x[0]); if (j >= 1 && j <= N) (par[q][j] = par[q][j] || []).push(t) }
  sel('#regBloc', N >= 1 && !!(A || C.parJour(E.debut, E.e).some(x => x))); if (N < 1) return;
  const caseDe = (q, X, j) => {
    const L = par[q][j] || [], ok = X && X[j] >= j, rate = !ok && j < n && D && D[q].includes(j), nom = q === 'moi' ? 'Toi' : ech(E.ami.nom);
    if (L.length) return `<button class="case vid ${q}" data-q="${q}" data-j="${j}" data-t="${L[L.length - 1]}" aria-label="${nom}, jour ${j}${rate ? ', raté' : ''}. Voir la vidéo">${JOUE}${q === 'ami' && L.some(t => !E.vu[t]) ? '<i>Nouveau</i>' : ''}${!ok ? `<em>${X[j]} sur ${j}</em>` : L.length > 1 ? `<em>${L.length} vidéos</em>` : ''}</button>`;
    return ok ? '<div class="case fait">Fait</div>' : rate ? '<div class="case rate">Raté</div>' : `<div class="case">${j === n ? 'Pas encore' : '–'}</div>`;
  };
  let h = A ? `<div class="rang noms"><p></p><p>Toi</p><p>${ech(E.ami.nom)}</p></div>` : ''; const bas = Math.max(1, N - montres + 1);
  for (let j = N; j >= bas; j--) h += `<div class="rang"><p><b>${j}</b>${ech(FMT(C.plus(E.debut, j - 1), { day: 'numeric', month: 'short' }))}</p>${caseDe('moi', T, j)}${A ? caseDe('ami', A, j) : ''}</div>`;
  const z = $('#registre'); if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; for (const b of z.querySelectorAll('.vid')) image(b) } sel('#avant', bas > 1);
}
$('#avant').onclick = () => { montres += 30; registre() };
const cleDe = (q, t) => (q === 'moi' ? E.moi : E.ami.q) + '|' + t, VIG = /^data:image\/jpeg;base64,[\w+/=]+$/;
async function image(b) { const { q, t } = b.dataset, x = (q === 'moi' ? E.v : E.ami.v)[t], v = x && x[2] || await VID.image(cleDe(q, t)); if (VIG.test(v || '')) b.style.backgroundImage = `url('${v}')` }
/* les dix dernières petites images voyagent avec le carnet ; les autres restent sur le téléphone */
async function allege() { const k = Object.keys(E.v).sort().reverse(); for (const t of k.slice(10)) if (E.v[t][2]) { await VID.gardeImage(E.moi + '|' + t, E.v[t][2]); E.v[t][2] = '' } }
$('#registre').onclick = e => { const b = e.target.closest('.vid'); if (b) regarde(b.dataset.q, +b.dataset.j) };
let LU = null;
/* toutes les vidéos de ce jour, l'une après l'autre */
async function regarde(q, j, i = 0) {
  const L = duJour(q, j), t = L[i], x = t && (q === 'moi' ? E.v : E.ami.v)[t], moi = LU = { q, t, j }; if (!x) return; const v = $('#lit'), dit = s => { if (LU === moi) $('#litDit').textContent = s }; lache(v); ouvrePlein('#lecteur'); sel('#litPartage', 0); dit('');
  $('#litTitre').textContent = `${q === 'moi' ? 'Toi' : E.ami.nom}, jour ${j}` + (L.length > 1 ? `, vidéo ${i + 1} sur ${L.length}` : ''); v.onended = () => { if (LU === moi && L[i + 1]) regarde(q, j, i + 1) }; let b;
  try { b = await cherche(q, t, p => dit(`Réception de la vidéo, ${Math.round(p * 100)} %`)) } catch (e) { return dit(e.code === 404 ? 'Cette vidéo n’est plus disponible.' : 'La vidéo n’arrive pas. Vérifie ta connexion et réessaie.') }
  if (LU !== moi) return; if (!b) return dit('Cette vidéo n’est plus sur ce téléphone.'); dit(''); if (q === 'ami' && !E.vu[t]) { E.vu[t] = 1; ecrit(); registre() } LU.b = b; v.src = URL.createObjectURL(b); v.play().catch(() => { }); sel('#litPartage', 1);
}
/* une vidéo : sur ce téléphone, sinon on va la chercher, puis elle quitte le serveur */
async function cherche(q, t, dit = () => { }) {
  const k = cleDe(q, t), b = await VID.lit(k); if (b || q === 'moi') return b; if (E.perdu[t]) { const e = new Error('perdue'); e.code = 404; throw e } const x = E.ami.v[t], a = E.ami.q; dit(0);
  try { const f = await DUO.recoit(a, t, x[3], x[4], dit); if (await VID.garde(k, f, attente())) DUO.efface(a, t).catch(() => { }); return f } catch (e) { if (e.code === 404) { E.perdu[t] = 1; ecrit() } throw e }
}
/* l'envoi par WhatsApp : la feuille de partage du téléphone, avec la vidéo dedans. Sans elle, on enregistre la vidéo et on ouvre WhatsApp */
async function whatsapp(q, t, b) {
  b = b || await VID.lit(cleDe(q, t)); if (!b) return mot('Cette vidéo n’est plus sur ce téléphone.'); const x = (q === 'moi' ? E.v : E.ami.v)[t], j = C.num(E.debut, x[0]), f = new File([b], `pompes-jour-${j}.${/mp4/.test(b.type) ? 'mp4' : 'webm'}`, { type: b.type }), text = `Jour ${j} : ${C.mot(x[1], 'pompe')}.`;
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text }) } catch { } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); demande('Vidéo enregistrée', 'Ouvre WhatsApp, choisis ton ami, puis joins la vidéo.', 'Ouvrir WhatsApp', () => open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'), 2);
}
$('#litPartage').onclick = () => { if (LU && LU.b) whatsapp(LU.q, LU.t, LU.b) };
$('#litFerme').onclick = () => { LU = null; lache($('#lit')); fermePlein('#lecteur') };
const lache = v => { v.pause(); if (v.src) URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load() };

/* ---------- filmer, vérifier, envoyer ---------- */
let avantPlein = null; const PLEINS = ['#cam', '#fin', '#lecteur'];
function ouvrePlein(s) { if (PLEINS.every(p => $(p).hidden)) avantPlein = document.activeElement; PLEINS.forEach(p => sel(p, p === s)); $('#accueil').inert = true; document.body.style.overflow = 'hidden'; const b = $(s + ' button'); b && b.focus({ preventScroll: true }) }
function fermePlein(s) { sel(s, 0); $('#accueil').inert = false; document.body.style.overflow = ''; avantPlein && avantPlein.isConnected && avantPlein.focus({ preventScroll: true }) }
let PRISE = null, but0 = 0;
async function filme() {
  if (!CAM.possible()) return demande('Pas de caméra ici', 'Ouvre le site dans Safari ou dans Chrome, sur ton téléphone.', 'J’ai compris', () => { }, 1);
  const { n, but, fait } = etatJour(); but0 = n < 1 ? 1 : Math.max(0, but - fait); PRISE = { jour: C.auj(), essai: n < 1 }; ouvrePlein('#cam'); $('#rec').classList.remove('on'); $('#rec').setAttribute('aria-label', 'Enregistrer'); $('#recDit').textContent = 'Enregistrer'; $('#camSur').textContent = but0 ? 'sur ' + but0 : 'pompes'; $('#rec').disabled = true;
  try { await Promise.race([CAM.ouvre({ but: but0, titre: n < 1 ? 'Essai' : n > 365 ? 'Après 365' : 'Jour ' + n }), new Promise(ok => { const i = setInterval(() => { if ($('#vue').width > 300 || $('#cam').hidden) { clearInterval(i); ok() } }, 100) })]); $('#rec').disabled = false }
  catch (e) { CAM.ferme(); fermePlein('#cam'); demande('La caméra est bloquée', /NotAllowed/.test(e.name) ? 'Autorise la caméra pour ce site dans les réglages de ton navigateur, puis réessaie.' : 'Une autre application l’utilise peut-être. Ferme-la, puis réessaie.', 'J’ai compris', () => { }, 1) }
}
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
  const t = String(Date.now()), n = lisN(); E.e[t] = [PRISE.jour, n, +t]; E.sale = 1; ecrit();
  const g = await VID.garde(E.moi + '|' + t, PRISE.blob, attente()); if (g) { E.v[t] = [PRISE.jour, n, PRISE.vig, 0, PRISE.blob.type]; if (DUO.trop(PRISE.blob)) mot('Cette vidéo est trop longue pour partir toute seule. Ouvre-la pour la partager.', 6000); else E.file.push(t); await allege() } else mot('Ton téléphone n’a plus de place : tes pompes sont comptées, sans la vidéo.', 6000);
  ecrit(); PRISE = null; occupe = 0; fermePlein('#fin'); rendre(); scrollTo(0, 0); synchro();
};

/* ---------- l'échange avec l'ami ---------- */
const attente = () => E.file.map(t => E.moi + '|' + t); let envoiDit = '', envoiRate = 0, enCours = 0, encore = 0;
function dire() { const z = $('#envoi'), n = E.file.length; let t = ''; if (envoiDit) t = envoiDit; else if (n && !E.ami) t = 'Ta vidéo partira dès que ton ami aura rejoint le défi.'; else if (n && envoiRate) t = 'Ta vidéo n’est pas encore partie.'; z.hidden = !t; if (z.dataset.t !== t) { z.dataset.t = t; z.textContent = t; if (n && envoiRate && !envoiDit && E.ami) { const b = document.createElement('button'); b.textContent = 'Réessayer'; b.onclick = () => synchro(); z.append(' ', b) } } }
async function synchro() {
  if (!E.secret || !window.crypto || !crypto.subtle) return; if (enCours) { encore = 1; return } enCours = 1; const s0 = E.secret, reste = () => E.secret === s0;
  try {
    if (E.sale) { E.sale = 0; await DUO.ecrit(carnet()).catch(e => { E.sale = 1; throw e }); if (!reste()) return; ecrit() }
    const t = await DUO.lit(); if (!reste()) return; const q = Object.keys(t).find(x => x !== E.moi), av = JSON.stringify(E.ami), la = v => Object.keys(v || {}).filter(k => v[k][3]), dv = E.ami ? la(E.ami.v) : null;
    if (t[E.moi]) { const f = C.fusionne(E.e, t[E.moi].e || {}); if (Object.keys(f).length !== Object.keys(E.e).length) { E.e = f; E.sale = 1 } for (const k in t[E.moi].v || {}) if (!E.v[k]) E.v[k] = t[E.moi].v[k]; E.la = E.la || t[E.moi].la || '' } else E.sale = 1;
    if (q) { const x = t[q]; E.ami = { q, nom: propre(x.nom) || 'Ton ami', la: x.la || '', e: x.e || {}, v: x.v || {} }; for (const k in E.ami.v) if (VIG.test(E.ami.v[k][2] || '')) VID.gardeImage(q + '|' + k, E.ami.v[k][2]) } else if (E.ami && t[E.moi]) E.ami = null;
    const lu = E.lu; E.lu = C.auj(); if (JSON.stringify(E.ami) !== av || lu !== E.lu) { ecrit(); if (E.ami && dv === null) mot(E.ami.nom + ' a rejoint le défi.'); else if (E.ami && la(E.ami.v).some(k => !dv.includes(k))) mot(E.ami.nom + ' t’a envoyé une vidéo.'); rendre() }
    while (E.ami && E.file.length && reste()) {
      const f = E.file[0], b = await VID.lit(E.moi + '|' + f); if (!b || !E.v[f]) { E.file.shift(); ecrit(); continue }
      const n = await DUO.envoie(f, b, p => { envoiDit = `Envoi de ta vidéo à ${E.ami ? E.ami.nom : 'ton ami'}, ${Math.round(p * 100)} %`; dire() }); if (!reste()) return; E.v[f][3] = n; await DUO.ecrit(carnet()); E.file.shift(); envoiRate = 0; envoiDit = ''; ecrit(); dire(); mot('Vidéo envoyée à ' + amiNom() + '.');
    }
    envoiRate = 0;
    /* le registre se remplit tout seul : chaque vidéo de l'ami est rangée ici */
    if (E.ami) { const la = new Set(await VID.cles().catch(() => [])); for (const [t] of films('ami')) if (reste() && E.ami && !E.perdu[t] && !la.has(E.ami.q + '|' + t)) await cherche('ami', t).catch(e => { if (e.code !== 404) throw Object.assign(e, { recu: 1 }) }) }
  } catch (e) { envoiRate = !e.recu; if (e.code === 403) mot('Ce défi a déjà ses deux personnes.', 6000) } finally { envoiDit = ''; enCours = 0; ecrit(); if (E.secret) dire(); if (encore) { encore = 0; synchro() } }
}
const partage = async (o, copie) => { if (navigator.share) { try { await navigator.share(o); return } catch (e) { if (e.name === 'AbortError') return } } try { await navigator.clipboard.writeText(o.url); mot(copie) } catch { demande('Copie ce lien', o.url, 'Fermer', () => { }, 1) } };
const adresse = h => location.origin + location.pathname.replace(/index\.html$/, '') + '#' + h;
const invite = async () => { if (E.sale) synchro(); await partage({ title: '365 pompes', text: 'On fait le défi des 365 jours de pompes à deux ? Une pompe de plus chaque jour, trois jours ratés permis.', url: adresse('i=' + E.secret) }, 'Lien copié. Envoie-le à ton ami.') };

/* ---------- réglages ---------- */
let oui = null; function demande(t, p, b, f, seul) { $('#surT').textContent = t; $('#surP').textContent = p; $('#surOui').textContent = b; $('#surOui').style.background = seul ? 'var(--moi)' : ''; sel('#surNon', seul !== 1); oui = f; $('#sur').showModal() }
$('#surOui').onclick = () => { $('#sur').close(); oui && oui() }; $('#surNon').onclick = () => $('#sur').close();
$('#ouvreRegl').onclick = () => { $('#nom2').value = E.nom; sel('#rInvite', !E.ami); const e = RAPPEL.etat(); sel('#rRappel', e !== 'absent'); $('#rRappelDit').textContent = e === 'actif' ? 'Chaque jour à ' + E.heure.replace(':', ' h ') + ', si tes pompes ne sont pas faites.' : e === 'bloque' ? 'Les notifications sont bloquées dans les réglages de ton téléphone.' : 'Désactivé. Touche pour l’activer.'; $('#regl').showModal() };
$('#reglFerme').onclick = () => $('#regl').close(); $('#regl').onclick = e => { if (e.target === $('#regl')) $('#regl').close() };
$('#regl').addEventListener('close', () => { const n = propre($('#nom2').value); if (E.secret && n && n !== E.nom) { E.nom = n; E.sale = 1; ecrit(); rendre(); synchro() } });
$('#rInvite').onclick = () => { $('#regl').close(); invite() };
$('#rRetour').onclick = async () => { if (E.sale) synchro(); try { await navigator.clipboard.writeText(adresse('r=' + E.secret + '.' + E.moi)); $('#regl').close(); mot('Lien copié. Ouvre-le sur ton autre téléphone.', 5000) } catch { $('#regl').close(); demande('Copie ce lien', adresse('r=' + E.secret + '.' + E.moi), 'Fermer', () => { }, 1) } };
$('#rQuitte').onclick = () => { $('#regl').close(); demande('Quitter le défi ?', 'Tes pompes et tes vidéos seront effacées, ici et chez ' + amiNom() + '. C’est définitif.', 'Quitter', async () => { try { await DUO.quitte() } catch { return mot('Pas de connexion. Réessaie dans un instant.') } await RAPPEL.coupe(); await VID.vide().catch(() => { }); E = structuredClone(VIDE); localStorage.removeItem(CLE); $('#nom').value = ''; arrivee(); scrollTo(0, 0) }) };

/* ---------- le rappel ---------- */
const lienPerso = () => adresse('r=' + E.secret + '.' + E.moi);
function rappelle() {
  const e = RAPPEL.etat(); if (e === 'bloque') return demande('Notifications bloquées', 'Autorise les notifications pour ce site dans les réglages de ton téléphone, puis reviens ici.', 'J’ai compris', () => { }, 1);
  sel('#rapIOS', e === 'installer'); sel('#rapH', e !== 'installer'); $('#heure').value = E.heure; $('#rapOui').textContent = e === 'actif' ? 'Changer l’heure' : 'Activer le rappel'; sel('#rapNon', e === 'actif');
  /* l'icône de l'iPhone s'ouvre à l'adresse affichée : on y met le lien personnel, pour y retrouver le défi */
  if (e === 'installer') { const m = $('link[rel=manifest]'); m && m.remove(); history.replaceState(null, '', lienPerso()) } $('#rap').showModal();
}
$('#rappel').onclick = rappelle; $('#rRappel').onclick = () => { $('#regl').close(); rappelle() }; $('#rapFerme').onclick = () => $('#rap').close(); $('#rap').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
$('#rapOui').onclick = async () => { const h = $('#heure').value; if (!/^\d\d:\d\d$/.test(h)) return; const b = $('#rapOui'); b.disabled = true; const r = await RAPPEL.active(h); b.disabled = false; $('#rap').close(); rendre(); mot(r === 'ok' ? 'Rappel activé, chaque jour à ' + h.replace(':', ' h ') + '.' : r === 'refus' ? 'Les notifications n’ont pas été autorisées.' : 'Le rappel n’a pas pu être activé. Vérifie ta connexion et réessaie.', 5000) };
$('#rapNon').onclick = async () => { $('#rap').close(); await RAPPEL.coupe(); rendre(); mot('Rappel désactivé.') };

/* ---------- le départ ---------- */
async function demarre() { rendre(); scrollTo(0, 0); await DUO.ouvre(E.secret, E.moi); synchro() }
(async () => { const inv = await lien(); if (E.secret && !inv) demarre(); else arrivee() })();
let jourVu = C.auj(); setInterval(() => { if (document.hidden || !$('#cam').hidden) return; if (jourVu !== C.auj()) { jourVu = C.auj(); rendre() } synchro() }, 3e4);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (jourVu !== C.auj()) { jourVu = C.auj(); rendre() } synchro() } else if (!$('#cam').hidden && !CAM.filme()) $('#camFerme').click() });
addEventListener('online', () => synchro()); addEventListener('hashchange', () => { if (/^#(i|r)=/.test(location.hash)) location.reload() });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
