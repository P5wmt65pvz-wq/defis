from PIL import Image,ImageDraw,ImageFilter
import numpy as np,math
rng=np.random.default_rng(3); A=np.asarray
def ouvre(n): return Image.open(n+'.png').convert('RGBA')
def coul(m,x,y,r=5): return tuple(int(v) for v in np.median(A(m)[y-r:y+r,x-r:x+r,:3].reshape(-1,3),0))
def grain():
    n=Image.fromarray((rng.random((14,14))*255).astype('u1')).resize((768,768),Image.BICUBIC); f=rng.standard_normal((768,768))
    return 1+(A(n)/255-.5)*.12+f*.02
def peins(m,pts,c,bord=True):
    k=Image.new('L',(1536,1536)); ImageDraw.Draw(k).polygon([(x*2,y*2) for x,y in pts],fill=255); k=k.resize((768,768),Image.LANCZOS)
    a=A(k)/255.; d=A(k.filter(ImageFilter.GaussianBlur(4)))/255.; g=grain()-(np.clip(1-d,0,1)*.22*(a>0) if bord else 0)
    M=A(m).astype(float).copy(); C=np.array(c,float)[None,None]*g[...,None]
    M[...,:3]=M[...,:3]*(1-a[...,None])+np.clip(C,0,255)*a[...,None]; M[...,3]=np.maximum(M[...,3],a*255); return Image.fromarray(M.astype('u1'))
def rond(cx,cy,rx,ry=None,n=13,t=.2):
    ry=ry or rx; return [(cx+rx*math.cos(t+i*2*math.pi/n)*(1+.03*((i*7)%3-1)),cy+ry*math.sin(t+i*2*math.pi/n)) for i in range(n)]
def trait(m,pts,c,e=9):
    # trait taille au couteau : plus epais au milieu
    n=len(pts); h=[];b=[]
    for i,(x,y) in enumerate(pts):
        x0,y0=pts[max(0,i-1)];x1,y1=pts[min(n-1,i+1)]; L=math.hypot(x1-x0,y1-y0) or 1; nx,ny=-(y1-y0)/L,(x1-x0)/L; w=e*(.45+.55*math.sin(math.pi*i/(n-1)))
        h.append((x+nx*w,y+ny*w)); b.append((x-nx*w,y-ny*w))
    return peins(m,h+b[::-1],c,False)
def arc(cx,cy,r,haut=True,n=7,ouv=1.0):
    s=-1 if haut else 1
    return [(cx+r*math.sin(ouv*(-1+2*i/(n-1))),cy+s*r*.75*(math.cos(ouv*(-1+2*i/(n-1)))-.55)) for i in range(n)]
def efface(m,masque):
    M=A(m).copy(); M[...,3]=(M[...,3]*(1-A(masque)/255.)).astype('u1'); return Image.fromarray(M)
def garde(m,masque):
    M=A(m).copy(); M[...,3]=(M[...,3]*(A(masque)/255.)).astype('u1'); return Image.fromarray(M)
def msk(pts,flou=.8):
    k=Image.new('L',(768,768)); ImageDraw.Draw(k).polygon(pts,fill=255); return k.filter(ImageFilter.GaussianBlur(flou))
S={}
# --- grenouille
g=ouvre('grenouille'); vert=coul(g,300,340); fonce=(8,58,12); creme=coul(g,330,500)
B=msk(rond(537,367,172,171,24,.1)); M=A(garde(g,B)).copy(); q=M.astype(int); yy,xx=np.mgrid[0:768,0:768]; pas=((q[...,0]-q[...,1])<70)&(q[...,:3].max(2)>75)&(yy<330); M[pas,:3]=(16,56,20); S['bulle']=Image.fromarray(M)
sub=efface(g,msk(rond(537,367,190,188,26,.1)))
corps=[(395,215),(470,225),(556,196),(572,260),(560,350),(545,440),(505,530),(470,562),(420,590),(330,560),(340,300)]
sous=peins(Image.new('RGBA',(768,768)),corps,fonce,False)
ins=[(330,250),(400,226),(470,240),(545,212),(556,262),(545,345),(530,430),(492,520),(450,552),(400,570),(330,560)]
sous=peins(sous,ins,vert)
sous=peins(sous,[(250,520),(290,455),(370,425),(470,430),(505,465),(482,530),(440,562),(360,572),(270,575)],creme)
# le bas de l'oeil droit que la bulle cachait
S2=Image.alpha_composite(sous,sub)
S2=peins(S2,rond(482,182,64,62,15),fonce,False); S2=peins(S2,rond(482,182,55,53,14),coul(g,480,150)); S2=peins(S2,rond(452,192,29,31,11),fonce,False); S2=peins(S2,rond(462,184,9),(250,248,240),False)
S2=trait(S2,[(345,300),(380,316),(430,322),(480,316),(520,298)],fonce,7)
S['grenouille']=S2
f=S2
for cx,cy,rx,ry in((275,229,64,64),(482,182,58,56)):
    f=peins(f,rond(cx,cy,rx,ry,15),vert); f=trait(f,arc(cx+4,cy,46,False),fonce,8)
