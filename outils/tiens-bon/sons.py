# Fabrique les bruitages de « Stay Cold » : tiens-bon/sons.flac (tous les sons bout à bout) et tiens-bon/sons.js (où commence et finit chacun).
# Lancer : python3 outils/tiens-bon/sons.py (il faut numpy, ffmpeg et : apt-get install fluidsynth musescore-general-soundfont).
# La règle (29/12/2026, après deux refus des bruits de bois et de verre) : de vrais instruments enregistrés, tous dans la même gamme (sol majeur à cinq notes) ;
# deux sons qui se suivent ou se superposent sonnent donc toujours juste. Les notes montent quand on avance. Petit geste : une note courte. Grand moment : un vrai accord.
# Seuls le sachet et les cartes gardent un peu de vrai papier (Kenney, CC0), sous les notes.
import subprocess, os, json, struct, tempfile, numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); S = ICI + '/sons/'; SORT = os.path.normpath(ICI + '/../../tiens-bon'); F = 44100; SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
MARIMBA, KALIMBA, CELESTA, GLOCK, BOITE, VIBRA, HARPE, PIZZ, BASSE, CORDES, CHOEUR = 12, 108, 8, 9, 10, 11, 46, 45, 32, 48, 52
def mid(notes):
    """notes : (instrument, hauteur, début en s, durée en s, force 1-127) ; un canal par instrument"""
    inst = sorted({n[0] for n in notes}); can = {p: (i if i < 9 else i + 1) for i, p in enumerate(inst)}; ev = [(0, 0, bytes([0xC0 | c, p])) for p, c in can.items()]
    for p, h, t, d, v in notes: ev += [(round(t * 1000), 2, bytes([0x90 | can[p], h, max(1, min(127, int(v)))])), (round((t + d) * 1000), 1, bytes([0x80 | can[p], h, 0]))]
    ev.sort(key=lambda e: e[:2]); o = b'\x00\xff\x51\x03' + (500000).to_bytes(3, 'big'); der = 0
    for t, _, b in ev:
        k = t - der; der = t; q = [k & 127]
        while k > 127: k >>= 7; q.insert(0, (k & 127) | 128)
        o += bytes(q) + b
    o += b'\x00\xff\x2f\x00'; return b'MThd' + struct.pack('>IHHH', 6, 0, 1, 500) + b'MTrk' + struct.pack('>I', len(o)) + o
def joue(notes, dur, salle=.35, fin=.25):
    """les instruments jouent, dans une petite pièce ; deux oreilles"""
    with tempfile.TemporaryDirectory() as d:
        open(d + '/a.mid', 'wb').write(mid(notes)); subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.5', '-r', str(F), '-o', 'synth.reverb.room-size=.35', '-o', 'synth.reverb.level=%.2f' % salle, '-o', 'synth.reverb.damp=.5', '-o', 'synth.chorus.active=0', '-F', d + '/a.wav', '-O', 'float', SF, d + '/a.mid'], check=True, capture_output=True); x = lit(d + '/a.wav')
    return bout(x, dur, fin=fin)
def lit(n):
    f = n if os.path.exists(n) else next(S + n + e for e in ('.flac', '.mp3') if os.path.exists(S + n + e)); x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(F), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2)
    k = np.abs(x).max(1); return x[max(0, int(np.argmax(k > k.max() * .02)) - 20):] / k.max()                      # le silence du début s'en va : le son part au moment du geste
def filtre(x, bas=None, haut=None):
    n = len(x) + 2048; X = np.fft.rfft(x, n, axis=0); f = np.fft.rfftfreq(n, 1 / F)[:, None]
    if bas: X = X / np.sqrt(1 + (f / bas) ** 4)
    if haut: X = X * (f / haut) ** 2 / np.sqrt(1 + (f / haut) ** 4)
    return np.fft.irfft(X, n, axis=0)[:len(x)]
def bout(x, dur=None, a=0, fin=.05, deb=.001):
    x = x[int(a * F):]; x = x[:int(dur * F)] if dur else x; x = x.copy(); n = min(len(x), int(fin * F)); x[len(x) - n:] *= (np.linspace(1, 0, n) ** 1.6)[:, None]; m = max(2, int(deb * F)); x[:m] *= np.linspace(0, 1, m)[:, None]; return x
