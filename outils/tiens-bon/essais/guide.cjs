/* node guide.cjs : la carte « quoi faire maintenant », le matin, l’après-midi, le soir, et les premiers pas. Une seule chose à la fois, un seul gros bouton, jamais d’impasse. */
const { att, ok, fini, etat, lance, telephone, pose } = require('./pose.cjs');
(async () => {
  const b = await lance(), un = async (heure, o, f) => {
    const p = await telephone(b, { l: 390, h: 664, calme: 1 }), dec = new Date(new Date().toISOString().slice(0, 10) + 'T' + heure + ':00+01:00') - Date.now();
    await p.addInitScript(d => { const V = Date; globalThis.Date = class extends V { constructor(...a) { a.length ? super(...a) : super(V.now() + d) } static now() { return V.now() + d } } }, dec);
    await pose(p, { vite: 1, ...o }); const lit = () => p.evaluate(() => { const z = document.querySelector('#etape'), t2 = x => x.replace(/\s+/g, ' ').trim(), t = s => { const e = z.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : '' }, g = z.querySelector('.gros'), r = g && g.getBoundingClientRect(); return { k: z.dataset.k, i: z.dataset.i || '', h: t('small'), t: t('h2'), d: t('p'), n: z.querySelectorAll('.gros').length, b: t('.gros'), l: t('.lien'), compte: t('.fil-j b'), vu: !r || r.bottom <= document.querySelector('#nav').getBoundingClientRect().top + 1, mini: t2(document.querySelector('#mini span').textContent) } }), tape = async s => { await p.locator('#etape ' + s).first().click(); await att(140) };
    await f(p, lit, tape); ok(!p.err.length, heure + ' erreurs : ' + p.err.slice(0, 2)); await p.context().close();
  };

  await un('09:00', { n: 12, auj: 0 }, async (p, lit, tape) => {
    let e = await lit(); ok(e.i === 'dodo' && /La nuit dernière/.test(e.d) && e.b === 'Oui' && e.n === 1, 'le matin commence par la nuit : ' + JSON.stringify(e)); ok(e.vu, 'le bouton se voit en entier sans défiler'); ok(e.mini === e.t, 'la bande du haut dit la même chose que la carte');
    await tape('.gros'); await att(500); const E = await etat(p), j = Object.keys(E.jours).sort().pop(); ok(E.jours[j].dodo === 1, 'un appui valide la règle'); e = await lit(); ok(e.k === 'attend' && /La suite dans la journée/.test(e.t) && /^1 sur/.test(e.compte), 'le matin est fini, la suite est annoncée : ' + JSON.stringify(e));
    await tape('.lien'); e = await lit(); ok(['lire', 'dehors', 'sport'].includes(e.i) && e.b === 'C’est fait' && e.l === 'Plus tard', 'on peut prendre de l’avance : ' + JSON.stringify(e));
    const vus = []; for (let i = 0; i < 9 && (e = await lit()).i; i++) { vus.push(e.i); await tape('.lien') } ok(vus.length >= 2 && new Set(vus).size === vus.length, '« Plus tard » passe à la suivante, sans répéter : ' + vus); e = await lit(); ok(e.mini === e.t, 'la bande du haut suit'); ok(e.b && !e.i, 'et la fin de la liste propose encore quelque chose : ' + JSON.stringify(e));
  });

  await un('20:30', { n: 12, auj: 0 }, async (p, lit, tape) => {
    const vus = []; let e; for (let i = 0; i < 12 && (e = await lit()).i; i++) { ok(e.n === 1 && e.vu, 'un seul gros bouton, visible : ' + e.t); vus.push(e.i); await tape('.gros'); await att(420); if (await p.locator('#plein:visible').count()) await p.evaluate(() => fermePlein()) }
    ok(vus.length >= 6 && vus.indexOf('dodo') < vus.indexOf('ecran'), 'le soir, toute la journée se suit dans l’ordre : ' + vus); await att(700); e = await lit(); ok(e.k === 'fini' && e.h === 'Journée réussie' && /jours de suite/.test(e.t) && e.b, 'la journée se termine clairement : ' + JSON.stringify(e));
  });

  await un('20:30', { n: 12, auj: 0 }, async (p, lit, tape) => {
    let e; for (let i = 0; i < 12 && (e = await lit()).i; i++) await tape('.lien'); e = await lit(); ok(e.k === 'cote' && /^Reprendre ces \d règles$/.test(e.b) && !/rat|échou/i.test(e.t + e.d), 'rien fait : on peut reprendre, sans reproche : ' + JSON.stringify(e)); await tape('.gros'); ok((await lit()).i, 'reprendre rouvre la liste');
  });

  await un('14:00', { n: 2, auj: 0, paquets: 3 }, async (p, lit) => {
    const pas = () => p.evaluate(() => ({ n: document.querySelectorAll('.pas-1 li').length, ici: [...document.querySelectorAll('.pas-1 li.ici b')].map(x => x.textContent), gros: document.querySelectorAll('.pas-1 .gros').length, autres: document.querySelectorAll('.grandes .grande').length }));
    let x = await pas(); ok(x.n === 6 && x.ici.length === 1 && x.gros === 1 && !x.autres, 'les premiers jours : six pas, un seul ouvert, rien d’autre à côté : ' + JSON.stringify(x)); const vus = [x.ici[0]];
    for (let i = 0; i < 8 && x.ici.length; i++) { await p.locator('.pas-1 li.ici .lien').click(); await att(140); x = await pas(); if (x.ici[0]) vus.push(x.ici[0]) } ok(new Set(vus).size === vus.length && vus.length >= 4, 'chaque pas se passe, un par un : ' + vus.join(', ')); ok(x.autres === 5, 'ensuite, toutes les cartes reviennent : ' + JSON.stringify(x));
  });

  await un('14:00', { n: 12, auj: 0 }, async p => {
    await p.evaluate(() => { const r = E.saison.regles.find(r => r.id === 'lire'); r.q = 'matin'; garde(); rend() }); await att(200); const o = await p.evaluate(() => { const t = document.querySelector('#cahier').textContent.replace(/\s+/g, ' '); return ['Ce matin', '10 pages de lecture', 'Dans la journée', 'Ce soir'].map(s => t.indexOf(s)) }); ok(o.every((x, i) => x >= 0 && (!i || x > o[i - 1])), 'une règle dont on choisit le moment change de place : ' + o);
  });
  await b.close(); fini('guide');
})().catch(e => { console.log('RATÉ', e.message.split('\n').slice(0, 14).join(' ')); process.exit(1) });
