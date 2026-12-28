/* app.js : le moteur. Il lit contenu.js et accompagne la personne : l'arrivée, une question par écran, puis le parcours, une seule étape à la fois.
   On n'y touche pas pour faire un nouveau site : le contenu va dans contenu.js, le dessin dans dessin.js, l'allure dans theme.css.
   Une page ou un geste de plus : SITE.pages = { id: ['Titre', () => html] }, SITE.gestes = { nom: (valeur, bouton) => … }, SITE.formulaires = { nom: (données, valeur) => … },
   dans contenu.js ou dans un fichier à part. Ce que ces pages doivent retenir : SITE.memoire = () => ({ plantes: [] }), lu ensuite dans E.plantes.
   Un site sans parcours (une liste, un suivi, un catalogue) : pas d'etapes, et sa page principale dans SITE.pages, en premier onglet. C'est là qu'on arrive. */
'use strict';

/* ==================== la mémoire ==================== */
const VIDE = () => ({ v: 1, pret: false, r: {}, champs: {}, faits: {}, ou: {}, agi: {}, coches: {}, ajouts: [], retires: {}, theme: '', ...SITE.memoire?.() });
/* une ancienne sauvegarde reste lisible : on complète ce qui manque, on ne jette rien */
const complete = o => { const v = VIDE(); if (!o || typeof o !== 'object') return v; for (const k in v) if (o[k] === undefined || typeof o[k] !== typeof v[k] || Array.isArray(o[k]) !== Array.isArray(v[k])) o[k] = v[k]; return o };
let E = complete(MEMOIRE.lis(SITE.cle));
const garde = () => MEMOIRE.garde(SITE.cle, E);

/* ==================== lire le contenu selon les réponses ==================== */
const val = x => typeof x === 'function' ? x(E.r) : x;
const questions = () => (SITE.questions || []).filter(q => !q.si || q.si(E.r));
const manque = () => questions().find(q => E.r[q.id] === undefined);
const choix = q => val(q.choix).filter(Boolean);
const etapes = () => (SITE.etapes || []).filter(e => !e.si || e.si(E.r));
const etape = id => SITE.etapes.find(e => e.id === id);
const actions = e => e.actions.map((a, i) => ({ ...a, i })).filter(a => !a.si || a.si(E.r));
const maintenant = () => etapes().find(e => !E.faits[e.id]);
/* la réponse écrite en mots, pour les réglages et pour les messages */
const enMots = (id, v) => { const q = SITE.questions?.find(q => q.id === id); if (v === undefined || v === '' || v === null) return ''; if (SITE.dit?.[id]) return SITE.dit[id](v); if (!q?.choix) return String(v); return [v].flat().map(x => (choix(q).find(c => c[0] === x) || [0, x])[1]).join(', ') };
const champ = k => E.champs[k] || enMots(k, E.r[k]);
const trous = m => [...new Set([...m.matchAll(/\{(\w+)\}/g)].map(x => x[1]))];
const message = (m, gras) => m.replace(/\{(\w+)\}/g, (_, k) => { const v = champ(k) || '…'; return gras ? '<b>' + esc(v) + '</b>' : v });

/* ==================== les morceaux d'écran ==================== */
const bouton = (classe, geste, texte, valeur = '') => `<button class="${classe}" type="button" data-a="${geste}" data-v="${esc(valeur)}">${texte}</button>`;
const petits = (...b) => `<div class="petits">${b.filter(Boolean).join('')}</div>`;
const noeud = (classe, texte = '') => `<i class="noeud ${classe}" aria-hidden="true">${texte}</i>`;
const scene = (tout, neuf) => SITE.dessin ? `<div class="scene">${SITE.dessin(E, tout, neuf)}</div>` : '';
const ligne = (geste, valeur, titre, sous, dessin = '') => `<li><button class="ligne" type="button" data-a="${geste}" data-v="${esc(valeur)}">${dessin}<span><b>${titre}</b>${sous ? `<small>${sous}</small>` : ''}</span><i class="fleche"></i></button></li>`;

