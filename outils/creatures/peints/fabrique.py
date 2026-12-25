"""Un dessin peint -> des calques animables, sans rien redessiner (sauf yeux et bouche des expressions, aux couleurs du dessin).
   python3 fabrique.py        lit panda.png (déjà détouré), écrit ../../../pompes/persos/vif/panda-1.webp et ../../../pompes/peints.js
   Moteur : pompes/peint.js. Un nouveau perso = une fonction comme panda() et une ligne dans TOUS."""
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
import numpy as np,json,os
ICI=os.path.dirname(os.path.abspath(__file__));SITE=os.path.join(ICI,'../../../pompes')
def courbe(p,n=10):
    o=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return o+[p[-1]]
def disque(r):y,x=np.ogrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
def masque(T,p,fl=1.5):m=Image.new('L',T,0);ImageDraw.Draw(m).polygon(p,fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(fl)),float)/255
def fond(T,f):i=Image.new('RGBA',T,(0,0,0,0));f(ImageDraw.Draw(i));return i.filter(ImageFilter.GaussianBlur(1.2))
def calque(A,m,sous=None):
    a=A[...,3]/255*m;c=A[...,:3]
    if sous is None:o=np.dstack([c,a*255])
    else:
        s=np.asarray(sous,float);sa=s[...,3]/255;ta=a+sa*(1-a);o=np.dstack([(c*a[...,None]+s[...,:3]*(sa*(1-a))[...,None])/np.maximum(ta,1e-4)[...,None],ta*255])
    return Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA')

def panda():
    P=Image.open(ICI+'/panda.png').convert('RGBA');T=P.size;A=np.asarray(P).astype(float);W,H=T
    D=(53,56,48,255);N=(15,13,11,255);V=(160,200,80,255);BLANC=(255,252,234,255)
    menton=courbe([(200,668),(248,676),(300,702),(370,716),(450,716),(560,704),(660,685),(760,659),(850,632),(905,606),(950,578),(985,540),(1004,505),(1012,460)])
    mt=masque(T,menton+[(1012,330),(900,200),(900,20),(100,20),(100,640)])
    mb=masque(T,courbe([(905,604),(950,628),(1000,672),(1035,722),(1066,784)])+[(1296,784),(1296,200),(1025,200),(1012,460),(1004,505),(985,540),(950,578)])
    def cou(d):
        d.polygon(courbe([(222,700),(236,640),(330,570),(600,540),(850,560),(905,600),(930,640)])+[(700,700),(400,740)],fill=N);d.polygon(courbe([(250,700),(270,650),(345,596),(600,566),(840,586),(884,618),(900,650)])+[(700,720),(400,760)],fill=D)
    corps=calque(A,np.clip(1-mt-mb,0,1),fond(T,cou))
    def epaule(d):d.ellipse((880,600,1070,790),fill=N);d.ellipse((902,622,1048,768),fill=(44,42,46,255))
    # le coude : arrondi, pour qu'aucun accroc ne se voie quand le bras tourne
    a=np.asarray(calque(A,mb,fond(T,epaule))).astype(float);s=a[...,3]>128;f=nd.binary_opening(nd.binary_closing(np.pad(s,80),disque(46)),disque(24))[80:-80,80:-80];yy,xx=np.mgrid[0:H,0:W]
    k=np.where((yy>560)&((yy>690)|(xx<985)),f,s);m=np.asarray(Image.fromarray((k*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)),float);a[k&~s]=N;a[...,3]=np.where(yy>560,m,a[...,3]);bras=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
    tete=calque(A,mt)
    cache=np.asarray(corps).copy();q=masque(T,courbe([(872,644),(930,640),(985,682),(1030,735),(1064,792)])+[(1064,1000),(800,1000),(800,760)],3);cache[...,3]=(cache[...,3]*q).astype('uint8')
    BOITE=(318,288,922,560)
    def visage(yeux,bouche):
        t=tete.copy();d=ImageDraw.Draw(t);rond=lambda x,y,r,c:d.ellipse((x-r,y-r,x+r,y+r),fill=c);trait=lambda L,r,c:[rond(x,y,r,c) for x,y in L]
        if yeux:
            for (p,(x,y),r,sens) in(([(438,470),(502,430)],(462,452),1,1),([(742,367),(812,373)],(778,370),.9,-1)):
                (a,b),(e,f)=p;seg=lambda n,h:[(a+(e-a)*i/n,b+(f-b)*i/n+h*(1-(2*i/n-1)**2)) for i in range(n+1)]
                trait(seg(40,0),22,(53,55,50,255))
                if yeux=='rond':
                    for R,c in((50*r,(20,20,16,255)),(43*r,V),(27*r,(24,26,20,255))):d.ellipse((x-R,y-R*1.12,x+R,y+R*1.12),fill=c)
                    d.ellipse((x-24*r,y-32*r,x-4*r,y-10*r),fill=(255,253,240,255))
                if yeux=='clos':trait(seg(40,26),8.5,V)
                if yeux=='joie':trait([(u,v+8) for u,v in seg(40,-36)],9.5,V)
                if yeux=='serre':
                    g=30*r;pts=[(x-g*sens,y-g*.8),(x+g*.8*sens,y+2),(x-g*sens,y+g*.8)];trait([(pts[j][0]+(pts[j+1][0]-pts[j][0])*i/30,pts[j][1]+(pts[j+1][1]-pts[j][1])*i/30) for j in(0,1) for i in range(31)],8.5,V)
        if bouche:
            d.rectangle((562,449,752,530),fill=BLANC);n=(26,20,16,255);l=(214,104,96,255)
            if bouche=='o':d.ellipse((626,462,694,540),fill=n);d.ellipse((642,502,680,532),fill=l)
            if bouche=='rit':
                w=courbe([(584,478),(604,492),(632,494),(662,476),(690,484),(716,478),(732,456)],14);trait(w,7,n);g=courbe([(604,488),(618,522),(652,543),(690,526),(710,480)],14);d.polygon(g+w[14:70][::-1],fill=n)
                h=Image.new('L',T,0);ImageDraw.Draw(h).polygon(g+w[14:70][::-1],fill=255);z=Image.new('L',T,0);ImageDraw.Draw(z).ellipse((622,512,694,566),fill=255);t.paste(l,(0,0),Image.fromarray(np.minimum(np.asarray(h),np.asarray(z))).filter(ImageFilter.GaussianBlur(1)));d=ImageDraw.Draw(t);trait(g,5,n)
            if bouche=='serre':trait(courbe([(604,494),(630,484),(656,498),(682,484),(708,492)],16),7.5,n)
        z=np.asarray(t).copy();z[...,3]=np.asarray(tete)[...,3];r=Image.fromarray(z);g=Image.new('L',T,0);x0,y0,x1,y1=BOITE;ImageDraw.Draw(g).rectangle((x0+8,y0+8,x1-8,y1-8),fill=255);g=np.asarray(g.filter(ImageFilter.GaussianBlur(3)),float)/255;z=np.asarray(r).copy();z[...,3]=(z[...,3]*g).astype('uint8');return Image.fromarray(z)
    L=[('corps',corps,None),('tete',tete,None),('bras',bras,None),('cache',cache if isinstance(cache,Image.Image) else Image.fromarray(cache),None)]
    L+=[(n,visage(*v),BOITE) for n,v in dict(rond=('rond',None),oh=('rond','o'),clos=('clos',None),joie=('joie','rit'),effort=('serre','serre'),parle=(None,'rit')).items()]
    pts={'sol':1150,'haut':62,'mil':640,'cou':[570,700],'ep':[985,690],'main':[1080,580],'pied':[1040,1000],'prise':[600,150],'ventre':[760,880],'bouche':[655,560],'bord':[[60,1040],[190,1112],[400,1120],[610,1166],[900,1110],[1100,1092],[1210,990],[1218,880],[1165,600],[870,170],[740,62],[600,140],[290,155],[145,310],[185,600]]}
    return T,L,pts
