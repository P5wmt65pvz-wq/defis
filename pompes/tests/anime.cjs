/* Mouvement des six créatures, image par image (horloge figée, 60 images/s) : marche, course, arrêt, agrippement, saut de joie, puis le numéro de chacune.
   Entre deux images, aucun point du dessin ne doit bondir : 36 px au plus, demi-tour compris. Elle doit aussi rester dans l'écran et semer ses éclats.
   node anime.cjs [perso…] */
const { chromium } = require('playwright'), { bande } = require('./bande.js'), Q = process.argv.slice(2), L = Q.length ? Q : ['panda', 'tortue', 'fennec', 'mouton', 'chat', 'cerbere'];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let ko = 0;
  const un = async id => {
    const p = await b.newPage({ viewport: { width: 390, height: 760 } }), err = []; p.on('pageerror', e => err.push(e.message)); await p.addInitScript(bande, { amis: 0 });
    await p.addInitScript(() => { const file = []; let n = 0, k = 0; const reel = performance.now.bind(performance); window.__fige = () => { n = reel(); performance.now = () => n; window.requestAnimationFrame = f => { file.push(f); return ++k }; window.__avance = ms => { n += ms; const l = file.splice(0); for (const f of l) f(n) } } });
    /* ici on juge le geste seul : la règle « jamais devant un texte » (autour.cjs place) est mise de côté, sinon elle va se ranger */ await p.route('**/app.js*', async r => { const x = await r.fetch(), t = await x.text(); if (!t.includes('genes:()=>GENES()')) throw new Error('app.js a changé'); await r.fulfill({ response: x, body: t.replace('genes:()=>GENES()', 'genes:null') }) });
    await p.goto('http://localhost:8131/pompes/?lumiere=jour'); await p.waitForTimeout(700);
    await p.evaluate(id => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); E.moi.persos[id] = auj(); E.compagnon = id; ecrit(); dessineCompagnon(); parle = () => { } }, id); await p.waitForTimeout(1200);
    const r = await p.evaluate(async id => {
      const o = BETES.place, K = .84; let der = null, av = null, voulu = ''; const pics = []; let hors = 0, eclats = 0, n = 0, max = 0;
      BETES.place = function (s, q, h, etat, info, t, V) { o(s, q, h, etat, info, t, V); der = { V: V.slice(0, BETES.compte(s) * 4), tour: etat.tour, cotes: etat.cotes, s, x: info.wx * K, y: info.wy * K } };
      __fige(); await new Promise(f => setTimeout(f, 500)); const toile = document.querySelector('.co-eclats');
      for (const [etat, d] of [['marche', 1.2], ['course', 1.2], ['repos', .4], ['carte', 2.6], ['repos', .4], ['numero', 3], ['joie', 1.3], ['coucou', 1]]) {
        voulu = etat; if (etat === 'carte') MA.vise(); else if (etat === 'joie') MA.joie(); else MA.force(etat, d);
        /* on ne l'interrompt jamais en l'air : ce serait le test qui la ferait bondir */ for (let i = 0; i < d * 60 || (i < 900 && ['elan', 'saut', 'chute', 'pend', 'grimpe'].includes(MA.etat())); i++, n++) { __avance(1000 / 60); if (etat === 'numero' && i % 12 === 6 && toile.width) { const z = toile.getContext('2d').getImageData(0, 0, toile.width, toile.height).data; for (let j = 3; j < z.length; j += 16) if (z[j] > 60) { eclats++; break } }
          if (der && av && der.s === av.s) { let m = 0; if (der.cotes !== av.cotes) { /* il passe pile de face : le dessin laisse la place à son reflet, on compare alors le contour */ const c = v => { let g = 1e9, d = -1e9, h = 1e9, b = -1e9; for (let j = 0; j < v.V.length; j += 4) if (v.V[j + 2] || v.V[j + 3]) { g = Math.min(g, v.V[j]); d = Math.max(d, v.V[j]); h = Math.min(h, v.V[j + 1]); b = Math.max(b, v.V[j + 1]) } return [g * K + v.x, d * K + v.x, h * K + v.y, b * K + v.y] }, A = c(av), B = c(der); m = Math.max(...A.map((v, i) => Math.abs(v - B[i]))) } else for (let j = 0; j < der.V.length; j += 4) if ((der.V[j + 2] || der.V[j + 3]) && (av.V[j + 2] || av.V[j + 3])) m = Math.max(m, Math.hypot((der.V[j] - av.V[j]) * K + der.x - av.x, (der.V[j + 1] - av.V[j + 1]) * K + der.y - av.y)); const lim = 36; max = Math.max(max, m); if (m > lim) pics.push(voulu + '/' + MA.etat() + ' ' + m.toFixed(0) + ' px' + (der.cotes !== av.cotes ? ' (contour)' : der.tour ? ' (tour)' : '')) }
          av = der; const x = MA.ou().x; if (x < 0 || x > innerWidth) hors++ } }
      return { pics, hors, eclats, n, max } }, id);
    const mal = r.pics.length || r.hors || err.length || (id !== 'panda' && !r.eclats); if (mal) ko++;
    console.log(mal ? 'KO' : 'ok', id, r.n + ' images, plus grand pas ' + r.max.toFixed(1) + ' px, éclats vus ' + r.eclats, r.pics.slice(0, 6).join(' · '), r.hors ? 'hors écran ' + r.hors : '', err.join(' | ')); await p.close() };
  for (let i = 0; i < L.length; i += 3) await Promise.all(L.slice(i, i + 3).map(un)); await b.close(); process.exit(ko ? 1 : 0)
})().catch(e => { console.error(e); process.exit(1) });
