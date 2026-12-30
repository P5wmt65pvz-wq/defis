/* Le rappel de chaque jour. Le serveur ne connaît qu'une adresse d'envoi anonyme, une heure, un fuseau et le dernier jour fait. (Repris de Stay Cold, en plus simple.) */
import { createHash, createPrivateKey, generateKeyPairSync, sign } from 'node:crypto'; import { boite } from './commun.mjs';
export const MIN = 6e4, H = 36e5, JR = 864e5, PAS = 15 * MIN, HM = /^([01]\d|2[0-3]):[0-5]\d$/;
const b64 = x => Buffer.from(x).toString('base64url'); export const nomDe = s => createHash('sha256').update(s).digest('hex').slice(0, 32);
/* seuls les services d'envoi des navigateurs sont acceptés : le serveur n'écrit jamais ailleurs */
const SERVICES = [/^fcm\.googleapis\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*notify\.windows\.com$/];
export const adresseOk = s => { try { const u = new URL(s); if (globalThis.SERVICE_ESSAI && s.startsWith(globalThis.SERVICE_ESSAI)) return true; return s.length < 1200 && !u.port && !u.username && u.protocol === 'https:' && SERVICES.some(r => r.test(u.hostname)) } catch { return false } };
/* les clés d'envoi se fabriquent toutes seules la première fois, et restent dans la boîte privée du site */
let CLES; export async function cles() {
  if (CLES) return CLES; const B = boite(); let k = await B.get('cles', { type: 'json' });
  if (!k) { const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' }), j = privateKey.export({ format: 'jwk' }); await B.setJSON('cles', j, { onlyIfNew: true }); k = await B.get('cles', { type: 'json' }) || j }
  return CLES = { pub: b64(Buffer.concat([Buffer.from([4]), Buffer.from(k.x, 'base64url'), Buffer.from(k.y, 'base64url')])), priv: createPrivateKey({ key: k, format: 'jwk' }) };
}
/* un signal vide : le message est écrit sur le téléphone */
export async function envoie(s, site) {
  const k = await cles(), t = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64(JSON.stringify({ aud: new URL(s).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: site })), jwt = t + '.' + sign('sha256', Buffer.from(t), { key: k.priv, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return (await fetch(s, { method: 'POST', headers: { TTL: '10800', Urgency: 'high', Topic: 'rappel', Authorization: `vapid t=${jwt}, k=${k.pub}` }, redirect: 'error', signal: AbortSignal.timeout(8000) })).status;
}
const lu = (t, tz) => { const o = {}; for (const p of new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(t)) o[p.type] = p.value; return o };
export const fuseauOk = tz => { try { lu(0, tz); return true } catch { return false } }; export const jourDe = (t, tz) => { const o = lu(t, tz); return `${o.year}-${o.month}-${o.day}` };
/* faut-il écrire maintenant ? Un message par jour, dans les deux heures qui suivent l'heure choisie, seulement si les pompes du jour manquent */
export const doit = (x, t) => { const o = lu(t, x.tz), j = jourDe(t, x.tz), [h, m] = x.h.split(':'), d = (+o.hour * 60 + +o.minute) - (+h * 60 + +m); return d >= 0 && d < 120 && x.dit !== j && j >= x.debut && j <= x.fin && !(x.fait && j <= x.fait) };
