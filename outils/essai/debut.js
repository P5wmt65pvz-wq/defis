/* Version d'essai (lien privé), chargé avant tout le reste : une bande de quatre au milieu de sa semaine, et ce que le cadre de la page refuse est mis en sourdine.
   Rien de tout ceci n'est dans le vrai site. */
const ESSAI = { graines: {}, etat: 'pompes.etat', modele: async () => { const s = atob((await (await fetch('lib/modele.json')).json()).modele), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o } };
(() => {
  /* la mémoire du navigateur peut être refusée dans ce cadre : on garde alors tout le temps de la visite */
  const secours = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(String(k), String(v)) }, removeItem: k => { m.delete(k) }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size } } };
  try { localStorage.setItem('_', '1'); localStorage.removeItem('_') } catch (e) { try { Object.defineProperty(window, 'localStorage', { value: secours(), configurable: true }) } catch (x) { } }
  const muet = { register: () => Promise.reject(new Error('essai')), ready: new Promise(() => { }), addEventListener() { }, controller: null };
  try { Object.defineProperty(navigator, 'serviceWorker', { get: () => muet, configurable: true }) } catch (e) { }
  try { history.pushState = () => { }; history.back = () => { } } catch (e) { }
  addEventListener('unhandledrejection', e => { if (e.reason && e.reason.message === 'essai') e.preventDefault() });

  const C = ESSAI.etat, lis = k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, jour = new Intl.DateTimeFormat('en-CA').format(new Date()), L = 'pompes-2000000002';
  const avant = localStorage.getItem(C), a = lis(C), veut = localStorage.getItem('essai.veut') || '';
  localStorage.removeItem(C); bande({ amis: 3 }); const plein = lis(C);
  /* Lucas n'a pas encore fait ses pompes : il les fera sous tes yeux */
  delete plein.amis[L].e.jours[jour]; plein.amis[L].e.fil = plein.amis[L].e.fil.filter(x => x.k !== 'fait');
  for (const [id, x] of Object.entries(plein.amis)) ESSAI.graines[id] = x.e;
  localStorage.removeItem(C);
  if (veut === 'seul' && !(a && a.moi && a.moi.nom)) { if (avant && a) localStorage.setItem(C, avant); ESSAI.seul = 1 } // on arrive sans personne : le site est vraiment vide
  else if (a && a.moi && localStorage.getItem('essai.jour') === jour) localStorage.setItem(C, avant);
  else {
    /* première visite, ou un autre jour : la bande est remise au milieu de sa semaine, on garde le prénom et la créature */
    const nom = a && a.moi && a.moi.nom; plein.moi.nom = nom || ''; plein.guideVu = nom ? 1 : 0; ESSAI.neuf = 1;
    if (nom) { plein.compagnon = a.compagnon || 'braise'; plein.teinte = a.teinte || 0; plein.moi.bille = a.moi.bille; plein.moi.surnoms = a.moi.surnoms || {}; Object.assign(plein.moi.persos, a.moi.persos) }
    localStorage.setItem(C, JSON.stringify(plein)); localStorage.setItem('essai.jour', jour);
  }
  ESSAI.debut = plein.debut;
})();
