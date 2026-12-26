# Les pictogrammes utiles (Phosphor 2.1.1, MIT), en un seul fichier : P('nom') donne un svg. « nom/b » = trait gras, sinon plein.
# Lancer : python3 outils/tiens-bon/pictos.py <dossier du paquet npm @phosphor-icons/core, décompressé>
import re, json, sys, os
B = sys.argv[1].rstrip('/') + '/assets/'
F = '''chair timer lightning arrow-fat-lines-up arrow-fat-lines-down arrows-down-up wine device-mobile-slash moon barbell person-simple-run sun book-open heart person-simple-walk moon-stars bed tooth broom game-controller television bicycle person-simple-tai-chi person-simple-swim music-notes pencil-line student phone-call hand-heart shower piggy-bank paint-brush translate dog cigarette-slash coffee brain mountains path cards-three user users users-three gear-six camera flame snowflake trophy calendar-check calendar-blank sparkle hammer gift user-plus link info play pause fork-knife film-strip ticket waves alarm infinity cloud-lightning leaf plant cooking-pot basketball soccer-ball smiley hands-clapping first-aid flag-checkered target orange pint-glass hamburger speaker-simple-slash shopping-bag clock eye-slash hand-fist star hand-waving wifi-high jar lightbulb crown hand-pointing images-square bell bell-ringing chart-line-up chart-bar heartbeat footprints clock-countdown medal ranking squares-four lock-key lock-key-open scales device-mobile'''.split()
G = '''x plus minus check caret-right caret-left export sliders-horizontal arrow-right copy download-simple upload-simple pencil-simple fingerprint dots-three paper-plane-tilt caret-up caret-down dots-six-vertical trash arrows-clockwise qr-code shuffle magic-wand plus-square'''.split()
o = {}; manque = []
for n, d, s in [(n, 'fill', '-fill') for n in F] + [(n, 'bold', '-bold') for n in G]:
    try: t = open(f'{B}{d}/{n}{s}.svg').read()
    except FileNotFoundError: manque.append(n); continue
    x = re.findall(r'<(\w+)([^>]*)/?>', t[t.find('>') + 1:]); assert all(a == 'path' for a, _ in x), (n, x)
    o[n] = ''.join(re.search(r' d="([^"]+)"', b).group(1) for _, b in x)
print('manque', manque, len(o))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tiens-bon/pictos.js'), 'w').write("/* Pictogrammes Phosphor 2.1.1 (licence MIT, voir LICENCE-phosphor.txt). Fichier fabriqué par outils/tiens-bon/pictos.py. */\nconst PICTOS = " + json.dumps(o, separators=(',', ':')).replace('","', '",\n"') + ";\nconst P = (n, c = '') => `<svg class=\"pi ${c}\" viewBox=\"0 0 256 256\" aria-hidden=\"true\"><path d=\"${PICTOS[n] || PICTOS.star}\"/></svg>`;\n")
