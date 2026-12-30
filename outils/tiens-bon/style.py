# Fabrique tiens-bon/style.css : le design de « Défis entre amis » (plages de pompes/style.css, inchangées), puis ce qui est propre à l'appli (propre.css, à côté).
# Lancer : python3 outils/tiens-bon/style.py. Ne jamais corriger tiens-bon/style.css à la main : tout CSS neuf va dans propre.css.
import os
ICI=os.path.dirname(os.path.abspath(__file__)); R=os.path.normpath(os.path.join(ICI,'..','..'))
L=open(os.path.join(R,'pompes/style.css'),encoding='utf8').read().split('\n')
g=lambda a,b:L[a-1:b]
def tete(l): return [x for x in l if not x.startswith('#etatPote')]
o=["/* « Stay Cold » : le design de « Défis entre amis » (la récré). La cour est plate (peinture, craie, encre), les jouets brillent (billes, persos).",
"   La lumière vient de ciel.js (html[data-ciel]), --ox est le côté des ombres. Tout ce qui s’écrit est sur du papier. */"]
o+=g(4,17)
base=g(18,45)
base=[x for x in base if not x.startswith('body[data-vue=jeux]')]
o+=['']+base
o+=['']+tete(g(47,58))
i=[k for k,x in enumerate(L) if x.startswith('.corps{')][0]
o+=['']+L[i:i+1]
def bloc(debut,fin):
    a=[k for k,x in enumerate(L) if x.startswith(debut)][0]; b=[k for k,x in enumerate(L) if x.startswith(fin) and k>=a][0]; return L[a:b]
o+=bloc('.bloc{margin-top:42px}','.e-jeux::before')
o+=['']+bloc('/* papier, cahier, mot','/* ---------- la cour ----------')
o+=['']+bloc('/* ---------- la cour ----------','#dScore .tamp')
o+=['']+bloc('/* le grand moment','/* ---------- aujourd')
o+=['']+bloc('.b-jour{margin-top:16px','.acts{')
o+=['']+bloc('.post .si{','.trou{')
o+=['']+bloc('nav{position:fixed','/* ---------- les jeux')
o+=['']+bloc('/* ---------- la mascotte','/* ---------- la séance ----------')
o+=['']+bloc('.toast{position:fixed','/* ---------- bouger')
import re,sys
sys.path.insert(0,ICI)
from bleu import bleu
t='\n'.join(o)+'\n'
t=t.replace('data-vue=accueil','data-vue=jour').replace('repeat(5,minmax(0,1fr));gap:1px;color:var(--encre);background:var(--bois)','repeat(4,minmax(0,1fr));gap:2px;color:#2B1660;background:var(--bois)')
t=re.sub(r'\nnav \.milieu\{.*?(?=\nnav \.on)','',t,flags=re.S).replace('nav .milieu.on span{color:var(--encre)}','').replace('nav .on{','nav [aria-current]{').replace('nav button.on .ic{','nav [aria-current] .pi{').replace('nav .ic{width:27px;height:27px;stroke-width:2.4}','nav .pi{width:28px;height:28px}').replace('.outil .ic{width:27px;height:27px}','.outil .pi{width:27px;height:27px}')
t=t.replace('.toast.on{','.toast.la{').replace('.pastille{','nav u{text-decoration:none;').replace('.bloc{margin-top:42px}\n','').replace('.bloc>h2{margin-bottom:14px;padding-left:2px}\n','')
t=t.replace('\n.rond{position:absolute','\n.cour .rond{position:absolute').replace('\n.libre{color:var(--craie)','\n.copain.libre{color:var(--craie)')
assert '.cour .rond{position' in t and '.copain.libre{color' in t
i=t.index('.b-jour{margin-top:16px')
propre=open(os.path.join(ICI,'propre.css'),encoding='utf8').read()
open(os.path.join(R,'tiens-bon/style.css'),'w',encoding='utf8').write(bleu(re.sub(r'\n{3,}','\n\n',t)+propre))
print(len(t),len(propre))
