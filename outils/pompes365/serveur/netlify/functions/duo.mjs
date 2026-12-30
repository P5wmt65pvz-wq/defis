/* Le serveur du défi : il garde deux carnets et quelques vidéos, tout chiffrés par les téléphones. Il ne peut rien lire.
   id : une empreinte du secret du lien ; q : la personne (tirée au hasard). Qui n'a pas le lien ne connaît pas l'id. */
import { boite, balaie, GARDE } from '../../commun.mjs';
const rep = (x, status = 200) => new Response(status === 204 ? null : JSON.stringify(x), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const CARNET = 6e5, MORCEAU = 3.2e6, MAX_I = 26, MAX_FILMS = 60;
export default async req => {
  const u = new URL(req.url), P = u.searchParams, id = P.get('id') || '', q = P.get('q') || ''; if (!/^[0-9a-f]{32}$/.test(id) || (q && !/^[\w-]{8}$/.test(q))) return rep({ non: 'adresse' }, 400); const B = boite();
  const M = async () => (await B.list({ prefix: `d/${id}/` })).blobs.map(b => b.key.split('/')[2]);
  if (u.pathname.endsWith('/duo')) {
    if (req.method === 'GET') { const m = {}; await Promise.all((await M()).map(async x => { const v = await B.get(`d/${id}/${x}`); if (v) m[x] = v })); return rep({ m }) }
    if (!q) return rep({ non: 'qui' }, 400);
    if (req.method === 'PUT') { const t = await req.text(); if (!t || t.length > CARNET || !/^[\w+/=]+$/.test(t)) return rep({ non: 'carnet' }, 413); const l = await M(); if (!l.includes(q) && l.length >= 2) return rep({ non: 'complet' }, 403); await B.set(`d/${id}/${q}`, t); return rep(null, 204) }
    if (req.method === 'DELETE') { await B.delete(`d/${id}/${q}`); for (const b of (await B.list({ prefix: `v/${id}/` })).blobs) if (b.key.split('/')[3].startsWith(q + '.')) await B.delete(b.key); return rep(null, 204) }
    return rep({ non: 'methode' }, 405);
  }
  const ts = P.get('ts') || '', i = P.get('i') || '0', film = `v/${id}/${ts}/`; if (!q || !/^\d{13}$/.test(ts) || !/^\d{1,2}$/.test(i) || +i >= MAX_I) return rep({ non: 'film' }, 400);
  if (req.method === 'GET') { const b = await B.get(`${film}${q}.${i}`, { type: 'arrayBuffer' }); return b ? new Response(b, { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' } }) : rep({ non: 'absent' }, 404) }
  if (req.method === 'PUT') {
    const age = Date.now() - ts; if (age > GARDE || age < -864e5) return rep({ non: 'date' }, 400); if (!(await M()).includes(q)) return rep({ non: 'inconnu' }, 403); const b = await req.arrayBuffer(); if (!b.byteLength || b.byteLength > MORCEAU) return rep({ non: 'taille' }, 413);
    if (i === '0') { const l = [...new Set((await B.list({ prefix: `v/${id}/` })).blobs.map(x => x.key.split('/')[2]))].filter(x => x !== ts).sort(); for (const vieux of l.slice(0, Math.max(0, l.length - MAX_FILMS + 1))) await balaie(B, `v/${id}/${vieux}/`) }
    await B.set(`${film}${q}.${i}`, b); return rep(null, 204);
  }
  if (req.method === 'DELETE') { for (const b of (await B.list({ prefix: `${film}${q}.` })).blobs) await B.delete(b.key); return rep(null, 204) }
  return rep({ non: 'methode' }, 405);
};
export const config = { path: ['/api/duo', '/api/video'] };
