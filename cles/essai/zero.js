/* Version d'essai seulement (jamais chargé par la vraie appli) : chaque ouverture repart de zéro, et un bouton pour recommencer. */
(() => {
  const C = 'double-des-cles.essai-zero';
  try { localStorage.removeItem(C) } catch { }
  try { indexedDB.deleteDatabase(C) } catch { }
  const b = document.createElement('button'); b.type = 'button'; b.id = 'zero'; b.textContent = 'Repartir à 0';
  const s = document.createElement('style'); s.textContent = '#zero{flex:none;min-height:44px;padding:0 12px;border:0;border-radius:12px;background:#10264A;color:#fff;font:600 14px/1 var(--texte,system-ui),sans-serif;cursor:pointer}@media(prefers-color-scheme:dark){#zero{background:#fff;color:#10264A}}@media(max-width:420px){.marque{font-size:17px!important}.marque svg{width:22px!important}}';
  document.head.append(s); document.getElementById('b-reglages').before(b);
  b.dataset.a = 'efface-oui'; /* le « tout effacer » de l'appli, sans recharger la page */
})();
