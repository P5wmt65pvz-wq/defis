/* outils.js : ce dont tout site a besoin (mémoire, dates, feuille, petit mot, copie). Rien ici ne dépend du sujet : on ne le modifie pas d'un site à l'autre. */
'use strict';
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* la page privée claude.ai refuse les téléchargements, le partage et le mode hors connexion : on y copie le texte à la place */
const PRIVEE = !!window.claude || document.documentElement.hasAttribute('data-essai');

/* ---------- un iPhone pas à jour (Safari d'avant 17.5, mai 2024) ne connaît pas light-dark() : on lui donne les couleurs de jour, sinon il n'en aurait aucune ---------- */
function deJour(css) {
  for (let i; (i = css.indexOf('light-dark(')) >= 0;) {
    let n = 0, fin = i + 11, virgule = 0;
    for (; n >= 0; fin++) { if (css[fin] === '(') n++; else if (css[fin] === ')') n--; else if (css[fin] === ',' && !n && !virgule) virgule = fin }
    css = css.slice(0, i) + css.slice(i + 11, virgule) + css.slice(fin);
  }
  return css.replace('color-scheme: light dark', 'color-scheme: light');
}
if (!CSS.supports('color', 'light-dark(#000, #fff)')) for (const l of $$('link[rel=stylesheet]')) fetch(l.href).then(r => r.text()).then(t => { const s = document.createElement('style'); s.textContent = deJour(t); l.replaceWith(s) });

/* ---------- la mémoire : tout reste dans ce navigateur ---------- */
const MEMOIRE = (() => {
  const zero = document.documentElement.dataset.essai === 'zero'; let pleine = false;
  return {
    lis: cle => { if (zero) return null; try { return JSON.parse(localStorage.getItem(cle)) } catch { return null } },
    garde: (cle, o) => {
      if (zero) return true;
      try { localStorage.setItem(cle, JSON.stringify(o)); if (!pleine) { pleine = true; navigator.storage?.persist?.().catch(() => { }) } return true }
      catch { mot('Votre navigateur n’a pas pu enregistrer. Gardez une copie depuis les réglages.'); return false }
    },
    efface: cle => { try { localStorage.removeItem(cle) } catch { } }
  };
})();

/* ---------- les dates, toujours en heure locale ---------- */
const DATE = {
  auj: () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) },
  lis: s => { const [a, m, j] = String(s).split('-').map(Number); return new Date(a, m - 1, j) },
  ecris: d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
  plus: (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n),
  ecart: (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5),
  /* « vendredi 1er janvier » ; l'année ne se dit que si l'on peut se tromper */
  belle: d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...(Math.abs(DATE.ecart(d, new Date())) > 300 ? { year: 'numeric' } : {}) }).replace(/ 1 /, ' 1er '),
  dit: d => { const n = DATE.ecart(d, DATE.auj()); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n === -1 ? 'hier' : n < 0 ? 'il y a ' + -n + ' jours' : n < 8 ? 'dans ' + n + ' jours' : DATE.belle(d) }
};

