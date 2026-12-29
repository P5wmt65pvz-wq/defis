/* /api/rappel : GET donne la clé publique, POST enregistre ou met à jour, DELETE efface. */
import { boite } from '../../commun.mjs'; import { adresseOk, cles, fuseauOk, HM, nomDe } from '../../heures.mjs';
const rep = (x, status = 200) => new Response(status === 204 ? null : JSON.stringify(x), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }), date = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v : '';
export default async req => {
  if (req.method === 'GET') return rep({ cle: (await cles()).pub }); if (req.method !== 'POST' && req.method !== 'DELETE') return rep({ non: 'methode' }, 405);
  const o = req.headers.get('origin'); if (o && o !== new URL(req.url).origin) return rep({ non: 'origine' }, 403);
  const t = await req.text(); let d; try { d = t.length < 3000 && JSON.parse(t) } catch { } if (!d || typeof d.s !== 'string' || !adresseOk(d.s)) return rep({ non: 'adresse' }, 400);
  const B = boite(), k = 'a/' + nomDe(d.s); if (req.method === 'DELETE') { await B.delete(k); return rep(null, 204) }
  if (!HM.test(d.h || '') || typeof d.tz !== 'string' || d.tz.length > 60 || !fuseauOk(d.tz) || !date(d.debut) || !date(d.fin)) return rep({ non: 'heure' }, 400);
  const x = await B.get(k, { type: 'json' }); if (x && x.mort) { await B.delete(k); return rep({ non: 'perime' }, 410) }
  await B.setJSON(k, { s: d.s, h: d.h, tz: d.tz, fait: date(d.fait), debut: d.debut, fin: d.fin, dit: x && x.h === d.h ? x.dit || '' : '', vu: Date.now() }); return rep({ ok: 1 });
};
export const config = { path: '/api/rappel' };
