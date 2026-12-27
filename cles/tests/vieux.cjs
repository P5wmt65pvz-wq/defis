/* node cles/tests/vieux.cjs : un iPhone pas à jour. Le navigateur dit ne pas connaître light-dark() (Safari d'avant 17.5) : l'arrivée, une question et le parcours doivent avoir les couleurs de jour, et non aucune couleur. */
const { sert, lance, telephone, ok, propre, essai } = require('../../.claude/skills/verifier-et-livrer/scripts/telephone.cjs');
essai('vieil iPhone, Double des clés', async () => {
  const s = await sert(__dirname + '/..'), b = await lance();
  const lu = p => p.evaluate(() => [...document.querySelectorAll('body, header, main h1, main .fort, main .option, main .carte, main .voie, nav a')].slice(0, 30).map(x => { const c = getComputedStyle(x); return x.tagName + '.' + x.className + ' ' + c.backgroundColor + ' ' + c.color + ' ' + c.borderColor }).join('\n'));
  const visite = async p => { const L = []; await p.goto(s.url); if (p.vieux) await p.waitForFunction(() => !document.querySelector('link[rel=stylesheet]')); await p.waitForTimeout(400); L.push(await lu(p)); await p.click('[data-a=commence]'); await p.waitForTimeout(400); L.push(await lu(p));
    for (const v of ['ou cherche', 'fais etudes', 'age 18', 'logement vide', 'garant non', 'prio ordre']) { await p.click(`[data-v="${v}"]`); await p.waitForTimeout(350) } await p.waitForTimeout(900); L.push(await lu(p)); return L };
  const jour = await telephone(b, { lumiere: 'jour' }), J = await visite(jour);
  const p = await telephone(b, { lumiere: 'nuit' }); p.vieux = 1; await p.addInitScript(() => { const v = CSS.supports.bind(CSS); CSS.supports = (a, c) => /light-dark/.test(a + (c || '')) ? false : c === undefined ? v(a) : v(a, c) });
  const V = await visite(p);
  for (const [i, n] of ['arrivée', 'question', 'parcours'].entries()) ok(J[i] === V[i], n + ' : mêmes couleurs que de jour\n--- jour\n' + J[i].slice(0, 700) + '\n--- vieux\n' + V[i].slice(0, 700));
  ok(!(await p.evaluate(() => [...document.querySelectorAll('style')].some(x => x.textContent.includes('light-dark(')))), 'il ne reste aucun light-dark'); ok(await p.evaluate(() => document.fonts.ready.then(() => document.fonts.check('700 20px Gabarito'))), 'les polices sont toujours là');
  propre(p); propre(jour); await b.close(); s.ferme();
});
