/* La liaison entre les deux téléphones. Tout est chiffré ici avant de partir : le serveur ne voit ni prénom, ni chiffre, ni image.
   Le secret vit dans le lien d'invitation, après le #, que les navigateurs n'envoient jamais. */
const DUO = (() => {
  const T = new TextEncoder(), MORCEAU = 3e6, MAX = 26; let id = '', cle = null, qui = '';
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s) };
  const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const url64 = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', T.encode(s)));
  const hasard = n => url64(crypto.getRandomValues(new Uint8Array(n)));
  async function ouvre(secret, moi) { id = [...await sha('id:' + secret)].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join(''); cle = await crypto.subtle.importKey('raw', await sha('cle:' + secret), 'AES-GCM', false, ['encrypt', 'decrypt']); qui = moi }
  async function ferme(octets, place) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: T.encode(place) }, cle, octets)), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r }
  const dechiffre = (u, place) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: T.encode(place) }, cle, u.subarray(12)).then(x => new Uint8Array(x));
  async function va(chemin, o = {}) {
    const c = new AbortController(), m = setTimeout(() => c.abort(), o.body instanceof Uint8Array ? 12e4 : 3e4);
    try { const r = await fetch('api/' + chemin, { cache: 'no-store', ...o, signal: c.signal }); if (!r.ok) { const e = new Error('serveur ' + r.status); e.code = r.status; throw e } if (/html/.test(r.headers.get('content-type') || '')) throw new Error('pas de serveur'); return o.brut ? new Uint8Array(await r.arrayBuffer()) : r.status === 204 ? null : await r.json() } finally { clearTimeout(m) }
  }
  const film = (q, ts, i) => `video?id=${id}&q=${q}&ts=${ts}&i=${i}`;
  return {
    hasard, ouvre, trop: b => b.size > MORCEAU * MAX,
    /* les carnets des deux personnes : { qui: carnet } ; un carnet illisible est ignoré */
    async lit() { const r = await va('duo?id=' + id), o = {}; for (const q in r.m) try { o[q] = JSON.parse(new TextDecoder().decode(await dechiffre(un64(r.m[q]), 'carnet/' + q))) } catch { } return o },
    async ecrit(carnet) { await va(`duo?id=${id}&q=${qui}`, { method: 'PUT', body: b64(await ferme(T.encode(JSON.stringify(carnet)), 'carnet/' + qui)) }) },
    /* une vidéo part en morceaux ; dit(part) de 0 à 1. Rend le nombre de morceaux */
    async envoie(ts, blob, dit) { const n = Math.ceil(blob.size / MORCEAU); for (let i = 0; i < n; i++) { dit(i / n); const u = new Uint8Array(await blob.slice(i * MORCEAU, (i + 1) * MORCEAU).arrayBuffer()); await va(film(qui, ts, i), { method: 'PUT', body: await ferme(u, `film/${qui}/${ts}/${i}`) }) } dit(1); return n },
    async recoit(q, ts, n, type, dit) { const l = []; for (let i = 0; i < n; i++) { dit(i / n); l.push(await dechiffre(await va(film(q, ts, i), { brut: 1 }), `film/${q}/${ts}/${i}`)) } dit(1); return new Blob(l, { type }) },
    efface: (q, ts) => va(`video?id=${id}&q=${q}&ts=${ts}`, { method: 'DELETE' }),
    quitte: () => va(`duo?id=${id}&q=${qui}`, { method: 'DELETE' })
  };
})();
/* les vidéos gardées sur ce téléphone, clé « qui|moment » */
const VID = (() => {
  let b = null; const db = () => b || (b = new Promise((ok, ko) => { const r = indexedDB.open('pompes365', 2); r.onupgradeneeded = () => { for (const n of ['videos', 'images']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n) }; r.onsuccess = () => ok(r.result); r.onerror = () => { b = null; ko(r.error) } }));
  const fait = async (mode, f, ou = 'videos') => { const d = await db(); return new Promise((ok, ko) => { const t = d.transaction(ou, mode), r = f(t.objectStore(ou)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ko(t.error || new Error('base')) }) };
  const cles = () => fait('readonly', s => s.getAllKeys()), jette = k => fait('readwrite', s => s.delete(k));
  const moment = k => +k.split('|')[1];
  return {
    lit: k => fait('readonly', s => s.get(k)).catch(() => null), jette, cles, vide: () => Promise.all(['videos', 'images'].map(o => fait('readwrite', s => s.clear(), o))),
    /* les petites images du registre, gardées à part : toute l'année tient dans quelques mégaoctets */
    image: k => fait('readonly', s => s.get(k), 'images').catch(() => ''), gardeImage: (k, v) => fait('readwrite', s => s.put(v, k), 'images').catch(() => { }),
    /* plus de place : les plus vieilles s'en vont, jamais celles qui attendent d'être envoyées */
    async garde(k, blob, retient = []) { for (let i = 0; i < 6; i++) try { await fait('readwrite', s => s.put(blob, k)); return true } catch { const l = (await cles().catch(() => [])).filter(x => x !== k && !retient.includes(x)).sort((a, z) => moment(a) - moment(z)).slice(0, 4); if (!l.length) return false; for (const x of l) await jette(x).catch(() => { }) } return false }
  };
})();
