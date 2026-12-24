/* Accrochée à une carte : les deux pattes sont sur le trait, et le corps pend devant la carte, jamais à côté. Lâchée près d'un coin, même chose. Le fennec, dessiné assis, se pose dessus.
   node prise.cjs [perso…] */
const { chromium } = require('playwright'), { bande } = require('./bande.js'), Q = process.argv.slice(2), L = Q.length ? Q : ['panda', 'tortue', 'mouton', 'chat', 'cerbere', 'fennec'];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let ko = 0;
  const un = async id => {
    const p = await b.newPage({ viewport: { width: 390, height: 760 } }), err = []; p.on('pageerror', e => err.push(e.message)); await p.addInitScript(bande, { amis: 3 });
    await p.addInitScript(() => { const file = []; let n = 0, k = 0; const reel = performance.now.bind(performance); window.__fige = () => { n = reel(); performance.now = () => n; window.requestAnimationFrame = f => { file.push(f); return ++k }; window.__avance = ms => { n += ms; const l = file.splice(0); for (const f of l) f(n) } } });
    /* ici on juge le geste seul : la règle « jamais devant un texte » (autour.cjs place) est mise de côté, sinon elle va se ranger */ await p.route('**/app.js*', async r => { const x = await r.fetch(), t = await x.text(); if (!t.includes('genes:()=>GENES()')) throw new Error('app.js a changé'); await r.fulfill({ response: x, body: t.replace('genes:()=>GENES()', 'genes:null') }) });
    await p.goto('http://localhost:8131/pompes/?lumiere=jour'); await p.waitForTimeout(700);
    await p.evaluate(id => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); E.moi.persos[id] = auj(); E.compagnon = id; ecrit(); dessineCompagnon(); parle = () => { }; scrollTo(0, 840) }, id); await p.waitForTimeout(1200);
    const r = await p.evaluate(async id => {
      const o = BETES.place, K = .84; let der = null; BETES.place = function (s, q, h, etat, info, t, V) { o(s, q, h, etat, info, t, V); der = { s, V, x: info.wx * K - 50 * K, y: info.wy * K - 104 * K } };
      __fige(); await new Promise(f => setTimeout(f, 500)); let prises = 0, pattes = 0, dehors = 0, assis = 0;
      for (let k = 0; k < 14; k++) {
        MA.force('repos', .2); for (let i = 0; i < 30; i++) __avance(1000 / 60); if (!MA.vise()) continue; let bon = 0;
        for (let i = 0; i < 400; i++) { __avance(1000 / 60); const e = MA.etat(); bon = e === 'pend' ? bon + 1 : 0; if (e === 'recu' && id === 'fennec') { const m = MA.ou(); if (MA.bords().some(b => Math.abs(b.y - m.y) < 6)) assis++; break } if (bon === 40) break; if (e === 'chute' && i > 60) break }
        if (bon !== 40) continue; prises++; const s = der.s, n = N => (N + 1) * (N + 1), d0 = n(8) + n(26), d1 = d0 + n(26), P = j => [der.V[j * 4] * K + der.x, der.V[j * 4 + 1] * K + der.y], c = s.c.patte, pied = P(d1 + 6 * 7 + 3);
        const bd = MA.bords().filter(b => !b.debout).sort((a, z) => Math.abs(a.y - pied[1]) - Math.abs(z.y - pied[1]))[0], xs = []; for (let j = d0; j < d1; j++) xs.push(P(j)[0]); pattes = Math.max(pattes, Math.abs(bd.y - pied[1])); dehors = Math.max(dehors, bd.g - 18 - Math.min(...xs), Math.max(...xs) - bd.d - 18) }
      return { prises, pattes, dehors, assis } }, id);
    const mal = err.length || (id === 'fennec' ? r.assis < 5 : r.prises < 4 || r.pattes > 14 || r.dehors > 10); if (mal) ko++;
    console.log(mal ? 'KO' : 'ok', id, id === 'fennec' ? r.assis + ' fois posé sur le bord' : r.prises + ' prises, pattes à ' + r.pattes.toFixed(1) + ' px du trait au plus, corps ' + (r.dehors > 0 ? 'dépasse de ' + r.dehors.toFixed(1) + ' px' : 'toujours devant la carte'), err.join(' | ')); await p.close() };
  while (L.length) await Promise.all(L.splice(0, 3).map(un)); await b.close(); process.exit(ko ? 1 : 0) })();
