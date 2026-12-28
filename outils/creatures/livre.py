"""livre.py : met les atlas et les squelettes prêts dans le site"""
import json,glob,os,shutil
S='../../pompes/'; d={}
for f in sorted(glob.glob('rigs/*.json')):
    n=os.path.basename(f)[:-5]; d[n]=json.load(open(f)); shutil.copy(f'atlas/{n}.webp',S+f'persos/vif/{n}.webp')
open(S+'pantins.js','w').write('/* Squelettes des créatures, fabriqués par outils/creatures : ne pas modifier à la main. */\nwindow.PANTINS='+json.dumps(d,separators=(',',':'))+';\n'); print(len(d),'créatures',os.path.getsize(S+'pantins.js')//1024,'Ko')
