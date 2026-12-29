import { getStore } from '@netlify/blobs';
export const boite = () => globalThis.BOITE_ESSAI || getStore({ name: 'pompes365', consistency: 'strong' });
export const GARDE = 14 * 864e5; /* une vidéo reste au plus 14 jours */
export async function balaie(B, prefix, ok = () => true) { let n = 0; for (const b of (await B.list({ prefix })).blobs) if (ok(b.key)) { await B.delete(b.key); n++ } return n }
