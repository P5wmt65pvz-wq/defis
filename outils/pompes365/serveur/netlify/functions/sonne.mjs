/* Tous les quarts d'heure : envoie les rappels dont l'heure est venue. Pour deux personnes et quelques curieux, une simple liste suffit. */
import { boite } from '../../commun.mjs'; import { doit, envoie, jourDe, JR } from '../../heures.mjs';
export async function tour(t = Date.now()) {
  const B = boite(); let n = 0; await Promise.all((await B.list({ prefix: 'a/' })).blobs.map(async ({ key }) => {
    const x = await B.get(key, { type: 'json' }); if (!x) return; if (t - x.vu > 45 * JR || jourDe(t - 7 * JR, x.tz) > x.fin) return B.delete(key); if (x.mort || !doit(x, t)) return;
    const r = await envoie(x.s, process.env.URL || 'https://example.com').catch(e => (console.error('envoi', e?.name || e), 0)); if (r === 404 || r === 410) return B.setJSON(key, { ...x, mort: 1 }); if (r >= 200 && r < 300) { const y = await B.get(key, { type: 'json' }); if (y) await B.setJSON(key, { ...y, dit: jourDe(t, x.tz) }); n++ }
  })); return n;
}
export default async () => { console.log(await tour() + ' rappels') };
export const config = { schedule: '*/15 * * * *' };
