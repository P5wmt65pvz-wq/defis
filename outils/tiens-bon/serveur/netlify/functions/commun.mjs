/* Le petit serveur du rappel et de Santé. Il ne connaît ni prénom, ni règle, ni message : seulement une adresse d’envoi anonyme, une heure et un fuseau. */
import { getStore } from '@netlify/blobs';
import { createHash, createPrivateKey, generateKeyPairSync, sign } from 'node:crypto';

export const boite = () => globalThis.BOITE_ESSAI || getStore({ name: 'stay-cold', consistency: 'strong' });
export const MIN = 6e4, H = 36e5, JR = 864e5, PAS = 5 * MIN;
const b64 = x => Buffer.from(x).toString('base64url');
export const nomDe = s => createHash('sha256').update(s).digest('hex').slice(0, 32);
export const rep = (x, status = 200) => new Response(status === 204 ? null : JSON.stringify(x), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/* seuls les services d’envoi des navigateurs sont acceptés : le serveur n’écrit jamais ailleurs */
const SERVICES = [/^fcm\.googleapis\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*notify\.windows\.com$/];
export const adresseOk = s => { try { const u = new URL(s); if (globalThis.SERVICE_ESSAI && s.startsWith(globalThis.SERVICE_ESSAI)) return true; return s.length < 1200 && !u.port && !u.username && u.protocol === 'https:' && SERVICES.some(r => r.test(u.hostname)) } catch { return false } };

/* les clés d’envoi se fabriquent toutes seules la première fois, et restent dans la boîte privée du site */
let CLES;
export async function cles() {
  if (CLES) return CLES; const B = boite(); let k = await B.get('cles', { type: 'json' });
  if (!k) { const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' }), j = privateKey.export({ format: 'jwk' }); await B.setJSON('cles', j, { onlyIfNew: true }); k = await B.get('cles', { type: 'json' }) || j }
  return CLES = { pub: b64(Buffer.concat([Buffer.from([4]), Buffer.from(k.x, 'base64url'), Buffer.from(k.y, 'base64url')])), priv: createPrivateKey({ key: k, format: 'jwk' }) };
}
/* un signal vide : le message est écrit sur le téléphone, par l’appli elle-même. genre = ce que le téléphone doit faire (sujet du signal) */
export async function envoie(s, site, vie = 3 * H / 1000) {
  const k = await cles(), t = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64(JSON.stringify({ aud: new URL(s).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: site }));
  const jwt = t + '.' + sign('sha256', Buffer.from(t), { key: k.priv, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  const r = await fetch(s, { method: 'POST', headers: { TTL: String(vie), Urgency: 'high', Topic: 'rappel', Authorization: `vapid t=${jwt}, k=${k.pub}` }, redirect: 'error', signal: AbortSignal.timeout(8000) }); return r.status;
}

/* ---------- les heures, dans le fuseau de la personne ---------- */
const lu = (t, tz) => { const o = {}; for (const p of new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(t)) o[p.type] = p.value; return o };
export const fuseauOk = tz => { try { lu(0, tz); return true } catch { return false } };
/* la journée se termine à 3 h du matin, comme dans l’appli */
export const jourDe = (t, tz) => { const o = lu(t - 3 * H, tz); return `${o.year}-${o.month}-${o.day}` };
const instant = (jour, hm, tz) => { const [a, m, j] = jour.split('-').map(Number), [h, mi] = hm.split(':').map(Number), voulu = Date.UTC(a, m - 1, j, h, mi); let t = voulu; for (let i = 0; i < 3; i++) { const o = lu(t, tz); t += voulu - Date.UTC(+o.year, o.month - 1, +o.day, +o.hour, +o.minute) } return t };
export const prochain = (hm, tz, apres) => { for (let i = 0; i < 3; i++) { const o = lu(apres + i * JR, tz), t = instant(`${o.year}-${o.month}-${o.day}`, hm, tz); if (t > apres) return t } return apres + JR };
export const HM = /^([01]\d|2[0-3]):[0-5]\d$/;

/* ---------- la file d’attente : une entrée par rappel à venir, rangée par heure ---------- */
export const place = (t, n, q) => { const c = Math.ceil(t / PAS) * PAS; return `q/${Math.floor(c / H)}/${String(c % H / MIN).padStart(2, '0')}-${q}-${n}` };
export async function range(x, n, q, apres = Date.now()) { const hm = q === 's' ? x.h : x.m; if (!hm) return ''; const p = place(prochain(hm, x.tz, apres), n, q); await boite().set(p, '1'); return p }
export async function oublie(n, x) { const B = boite(); await Promise.all([...Object.values(x?.p || {}).filter(Boolean).map(p => B.delete(p)), B.delete('a/' + n)]) }