def mele(*C):
    n = max(len(x) + int(t * F) for x, v, t in C); o = np.zeros((n, 2))
    for x, v, t in C: k = int(t * F); o[k:k + len(x)] += x * v
    return o
def force(x, dB):
    """le même volume ressenti pour tous : moyenne sur les 60 ms les plus fortes, puis crête bornée"""
    x = filtre(x, 11000, 110); n = int(.06 * F); e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(n) / n, 'same').max()); x = x * 10 ** (dB / 20) / e; c = np.abs(x).max(); return x * (.92 / c) if c > .92 else x
# sol la si ré mi, sur deux octaves : G4 … B5
G = [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91]
R = {}
# valider : une petite montée de deux notes, kalimba et marimba ensemble, un cheveu de clochette. Chaque règle de la journée joue le degré suivant
R['pose'] = [force(joue([(KALIMBA, G[i], 0, .3, 82), (MARIMBA, G[i], 0, .2, 70), (KALIMBA, G[i + 2], .085, .6, 108), (MARIMBA, G[i + 2], .085, .5, 96), (MARIMBA, G[i] - 12, .085, .4, 62), (CELESTA, G[i + 2] + 12, .09, .4, 34)], .75, fin=.4), -18) for i in range(8)]
# des billes qui se touchent : une boîte à musique, très courte
R['tinte'] = [force(joue([(BOITE, h, 0, .25, 84), (VIBRA, h, 0, .1, 40)], .38, .25, fin=.26), -22) for h in (74, 76, 79, 81, 83, 86, 88)]
# un appui : une goutte de marimba
R['clic'] = [force(joue([(MARIMBA, h, 0, .08, 70), (PIZZ, h, 0, .08, 40)], .14, .12, fin=.1), -25) for h in (74, 76)]
# le doigt tient : des notes qui montent, tout bas (l'appli les enchaîne)
R['monte'] = [force(joue([(MARIMBA, h, 0, .1, 64), (KALIMBA, h, 0, .1, 44)], .24, .2, fin=.17), -26) for h in (55, 57, 59, 62, 64, 67, 69)]
# le sachet : un vrai froissement, et une harpe qui monte à mesure qu'on tire
P = (('cards-pack-open-2', .06), ('cards-pack-open-2', .20), ('cards-pack-open-2', .33), ('cards-pack-open-1', .10), ('cards-pack-open-1', .26), ('cards-pack-open-1', .40)); papier = lambda n, haut=220: filtre(lit(n), 8000, haut)
R['dechire'] = [force(mele((force(bout(papier(f), .13, t, fin=.07, deb=.006), -24), 1, 0), (force(joue([(HARPE, G[i], 0, .2, 88), (PIZZ, G[i], 0, .1, 46)], .4, fin=.3), -24), 1, .004)), -21) for i, (f, t) in enumerate(P)]
glisse = lambda deb, n, pas, v0, v1, inst=HARPE: [(inst, h, i * pas, .9, v0 + (v1 - v0) * i / n) for i, h in enumerate([h for o in range(6) for h in (55 + 12 * o, 57 + 12 * o, 59 + 12 * o, 62 + 12 * o, 64 + 12 * o) if h >= deb][:n])]
R['ouvre'] = [force(mele((force(bout(papier('cards-pack-open-1'), .3, .3), -25), 1, 0), (force(bout(papier('cards-pack-take-out-1'), .6), -26), 1, .13), (force(joue(glisse(67, 12, .035, 62, 100) + [(CELESTA, h, .44, .8, 62) for h in (79, 83, 86)] + [(VIBRA, h, .44, .8, 60) for h in (67, 74)], 1.5, .5, fin=.7), -19), 1, .03)), -18)]
# une carte : son vrai glissement, et deux notes qui se répondent
carte = lambda f, h, d=.4: force(mele((force(bout(filtre(lit(f), 7000, 200), .3, fin=.1), -27), 1, 0), (force(joue([(KALIMBA, h[0], 0, .2, 62), (MARIMBA, h[0], 0, .2, 50), (KALIMBA, h[1], .11, .4, 84), (MARIMBA, h[1], .11, .3, 66)], .62, fin=.35), -23), 1, .03)), -22)
R['retourne'] = [carte('foley-card-slide', h) for h in ((74, 79), (76, 81))]
R['suivante'] = [carte('card-place-1', h) for h in ((79, 74), (81, 76))]
# avant une carte rare : la harpe et le marimba tremblent, de plus en plus fort
R['attente'] = [force(joue([(p, h + d, i * .055 + d * .001, .1, 26 + 74 * (i / 16) ** 1.5) for i in range(17) for p, h in ((MARIMBA, 62), (HARPE, 74)) for d in ((0,) if i % 2 else (7,))] + [(CORDES, 62, 0, .95, 44), (CORDES, 69, .1, .85, 44)], 1.1, .4, fin=.18), -21)]
# la carte rare : le même accord, de plus en plus grand
def rare(k):
    acc = [(HARPE, h, i * .045, 1.2, 84 + 3 * i) for i, h in enumerate((67, 71, 74, 79, 83, 86)[:4 + min(2, k)])]; t = .045 * len(acc); acc += [(KALIMBA, 79, t, .8, 96), (CELESTA, 86, t, .9, 66), (GLOCK, 91, t + .09, .9, 40)]
    if k > 0: acc += [(VIBRA, h, t, 1.2, 62) for h in (67, 71, 74)] + [(BASSE, 43, t, .9, 84)]
    if k > 1: acc += [(CELESTA, h, t + .18 + i * .08, .6, 58) for i, h in enumerate((83, 86, 91, 95))] + [(CORDES, h, t, 1.5, 58) for h in (55, 62, 71)]
    if k > 2: acc += [(GLOCK, h, t + .5 + i * .07, .8, 44) for i, h in enumerate((86, 91, 95, 98))] + [(CHOEUR, h, t, 1.9, 62) for h in (67, 74, 79)] + [(HARPE, h, t + .3 + i * .04, 1, 60) for i, h in enumerate((74, 79, 83, 86, 91, 95))]
    return joue(acc, (1.1, 1.6, 2.1, 2.9)[k], .5, fin=(.6, .8, 1, 1.2)[k])