TOUS={'panda-1':(panda,{'assis':1})}

import betes
for n in betes.BETES:TOUS[n]=((lambda n=n:betes.coupe(n)),{})

from concurrent.futures import ProcessPoolExecutor
def fait(nom):
    f,info=TOUS[nom];T,L,pts=f();ech=.37 if nom=='panda-1' else .36;HT=2048;cv=Image.new('RGBA',(1024,HT),(0,0,0,0));x=y=h=2;lay={};R=[]
    for n,i,b in L:
        b=b or i.getchannel('A').point(lambda v:255 if v>2 else 0).getbbox();b=(max(0,b[0]-6),max(0,b[1]-6),min(T[0],b[2]+6),min(T[1],b[3]+6));c=i.crop(b);w=round(c.width*ech);v=round(c.height*ech);R.append((n,b,c.resize((w,v),Image.LANCZOS)))
    if nom!='panda-1':R.sort(key=lambda r:-r[2].height)
    for n,b,c in R:
        w,v=c.size
        if x+w+2>1024:x=2;y+=h+4;h=0
        cv.paste(c,(x,y));lay[n]=[*b,x,y,w,v];x+=w+4;h=max(h,v)
    bas=512 if y+h<=512 else 1024;assert y+h<=1024,(nom,y+h);cv=cv.crop((0,0,1024,bas));lay={n:lay[n] for n,_,_ in L}
    cv.save(SITE+'/persos/vif/'+nom+'.webp',quality=90,alpha_quality=95,method=6);d={**info,**pts,**({'hT':bas} if bas>512 else {}),'c':lay};print(nom,bas,os.path.getsize(SITE+'/persos/vif/'+nom+'.webp')//1024,'Ko');return d
with ProcessPoolExecutor(4) as e:data=dict(zip(TOUS,e.map(fait,TOUS)))
data['panda-1']['debout']='panda-1d'
open(SITE+'/peints.js','w').write('/* Calques des créatures peintes, fabriqués par outils/creatures/peints/fabrique.py : ne pas modifier à la main. */\nwindow.PEINTS='+json.dumps(data,separators=(',',':'))+';\n')
