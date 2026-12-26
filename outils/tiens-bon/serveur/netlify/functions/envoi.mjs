/* Toutes les cinq minutes : envoie les rappels dont l’heure est venue, puis range chacun à son prochain jour. */
import { boite, envoie, H, JR, jourDe, MIN, oublie, range } from './commun.mjs';
const SITE = () => process.env.URL || 'https://example.com', SANS_NOUVELLE = 21 * JR;
export async function tour(t = Date.now(), fin = Date.now() + 24000) {
  const B = boite(), h = Math.floor(t / H), L = []; for (const k of [h - 2, h - 1, h]) for (const b of (await B.list({ prefix: `q/${k}/` })).blobs) if (k * H + +b.key.split('/')[2].slice(0, 2) * MIN <= t) L.push(b.key);
  const un = async cle => {
    const [, q, n] = cle.split('/')[2].split('-'), x = await B.get('a/' + n, { type: 'json' }); await B.delete(cle); if (!x || x.p?.[q] !== cle) return 0; /* retiré ou déplacé entre-temps */
    if (t - x.vu > SANS_NOUVELLE) { await oublie(n, x); return 0 }
    const j = jourDe(t, x.tz); let r = 0; if (!(x.debut && j < x.debut) && !(q === 's' && x.fait === j)) r = await envoie(x.s, SITE()).catch(e => (console.error('envoi', e?.name || e), 0));
    if (r === 404 || r === 410) { await oublie(n, x); return 0 }
    const v = await B.get('a/' + n, { type: 'json' }); if (!v || v.p?.[q] !== cle) return r ? 1 : 0; v.p[q] = await range(v, n, q, t); await B.setJSON('a/' + n, v); return r >= 200 && r < 300 ? 1 : 0;
  };
  let n = 0; while (L.length && Date.now() < fin) n += (await Promise.all(L.splice(0, 40).map(k => un(k).catch(e => (console.error(e), 0))))).reduce((a, b) => a + b, 0); return n;
}
/* une fois par nuit : ce qui n’a plus servi depuis trois semaines est effacé */
export async function menage(t = Date.now()) { const B = boite(); let n = 0; for (const p of ['a/', 's/']) for (const b of (await B.list({ prefix: p })).blobs) { const x = await B.get(b.key, { type: 'json' }); if (x && t - x.vu > SANS_NOUVELLE) { p === 'a/' ? await oublie(b.key.slice(2), x) : await B.delete(b.key); n++ } } for (const b of (await B.list({ prefix: 'q/' })).blobs) if (+b.key.split('/')[1] * H < t - JR) await B.delete(b.key); return n }
export default async () => { const t = Date.now(); await tour(t); if (Math.floor(t / (5 * MIN)) % 288 === 36) await menage(t) };
export const config = { schedule: '*/5 * * * *' };