/* ---------- l'arrivée : une promesse, un bouton ---------- */
function accueil() {
  const a = SITE.accueil, reprend = Object.keys(E.r).length;
  return `<div class="duo accueil">
      <section class="hero"><h1 tabindex="-1">${a.titre}</h1><p>${a.texte}</p>${bouton('fort', 'commence', reprend ? 'Reprendre mes réponses' : a.bouton)}
        <ul class="confiance">${a.rassure.map(x => `<li>${x}</li>`).join('')}</ul></section>
      ${scene(true)}
    </div>
    <div class="page">${a.comment ? `<section><h2>Comment ça se passe</h2><ol class="liste">${a.comment.map(([p, c, t, d]) => `<li class="ligne">${pic(p, c)}<span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ol></section>` : ''}
      <div class="petits">${bouton('lien sobre', 'reprend', 'Reprendre une copie')}<a class="lien sobre" href="#reglages">Mentions et données</a></div></div>`;
}

/* ---------- une question ---------- */
function question(q, h = 'h1') {
  const v = E.r[q.id], tete = `<div class="tete"><${h} id="q-titre" tabindex="-1">${val(q.titre)}</${h}>${q.aide ? `<p class="doux">${val(q.aide)}</p>` : ''}</div>`, passe = q.passe ? petits(bouton('lien sobre', 'passe', q.passe, q.id)) : '';
  if (!q.choix) return `${tete}<form class="options" data-f="question" data-v="${q.id}">
      <input name="v" type="${{ date: 'date', nombre: 'number' }[q.type] || 'text'}" value="${esc(v || '')}" placeholder="${esc(q.exemple || '')}" aria-labelledby="q-titre" required ${q.type === 'date' && !q.passee ? `min="${DATE.ecris(DATE.auj())}"` : ''} ${q.type === 'nombre' ? 'inputmode="numeric" min="0"' : 'maxlength="120" autocomplete="off"'}>
      <button class="fort">Continuer</button></form>${passe}`;
  const mis = x => q.plusieurs ? (v || []).includes(x) : v === x;
  return `${tete}<div class="options ${q.grille ? 'grille' : ''}" role="group" aria-labelledby="q-titre">${choix(q).map(([x, t, d, p, c]) => `<button class="option" type="button" data-a="${q.plusieurs ? 'coche' : 'repond'}" data-v="${esc(q.id + ' ' + x)}" ${q.plusieurs || v !== undefined ? `aria-pressed="${mis(x)}"` : ''}>${p ? pic(p, c) : ''}<span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i class="fleche"></i></button>`).join('')}</div>
    ${q.plusieurs ? `<div class="boutons">${bouton('fort', 'suite', 'Continuer', q.id)}</div>` : ''}${passe}`;
}
function ecranQuestion(q) {
  const l = questions(), i = l.indexOf(q);
  return `<div class="question"><div class="avance"><a class="revenir" href="#${i ? 'q-' + l[i - 1].id : ''}">Revenir</a><span>Question ${i + 1} sur ${l.length}</span><div class="jauge"><i style="width:${(i + 1) / l.length * 100}%"></i></div></div>${question(q)}</div>`;
}

/* ---------- le parcours : ce qui est fait, la chose à faire, la suite ---------- */
let neuf = '';
function carte(e, n, total) {
  if (!e) return `<section class="carte ok"><p class="etiquette ok">Parcours terminé</p><h1 tabindex="-1">${val(SITE.fin.titre)}</h1><p>${val(SITE.fin.texte)}</p>${SITE.fin.bouton ? `<div class="boutons"><a class="fort" href="#${SITE.fin.va}">${SITE.fin.bouton}</a></div>` : ''}</section>`;
  const quand = val(e.quand), encours = E.ou[e.id];
  return `<section class="carte"><p class="rang">${noeud('la', n)}<span>Étape ${n} sur ${total}</span></p>
    <div class="entete">${pic(...e.pic, 'grand')}<div><p class="etiquette">${encours ? 'Étape en cours' : n === 1 ? 'Commencez par :' : 'Étape suivante'}</p><h1 tabindex="-1">${val(e.titre)}</h1></div></div>
    <p>${val(e.pourquoi)}</p>${quand ? `<p class="petit doux">${quand}</p>` : ''}
    <div class="boutons">${bouton('fort', 'ouvre', encours ? 'Reprendre où j’en étais' : val(e.bouton), e.id)}</div>${petits(bouton('lien sobre', 'fini', 'C’est déjà fait', e.id))}</section>`;
}
function parcours() {
  const l = etapes(), faits = l.filter(e => E.faits[e.id]).sort((a, b) => E.faits[a.id] < E.faits[b.id] ? -1 : 1), la = maintenant(), suite = l.filter(e => !E.faits[e.id] && e !== la), dernier = faits.at(-1);
  const haut = dernier
    ? `<details class="acquis ${neuf ? 'neuve' : ''}"><summary>${noeud('ok')}<span>${val(dernier.titre)}<small>${s_(faits.length, 'étape terminée', 'étapes terminées')}</small></span></summary><ul class="liste">${faits.map(e => ligne('ouvre', e.id, val(e.titre), 'Revoir cette étape', pic(...e.pic))).join('')}</ul></details>`
    : `<details class="acquis"><summary>${noeud('ok')}<span>Vos réponses<small>Votre parcours est prêt</small></span></summary><ul class="liste">${mesReponses()}</ul></details>`;
  return `<div class="duo">${scene(false, neuf)}<section class="voie" aria-label="Votre parcours">${haut}${carte(la, faits.length + 1, l.length)}
    ${suite.length ? `<ol class="suite" aria-label="La suite">${suite.map((e, i) => `<li><button class="arret" type="button" data-a="ouvre" data-v="${e.id}">${noeud('', faits.length + 2 + i)}<span>${val(e.titre)}</span></button></li>`).join('')}</ol>` : ''}</section></div>`;
}

/* ---------- une étape guidée : une action par écran, dans la feuille ---------- */
let G = null; /* { e : l'étape, l : ses actions, i : celle qu'on montre, sans : on continue malgré les trous, change : on corrige les informations } */
function ouvre(id) {
  const e = etape(id), l = actions(e), i = l.findIndex(a => a.i >= (E.ou[id] || 0));
  G = { e, l, i: Math.max(0, i) }; feuille(val(e.titre), '<div id="pas" class="bloc"></div>', () => { G = null; rend() }); pas();
}
function pas() {
  const { e, l, i } = G, a = l[i], der = i === l.length - 1, cle = e.id + ' ' + a.i, agi = E.agi[cle], m = a.m && val(a.m), tous = m ? trous(m) : a.q ? [a.q].flat() : [], vides = tous.filter(k => !champ(k));
  const finir = E.faits[e.id] ? 'Fermer' : 'J’ai terminé cette étape', suivant = t => der ? bouton('fort', 'fini', t || finir, e.id) : bouton('fort', 'pas', t || 'Continuer', 1);
  let corps = '', fort = suivant(), saute = false;
  if (a.q || m && (G.change || vides.length && !G.sans)) { /* il manque de quoi écrire le message : on le demande une seule fois */
    corps = `<form class="options" data-f="champs">${(m && !G.change ? vides : tous).map(k => { const [t, ex, type] = SITE.champs[k] || [k, '']; return `<label class="champ">${t}<input name="${k}" type="${type || 'text'}" value="${esc(type === 'date' ? E.r[k] || '' : champ(k))}" placeholder="${esc(ex || '')}" maxlength="140" autocomplete="off" required></label>` }).join('')}<button class="fort">${m ? 'Écrire mon message' : der ? 'Enregistrer et terminer' : 'Enregistrer et continuer'}</button></form>`;
    fort = ''; saute = m ? bouton('lien sobre', 'sans', 'Continuer sans ces informations') : bouton('lien sobre', der ? 'fini' : 'pas', 'Passer', der ? e.id : 1);
  } else if (m) {
    corps = `<div class="message"><p>${message(esc(m), true)}</p>${tous.length ? bouton('lien', 'change', 'Modifier') : ''}</div>`;
    if (agi) { fort = suivant(der ? 'C’est envoyé, terminer l’étape' : 'C’est envoyé, continuer') + bouton('second', 'message', partageable() ? 'Envoyer à nouveau' : 'Copier à nouveau') }
    else { fort = bouton('fort', 'message', partageable() ? 'Envoyer ce message' : 'Copier le message'); saute = bouton('lien sobre', der ? 'fini' : 'pas', 'C’est déjà envoyé', der ? e.id : 1) }
  } else if (a.l || a.va) {
    const lien = classe => a.va ? `<a class="${classe}" href="#${a.va[1]}" data-a="agi">${a.va[0]}</a>` : `<a class="${classe} dehors" href="${esc(a.l[1])}" target="_blank" rel="noopener" data-a="agi">${a.l[0]}</a>`;
    if (agi) fort = suivant(der ? 'C’est fait, terminer l’étape' : 'C’est fait, continuer') + lien('second'); else { fort = lien('fort'); saute = bouton('lien sobre', der ? 'fini' : 'pas', 'C’est déjà fait', der ? e.id : 1) }
  }
  if (a.c) corps += `<ul class="liste">${val(a.c).map(t => `<li><label class="coche"><input type="checkbox" data-c="${esc(cle + ' ' + t)}" ${E.coches[cle + ' ' + t] ? 'checked' : ''}><span>${t}</span></label></li>`).join('')}</ul>`;
  $('#pas').innerHTML = typo(`${l.length > 1 ? `<div class="points" role="img" aria-label="Action ${i + 1} sur ${l.length}">${l.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>` : ''}<p class="action" tabindex="-1">${val(a.t)}</p>${a.n ? `<p class="doux">${val(a.n)}</p>` : ''}${corps}${fort ? `<div class="boutons">${fort}</div>` : ''}${petits(i > 0 && bouton('lien sobre', 'pas', 'Revenir', -1), saute)}`);
  F.scrollTop = 0; $('.action', F).focus({ preventScroll: true });
}
function termine(id) {
  const e = etape(id); if (E.faits[id]) return ferme(); /* une étape qu'on ne faisait que revoir */
  E.faits[id] = new Date().toISOString(); delete E.ou[id]; garde(); neuf = id; G = null; ferme(); rend(); neuf = ''; scrollTo({ top: 0, behavior: CALME ? 'auto' : 'smooth' });
  setTimeout(() => fete($('.scene')), CALME ? 0 : 500); mot(val(e.gain) || 'Étape terminée.', () => { delete E.faits[id]; garde(); rend() });
}

/* ---------- la liste à cocher ---------- */
function maListe() {
  const L = SITE.liste, cle = t => 'liste ' + t, groupes = [...(E.ajouts.length ? [['Ajouté par vous', E.ajouts]] : []), ...L.groupes(E.r)].map(([t, l]) => [t, l.filter(x => !E.retires[x])]).filter(g => g[1].length), tout = groupes.flatMap(g => g[1]), prets = tout.filter(t => E.coches[cle(t)]).length;
  return `<div class="page"><div class="tete"><h1 tabindex="-1">${L.titre}</h1><p>${L.texte}</p></div>
    <section class="carte"><div class="avance"><b>${prets === tout.length ? 'Tout est prêt' : 'Déjà prêt'}</b><span>${prets} sur ${tout.length}</span><div class="jauge"><i style="width:${tout.length ? prets / tout.length * 100 : 0}%"></i></div></div>
      <form class="ajout" data-f="ajout"><input name="v" aria-label="${L.ajoute}" placeholder="${L.exemple}" maxlength="80" autocomplete="off" required><button class="second">${P('plus')}<span>Ajouter</span></button></form></section>
    ${groupes.map(([t, l]) => `<section><h2>${t}</h2><ul class="liste">${l.map(x => `<li class="range"><label class="coche"><input type="checkbox" data-c="${esc(cle(x))}" ${E.coches[cle(x)] ? 'checked' : ''}><span>${esc(x)}</span></label><button class="rond doux" type="button" data-a="retire" data-v="${esc(x)}" aria-label="Retirer : ${esc(x)}">${P('x', 'croix')}</button></li>`).join('')}</ul></section>`).join('')}</div>`;
}

/* ---------- les réglages ---------- */
const mesReponses = () => questions().map(q => ligne('corrige', q.id, val(q.titre), esc(enMots(q.id, E.r[q.id])) || 'À compléter')).join('');
const mesChamps = () => Object.keys(SITE.champs || {}).filter(k => !SITE.questions?.some(q => q.id === k)).map(k => ligne('champ', k, SITE.champs[k][0], esc(champ(k)) || 'À compléter')).join('');
const reglages = () => `<div class="page"><div class="tete"><h1 tabindex="-1">Réglages</h1></div>
    ${E.pret && mesReponses() + mesChamps() ? `<section><h2>Vos réponses</h2><ul class="liste">${mesReponses()}${mesChamps()}</ul></section>` : ''}${SITE.reglages?.() || ''}
    <section><h2>Apparence</h2><div class="segments" role="group" aria-label="Apparence">${[['', 'Automatique'], ['light', 'Claire'], ['dark', 'Sombre']].map(([k, t]) => `<button type="button" data-a="theme" data-v="${k}" aria-pressed="${E.theme === k}">${t}</button>`).join('')}</div></section>
    <section><h2>Vos données</h2><p>Elles restent dans ce navigateur. Pour les retrouver sur un autre appareil, gardez une copie, puis reprenez-la là-bas.</p>
      <div class="boutons">${E.pret ? bouton('second', 'copie', 'Garder une copie') : ''}${bouton('second', 'reprend', 'Reprendre une copie')}</div>${petits(bouton('lien sobre', 'efface', 'Tout effacer'))}</section>
    <section><h2>Mentions</h2><p class="doux">${SITE.mentions}</p></section>${E.pret ? '' : '<div class="boutons"><a class="second" href="#">Revenir</a></div>'}</div>`;
function reprendre() {
  feuille('Reprendre une copie', '<p>Choisissez le fichier que vous avez gardé, ou collez son contenu.</p><form class="options" data-f="reprend"><label class="champ">Le fichier<input type="file" name="f" accept=".json,application/json"></label><label class="champ">Ou son contenu<textarea name="t" spellcheck="false"></textarea></label><button class="fort">Reprendre cette copie</button></form>');
}

/* ==================== quelle page montrer ==================== */
const DEPART = SITE.onglets?.[0]?.[0] || 'parcours', onglet = p => SITE.onglets?.some(o => o[0] === p); /* on arrive sur le premier onglet */
const PAGES = { ...(SITE.etapes ? { parcours: ['Mon parcours', parcours] } : {}), ...(SITE.liste ? { liste: [SITE.liste.titre, maListe] } : {}), reglages: ['Réglages', reglages], ...SITE.pages };
let ici;
function rend(bouge) {
  const p = decodeURIComponent(location.hash.slice(1)), q = !E.pret && questions().find(q => 'q-' + q.id === p), avant = manque(), saute = q && avant && questions().indexOf(q) > questions().indexOf(avant); /* on ne saute pas une question en tapant son adresse */
  const page = E.pret ? PAGES[p] ? p : DEPART : q ? 'question' : PAGES[p] && !onglet(p) ? p : 'accueil', nom = page + (q ? q.id : ''), meme = nom === ici; ici = nom;
  const replis = meme ? $$('#vue details').map(d => d.open) : [];
  $('#vue').innerHTML = typo(page === 'question' ? ecranQuestion(saute ? avant : q) : page === 'accueil' ? accueil() : PAGES[page][1]());
  if (meme) $$('#vue details').forEach((d, i) => { if (replis[i]) d.open = true });
  document.body.classList.toggle('arrivee', !E.pret); document.title = (page === 'accueil' || page === 'question' ? '' : PAGES[page][0] + ' · ') + SITE.nom;
  for (const a of $$('nav a')) a.hash === '#' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  ajuste(); if (bouge) { scrollTo(0, 0); ($('#vue h1') || $('#vue')).focus({ preventScroll: true }) }
}
const aller = p => { if (decodeURIComponent(location.hash.slice(1)) === p) rend(true); else location.hash = p };
/* après une réponse : la question suivante, ou le parcours quand il n'en manque plus */
function apres(id) {
  garde(); if (E.pret) { ferme(); return rend() }
  const l = questions(), n = l[l.findIndex(q => q.id === id) + 1] || manque(); if (n) return aller('q-' + n.id);
  demarre();
}
const demarre = () => { E.pret = true; garde(); aller(DEPART) };
const theme = () => { if (E.theme) document.documentElement.dataset.theme = E.theme; else delete document.documentElement.dataset.theme };

/* ==================== les gestes ==================== */
const GESTES = {
  ferme, commence: () => {
    const q = manque() || questions()[0]; if (q) return aller('q-' + q.id); const g = SITE.accueil?.geste, ici = location.hash; demarre();
    if (g) location.hash === ici ? GESTES[g]() : addEventListener('hashchange', () => setTimeout(() => GESTES[g]()), { once: true }); /* la page s'affiche d'abord, la feuille s'ouvre dessus */
  },
  compte: (v, b) => { const [nom, s] = v.split(' '), c = COMPTES[nom], z = b.closest('.champ'), i = $('input', z), n = Math.max(c.min, Math.min(c.max, +i.value + s * c.pas)); i.value = n; $('output', z).textContent = c.dit(n) },
  repond: v => { const i = v.indexOf(' '), id = v.slice(0, i); E.r[id] = v.slice(i + 1); apres(id) },
  coche: (v, b) => { const i = v.indexOf(' '), id = v.slice(0, i), x = v.slice(i + 1), l = new Set(E.r[id] || []); l.has(x) ? l.delete(x) : l.add(x); E.r[id] = [...l]; garde(); b.setAttribute('aria-pressed', l.has(x)) },
  suite: id => { if (!E.r[id]?.length) return mot('Choisissez au moins une réponse.'); apres(id) },
  passe: id => { E.r[id] = ''; apres(id) },
  corrige: id => feuille('Modifier une réponse', question(SITE.questions.find(q => q.id === id), 'h3')),
  champ: k => feuille('Modifier une information', `<form class="options" data-f="champ" data-v="${k}"><label class="champ">${SITE.champs[k][0]}<input name="v" value="${esc(champ(k))}" placeholder="${esc(SITE.champs[k][1] || '')}" maxlength="140" autocomplete="off" required></label><button class="fort">Enregistrer</button></form>`),
  ouvre, fini: termine,
  pas: n => { G.i += +n; G.sans = G.change = false; if (!E.faits[G.e.id]) { E.ou[G.e.id] = G.l[G.i].i; garde() } pas() },
  sans: () => { G.sans = true; pas() }, change: () => { G.change = true; pas() },
  message: async () => { const g = G, a = g.l[g.i]; if (await envoie(message(val(a.m)))) { E.agi[g.e.id + ' ' + a.i] = 1; garde(); if (G === g) pas() } },
  agi: () => { const g = G, a = g.l[g.i]; E.agi[g.e.id + ' ' + a.i] = 1; garde(); if (a.va) ferme(); else setTimeout(() => { if (G === g) pas() }, 300) },
  retire: x => { E.retires[x] = 1; garde(); rend(); mot('C’est retiré de la liste.', () => { delete E.retires[x]; garde(); rend() }) },
  theme: k => { E.theme = k; garde(); theme(); rend() },
  copie: () => telecharge(SITE.cle.split('.')[0] + '-' + DATE.ecris(DATE.auj()) + '.json', JSON.stringify({ quoi: SITE.cle, E })), reprend: reprendre,
  efface: async () => { if (!await demande('Tout effacer', 'Vos réponses et votre avancée seront supprimées de cet appareil. Cette action est définitive.', 'Tout effacer')) return; MEMOIRE.efface(SITE.cle); E = VIDE(); theme(); aller('') },
  ...SITE.gestes
};
const FORMS = {
  question: (d, id) => { E.r[id] = d.v; apres(id) },
  champ: (d, k) => { E.champs[k] = d.v.trim(); garde(); ferme(); rend(); mot('C’est enregistré.') },
  champs: d => { for (const k in d) SITE.questions?.some(q => q.id === k) ? E.r[k] = d[k] : E.champs[k] = d[k].trim(); G.change = false; garde(); const a = G.l[G.i]; if (a.m) return pas(); G.i === G.l.length - 1 ? termine(G.e.id) : GESTES.pas(1) },
  ajout: d => { const t = d.v.trim(); if (!t) return; if (!E.ajouts.includes(t)) E.ajouts.push(t); delete E.retires[t]; garde(); rend(); $('.ajout input').focus() },
  reprend: async d => { try { const o = JSON.parse(d.f?.size ? await d.f.text() : d.t); if (o.quoi !== SITE.cle || !o.E) throw 0; E = complete(o.E); garde(); theme(); ferme(); aller(E.pret ? DEPART : ''); rend(true); mot('Votre copie est reprise.') } catch { mot('Ce n’est pas une copie de ce site. Vérifiez le fichier ou le texte collé.') } },
  ...SITE.formulaires
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) GESTES[b.dataset.a]?.(b.dataset.v, b) });
document.addEventListener('submit', e => { const f = e.target; e.preventDefault(); FORMS[f.dataset.f]?.(Object.fromEntries(new FormData(f)), f.dataset.v) });
document.addEventListener('change', e => { const c = e.target.dataset.c; if (!c) return; if (e.target.checked) E.coches[c] = 1; else delete E.coches[c]; garde(); if (!F.open) { const y = scrollY; rend(); scrollTo(0, y); $$('[data-c]').find(x => x.dataset.c === c)?.focus({ preventScroll: true }) } });
addEventListener('hashchange', () => { ferme(); rend(true) });
/* le même site ouvert deux fois : le dernier qui enregistre gagne, l'autre se met à jour */
addEventListener('storage', e => { if (e.key === SITE.cle) { E = complete(MEMOIRE.lis(SITE.cle)); theme(); rend() } });

/* ==================== le départ ==================== */
$('.marque').innerHTML = P(SITE.picto) + '<span>' + esc(SITE.nom) + '</span>';
$('nav').innerHTML = (SITE.onglets || []).map(([id, t, p]) => `<a href="#${id}">${P(p)}${t}</a>`).join(''); if (!(SITE.onglets?.length > 1)) $('nav').hidden = true;
$('#b-reglages').innerHTML = P('gear-six');
if (!SITE.accueil && !questions().length) E.pret = true; /* rien à présenter ni à demander : on entre directement */
theme(); rend();
if ('serviceWorker' in navigator && !PRIVEE && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
