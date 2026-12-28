"""Les petits éclats que chaque créature sème (étoile, pétale, éclair, cristal, flamme, feuille) : découpés dans les dessins de monsieur, jamais redessinés.
   python3 eclats.py  ->  pompes/persos/vif/eclats.webp (six cases de 64 px, dans l'ordre d'ECLATS)"""
import os
from PIL import Image,ImageDraw,ImageFilter,ImageChops
D=os.path.dirname(os.path.abspath(__file__));V=os.path.join(D,'../../../pompes/persos/vif/eclats.webp')
ECLATS=[('detoure/fennec.png',[(259,641),(271,661),(293,663),(283,680),(290,700),(271,693),(257,707),(250,690),(233,676),(249,664)]),
 ('detoure/tortue.png',[(463,158),(425,178),(390,212),(366,252),(357,290),(365,332),(392,362),(430,382),(470,386),(515,374),(550,346),(569,310),(573,275),(560,235),(530,194),(497,170)]),
 ('detoure/mouton.png',[(483,14),(505,62),(537,126),(590,94),(622,135),(612,190),(588,236),(553,172),(506,206),(482,142),(470,70)]),
 ('detoure/chat.png',[(696,536),(712,536),(724,545),(746,592),(714,641),(703,641),(671,588),(686,547)]),
 ('detoure/cerbere.png',[(108,278),(122,282),(126,325),(150,350),(168,382),(196,378),(200,470),(180,524),(140,530),(60,530),(18,490),(22,398),(60,398),(52,350),(80,316)]),
 ('panda.png',[(1112,405),(1150,376),(1192,372),(1238,402),(1202,432),(1152,437)])]
o=Image.new('RGBA',(384,64),(0,0,0,0))
for i,(f,p) in enumerate(ECLATS):
    im=Image.open(os.path.join(D,f)).convert('RGBA');m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon(p,fill=255);m=m.filter(ImageFilter.GaussianBlur(1));im.putalpha(ImageChops.multiply(im.getchannel('A'),m))
    if 'cerbere' in f: # la flamme s'éteint vers le bas, là où commence la queue
        import numpy as np;q=np.asarray(im).copy();h=np.arange(im.height)[:,None];q[...,3]=(q[...,3]*np.clip((524-h)/52,0,1)).astype('uint8');im=Image.fromarray(q,'RGBA')
    x,y=zip(*p);im=im.crop((min(x)-3,min(y)-3,max(x)+4,max(y)+4));s=60/max(im.size);im=im.convert('RGBa').resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).convert('RGBA');o.paste(im,(i*64+32-im.width//2,32-im.height//2))
o.save(V,quality=92,method=6);print(os.path.getsize(V),'octets')
