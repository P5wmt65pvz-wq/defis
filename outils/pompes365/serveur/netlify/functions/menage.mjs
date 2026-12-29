/* Chaque nuit : les vidéos de plus de 14 jours s'en vont, même si personne ne les a ouvertes. */
import { boite, balaie, GARDE } from '../../commun.mjs';
export default async () => { const n = await balaie(boite(), 'v/', k => Date.now() - k.split('/')[2] > GARDE); console.log(n + ' morceaux effacés') };
export const config = { schedule: '20 3 * * *' };
