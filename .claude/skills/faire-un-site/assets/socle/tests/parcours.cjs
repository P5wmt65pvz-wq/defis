/* Le chemin complet, joué par quelqu'un, avec les vrais boutons. Cet essai lit contenu.js : il n'y a rien à réécrire quand les textes changent.
   Ce qui est propre au site (une page à lui, un calcul, une règle) s'écrit dans tests/propre.cjs, sur le même modèle.
   L'horloge est arrêtée : l'essai donne le même résultat dans six mois. JOUR=2027-03-28 devant la commande pour essayer un autre jour. */
const path = require('path'), { sert, lance, telephone, ok, propre, essai } = require('BANC_ICI/telephone.cjs'), date = 'DATE_ICI';

essai('parcours', async () => {
  const s = await sert(path.join(__dirname, '..')), b = await lance();
  for (const rang of [0, 1, -1]) { /* trois personnes : la première réponse à chaque question, la deuxième, la dernière */
    const p = await telephone(b, { date, lumiere: rang ? 'nuit' : 'jour' }), qui = 'visite ' + (rang + 1) + ' : ', cle = await (await p.goto(s.url), p.evaluate(() => SITE.cle));
    const Q = await p.evaluate(() => questions().length), arrivee = await p.evaluate(() => !!SITE.accueil); if (arrivee) await p.click('[data-a=commence]'); if (Q) ok(await p.voit('.question h1'), qui + 'le gros bouton ouvre la première question');
    /* les questions : l'avancée monte, « Revenir » garde la réponse */
    for (let n = 0; await p.locator('.question').count() && n < 40; n++) {
      const q = p.locator('.question .option'), c = await q.count(), titre = await p.lit('.question h1');
      if (c) await q.nth(rang < 0 ? c - 1 : Math.min(rang, c - 1)).click(); else await p.locator('.question input').fill(await p.evaluate(() => { const i = document.querySelector('.question input'); return i.type === 'date' ? DATE.ecris(DATE.plus(DATE.auj(), 20)) : i.type === 'number' ? '3' : 'Exemple' }));
      if (await p.locator('.question [data-a=suite], .question form .fort').count()) await p.locator('.question .fort').click();
      ok(await p.waitForFunction(t => document.querySelector('.question h1')?.textContent.replace(/[\u00a0\u2060]/g, m => m === '\u2060' ? '' : ' ') !== t, titre, { timeout: 3000 }).then(() => 1, () => 0), qui + 'la réponse à « ' + titre + ' » fait avancer');
    }
    const { n, titres } = await p.evaluate(() => ({ n: etapes().length, titres: etapes().map(e => val(e.titre)) }));
    ok(n ? await p.voit('.voie .carte', titres[0]) : await p.voit('main h1'), qui + 'on arrive sur la page principale' + (n ? ', avec la première étape à l’écran : ' + titres[0] : '')); if (arrivee) ok((await p.memoire(cle)).pret, qui + 'l’arrivée n’est montrée qu’une fois');
    /* chaque étape, action par action ; à mi-chemin on ferme et on recharge : rien n'est perdu */
    for (let e = 0; e < n; e++) {
      await p.click('.voie .carte .fort'); ok(await p.voit('dialog[open] .action'), qui + 'l’étape s’ouvre : ' + titres[e]);
      for (let k = 0; k < 40 && await p.locator('dialog[open]').count(); k++) {
        for (const i of await p.locator('dialog form input').all()) if (!await i.inputValue()) await i.fill(await i.getAttribute('type') === 'date' ? '2030-06-12' : await i.getAttribute('placeholder') || 'Exemple');
        const avant = await p.locator('#feuille-in').innerHTML(); await p.locator('dialog .fort').first().click(); await p.waitForFunction(h => !document.querySelector('dialog[open]') || document.querySelector('#feuille-in').innerHTML !== h, avant, { timeout: 3000 }).catch(() => { });
        if (e === 0 && k === 0 && await p.locator('dialog[open]').count()) { const la = await p.lit('dialog .action'); await p.click('dialog [data-a=ferme]'); await p.reload(); await p.click('.voie .carte .fort'); ok(await p.lit('dialog .action') === la, qui + 'on reprend l’étape là où on l’avait laissée') }
      }
      ok(Object.keys((await p.memoire(cle)).faits).length === e + 1, qui + 'l’étape est comptée : ' + titres[e]);
    }
    if (n) ok(await p.voit('.carte.ok', ''), qui + 'le parcours se termine');
    /* annuler, revoir, corriger une réponse */
    if (n && await p.locator('#mot.on button').count()) { await p.click('#mot button'); ok(Object.keys((await p.memoire(cle)).faits).length === n - 1, qui + '« Annuler » rend la dernière étape') }
    for (const h of await p.evaluate(() => [...document.querySelectorAll('nav a')].map(a => a.hash))) { await p.click(`nav a[href="${h}"]`).catch(() => { }); ok(await p.locator('main h1').count() > 0, qui + 'la page ' + h + ' a un titre') }
    if (await p.locator('.ajout').count() || await p.evaluate(() => !!PAGES.liste)) {
      await p.goto(s.url + '#liste'); await p.fill('.ajout input', 'Un <b>essai</b>'); await p.click('.ajout button'); ok(await p.voit('.range', 'Un <b>essai</b>'), qui + 'ce qu’on ajoute s’affiche tel quel'); await p.locator('.range input').first().check(); await p.reload(); ok(await p.locator('.range input').first().isChecked(), qui + 'une case cochée le reste');
    }
    await p.goto(s.url + '#reglages'); const avant = await p.evaluate(() => JSON.stringify(E.r)); if (Q) { await p.locator('[data-a=corrige]').first().click(); await p.locator('dialog .option:not([aria-pressed=true])').first().click(); ok(await p.evaluate(a => JSON.stringify(E.r) !== a, avant), qui + 'une réponse se corrige dans les réglages') }
    await p.click('[data-v=dark][data-a=theme]'); ok(await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme === 'dark'), qui + 'le mode sombre se choisit');
    /* garder une copie, tout effacer, la reprendre */
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=copie]')]), t = require('fs').readFileSync(await d.path(), 'utf8'); await p.click('[data-a=efface]'); await p.click('#f-oui'); if (arrivee) ok(await p.voit('.hero h1'), qui + '« Tout effacer » ramène à l’arrivée'); ok(!await p.memoire(cle), qui + 'et rien ne reste'); if (!arrivee) await p.goto(s.url + '#reglages');
    await p.click('[data-a=reprend]'); await p.fill('dialog textarea', 'n’importe quoi'); await p.click('dialog .fort'); ok(await p.voit('#mot.on', 'pas une copie'), qui + 'un mauvais texte est refusé'); await p.fill('dialog textarea', t); await p.click('dialog .fort'); ok(await p.voit(n ? '.voie .carte' : 'main h1'), qui + 'la copie reprise ramène à la page principale');
    propre(p, qui); await p.context().close();
  }
  /* hors connexion : le site s'ouvre sans réseau. En page d'essai (data-essai), pas de service worker */
  const p = await telephone(b, { date, hors: true }); await p.goto(s.url); const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; return !!r.active || !!r.installing || !!r.waiting }).catch(e => e.message);
  ok(sw === true, 'le service worker s’installe : ' + sw); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 5000 }).catch(() => { }); await p.context().setOffline(true); await p.reload().catch(() => { }); ok(await p.voit('main h1'), 'le site s’ouvre sans réseau');
  await b.close(); s.ferme();
});
