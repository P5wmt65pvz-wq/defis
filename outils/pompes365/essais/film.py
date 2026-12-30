"""Une fausse caméra où quelqu'un bouge vraiment, à partir des planches de gestes de Stay Cold (tiens-bon/gestes/).
python3 film.py <geste> <largeur> <hauteur> <largeur du corps> <secondes par mouvement> <mouvements> <sortie.y4m>"""
import json, math, pathlib, re, subprocess, sys
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[3]; nom, W, H, L, sec, reps, out = sys.argv[1], *map(int, sys.argv[2:5]), float(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
G = json.loads(re.search(r'POSES_G = (\{.*?\});', (R / 'tiens-bon/gestes-vues.js').read_text(), re.S)[1])[nom]; c, w, h, n = G['c'], G['w'], G['h'], G['n']
im = Image.open(R / f'tiens-bon/gestes/{nom}.webp').convert('RGBA'); k = min(L / w, H * .8 / h); F = [im.crop((i % c * w, i // c * h, i % c * w + w, i // c * h + h)).resize((int(w * k), int(h * k))) for i in range(n)]
def image(f):
    b = Image.new('RGB', (W, H), (178, 172, 160)); b.paste((120, 108, 96), (0, int(H * .62), W, H)); b.paste(f, ((W - f.width) // 2, int(H * .9) - f.height), f); return b.tobytes()
C = [image(f) for f in F]; fps = 20; T = max(2, int(fps * sec)); boucle = nom in ('balade', 'course', 'burpees', 'burpees_f')
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for t in range(T * reps): x = (t % T) / T; p.stdin.write(C[int(x * n) if boucle else round((1 - math.cos(2 * math.pi * x)) / 2 * (n - 1))])
p.stdin.close(); sys.exit(p.wait())
