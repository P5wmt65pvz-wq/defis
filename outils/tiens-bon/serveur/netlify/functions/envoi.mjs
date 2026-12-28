/* Toutes les cinq minutes : envoie les rappels dont l’heure est venue, puis range chacun à son prochain jour. */
import { boite, envoie, H, JR, jourDe, MIN, oublie, range } from './commun.mjs';
const SITE = () => process.env.URL || 'https://example.com', SANS_NOUVELLE = 21 * JR;
/* trois semaines sans nouvelles : la personne est partie. Si son premier jour est encore à venir, on compte à partir de lui. */
const parti = (x, t) => t - Math.max(x.vu, x.debut ? Date.parse(x.debut) : 0) > SANS_NOUVELLE;
/* se taire : avant le départ (sauf la veille au soir), quand tout est fait ou en pause, et après la fin (un seul message ce jour-là : le matin s’il est demandé, sinon le soir) */
const muet = (x, q, t) => { const j = jourDe(t, x.tz); return !!((x.debut && j < x.debut && !(q === 's' && jourDe(t + JR, x.tz) === x.debut)) || (x.fait && j <= x.fait) || (x.fin && (j > x.fin || (j === x.fin && q === 's' && x.m)))) };
export async function tour(t = Date.now(), fin = Date.now() + 24000) {
  const B = boite(), h = Math.floor(t / H), L = []; for (const k of [h - 2, h - 1, h]) for (const b of (await B.list({ prefix: `q/${k}/` })).blobs) if (k * H + +b.key.split('/')[2].slice(0, 2) * MIN <= t) L.push(b.key);
  const un = async cle => {
    const [, q, n] = cle.split('/')[2].split('-'), x = await B.get('a/' + n, { type: 'json' }); await B.delete(cle); if (!x || x.p?.[q] !== cle) return 0; /* retiré ou déplacé entre-temps */
    if (parti(x, t)) { await oublie(n, x); return 0 }
    let r = 0; if (!muet(x, q, t)) r = await envoie(x.s, SITE()).catch(e => (console.error('envoi', e?.name || e), 0));
    if (r === 404 || r === 410) { await oublie(n, x); return 0 }
    const v = await B.get('a/' + n, { type: 'json' }); if (!v || v.p?.[q] !== cle) return r ? 1 : 0; v.p[q] = await range(v, n, q, t); await B.setJSON('a/' + n, v); return r >= 200 && r < 300 ? 1 : 0;
  };
  let n = 0; while (L.length && Date.now() < fin) n += (await Promise.all(L.splice(0, 40).map(k => un(k).catch(e => (console.error(e), 0))))).reduce((a, b) => a + b, 0); return n;
}
/* une fois par nuit : ce qui n’a plus servi depuis trois semaines est effacé */
export async function menage(t = Date.now()) { const B = boite(); let n = 0; for (const p of ['a/', 's/']) for (const b of (await B.list({ prefix: p })).blobs) { const x = await B.get(b.key, { type: 'json' }); if (x && parti(x, t)) { p === 'a/' ? await oublie(b.key.slice(2), x) : await B.delete(b.key); n++ } } for (const b of (await B.list({ prefix: 'q/' })).blobs) if (+b.key.split('/')[1] * H < t - JR) await B.delete(b.key); return n }
export default async () => { const t = Date.now(); await tour(t); if (Math.floor(t / (5 * MIN)) % 288 === 36) await menage(t) };
export const config = { schedule: '*/5 * * * *' };