/* ---------- la typographie française : rien ne se coupe avant ? ! : ; » €, ni après «, ni dans « 12 h 30 », ni au trait d'union (on ne touche qu'au texte, jamais aux balises) ---------- */
/* un message à modifier garde ses vrais caractères */
const typo = h => h.replace(/<textarea[^]*?<\/textarea>|>[^<]+/g, s => s[0] === '<' ? s : s.replace(/ (?=[?!:;»€%])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}\b|h\b|min\b|km\b|kg\b|cm\b)/g, '$1\u00a0').replace(/(\d\u00a0h) (?=\d)/g, '$1\u00a0').replace(/(\p{L})-(?=\p{L})/gu, '$1-\u2060').replace(/(\p{L})'(?=\p{L})/gu, '$1’'));
const s_ = (n, un, plusieurs = un + 's') => n + ' ' + (n > 1 ? plusieurs : un);
/* un nombre qu'on règle au doigt, sans clavier, dans un formulaire : compteur('tous', 7, { titre: 'Je l’arrose', min: 1, max: 60, dit: n => 'tous les ' + n + ' jours' }) */
const COMPTES = {}, compteur = (nom, n, { titre = '', min = 0, max = 99, pas = 1, dit = String } = {}) => { COMPTES[nom] = { min, max, pas, dit }; return `<div class="champ" role="group" aria-label="${esc(titre)}">${titre}<div class="compteur"><button type="button" data-a="compte" data-v="${nom} -1" aria-label="Moins">${P('minus')}</button><output>${esc(dit(n))}</output><button type="button" data-a="compte" data-v="${nom} 1" aria-label="Plus">${P('plus')}</button></div><input type="hidden" name="${nom}" value="${n}"></div>` };
/* une réponse parmi deux ou trois, dans un formulaire : segments('dernier', [['0', 'Aujourd’hui'], ['', 'Je ne sais plus']], '') */
const segments = (nom, choix, pris, titre = '') => `<div class="champ" role="group" aria-label="${esc(titre)}">${titre}<div class="segments">${choix.map(([k, t]) => `<label><input type="radio" name="${nom}" value="${esc(k)}"${String(k) === String(pris) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></div>`;
const pic = (nom, teinte = 'gris', plus = '') => '<i class="pic ' + teinte + ' ' + plus + '">' + (typeof PICTOS === 'object' && PICTOS[nom] ? P(nom) : '<b>' + esc(nom) + '</b>') + '</i>';

/* ---------- la feuille : elle porte chaque action, et les confirmations ---------- */
const F = $('#feuille'); let apresFeuille = null;
function feuille(titre, corps, fin) {
  $('#feuille-in').innerHTML = typo('<div class="f-tete"><h2 id="f-titre" tabindex="-1">' + titre + '</h2><button class="ferme" type="button" data-a="ferme">Fermer</button></div>' + corps);
  $('#mot').classList.remove('on'); /* le petit mot d'avant n'a plus rien à faire sous la feuille */
  apresFeuille = fin || null; if (!F.open) F.showModal(); F.scrollTop = 0; ($('.action', F) || $('#f-titre')).focus({ preventScroll: true });
}
const ferme = () => { if (F.open) F.close() };
F.addEventListener('close', () => { document.body.append($('#mot')); const f = apresFeuille; apresFeuille = null; f?.() });
F.addEventListener('click', e => { if (e.target === F) ferme() });
/* une question avant ce qui ne se rattrape pas ; pour le reste, on fait et on propose d'annuler */
const demande = (titre, texte, oui, non = 'Annuler') => new Promise(rep => { let r = false; feuille(titre, '<p>' + texte + '</p><div class="boutons"><button class="fort" type="button" id="f-oui">' + oui + '</button><button class="second" type="button" data-a="ferme">' + non + '</button></div>', () => rep(r)); $('#f-oui').onclick = () => { r = true; ferme() } });

/* ---------- le petit mot : il passe, il ne bloque rien, il permet d'annuler ---------- */
let tMot; function mot(texte, annule) {
  const m = $('#mot'); (F.open ? F : document.body).append(m); void m.offsetWidth;
  m.innerHTML = typo('<span>' + esc(texte) + '</span>') + (annule ? '<button type="button">Annuler</button>' : ''); if (annule) $('button', m).onclick = () => { m.classList.remove('on'); annule() };
  m.classList.add('on'); clearTimeout(tMot); tMot = setTimeout(() => m.classList.remove('on'), annule ? 6500 : 3400);
}

/* ---------- copier, envoyer ---------- */
const net = t => t.replace(/[\u00a0\u202f]/g, ' ').replace(/\u2060/g, '');
async function copie(texte, dit = 'C’est copié. Vous pouvez le coller où vous voulez.') {
  try { await navigator.clipboard.writeText(net(texte)) }
  catch { const z = document.createElement('textarea'); z.value = net(texte); (F.open ? F : document.body).append(z); z.select(); const ok = document.execCommand('copy'); z.remove(); if (!ok) return mot('La copie n’a pas marché. Sélectionnez le texte et copiez-le.') }
  mot(dit); return true;
}
const partageable = () => !PRIVEE && !!navigator.share && matchMedia('(pointer: coarse)').matches;
async function envoie(texte) { if (!partageable()) return copie(texte, 'Le message est copié. Collez-le dans votre conversation.'); try { await navigator.share({ text: net(texte) }); return true } catch (e) { return e.name === 'AbortError' ? false : copie(texte) } }
function telecharge(nom, texte) { if (PRIVEE) return copie(texte, 'La copie est dans votre presse-papiers. Collez-la dans une note.'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texte], { type: 'application/json' })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); mot('La copie est enregistrée sur votre appareil.') }

/* ---------- un moment fort : quelques confettis, une seule fois, jamais si la personne a demandé moins de mouvement ---------- */
function fete(ou = document.body) {
  if (CALME) return; const z = document.createElement('div'); z.setAttribute('aria-hidden', 'true'); z.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden'; (F.open ? F : document.body).append(z);
  const r = ou.getBoundingClientRect(), x0 = Math.min(innerWidth - 40, Math.max(40, r.left + r.width / 2)), y0 = Math.min(innerHeight * .7, Math.max(80, r.top + 40)), C = ['bleu', 'mauve', 'vert', 'corail', 'jaune'].map(t => 'var(--t-' + t + ')');
  for (let i = 0; i < 34; i++) { const p = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 190, w = 6 + Math.random() * 6; p.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${w}px;height:${w * (i % 3 ? .55 : 1)}px;border-radius:${i % 3 ? 2 : 9}px;background:${C[i % 5]}`; z.append(p); p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * .8 - 60}px) rotate(${a * 200}deg)`, opacity: 1, offset: .45, easing: 'cubic-bezier(.3,0,.7,1)' }, { transform: `translate(${Math.cos(a) * d * 1.15}px, ${Math.sin(a) * d * .8 + 260}px) rotate(${a * 500}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.1,.8,.4,1)', fill: 'forwards' }) }
  setTimeout(() => z.remove(), 2200);
}

