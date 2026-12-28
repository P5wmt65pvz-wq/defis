# écrit tiens-bon/cartes-liste.js
import json, os
from liste import cartes
L = cartes()
assert len(L) == 96
o = ['/* Les 96 cartes : numéro, technique, perso, cartel. Fichier fabriqué par outils/tiens-bon/cartes/ (liste.py, sort_liste.py). */', 'const CARTES = [']
for c in L: o.append('  ' + json.dumps({k: c[k] for k in ('n', 't', 'p', 'c')}, ensure_ascii=False) + ',')
o[-1] = o[-1][:-1]; o.append('];')
open(os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tiens-bon')) + '/cartes-liste.js', 'w', encoding='utf8').write('\n'.join(o) + '\n')
# ce que chaque carte-tableau reprend, pour les crédits
print([ (c['n'], c['x'].get('tab'), c['x'].get('leg')) for c in L if c['t'] == 'toile'])
print(max(len(c['c']) for c in L), [c['c'] for c in L if len(c['c']) > 92])
