/* Le rappel de chaque jour : une vraie notification, à l'heure choisie, seulement si les pompes ne sont pas faites.
   Le serveur ne reçoit qu'une adresse d'envoi anonyme, l'heure, le fuseau et le dernier jour fait. Le message est écrit par le téléphone (sw.js). */
const RAPPEL = (() => {
  const API = 'api/rappel', IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1), installe = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone; let der = '', m = 0;
  const peut = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  /* installer : sur iPhone il faut d'abord l'icône. actif, bloque, possible, absent */
  const etat = () => IOS && !installe() ? 'installer' : !peut() ? 'absent' : Notification.permission === 'denied' ? 'bloque' : E.rappel && Notification.permission === 'granted' ? 'actif' : 'possible';
  const octets = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const poste = (o, method = 'POST') => fetch(API, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) });
  const pret = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, ko) => setTimeout(() => ko(Error('trop long')), 8000))]);
  async function abonne() { const r = await pret(); return await r.pushManager.getSubscription() || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets((await (await fetch(API, { cache: 'no-store' })).json()).cle) }) }
  /* ce que le téléphone doit savoir pour écrire le message, site fermé */
  const note = x => caches.open('rappel365').then(c => c.put('/rappel-etat', new Response(JSON.stringify(x))));
  async function envoie(force) {
    if (etat() !== 'actif' || !E.secret) return; const n = etatJour(), fait = n.fait >= n.but && n.n >= 1 ? C.auj() : '', fin = n.D && n.D.qui ? C.plus(C.auj(), -1) : C.plus(E.debut, C.JOURS - 1);
    await note({ debut: E.debut, jour: C.auj(), fait: n.fait, ami: E.ami ? E.ami.nom : '' }); const a = await abonne(), o = { s: a.endpoint, h: E.heure, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris', fait, debut: E.debut, fin }, k = C.auj() + JSON.stringify(o);
    if (!force && k === der) return; const r = await poste(o); if (r.ok) der = k; else if (r.status === 410) { await a.unsubscribe(); der = '' } return r.ok;
  }
  return {
    etat, IOS, installe,
    /* dans un clic : la demande d'autorisation l'exige. Rend 'ok', 'refus' ou 'panne' */
    async active(h) { if (!peut()) return 'panne'; if (await Notification.requestPermission() !== 'granted') return 'refus'; E.rappel = 1; E.heure = h; ecrit(); try { if (await envoie(1)) return 'ok' } catch { } E.rappel = 0; ecrit(); return 'panne' },
    async coupe() { E.rappel = 0; ecrit(); der = ''; try { const r = await navigator.serviceWorker.getRegistration(), a = r && await r.pushManager.getSubscription(); if (a) { await poste({ s: a.endpoint }, 'DELETE'); await a.unsubscribe() } } catch { } },
    suit() { clearTimeout(m); m = setTimeout(() => envoie().catch(() => { }), 1200) }
  };
})();
