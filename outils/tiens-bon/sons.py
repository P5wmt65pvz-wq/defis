# Fabrique les bruitages de « Stay Cold » : tiens-bon/sons.flac (tous les sons bout à bout) et tiens-bon/sons.js (où commence et finit chacun).
# Lancer : python3 outils/tiens-bon/sons.py (il faut numpy et ffmpeg). Les enregistrements d'origine sont dans sons/ ; ils sont libres de droits (CC0), voir sons/ORIGINE.md.
# La règle : de vrais enregistrements, un son = une attaque nette (rien avant), un corps, une queue courte ; rien d'aigu qui pique ; les petits gestes très discrets, la récompense plus riche.
import subprocess, os, json, numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); S = ICI + '/sons/'; SORT = os.path.normpath(ICI + '/../../tiens-bon'); F = 44100
def lit(n):
    f = next(S + n + e for e in ('.flac', '.mp3', '.ogg') if os.path.exists(S + n + e)); x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(F), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    k = np.abs(x); d = int(np.argmax(k > k.max() * .02)); return x[max(0, d - 20):] / k.max()                     # le silence du début s'en va : le son part au moment du geste
def filtre(x, bas=None, haut=None):
    X = np.fft.rfft(np.concatenate([x, np.zeros(2048)])); f = np.fft.rfftfreq(len(x) + 2048, 1 / F)
    if bas: X = X / np.sqrt(1 + (f / bas) ** 4)                                                                       # on garde le grave, on adoucit l'aigu
    if haut: X = X * (f / haut) ** 2 / np.sqrt(1 + (f / haut) ** 4)
    return np.fft.irfft(X)[:len(x) + 1024]
def ton(x, demi):
    if not demi: return x
    r = 2 ** (demi / 12); return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def bout(x, dur=None, a=0, fin=.05, deb=.001):
    x = x[int(a * F):]; x = x[:int(dur * F)] if dur else x; x = x.copy(); n = min(len(x), int(fin * F)); x[len(x) - n:] *= np.linspace(1, 0, n) ** 1.6; m = max(2, int(deb * F)); x[:m] *= np.linspace(0, 1, m); return x
def mele(*C):
    """chaque couche : (son, force, retard en secondes)"""
    n = max(len(x) + int(t * F) for x, v, t in C); o = np.zeros(n)
    for x, v, t in C: k = int(t * F); o[k:k + len(x)] += x * v
    return o
def force(x, dB):
    """le même volume ressenti pour tous : moyenne sur les 60 ms les plus fortes, puis crête bornée sans écraser"""
    x = filtre(x, None, 90)[:len(x)]; n = int(.06 * F); e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same').max()); x = x * 10 ** (dB / 20) / e; return np.tanh(x * 1.05) / 1.05 if np.abs(x).max() > .85 else x