R['rare'] = [force(rare(k), v) for k, v in enumerate((-20, -19, -18.5, -18))]
# la journée réussie : quatre notes qui montent, puis un grand accord chaud
T = .115; mel = [67, 71, 74, 79]
R['fete'] = [force(joue([n for i, h in enumerate(mel) for n in ((MARIMBA, h, i * T, .2, 90 + 5 * i), (KALIMBA, h, i * T, .3, 92 + 5 * i), (PIZZ, h - 12, i * T, .2, 78))] + [(p, h, 4 * T + .06 + d, 1.3, v) for p, h, d, v in ((MARIMBA, 83, 0, 108), (KALIMBA, 83, 0, 112), (MARIMBA, 79, 0, 92), (VIBRA, 67, 0, 74), (VIBRA, 74, 0, 74), (HARPE, 67, .01, 86), (HARPE, 74, .03, 86), (HARPE, 79, .05, 86), (HARPE, 86, .07, 90), (BASSE, 43, 0, 96), (PIZZ, 55, 0, 92), (CORDES, 59, 0, 50), (CORDES, 62, 0, 50), (CELESTA, 91, .14, 62), (CELESTA, 95, .22, 56), (GLOCK, 98, .30, 38))], 2.2, .45, fin=1), -17)]
if __name__ == '__main__':
    T, P = {}, []; t = 0; vide = np.zeros((int(.03 * F), 2))
    for n, L in R.items():
        T[n] = []
        for x in L: T[n].append([round(t / F, 4), round(len(x) / F, 4)]); P += [x, vide]; t += len(x) + len(vide)
    x = np.clip(np.concatenate(P), -.98, .98); print('%.1f s, crête %.2f' % (len(x) / F, np.abs(x).max()))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(F), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-ac', '1', '-ar', '32000', '-sample_fmt', 's16', '-compression_level', '12', SORT + '/sons.flac'], input=(x * 32767).astype('<i2').tobytes(), check=True)
    open(SORT + '/sons.js', 'w', encoding='utf8').write('/* Où est chaque bruitage dans sons.flac : [début, durée] en secondes. Fabriqué par outils/tiens-bon/sons.py. */\nconst SONS = ' + json.dumps(T, separators=(',', ':')) + ';\n'); print({n: len(l) for n, l in T.items()}, os.path.getsize(SORT + '/sons.flac') // 1024, 'Ko')
