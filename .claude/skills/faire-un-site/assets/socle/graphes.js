/* graphes.js : quatre petits graphiques en SVG, sans bibliothèque. Facultatif : si le site montre des chiffres, l'ajouter à index.html (après outils.js) et à la liste de sw.js.
   Un point : { x: 'lun.', v: 3, dit: 'Lundi : 3 verres' }. v absent = pas de mesure ce jour-là (on laisse un trou, on n'invente pas un zéro).
     GRAPHE.barres(points, { but: 8, titre: 'Cette semaine', unite: 'verres' })
     GRAPHE.courbe(points, { titre, unite })
     GRAPHE.anneau(7, 10, 'jours')
     GRAPHE.mois(new Date(), { '2026-12-03': 1 }, { titre: 'Jours réussis' })
   Règles suivies : une seule couleur, une seule échelle qui part de zéro pour les barres, la valeur du moment écrite en toutes lettres au-dessus,
   on touche une barre ou un point pour lire les autres, et un tableau caché dit la même chose aux lecteurs d'écran. */
'use strict';
const GRAPHE = (() => {
  const L = 340, nb = v => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  /* un haut d'échelle rond : 7 donne 8, 43 donne 50, 180 donne 200 */
  const rond = m => { if (m <= 0) return 1; const p = 10 ** Math.floor(Math.log10(m)); return [1, 2, 2.5, 4, 5, 8, 10].map(k => k * p).find(x => x >= m) };
  const tableau = (points, titre, unite) => `<table class="sr"><caption>${esc(titre)}</caption>${points.map(p => `<tr><th scope="row">${esc(p.x)}</th><td>${p.v === undefined ? 'pas de mesure' : nb(p.v) + ' ' + esc(unite)}</td></tr>`).join('')}</table>`;
  const cadre = (points, i, { titre = '', unite = '', but }, h, dessin) => {
    const p = points[i] || {}, dit = q => esc(q.dit || q.x);
    return `<figure class="graphe" data-graphe style="margin:0"><figcaption class="lu"><b>${p.v === undefined ? '…' : nb(p.v)}</b><span>${p.v === undefined ? 'Pas encore de mesure' : esc(unite) + ' · ' + dit(p)}</span>${but ? `<em>objectif : ${nb(but)}</em>` : ''}</figcaption>
      <svg viewBox="0 0 ${L} ${h}" aria-hidden="true">${dessin}${points.map((q, k) => `<rect data-i="${k}" data-v="${q.v === undefined ? '' : nb(q.v)}" data-dit="${dit(q)}" data-unite="${esc(unite)}" x="${(k * L / points.length).toFixed(1)}" y="0" width="${(L / points.length).toFixed(1)}" height="${h}" fill="transparent"/>`).join('')}</svg>${tableau(points, titre, unite)}</figure>`;
  };
  const dernier = P => { for (let i = P.length - 1; i >= 0; i--) if (P[i].v !== undefined) return i; return -1 };
  /* au plus sept mots sous l'axe, sinon ils se chevauchent */
  const axe = (P, y, au) => { const n = Math.ceil(P.length / 7); return P.map((p, i) => (P.length - 1 - i) % n ? '' : `<text x="${au(i)}" y="${y}" text-anchor="middle">${esc(p.x)}</text>`).join('') };
  function barres(P, o = {}) {
    const H = 150, B = 122, l = L / P.length, w = Math.min(26, l * .62), m = rond(Math.max(o.but || 0, ...P.map(p => p.v || 0))), i = dernier(P), h = v => Math.max(3, v / m * (B - 10)), au = k => (k * l + l / 2).toFixed(1);
    return cadre(P, i, o, H, `<line x1="0" x2="${L}" y1="${B}" y2="${B}" stroke="var(--trait)" stroke-width="1.500"/>
      ${P.map((p, k) => p.v === undefined ? '' : `<path class="barre ${k === i ? 'on' : ''}" data-b="${k}" d="M${(au(k) - w / 2).toFixed(1)} ${B}v${(-h(p.v) + 5).toFixed(1)}q0-5 5-5h${(w - 10).toFixed(1)}q5 0 5 5V${B}z"/>`).join('')}
      ${o.but ? `<line x1="0" x2="${L}" y1="${B - h(o.but)}" y2="${B - h(o.but)}" stroke="var(--doux)" stroke-width="1.500" stroke-dasharray="4 5"/>` : ''}${axe(P, H - 8, au)}`);
  }
  function courbe(P, o = {}) {
    const H = 150, B = 118, V = P.map(p => p.v).filter(v => v !== undefined), i = dernier(P), l = L / P.length; if (V.length < 2) return cadre(P, i, o, H, `<text x="${L / 2}" y="70" text-anchor="middle">La courbe apparaît à la deuxième mesure.</text>`);
    const bas = Math.min(...V), haut = Math.max(...V), e = (haut - bas) || Math.max(1, haut * .2), y = v => (B - 8 - (v - bas) / e * (B - 30)).toFixed(1), au = k => (k * l + l / 2).toFixed(1), S = []; P.forEach((p, k) => { if (p.v === undefined) return S.push([]); (S.at(-1) || (S.push([]), S.at(-1))).push([au(k), y(p.v)]) });
    const d = S.filter(s => s.length).map(s => 'M' + s.map(q => q.join(' ')).join('L')).join('');
    return cadre(P, i, o, H, `<line x1="0" x2="${L}" y1="${B}" y2="${B}" stroke="var(--trait)" stroke-width="1.500"/><text x="0" y="${y(haut) - 8 < 10 ? 10 : y(haut) - 8}">${nb(haut)}</text><text x="0" y="${B - 5}">${nb(bas)}</text>
      <path d="${d}" fill="none" stroke="var(--action)" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>${P.map((p, k) => p.v === undefined ? '' : `<circle class="point ${k === i ? 'on' : ''}" data-b="${k}" cx="${au(k)}" cy="${y(p.v)}" r="${k === i ? 5.5 : P.length > 14 ? 0 : 3}" fill="var(--action)" stroke="var(--carte)" stroke-width="2"/>`).join('')}${axe(P, H - 8, au)}`);
  }
  function anneau(fait, total, mot = '') {
    const r = 46, c = 2 * Math.PI * r, k = total ? Math.min(1, fait / total) : 0;
    return `<div class="anneau"><svg viewBox="0 0 112 112" width="112" height="112" role="img" aria-label="${nb(fait)} sur ${nb(total)} ${esc(mot)}"><circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--bloc)" stroke-width="11"/>${k ? `<circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--action-fond)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${(c * k).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 56 56)"/>` : ''}</svg><span aria-hidden="true"><b>${nb(fait)}</b><small class="doux">sur ${nb(total)}</small></span></div>`;
  }
  /* jours : { 'AAAA-MM-JJ': vrai } ; aujourd'hui est cerclé, les jours à venir sont pâles */
  function mois(d, jours, { titre = 'Jours réussis' } = {}) {
    const un = new Date(d.getFullYear(), d.getMonth(), 1), vide = (un.getDay() + 6) % 7, n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), auj = DATE.ecris(DATE.auj()), nom = un.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    const cases = Array.from({ length: n }, (_, i) => { const k = DATE.ecris(new Date(d.getFullYear(), d.getMonth(), i + 1)), ok = jours[k], apres = k > auj; return `<li aria-label="${i + 1} : ${ok ? 'réussi' : apres ? 'à venir' : 'non réussi'}" style="aspect-ratio:1;display:grid;place-items:center;border-radius:50%;font-weight:600;font-size:14.5px;${ok ? 'background:var(--ok-fond);color:#fff' : apres ? 'color:var(--doux)' : 'background:var(--bloc)'}${k === auj ? ';box-shadow:0 0 0 2px var(--carte),0 0 0 4px var(--action)' : ''}">${i + 1}</li>` });
    return `<div class="graphe"><p class="lu"><b>${Object.keys(jours).filter(k => jours[k] && k.startsWith(DATE.ecris(un).slice(0, 7))).length}</b><span>${esc(titre)} · ${nom}</span></p><ol aria-label="${esc(titre)}, ${nom}" style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">${['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'].map(j => `<li aria-hidden="true" class="doux" style="font-size:12.5px;text-align:center">${j}</li>`).join('')}${'<li aria-hidden="true"></li>'.repeat(vide)}${cases.join('')}</ol></div>`;
  }
  const lit = e => { const z = e.target.closest?.('[data-graphe] [data-i]'); if (!z || !z.dataset.v) return; const f = z.closest('[data-graphe]'); $('.lu b', f).textContent = z.dataset.v; $('.lu span', f).textContent = z.dataset.unite + ' · ' + z.dataset.dit; $$('[data-b]', f).forEach(b => { const on = b.dataset.b === z.dataset.i; b.classList.toggle('on', on); if (b.tagName === 'circle') b.setAttribute('r', on ? 5.5 : 3) }) };
  document.addEventListener('click', lit); document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') lit(e) });
  return { barres, courbe, anneau, mois };
})();
