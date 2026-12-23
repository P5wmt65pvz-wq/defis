// petit atelier : formes souples, aplats, ombre franche, trait épais teinté
let n = 0; const f = x => x.toFixed(1);
exports.d = (p, ferme = true, k = 1) => { const N = p.length, g = i => ferme ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]; let s = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < (ferme ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), t = k / 6; const s1 = b[2] ? 0 : t, s2 = c[2] ? 0 : t; s += `C${f(b[0] + (c[0] - a[0]) * s1)} ${f(b[1] + (c[1] - a[1]) * s1)} ${f(c[0] - (e[0] - b[0]) * s2)} ${f(c[1] - (e[1] - b[1]) * s2)} ${f(c[0])} ${f(c[1])}` } return s + (ferme ? 'Z' : '') };
exports.rond = (x, y, a, b = a, r = 0, m = 10) => Array.from({ length: m }, (_, i) => { const t = i / m * 2 * Math.PI, u = a * Math.cos(t), v = b * Math.sin(t), c = Math.cos(r), s = Math.sin(r); return [x + u * c - v * s, y + u * s + v * c] });
class Bete {
  constructor(encre, trait = 21) { this.encre = encre; this.trait = trait; this.fond = ''; this.haut = ''; this.defs = '' }
  // une pièce : contour derrière tout le monde, aplat, détails coupés au bord, trait intérieur
  piece(p, couleur, dedans = '', o = {}) { const d = typeof p === 'string' ? p : exports.d(p), i = 'c' + (++n), e = o.encre || this.encre; this.defs += `<clipPath id="${i}"><path d="${d}"/></clipPath>`; const bord = `<path d="${d}" fill="${e}" stroke="${e}" stroke-width="${this.trait * 2}" stroke-linejoin="round"/>`; if (!o.sansBord) this.fond += bord; this.haut += `<path d="${d}" fill="${couleur}" stroke="${e}" stroke-width="${o.trait ?? 18}" stroke-linejoin="round"/><path d="${d}" fill="${couleur}"/><g clip-path="url(#${i})">${dedans}</g>`; return this }
  libre(s) { this.haut += s; return this }
  svg(fond = '') { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -76 880 880" width="800" height="800"><defs>${this.defs}<filter id="main" filterUnits="userSpaceOnUse" x="-80" y="-120" width="960" height="960" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="2" seed="${this.graine || 4}" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="17" xChannelSelector="R" yChannelSelector="G" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="1" seed="9" result="c"/><feDisplacementMap in="b" in2="c" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter></defs>${fond}<g filter="url(#main)">${this.fond}<g transform="translate(5 9)">${this.fond}</g>${this.haut}</g></svg>` }
}
exports.Bete = Bete;
exports.aplat = (p, c) => `<path d="${typeof p === 'string' ? p : exports.d(p)}" fill="${c}"/>`;
exports.ligne = (p, c, l = 14) => `<path d="${typeof p === 'string' ? p : exports.d(p, false)}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
// petit coup de pinceau en goutte
exports.coup = (x, y, l, e, r, c) => { const a = r * Math.PI / 180, q = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; return exports.aplat([q(-l / 2, 0), q(-l / 6, -e / 2), q(l / 2.4, -e / 2.6), q(l / 2, 0), q(l / 2.4, e / 2.6), q(-l / 6, e / 2)], c) };
