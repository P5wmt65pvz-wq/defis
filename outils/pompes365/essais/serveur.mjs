/* Le site et son serveur, sur cet ordinateur, avec une boîte en mémoire. node serveur.mjs [port] [dossier]  →  http://localhost:8365/ */
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ici = path.dirname(fileURLToPath(import.meta.url)), T = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', wasm: 'application/wasm', webmanifest: 'application/manifest+json' };
export const memoire = new Map(); const octets = async v => typeof v === 'string' ? Buffer.from(v) : Buffer.from(v);
globalThis.BOITE_ESSAI = { get: async (k, o) => { const v = memoire.get(k); return v === undefined ? null : o && o.type === 'arrayBuffer' ? new Uint8Array(v).buffer : v.toString() }, set: async (k, v) => { memoire.set(k, await octets(v)) }, delete: async k => { memoire.delete(k) }, list: async ({ prefix }) => ({ blobs: [...memoire.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }) };
export async function lance(port = 0, dossier = path.join(ici, '../../../pompes365')) {
  const { default: duo } = await import('../serveur/netlify/functions/duo.mjs'), etat = { coupe: false };
  const s = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://localhost'); if (u.pathname.startsWith('/api/')) { if (etat.coupe) return q.socket.destroy(); const l = []; for await (const c of q) l.push(c); const x = await duo(new Request(u, { method: q.method, body: l.length ? Buffer.concat(l) : undefined })); r.writeHead(x.status, Object.fromEntries(x.headers)); return r.end(Buffer.from(await x.arrayBuffer())) }
    const f = path.join(dossier, path.normalize(decodeURIComponent(u.pathname)).replace(/\/$/, '/index.html')); try { const b = await readFile(f); r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b) } catch { r.writeHead(404); r.end() }
  }); await new Promise(ok => s.listen(port, ok)); return { url: `http://localhost:${s.address().port}/`, etat, ferme: () => s.close() };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await lance(+process.argv[2] || 8365, process.argv[3])).url);
