/* Version d'essai : la liaison entre téléphones est remplacée par trois amis que joue l'ordinateur. Ils parlent exactement le langage du vrai site
   (app.js, « liaison entre amis ») : ils font leurs pompes, votent les sorties, répondent aux petits mots et aux caps, et tirent à la corde. */
(() => {
  const copie = x => x === undefined || x === null ? x : JSON.parse(JSON.stringify(x)), alea = (a, b) => a + Math.random() * (b - a), tire = l => l[Math.floor(Math.random() * l.length)], L = 'pompes-2000000002', I = 'pompes-3000000003', B = 'pompes-4000000004';
  class Emet { constructor() { this.h = {} } on(n, f) { (this.h[n] = this.h[n] || []).push(f); return this } emet(n, x) { for (const f of (this.h[n] || []).slice()) try { f(x) } catch (e) { console.error(e) } } }

  /* ---- les dessins des petits mots : [encre, x, y, x, y…] sur 1000 × 750 ---- */
  const courbe = (c, n, f) => { const t = [c]; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); t.push(Math.round(x), Math.round(y)) } return t }, TAU = Math.PI * 2;
  const coeur = (x, y, s, c = 3) => courbe(c, 34, k => { const t = k * TAU + Math.PI; return [x + s * 16 * Math.sin(t) ** 3, y - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] });
  const rond = (x, y, r, c = 0) => courbe(c, 26, k => [x + r * Math.cos(k * TAU * 1.04 - 1.5), y + r * 1.03 * Math.sin(k * TAU * 1.04 - 1.5)]), ligne = (c, ...p) => [c, ...p];
  const sourire = (x, y, r, c = 0) => [rond(x, y, r, c), courbe(c, 4, k => [x - r * .36, y - r * .34 + k * r * .22]), courbe(c, 4, k => [x + r * .36, y - r * .34 + k * r * .22]), courbe(c, 14, k => [x - r * .5 + k * r, y + r * .18 + Math.sin(k * Math.PI) * r * .36])];
  const patin = (x, y) => [ligne(1, x, y - 120, x + 4, y - 20, x + 150, y - 4, x + 156, y + 44, x - 40, y + 44, x - 44, y - 118, x, y - 120), ligne(3, x - 70, y + 92, x + 176, y + 92, x + 204, y + 66), ligne(1, x - 20, y + 46, x - 20, y + 90), ligne(1, x + 124, y + 46, x + 124, y + 90), ligne(3, x - 26, y - 84, x + 6, y - 70), ligne(3, x - 26, y - 54, x + 6, y - 40)];
  const biceps = (x, y) => [courbe(0, 24, k => [x + k * 230, y - Math.sin(k * Math.PI) * 92 - k * 18]), ligne(0, x, y, x + 10, y + 74, x + 120, y + 92, x + 236, y + 62, x + 230, y - 18), ligne(0, x + 230, y - 18, x + 214, y - 170, x + 262, y - 206, x + 306, y - 168, x + 290, y + 10, x + 236, y + 62), ligne(3, x + 92, y - 128, x + 86, y - 164), ligne(3, x + 128, y - 130, x + 134, y - 168)];

  class Ami {
    constructor(id) { this.id = id; this.vu = null; this.fini = {}; this.duel = null }
    get nom() { return this.e.nom }
    get e() { if (!this._e) { const a = E.amis[this.id]; this._e = copie(a && a.e && a.e.jours ? a.e : ESSAI.graines[this.id]); this._e.v = 6; this._e.nom = ESSAI.graines[this.id].nom } return this._e }
    dit(m) { if (this.lien && this.lien.open) this.lien.emet('data', copie(m)) }
    etat(t = 'etat') { const e = copie(this.e); e.amis = Object.keys(ESSAI.graines).filter(i => i !== this.id).map(i => ({ id: i, nom: ESSAI.graines[i].nom, b: 1 })); if (!E.bande.mod) e.bande = ESSAI.graines[L].bande; else delete e.bande; this.dit({ t, id: this.id, e, toi: null }) }
    change(f, fait) { f(this.e); if (fait) { this.e.fil = (this.e.fil || []).concat({ t: Date.now(), ...fait }).slice(-20) } this.e.mod = Date.now(); this.etat() }
    dans(ms, f) { setTimeout(() => { if (this.lien && this.lien.open) f() }, ms) }

    recoit(m) {
      if (!m) return;
      if (m.t === 'salut' || m.t === 'etat') { const av = this.vu; this.vu = m.e; if (m.t === 'salut') this.etat('salut'); if (av) this.compare(av, m.e); else this.regarde(m.e) }
      else if (m.t === 'mot') this.motRecu(m.m); else if (m.t === 'duel') this.corde(m);
    }
    /* ce qui était déjà là quand il arrive : il répond aux sorties qui attendent */
    regarde(e) { for (const [k, s] of Object.entries(e.sorties || {})) this.vote(k, s, alea(3000, 8000)) }
    compare(av, e) {
      const neuf = (k, x) => !(av[k] || {})[x], d = auj();
      for (const [k, s] of Object.entries(e.sorties || {})) if (neuf('sorties', k)) this.vote(k, s, this.id === L ? 4500 : this.id === I ? 8200 : 13000);
      for (const [k, s] of Object.entries(e.seances || {})) if (neuf('seances', k) && s.j === d) this.apresSeance(s);
      for (const [k, c] of Object.entries(e.caps || {})) if (c.a === this.id && neuf('caps', k)) this.cap(k, c);
      if ((e.pouces || {})[d] && neuf('pouces', d)) this.dans(this.id === L ? 5000 : 9000, () => this.change(x => { x.avis = x.avis || {}; x.avis[E.id + '|' + d] = { a: 1, t: Date.now() } }, { k: 'avis', n: 1, id: E.id, nom: E.moi.nom }));
      if (this.id === L && (e.jours[d] || 0) > (av.jours[d] || 0) && !this.fini.revanche && (this.e.jours[d] || 0) > 0) { this.fini.revanche = 1; this.dans(9000, () => this.pompes(4)) }
    }
    vote(k, s, ms) { const c = E.id + '|' + k; if (s.off || (s.j && s.j < auj()) || (this.e.votes || {})[c]) return; this.dans(ms, () => { if (!E.moi.sorties[k] || E.moi.sorties[k].off) return; const oui = this.id !== B || Math.random() < .5; this.change(x => { x.votes = x.votes || {}; x.votes[c] = { a: oui ? 1 : -1, t: Date.now() } }, oui ? { k: 'signeS', x: s.x, id: E.id, nom: E.moi.nom } : null) }) }
    /* quelqu'un de la bande a bougé : Inès s'y met aussi, et vous gagnez dix billes de plus chacun */
    apresSeance(s) { if (this.id !== I || this.fini.seance || Object.values(this.e.seances || {}).some(x => x.j === auj())) return; this.fini.seance = 1; this.dans(9000, () => this.seance('La souplesse', 15, 7000)) }
    cap(k, c) { this.dans(5000, () => { this.change(x => { x.reps = x.reps || {}; x.reps[k] = { r: 1, f: 0, t: Date.now() } }, { k: 'rep', id: E.id, nom: E.moi.nom, x: c.x, n: 1 }); this.dans(16000, () => this.change(x => { x.reps[k].f = Date.now() }, { k: 'capfait', id: E.id, nom: E.moi.nom, x: c.x })) }) }

    /* ---- il fait ses pompes, ou sa séance, en direct ---- */
    pompes(n) { const d = auj(), de = this.e.jours[d] || 0, c = this.id === L ? 12 : 12; let i = 0; const un = () => { if (!this.lien || !this.lien.open) return; i++; this.dit({ t: 'live', n: de + i, c, on: true }); if (i < n) setTimeout(un, alea(850, 1500)); else setTimeout(() => { this.dit({ t: 'live', on: false }); this.change(e => { e.jours[d] = de + n }, de ? { k: 'plus', n } : { k: 'fait', n: de + n }) }, 900) }; un() }
    seance(nom, m, ms) { this.dit({ t: 'live', n: 0, c: 0, on: true, s: nom }); this.dans(ms, () => { this.dit({ t: 'live', on: false }); const t = Date.now(); this.change(e => { e.seances = e.seances || {}; e.seances[t] = { n: nom, m, x: [], k: 'mienne', t, j: auj() }; delete e.rdv }, { k: 'seance', x: nom, n: m }) }) }

    /* ---- le petit mot ---- */
    mot(x, d, c = 0) { this.dit({ t: 'mot', m: { i: String(Date.now()) + Math.floor(Math.random() * 900 + 100), t: Date.now(), x, c, d } }) }
    motRecu(m) { if (!m || this.fini['mot' + m.i]) return; this.fini['mot' + m.i] = 1; this.dans(500, () => this.dit({ t: 'motOk', i: m.i })); this.dans(4500, () => this.dit({ t: 'motLu', i: m.i }));
      this.dans(14000, () => this.mot(...(this.id === I ? [tire(['Je le garde dans ma trousse.', 'Même pas froid !', 'Trop beau, ton dessin.']), sourire(700, 480, 130, 2)] : this.id === L ? [tire(['Respect.', 'Je l’accroche au frigo.', 'Tu dessines mieux que tu pompes.']), biceps(520, 520)] : [tire(['Hou hou.', 'Bien vu.', 'Je note.']), sourire(700, 480, 130, 1)]))) }

    /* ---- la corde ---- */
    corde(m) {
      const dit = (a, x) => this.dit({ t: 'duel', a, d: m.d, ...x });
      if (m.a === 'defi') { if (this.id === B) return this.dans(2600, () => dit('non')); this.duel = { d: m.d, s: m.s, n: 0, lui: 0, force: alea(.8, 1.06) }; return this.dans(1700, () => { if (this.duel && this.duel.d === m.d) dit('oui') }) }
      const D = this.duel; if (!D || D.d !== m.d) return;
      if (m.a === 'pret') this.dans(700, () => dit('pret', { m: 'toucher' }));
      else if (m.a === 'go') { const c = m.c === 5 ? 5 : 10; clearInterval(D.i); setTimeout(() => { const t0 = Date.now(); D.i = setInterval(() => { if (!this.lien || !this.lien.open || this.duel !== D) return clearInterval(D.i); const t = (Date.now() - t0) / 1000; if (t >= D.s) { clearInterval(D.i); this.duel = null; dit('fin', { n: D.n }); return this.dans(1500, () => this.change(e => { e.jours[auj()] = (e.jours[auj()] || 0) + D.n })) }
        const vise = Math.max(t * .55, Math.min(t * 3.2, D.lui * D.force + 1)); if (D.n < vise && Math.random() < .55) D.n++; dit('n', { n: D.n }) }, 260) }, c * 1000) }
      else if (m.a === 'n') D.lui = Math.max(D.lui, +m.n || 0); else if (m.a === 'annule' || m.a === 'quitte' || m.a === 'non') { clearInterval(D.i); this.duel = null }
    }
  }
  const AMIS = {}, ami = id => ESSAI.graines[id] ? AMIS[id] = AMIS[id] || new Ami(id) : null;

  class Lien extends Emet {
    constructor(id, ms) { super(); this.peer = id; this.open = false; this.a = ami(id); if (this.a) setTimeout(() => { if (this.ferme) return; this.open = true; this.a.lien = this; this.emet('open') }, ms) }
    send(m) { const c = copie(m); if (this.open && this.a) setTimeout(() => this.a.recoit(c), 90) }
    close() { if (this.ferme) return; this.ferme = 1; this.open = false; this.emet('close') }
  }
  window.Peer = class extends Emet {
    constructor(id) { super(); this.id = typeof id === 'string' ? id : 'essai'; this.open = false; this.destroyed = false; this.disconnected = false; if (/^pompes-grille-/.test(this.id)) ESSAI.grille = this; setTimeout(() => { if (this.destroyed) return; this.open = true; this.emet('open', this.id) }, 250) }
    connect(id) { return new Lien(id, id === B ? 9000 : id === I ? 1900 : 900) }
    reconnect() { } destroy() { this.destroyed = true; this.open = false; this.emet('close') }
  };

  /* ---- ce qui se passe tout seul, une fois l'arrivée et la visite terminées ---- */
  const libre = () => E.moi.nom && !guideParle() && !document.querySelector('dialog[open]') && !$('seance').classList.contains('on') && $('jeuPlein').hidden && !document.hidden, la = id => AMIS[id] && AMIS[id].lien && AMIS[id].lien.open;
  const JOURNEE = [[7000, L, a => { if (!a.e.jours[auj()]) a.pompes(12) }], [24000, I, a => a.mot('Tu viens samedi ?', patin(560, 430))], [26000, B, a => { if (!Object.values(a.e.seances || {}).some(s => s.j === auj())) a.seance('Vélo', 35, 9000) }],
    [40000, L, a => a.change(e => { e.caps = e.caps || {}; e.caps[String(Date.now()) + '7'] = { a: E.id, x: 'Tenir la chaise pendant une minute', t: Date.now() } }, { k: 'cap', id: E.id, nom: E.moi.nom, x: 'Tenir la chaise pendant une minute' })]];
  ESSAI.journee = () => { if (ESSAI.vu) return; ESSAI.vu = 1; let i = +localStorage.getItem('essai.pas') || 0, t = 0; const h = setInterval(() => { if (i >= JOURNEE.length) return clearInterval(h); const [ms, id, f] = JOURNEE[i]; if (!libre() || !la(id)) return; t += 500; if (t < ms) return; t = 0; i++; localStorage.setItem('essai.pas', i); f(AMIS[id]) }, 500) };
  /* « Envoyer mon lien » : Lucas le reçoit, et toute la bande entre avec lui */
  ESSAI.entre = () => { const g = ESSAI.grille; if (!g || g.destroyed) return; const c = new Emet(); c.send = () => { }; c.close = () => { }; g.emet('connection', c); c.emet('data', { t: 'je-suis', id: L, nom: ESSAI.graines[L].nom }) };
  /* « Remplir le bocal » : chacun ajoute une vraie séance, jusqu'au bord */
  ESSAI.remplit = () => { const W = semaineBocal(); let reste = W.o - W.n; [[B, 'Vélo'], [I, 'Danse'], [L, 'Foot']].forEach(([id, n], i) => { if (reste <= 0 || !la(id)) return; const m = Math.min(170, reste); reste -= m; setTimeout(() => AMIS[id].change(e => { const t = Date.now(); e.seances = e.seances || {}; e.seances[t] = { n, m, x: [], k: 'mienne', t, j: auj() } }, { k: 'seance', x: n, n: m }), i * 1600) }) };
  ESSAI.journee();
})();