S['grenouille_f']=f
# --- teckel
t=ouvre('teckel'); b=(46,20,8); S['teckel']=t
f=peins(t,rond(239,243,43,46,13),coul(t,200,330)); f=trait(f,arc(239,246,36),b,8)
f=peins(f,[(82,200),(98,180),(125,176),(146,192),(140,212),(98,218)],coul(t,190,215)); f=trait(f,arc(116,200,24),b,7)
S['teckel_f']=f
# --- narval
n=ouvre('narval'); S['narval']=n; nuit=(8,14,52)
f=peins(n,rond(640,402,42,44,13),coul(n,560,375)); f=trait(f,arc(638,404,34),nuit,8); S['narval_f']=f
# --- vache : ce que cache la frange
v=ouvre('vache'); S['vache']=v; som=(74,10,14)
f=peins(v,[(178,392),(170,330),(196,262),(222,292),(252,248),(286,286),(318,244),(352,284),(388,246),(420,288),(456,246),(490,290),(524,254),(556,300),(590,330),(588,392),(520,402),(480,392),(280,392),(240,402)],som)
for cx,px in((302,310),(462,454)):
    f=peins(f,rond(cx,336,47,49,14),(252,240,214)); f=peins(f,rond(px,342,21,23,11),(40,14,16),False); f=peins(f,rond(px+7,333,7),(255,252,240),False)
S['vache_y']=f
# --- loutre
o=ouvre('loutre'); cail=[(352,447),(343,405),(356,352),(384,320),(445,316),(490,338),(504,402),(448,440),(376,462)]
S['caillou']=garde(o,msk(cail)); bl=(6,40,72); cr=coul(o,470,480)
c=efface(o,msk([(338,470),(334,400),(350,346),(380,312),(448,310),(498,334),(514,408),(450,456),(376,474)],.5)); d=peins(Image.new('RGBA',(768,768)),[(318,470),(330,392),(372,352),(432,372),(520,352),(530,430),(440,470),(372,480)],bl,False)
d=peins(d,[(322,470),(342,402),(376,370),(432,388),(515,370),(520,430),(440,470),(372,480)],cr)
c=Image.alpha_composite(d,c); S['loutre']=c
e=peins(c,rond(164,356,40,34,12),coul(o,170,300)); e=peins(e,rond(291,294,34,26,12),coul(o,200,290))
for x,y,r in((166,350,30),(290,290,26)): e=peins(e,rond(x,y,r+7),bl,False); e=peins(e,rond(x,y,r),(253,246,224)); e=peins(e,rond(x+4,y-2,r*.5),(10,20,46),False); e=peins(e,rond(x+8,y-7,r*.18),(255,255,250),False)
S['loutre_y']=e
# --- hamster
h=ouvre('hamster'); S['graine']=garde(h,msk([(632,560),(650,520),(700,504),(726,512),(722,545),(690,578),(650,580)])).crop((634,506,724,580))
from scipy import ndimage as nd; lb,_=nd.label(A(h)[...,3]>12); M=A(h).copy(); M[(lb!=lb[420,300])]=0; h=Image.fromarray(M); S['hamster']=h; p=(58,14,48)
f=peins(h,rond(322,309,52,49,14),coul(h,250,270)); f=peins(f,rond(484,302,50,48,14),coul(h,410,260))
for q in ([(290,282),(318,300),(350,312),(318,324),(288,342)],[(516,276),(488,294),(456,306),(488,318),(518,336)]): f=trait(f,q,p,8)
S['hamster_f']=f
# --- chouette
w=ouvre('chouette'); S['chouette']=w; vio=(36,14,58)
f=peins(w,rond(488,310,84,88,16),coul(w,300,250)); f=trait(f,arc(490,312,50,False),vio,9); f=trait(f,[(446,318),(440,328),(434,336)],vio,9); f=trait(f,[(534,318),(540,328),(546,336)],vio,9); S['chouette_f']=f
disque=garde(w,msk(rond(488,310,78,80,20),1)); e=w.copy(); t0=Image.new('RGBA',(768,768)); t0.paste(disque,(-190,0)); S['chouette_y']=Image.alpha_composite(e,t0)
# --- raton
r=ouvre('raton'); S['raton']=r; ble=coul(r,350,310)
f=peins(r,[(290,262),(300,222),(345,205),(380,228),(376,268),(335,298),(302,290)],coul(r,280,240)); f=trait(f,[(296,262),(318,276),(344,270),(372,240)],(232,220,190),6)
f=peins(f,[(135,330),(170,312),(215,318),(222,355),(190,375),(148,362)],coul(r,150,320)); f=trait(f,[(146,350),(168,362),(192,360),(212,342)],(232,220,190),6); S['raton_f']=f
for k,m in S.items(): m.save('p_'+k+'.png')
L=list(S); C=Image.new('RGB',(5*384,((len(L)+4)//5)*384),(150,160,170))
for i,k in enumerate(L):
    m=S[k]; m=m.resize((m.width//2,m.height//2),Image.LANCZOS); C.paste(m,((i%5)*384,(i//5)*384),m)
C.save('pieces.png'); print(L)

import os,base64,json
os.makedirs('web',exist_ok=True); R=640/768; out={}
for k,m in S.items():
    m=m.resize((round(m.width*R),round(m.height*R)),Image.LANCZOS); m.save('web/'+k+'.webp',quality=84,method=6,alpha_quality=90)
    out[k]='data:image/webp;base64,'+base64.b64encode(open('web/'+k+'.webp','rb').read()).decode()
json.dump(out,open('images.json','w')); print(sum(map(len,out.values()))//1024,'Ko')
