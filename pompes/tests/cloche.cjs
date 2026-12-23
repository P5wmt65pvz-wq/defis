/* La cloche et l'interrupteur « Le défi pompes » : ce que dit le rappel en arrière-plan (sw.js, sans navigateur, horloge réglée ici),
   le fichier d'agenda, et le site quand on prend ou qu'on laisse le défi. Servir la racine du dépôt sur 8131, puis node cloche.cjs */
const fs = require('fs'), vm = require('vm'), { chromium } = require('playwright'), { bande } = require('./bande.js');
let ok = 0, ko = 0; const vrai = (c, t, plus = '') => { c ? ok++ : ko++; console.log(c ? 'OK   ' : 'ÉCHEC', t, c ? '' : plus) };
async function dring(etat, quand) { // renvoie le texte de la notification, ou '' si la cloche se tait
  let dit = ''; const Vrai = Date, H = class extends Vrai { constructor(...a) { a.length ? super(...a) : super(quand) } static now() { return new Vrai(quand).getTime() } }, ecoute = {};
  const ctx = { Date: H, URL, Request: class { }, Response: class { }, location: { origin: 'x' }, clients: {}, fetch() { }, console, self: { addEventListener: (n, f) => ecoute[n] = f, registration: { showNotification: async (t, o) => { dit = t + ' ' + o.body } } }, caches: { open: async () => ({ match: async () => etat && ({ json: async () => etat }) }) } };
  vm.runInNewContext(fs.readFileSync(__dirname + '/../sw.js', 'utf8'), ctx); let attend; ecoute.periodicsync({ tag: 'rappel', waitUntil: p => attend = p }); await attend; return dit;
}
(async () => {
  // mercredi 23 décembre 2026, défi commencé le 14 : jour 10
  const P = { debut: '2026-12-14', heure: '18:30', jours: {}, sp: 0, but: 0, seances: [], pouces: [] }, soir = '2026-12-23T19:00:00', q = (o, t) => dring({ ...P, ...o }, t || soir);
  vrai(await dring(null, soir) === '', 'rien d’enregistré : elle se tait');
  vrai(/Il te reste 10 pompes à faire/.test(await q({})), 'pompes : jour 10, rien de fait'); vrai(/Il te reste une pompe/.test(await q({ jours: { '2026-12-23': 9 } })), 'pompes : il en manque une');
  vrai(await q({ jours: { '2026-12-23': 10 } }) === '', 'pompes : jour fini, silence'); vrai(await q({}, '2026-12-23T18:29:00') === '', 'avant l’heure choisie, silence');
  vrai(await q({ pouces: ['2026-12-23'] }) === '', 'tour passé ce jour-là, silence'); vrai(await q({ debut: '2026-12-26' }) === '', 'défi pas encore commencé, silence');
  vrai(/Encore 2 séances promises/.test(await q({ sp: 1, but: 2 })), 'sans pompes : deux séances promises'); vrai(/Encore une séance, et ta promesse/.test(await q({ sp: 1, but: 2, seances: ['2026-12-21'] })), 'sans pompes : plus qu’une');
  vrai(/Encore 2 séances/.test(await q({ sp: 1, but: 2, seances: ['2026-12-20', '2026-12-19'] })), 'celles de la semaine d’avant ne comptent pas'); vrai(await q({ sp: 1, but: 2, seances: ['2026-12-21', '2026-12-22'] }) === '', 'promesse tenue, silence');
  vrai(await q({ sp: 1, but: 3, seances: ['2026-12-23'] }) === '', 'séance faite aujourd’hui, silence'); vrai(await q({ sp: 1, but: 0 }) === '', 'rien promis, silence');
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', timezoneId: 'Europe/Paris', acceptDownloads: true }), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(bande, { amis: 3 }); await p.goto('http://localhost:8131/pompes/?lumiere=jour'); await p.waitForTimeout(1500);
  const garde = () => p.evaluate(async () => { const r = await (await caches.open('pompes-etat')).match('etat.json'); return r ? r.json() : null }), voit = () => p.evaluate(() => ({ cam: !$('goCam').hidden && $('goCam').getClientRects().length > 0, sp: E.moi.sp, billes: billesSem(E.moi, 0), jours: Object.keys(E.moi.jours).length }));
  const av = await voit(); vrai(av.cam, 'avec le défi : « Faire mes pompes » est là', JSON.stringify(av));
  await p.click('.tete button[data-v=reglages]'); await p.waitForTimeout(400); vrai(await p.isChecked('#rPompes') && await p.isVisible('#rDebutBox'), 'réglages : le défi est coché, sa date de départ est là');
  const agenda = async () => { const [d] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => { const b = [...document.querySelectorAll('#v-reglages button')].find(x => /agenda/i.test(x.textContent)); b.click() })]); return [d.suggestedFilename(), fs.readFileSync(await d.path(), 'utf8')] };
  const [n1, t1] = await agenda(); vrai(n1 === 'rappel.ics' && /BEGIN:VEVENT[\s\S]*RRULE:FREQ=DAILY[\s\S]*END:VCALENDAR/.test(t1), 'le fichier d’agenda sonne chaque jour', n1 + t1.slice(0, 300));
  await p.evaluate(() => $('rPompes').click()); await p.waitForTimeout(500); let s = await garde(); vrai(s && s.sp === 1 && s.but === 2 && Array.isArray(s.seances) && s.seances.length > 0, 'laissé : la cloche le sait, avec la promesse et les séances', JSON.stringify(s).slice(0, 200));
  vrai(await p.isHidden('#rDebutBox'), 'laissé : la date de départ disparaît'); const [, t2] = await agenda(); vrai(t2 !== t1 && /On bouge/.test(t2), 'laissé : l’agenda ne parle plus de pompes', t2.slice(0, 300));
  await p.click('nav button[data-v=accueil]'); await p.waitForTimeout(500); const ap = await voit(); vrai(!ap.cam && ap.sp === 1, 'laissé : plus de bouton pompes à l’accueil', JSON.stringify(ap)); vrai(ap.billes === av.billes && ap.jours === av.jours, 'laissé : ses billes et ses jours restent', JSON.stringify([av, ap]));
  await p.evaluate(() => { vaVers('reglages'); $('rPompes').click() }); await p.waitForTimeout(400); await p.click('nav button[data-v=accueil]'); await p.waitForTimeout(400); const re = await voit(); vrai(re.cam && !re.sp && re.jours === av.jours, 'repris : tout revient comme avant', JSON.stringify(re));
  console.log('ERREURS', err.length ? err : 'aucune'); console.log(ok + ' réussis, ' + ko + ' échecs'); await b.close(); process.exit(ko || err.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
