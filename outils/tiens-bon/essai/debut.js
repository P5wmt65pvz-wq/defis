/* Version d’essai de « Tiens bon » (page privée), chargé avant tout le reste : sa propre mémoire, une horloge qu’on peut avancer, et rien qui demande le réseau.
   Rien de ceci n’est dans la vraie appli. */
window.ESSAI = 1; window.CLE_ESSAI = 'tiens-bon.essai'; window.PRESENTS = { zoezoezoezo1: 1, malikmalikm1: 1 };
(() => {
  /* la mémoire du navigateur peut être refusée dans ce cadre : on garde alors tout le temps de la visite */
  const secours = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(String(k), String(v)) }, removeItem: k => { m.delete(k) }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size } } };
  try { localStorage.setItem('_', '1'); localStorage.removeItem('_') } catch { try { Object.defineProperty(window, 'localStorage', { value: secours(), configurable: true }) } catch { } }
  /* l’avance de l’horloge, en millisecondes : « Passer au lendemain » l’augmente d’un jour */
  let a = 0; try { a = Number(localStorage.getItem('tiens-bon.essai.decale')) || 0 } catch { } window.DECALE = Math.max(0, Math.min(400 * 864e5, a));
})();
