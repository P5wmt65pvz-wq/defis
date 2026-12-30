"""Plus de violet (monsieur, 29/12/2026 : « c'est moche, reviens à ce que tu avais fait avant »).
Chaque violet devient le bleu de même clarté : l'encre indigo devient bleu marine, les pastilles lilas deviennent bleu ciel.
style.py s'en sert à chaque reconstruction ; `python3 outils/tiens-bon/bleu.py fichier…` corrige un fichier écrit à la main (jamais monde.js : couleurs des personnages et des billes)."""
import re, sys, colorsys
A = {'2B1660': '14244F', '5D4B9A': '40557F', 'C9B8FF': 'AFCDFB'}
def ton(h):
    h = h.upper()
    if h in A: return A[h]
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; H, L, S = colorsys.rgb_to_hls(r, g, b)
    if not (243 <= H * 360 <= 290 and S > .12 and max(r, g, b) - min(r, g, b) > .03): return None
    return ''.join('%02X' % round(x * 255) for x in colorsys.hls_to_rgb(219 / 360, L, S * .85))
def bleu(t):
    t = re.sub(r'(#|%23)([0-9a-fA-F]{6})\b', lambda m: m[1] + (ton(m[2]) or m[2]), t)
    return re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+)(?=,)', lambda m: (lambda n: 'rgba(%d,%d,%d' % tuple(int(n[i:i + 2], 16) for i in (0, 2, 4)) if n else m[0])(ton('%02X%02X%02X' % tuple(int(m[i]) for i in (1, 2, 3)))), t)
if __name__ == '__main__':
    for f in sys.argv[1:]:
        s = open(f, encoding='utf8').read(); n = bleu(s)
        if n != s: open(f, 'w', encoding='utf8').write(n); print(f)
