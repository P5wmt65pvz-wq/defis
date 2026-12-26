/* /api/rappel : GET donne la clé publique, POST enregistre ou met à jour, DELETE efface tout. */
import { adresseOk, boite, cles, envoie, fuseauOk, H, HM, nomDe, oublie, range, rep } from './commun.mjs';
export default async req => {
  if (req.method === 'GET') return rep({ cle: (await cles()).pub });
  if (req.method !== 'POST' && req.method !== 'DELETE') return rep({ non: 'methode' }, 405);
  const o = req.headers.get('origin'), ici = new URL(req.url).origin; if (o && o !== ici) return rep({ non: 'origine' }, 403);
  const t = await req.text(); let d; try { d = t.length < 3000 && JSON.parse(t) } catch { } if (!d || typeof d.s !== 'string' || !adresseOk(d.s)) return rep({ non: 'adresse' }, 400);
  const B = boite(), n = nomDe(d.s), x = await B.get('a/' + n, { type: 'json' });
  if (req.method === 'DELETE') { await oublie(n, x); return rep(null, 204) }
  if (!HM.test(d.h || '') || (d.m && !HM.test(d.m)) || typeof d.tz !== 'string' || d.tz.length > 60 || !fuseauOk(d.tz)) return rep({ non: 'heure' }, 400);
  const y = { s: d.s, h: d.h, m: d.m || '', tz: d.tz, fait: /^\d{4}-\d\d-\d\d$/.test(d.fait || '') ? d.fait : '', debut: /^\d{4}-\d\d-\d\d$/.test(d.debut || '') ? d.debut : '', vu: Date.now(), p: x?.p || {} };
  for (const q of ['s', 'm']) { const ch = !x || x.tz !== y.tz || (q === 's' ? x.h !== y.h : x.m !== y.m); const garde = !ch && y.p[q] && +y.p[q].split('/')[1] * H > Date.now() - 2 * H && await B.get(y.p[q]); if (garde) continue; const vieux = y.p[q]; y.p[q] = await range(y, n, q); if (vieux && vieux !== y.p[q]) await B.delete(vieux) }
  await B.setJSON('a/' + n, y); let essai; if (d.essai) essai = await envoie(d.s, ici).catch(e => (console.error('essai', e?.cause || e), 0));
  if (essai === 404 || essai === 410) { await oublie(n, y); return rep({ non: 'perime' }, 410) }
  return rep({ ok: 1, essai });
};
export const config = { path: '/api/rappel' };
