/* /api/sante : le raccourci de l’iPhone y dépose les pas, le sommeil et le sport du jour ; l’appli les lit. Le code est tiré au hasard par l’appli, rien ne dit à qui il est.
   Seules les mesures que la personne a autorisées (ok=pas,sport) sont acceptées ; une autorisation retirée efface aussi les chiffres déjà reçus. */
import { boite, JR, rep } from './commun.mjs';
const MAX = { pas: 200000, sommeil: 24, sport: 1440 }, nombre = v => { const s = String(v).replace(/[\s\u00a0\u202f']/g, '').replace(',', '.').match(/^\d+(\.\d+)?/); return s ? +s[0] : NaN };
export default async req => {
  const u = new URL(req.url), P = u.searchParams, c = P.get('c') || ''; if (!/^[a-z0-9]{16}$/.test(c)) return rep({ non: 'code' }, 400); const B = boite(), k = 's/' + c;
  if (req.method === 'DELETE') { await B.delete(k); return rep(null, 204) } if (req.method !== 'GET' && req.method !== 'POST') return rep({ non: 'methode' }, 405);
  const x = await B.get(k, { type: 'json' }), V = {}; for (const n in MAX) if (P.has(n)) { const v = nombre(P.get(n)); if (v >= 0 && v <= MAX[n]) V[n] = Math.round(v * 10) / 10 }
  if (P.has('ouvre')) { const ok = (P.get('ok') || '').split(',').filter(n => n in MAX), j = x?.j || {}; for (const d in j) { for (const n in j[d]) if (!ok.includes(n)) delete j[d][n]; if (!Object.keys(j[d]).length) delete j[d] } await B.setJSON(k, { j, ok, vu: Date.now() }); return rep({ j }) } /* seule l’appli crée la boîte */
  if (!x) return rep({ non: 'inconnu' }, 404); for (const n in V) if (!(x.ok || []).includes(n)) delete V[n]; if (!Object.keys(V).length) return rep({ j: x.j });
  const j = /^\d{4}-\d\d-\d\d$/.test(P.get('j') || '') ? P.get('j') : new Date(Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }), h = new Date(Date.now() - 9 * JR).toISOString().slice(0, 10);
  x.j[j] = { ...x.j[j], ...V }; for (const d in x.j) if (d < h) delete x.j[d]; await B.setJSON(k, x); return rep({ recu: V });
};
export const config = { path: '/api/sante' };
