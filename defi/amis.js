/* La liaison entre amis, directe d'appareil à appareil (WebRTC par PeerJS, comme dans ../pompes/).
   Chaque appli dit ce qu'elle sait ({t:'etat'}), puis demande les vidéos qui lui manquent ({t:'veut'}). N'importe quel ami qui les a peut répondre :
   il suffit donc de croiser quelqu'un du groupe, pas forcément l'auteur de la vidéo. */
const AMIS = (() => {
  const co = {}, essai = {}, recu = {}, file = {}, cours = {}, refus = {}; let peer = null, lib = null, A;
  const ID = /^defi-\d{8,30}$/, JOUR = /^\d{4}-\d\d-\d\d$/, texte = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n) : '';
  const charge = () => lib || (lib = new Promise((ok, ko) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { lib = null; ko() }; document.head.append(s) }));
  const relie = id => !!(co[id] && co[id].open), parts = () => Object.values(A.etat().parts);
  const amisDe = P => Object.keys(P.membres).filter(i => i !== A.etat().id && !(P.vires || {})[i]), tous = () => [...new Set(parts().flatMap(amisDe))];
  const dit = (id, m) => { try { if (relie(id)) co[id].send(m) } catch { } };
  const commun = id => parts().filter(P => P.membres[id] && !(P.vires || {})[id]);
  const membres = P => Object.fromEntries(Object.entries(P.membres).filter(([i]) => !(P.vires || {})[i]));
  const etat = id => ({ t: 'etat', parts: commun(id).map(P => ({ id: P.id, membres: membres(P) })) });
  const diffuse = () => tous().forEach(i => dit(i, etat(i)));

  /* rien de ce qui arrive n'est cru sur parole : formes, longueurs et nombres sont bornés */
  function propre(m) {
    if (!m || typeof m !== 'object') return null; const f = {}, r = {}; let n = 0;
    for (const [j, x] of Object.entries(m.faits || {})) if (JOUR.test(j) && x && typeof x === 'object' && n++ < 800) f[j] = { n: Math.max(0, Math.min(99999, Math.floor(+x.n) || 0)), t: Math.floor(+x.t) || 0, v: x.v ? 1 : 0 };
    n = 0; for (const [k, x] of Object.entries(m.reac || {})) if (/^defi-\d{8,30}\|\d{4}-\d\d-\d\d$/.test(k) && [0, 1, 2].includes(x) && n++ < 1500) r[k] = x;
    return { nom: texte(m.nom, 16) || 'Quelqu’un', perso: PERSOS[m.perso] ? m.perso : 'panda', teinte: [0, 1, 2, 3].includes(m.teinte) ? m.teinte : 0, arr: JOUR.test(m.arr) ? m.arr : '', faits: f, reac: r, vu: Math.min(Date.now() + (window.DECALE || 0) + 6e5, Math.floor(+m.vu) || 0), parti: m.parti ? 1 : 0 };
  }
  function recoitEtat(de, m) {
    if (!Array.isArray(m.parts)) return; let ch = 0, moi = A.etat().id;
    for (const x of m.parts.slice(0, 20)) { const P = x && A.etat().parts[x.id]; if (!P || !x.membres || !x.membres[de] || (P.vires || {})[de]) continue; const neuf = !P.membres[de];
      for (const [i, brut] of Object.entries(x.membres).slice(0, 12)) { if (i === moi || !ID.test(i) || (P.vires || {})[i]) continue; const a = P.membres[i], b = propre(brut); if (!b || (a && a.vu >= b.vu) || (!a && Object.keys(P.membres).length >= 12)) continue; if (!b.arr) b.arr = P.debut; P.membres[i] = b; ch++; A.nouvelles(P, i, a, b) }
      if (neuf && P.membres[de]) { ch++; dit(de, etat(de)) } } /* il vient d'entrer : à notre connexion on ne pouvait encore rien lui dire */
    if (ch) { A.garde(); A.rend(); appelle() } demande(de);
  }
  /* ce qui manque ici, sur les huit derniers jours, plus la toute première vidéo de chacun */
  function manque() {
    const l = [], lim = A.jour(-7), moi = A.etat().id;
    for (const P of parts()) for (const i of amisDe(P)) for (const [j, f] of Object.entries(P.membres[i].faits)) if (f.v && j >= lim) { const k = P.id + '|' + i + '|' + j; if (!VID.index.has(k) || (VID.index.get(k).t || 0) < f.t) l.push([k, f.t]) }
    return l.sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
  function demande(id) { if (!relie(id) || cours[id]) return; const k = manque().find(k => A.etat().parts[k.split('|')[0]].membres[id] && !(refus[id] || {})[k] && !Object.values(cours).some(c => c.k === k)); if (!k) return; cours[id] = { k, t: Date.now() }; dit(id, { t: 'veut', k }) }
  async function donne(id, k) {
    const [p, i, j] = String(k).split('|'), P = A.etat().parts[p]; if (!P || !P.membres[id] || (P.vires || {})[id] || !P.membres[i]) return; const v = VID.index.has(k) && await VID.lit(k); if (!v) return dit(id, { t: 'vnon', k });
    const b = await v.blob.arrayBuffer(); dit(id, { t: 'vid', k, type: v.blob.type, n: v.n, d: v.t, vig: v.vig, o: b.byteLength });
    for (let x = 0; x < b.byteLength; x += 65536) { if (!relie(id)) return; dit(id, { t: 'vpart', k, b: b.slice(x, x + 65536) }); await new Promise(r => setTimeout(r, 12)) } dit(id, { t: 'vfin', k });
  }
  function suite(id) { delete cours[id]; demande(id) }
  async function recoit(id, m) {
    if (!m || typeof m !== 'object') return; const c = cours[id];
    if (m.t === 'etat') return recoitEtat(id, m);
    if (m.t === 'secoue') { const P = A.etat().parts[m.p]; if (P && P.membres[id]) A.secoue(P, id); return }
    if (m.t === 'veut') { file[id] = (file[id] || Promise.resolve()).then(() => donne(id, m.k)).catch(() => { }); return }
    if (!c || m.k !== c.k) return;
    if (m.t === 'vnon') { (refus[id] = refus[id] || {})[m.k] = 1; return suite(id) }
    if (m.t === 'vid') { recu[id] = { m, l: [], o: 0 }; c.t = Date.now() }
    if (m.t === 'vpart' && recu[id]) { const r = recu[id]; r.o += m.b.byteLength || 0; c.t = Date.now(); if (r.o > 6e7) { delete recu[id]; (refus[id] = refus[id] || {})[m.k] = 1; return suite(id) } r.l.push(m.b) }
    if (m.t === 'vfin' && recu[id]) { const r = recu[id]; delete recu[id]; const type = /^video\/(mp4|webm|quicktime)$/.test(r.m.type) ? r.m.type : 'video/mp4', blob = new Blob(r.l, { type }); if (!blob.size) return suite(id);
      const vig = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{0,90000}$/.test(r.m.vig || '') ? r.m.vig : await VID.vignette(blob); if (await VID.range(m.k, { blob, vig, n: +r.m.n || 0, t: +r.m.d || Date.now() }, A.etat().id)) A.arrivee(m.k); else (refus[id] = refus[id] || {})[m.k] = 1; suite(id) }
  }
  function branche(c) {
    const id = c.peer; if (!ID.test(id)) return c.close();
    c.on('open', () => { if (co[id] && co[id] !== c && co[id].open) { } co[id] = c; delete essai[id]; delete cours[id]; dit(id, etat(id)); A.rendLiens() });
    c.on('data', m => recoit(id, m)); c.on('close', () => { if (co[id] === c) { delete co[id]; delete cours[id]; delete recu[id]; A.rendLiens() } }); c.on('error', () => { });
  }
  function appelle() { if (!peer || !peer.open) return; const t = Date.now(); for (const id of tous()) if (!relie(id) && !(essai[id] > t - 12000)) { essai[id] = t; const c = peer.connect(id, { serialization: 'binary' }); if (c) branche(c) } }
  const utile = () => parts().some(P => P.lien || amisDe(P).length);
  async function ouvre() {
    if (peer || !utile()) return appelle(); try { await charge() } catch { return } if (peer) return; const p = peer = new Peer(A.etat().id, { debug: 0, ...(window.PAIR || {}) });
    p.on('connection', branche); p.on('open', appelle); p.on('disconnected', () => setTimeout(() => { try { p.destroyed || !p.disconnected || p.reconnect() } catch { } }, 8000)); p.on('error', e => { if (e.type === 'peer-unavailable') return; if (e.type === 'unavailable-id' || p.destroyed) { try { p.destroy() } catch { } if (peer === p) peer = null } });
  }
  function lance(outils) { A = outils; ouvre(); setInterval(() => { if (document.hidden) return; for (const [i, c] of Object.entries(cours)) if (Date.now() - c.t > 25000) { (refus[i] = refus[i] || {})[c.k] = 1; delete recu[i]; suite(i) } if (peer && peer.destroyed) peer = null; ouvre() }, 15000) }
  return { lance, ouvre, diffuse, relie, dit, texte, propre, ID, JOUR };
})();