R = {}
# valider une règle : la bille de verre se pose dans son creux de bois
R['pose'] = [force(bout(mele((filtre(ton(lit('foley-wood-touch'), d), 2600), 1, 0), (filtre(ton(lit(g), d), 5200), .42, .004), (filtre(ton(lit('foley-glass-touch'), d - 5), 4200), .15, .010)), .42, fin=.2), -19) for g, d in (('impactGlass_light_000', 0), ('impactGlass_light_002', 1), ('impactGlass_light_004', -1))]
# deux billes qui se touchent dans le bocal
R['tinte'] = [force(bout(mele((filtre(lit('impactGlass_light_00%d' % k), 6500), 1, 0), (filtre(ton(lit('foley-glass-touch'), k - 4), 5200), .22, .002)), .3, fin=.18), -21) for k in range(5)]
# un petit appui
R['clic'] = [force(bout(mele((filtre(lit(a), 3200), .7, 0), (filtre(ton(lit('foley-wood-touch'), 5), 1800), .5, .001)), .09, fin=.05), -27) for a in ('click-tap-soft', 'click-tap-medium')]
# la bille roule sous le doigt : une boucle sans couture
x = filtre(ton(lit('foley-wood-slide'), -4), 900, 140); n = int(.42 * F); a = int(.12 * F); c = int(.12 * F); y = x[a:a + n].copy(); k = np.linspace(0, 1, c); y[:c] = y[:c] * np.sqrt(k) + x[a + n:a + n + c] * np.sqrt(1 - k); R['roule'] = [force(y, -29)]
# le sachet qui se déchire : de petits morceaux d'un vrai sachet de cartes, un par centimètre
R['dechire'] = [force(bout(filtre(lit(f), 6200, 260), .13, t, fin=.07, deb=.006), -23) for f, t in (('cards-pack-open-2', .06), ('cards-pack-open-2', .20), ('cards-pack-open-2', .33), ('cards-pack-open-1', .10), ('cards-pack-open-1', .26), ('cards-pack-open-1', .40))]
# le sachet s'ouvre et les cartes en sortent
R['ouvre'] = [force(bout(mele((filtre(bout(lit('cards-pack-open-1'), .3, .3), 5600, 200), .8, 0), (filtre(lit('cards-pack-take-out-1'), 5200, 160), 1, .13), (filtre(lit('swish-soft'), 2600), .35, .10), (filtre(lit('card-place-1'), 3000), .8, .62)), 1.0, fin=.15), -20)]
# une carte qu'on retourne, une carte qui s'en va
R['retourne'] = [force(bout(mele((filtre(ton(lit('foley-card-slide'), d), 4600, 160), .8, 0), (filtre(lit('foley-card-touch'), 2600), .9, .27)), .42, fin=.08), -24) for d in (0, 2)]
R['suivante'] = [force(bout(mele((filtre(ton(lit(f), d), 4800, 160), 1, 0), (filtre(lit('card-place-1'), 2600), .7, .24)), .45, fin=.1), -23) for f, d in (('foley-card-slide', -2), ('foley-paper-touch', 0))]
# la carte rare : un souffle qui monte, puis un scintillement de plus en plus riche
R['attente'] = [force(bout(filtre(lit('riser-1s-soft'), 2400), .95, fin=.25, deb=.1), -27)]
R['rare'] = [force(bout(filtre(lit(f), 5200), d, fin=.4), v) for f, d, v in (('shimmer-short-soft', .48, -25), ('shimmer-medium-soft', 1.1, -23), ('shimmer-medium-bright', 1.1, -23), ('shimmer-long-bright', 2.0, -22))]
# la journée réussie : quelques cordes pincées, chaudes, et une bille
R['fete'] = [force(bout(mele((filtre(lit('notification-success-pluck'), 4200), 1, 0), (filtre(lit('shimmer-medium-soft'), 4200), .16, .16), (filtre(ton(lit('foley-glass-touch'), 0), 4200), .10, .34)), 1.35, fin=.5), -19)]
T, P = {}, []; t = 0; vide = np.zeros(int(.03 * F))
for n, L in R.items():
    T[n] = []
    for x in L: T[n].append([round(t / F, 4), round(len(x) / F, 4)]); P += [x, vide]; t += len(x) + len(vide)
x = np.clip(np.concatenate(P), -.98, .98); print('%.1f s, crête %.2f' % (len(x) / F, np.abs(x).max()))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(F), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-ar', '32000', '-sample_fmt', 's16', '-compression_level', '12', SORT + '/sons.flac'], input=(x * 32767).astype('<i2').tobytes(), check=True)
open(SORT + '/sons.js', 'w', encoding='utf8').write('/* Où est chaque bruitage dans sons.flac : [début, durée] en secondes. Fabriqué par outils/tiens-bon/sons.py. */\nconst SONS = ' + json.dumps(T, separators=(',', ':')) + ';\n'); print({n: len(l) for n, l in T.items()}, os.path.getsize(SORT + '/sons.flac') // 1024, 'Ko')