/* ---------- garder le doigt appuyé : tient(element, fait, ms). Le clavier marche aussi ---------- */
function tient(e, fait, ms = 600) {
  let t; const fin = () => { clearTimeout(t); e.classList.remove('tenu') }, debut = () => { e.classList.add('tenu'); e.style.setProperty('--ms', ms + 'ms'); t = setTimeout(() => { fin(); navigator.vibrate?.(12); fait() }, ms) };
  e.addEventListener('pointerdown', v => { if (v.button === 0) debut() }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, fin); e.addEventListener('contextmenu', v => v.preventDefault());
  e.addEventListener('keydown', v => { if ((v.key === 'Enter' || v.key === ' ') && !v.repeat) { v.preventDefault(); debut() } }); e.addEventListener('keyup', fin);
}

/* ---------- le dessin du haut rapetisse, à sa forme, jusqu'à ce que le gros bouton se voie sans défiler (règle n° 1 des écrans) ---------- */
function ajuste() {
  const d = $('#vue .scene > *'), b = $('#vue .fort'); if (!d || !b) return; d.style.maxWidth = ''; if (innerWidth >= 900 || !(d.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
  const n = $('nav'), bas = n && getComputedStyle(n).display !== 'none' ? n.offsetHeight : 0, trop = b.getBoundingClientRect().bottom + scrollY - (innerHeight - bas - 12); if (trop <= 0) return;
  const r = d.getBoundingClientRect(); d.style.maxWidth = Math.round(r.width * Math.max(.34, (r.height - trop) / r.height)) + 'px';
}
let largeur = innerWidth; addEventListener('resize', () => { if (innerWidth !== largeur) { largeur = innerWidth; ajuste() } });
