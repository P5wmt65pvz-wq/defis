"""python3 cles/essai/construire.py <dossier> [zero] : prépare la page privée. « zero » = l'essai qui repart de zéro à chaque ouverture, avec sa propre mémoire."""
import os, re, shutil, sys
ici = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); s = os.path.abspath(sys.argv[1]); zero = 'zero' in sys.argv[2:]
if os.path.exists(s) and os.listdir(s): sys.exit('Ce dossier n’est pas vide : ' + s)
shutil.copytree(ici, s, dirs_exist_ok=True, ignore=shutil.ignore_patterns('tests', 'essai', 'cote', 'LISEZ-MOI.md', 'sw.js', 'manifest.webmanifest', 'icone-*.png'))
def change(f, *l):
    p = os.path.join(s, f); t = open(p, encoding='utf8').read()
    for a, b in l:
        if t.count(a) != 1: sys.exit(f + ' : trouvé ' + str(t.count(a)) + ' fois → ' + a)
        t = t.replace(a, b)
    open(p, 'w', encoding='utf8').write(t)
change('index.html', (',viewport-fit=cover', ''), ('<link rel="manifest" href="manifest.webmanifest">\n', ''))
if zero:
    shutil.copy(os.path.join(ici, 'essai', 'zero.js'), s)
    change('index.html', ('<title>Double des clés</title>', '<title>Double des clés, départ à 0</title>'), ('<script src="app.js">', '<script src="zero.js"></script>\n<script src="app.js">'))
    change('app.js', ("'double-des-cles.v1'", "'double-des-cles.essai-zero'"), ("indexedDB.open('double-des-cles'", "indexedDB.open('double-des-cles.essai-zero'"))
