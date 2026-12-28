"""rig.py nom… : fabrique l'atlas (dessin sans bras, bras, paupières) et le squelette de chaque créature → atlas/<nom>.webp, rigs/<nom>.json, vue/r-<nom>.png"""
import sys,json,os,numpy as np,cv2
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from donnees import R
from donnees2 import R as R2; R.update(R2)
for d in('atlas','rigs','vue'): os.makedirs(d,exist_ok=True)
N=800; ENCRE=np.array([20,14,46],np.uint8)
def poly(p,n=N):
    m=np.zeros((n,n),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],1); return m.astype(bool)
def lisse(p,n=60):
    p=np.array(p,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; from scipy.interpolate import PchipInterpolator as I
    u=np.linspace(0,t[-1],n); return np.c_[I(t,p[:,0])(u),I(t,p[:,1])(u)]
def affine_bras(img,al,p,b=9):
    """recale le contour donné à la main sur le milieu du trait d'encre"""
    m=poly(p); d=nd.distance_transform_edt(m); e=nd.distance_transform_edt(~m); mk=np.zeros((N,N),np.int32); mk[d>b]=1; mk[e>b]=2; mk[(al<30)&(e>2)]=2
    lum=cv2.GaussianBlur(img[...,:3].astype(np.float32).mean(2),(0,0),1.2); g=np.dstack([np.clip(255-lum,0,255)]*3).astype('uint8')
    w=cv2.watershed(g,mk.copy()); return nd.binary_closing(w==1,iterations=2)|(d>b)
def repasse(rgb,a,ou,ep=6.5):
    """bord net et trait d'encre tout le long, là où le découpage a laissé un bord brut. ou : 0 à 1, où repasser"""
    m=a>110; g=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.6); s=g>.5; s=nd.binary_opening(s,iterations=3)|(m&nd.binary_opening(m,iterations=5))&s
    d=nd.distance_transform_edt(s)-.5; t=np.clip((ep-d)/1.6+.5,0,1)*(d>-.5)*ou; al=np.clip(d/1.4+.35,0,1)*255; al=np.where(s,al,0)
    i=nd.distance_transform_edt(a<200,return_distances=False,return_indices=True); c=rgb[i[0],i[1]].astype(np.float32); c=c*(1-t[...,None])+ENCRE*t[...,None]
    return (rgb*(1-ou[...,None])+c*ou[...,None]).clip(0,255).astype('uint8'),a*(1-ou)+al*ou
def fabrique(nom):
    r=R[nom]; im=np.asarray(Image.open(f'dessins/{nom}.webp').convert('RGBA')).copy(); al=im[...,3].astype(np.float32); rgb=im[...,:3].copy()
    for (x,y) in r.get('trous',[]):  # fond blanc enfermé entre deux traits
        t=rgb.astype(int); blanc=(t.min(2)>222)&(np.ptp(t,axis=2)<24)&(al>0); lab,n=nd.label(blanc); i=lab[y,x]
        if not i:
            c=lab[max(0,y-12):y+13,max(0,x-12):x+13]; c=c[c>0]; i=np.bincount(c).argmax() if c.size else 0
        if i:
            m=nd.binary_dilation(lab==i,iterations=1)
            if m.sum()<45000: al[m]=0; bo=nd.binary_dilation(m,iterations=3)&~m; al[bo]=np.minimum(al[bo],np.clip((255-rgb[bo].mean(1))*1.3,0,255)); print(nom,'trou',(x,y),int(m.sum()))
        else: print(nom,'pas de trou en',(x,y))
    for p in r.get('taches',[]):  # tache parasite du dessin : on repeint avec la peau autour
        m=nd.binary_dilation(poly(p),iterations=3); g=cv2.inpaint(rgb,m.astype(np.uint8),7,cv2.INPAINT_TELEA); g=cv2.GaussianBlur(g,(0,0),5); f=np.clip(nd.distance_transform_edt(m)/5.,0,1)[...,None]; rgb=(rgb*(1-f)+g*f).astype('uint8')
    lum=rgb.astype(np.float32).mean(2); bras={}; enleve=np.zeros((N,N),bool)
    for c in 'GD':
        m=affine_bras(np.dstack([rgb,al]),al,r['b'+c]); grand=nd.binary_dilation(m,iterations=8)&(lum<92)&(al>0); lay=m|grand
        lay=nd.binary_opening(lay,iterations=1)|m; f=np.clip(nd.distance_transform_edt(lay)/3.,0,1)
        # bord franc sur l'encre, fondu là où le bras se fond dans le corps
        bras[c]=(lay,f); enleve|=nd.binary_dilation(m,iterations=10)&((lum<110)|nd.binary_dilation(m,iterations=3))
    base=rgb.copy(); ab=al.copy(); der=r.get('der',[])
    corps=np.zeros((N,N),bool)
    for c in 'GD':
        fl=r.get('f'+c); lay=nd.binary_dilation(bras[c][0],iterations=2)
        if c in der: continue
        if fl is None: corps|=lay
        else:
            L=lisse(fl); cx=r['cou'][0]; fin=N if c=='G' else 0; corps|=lay&poly(list(map(tuple,L))+[(fin,fl[-1][1]),(fin,fl[0][1])])
    for p in r.get('plus',[]): corps|=poly(p)&(nd.binary_dilation(bras['G'][0]|bras['D'][0],iterations=2))
    zone=enleve&(al>0); garde=zone&corps; cx=r['cou'][0]; XX=np.arange(N)[None,:].repeat(N,0)
    for c in 'GD':
        fl=r.get('f'+c)
        if fl is None or c in der: continue
        L=lisse(fl); cote=(XX<cx-20) if c=='G' else (XX>cx+20); fin=cx if c=='G' else cx; pg=poly(list(map(tuple,L))+[(fin,fl[-1][1]),(fin,fl[0][1])])&cote
        vide=pg&(al<200); vide=nd.binary_opening(vide,iterations=1); vide|=nd.binary_dilation(vide,iterations=13)&pg&(lum<105); zone|=vide; garde|=vide
    inconnu=(zone|(al<250)|(lum<70)&nd.binary_dilation(zone,iterations=14)).astype(np.uint8)
    # remplissage doux depuis le corps seulement
    rem=cv2.inpaint(base,inconnu,9,cv2.INPAINT_TELEA)
    for pg,co in r.get('rempl',[]): rem[poly(pg)&zone]=co
    g2=cv2.GaussianBlur(rem,(0,0),r.get('net',7))
    # détails peints sous le bras (plaques, plis) : (points, épaisseur, couleur) ; épaisseur 0 = zone pleine
    if r.get('traits'):
        d2=g2.copy()
        for pts,e,co in r['traits']:
            q=(np.array(lisse(pts) if e else pts,float)*16).astype(np.int32).reshape(-1,1,2)
            if e: cv2.polylines(d2,[q],False,co,e,cv2.LINE_AA,4)
            else: cv2.fillPoly(d2,[q],co,cv2.LINE_AA,4)
        g2=d2
    base[garde]=g2[garde]; ab[zone&~corps]=0; ab[garde]=255
    ink=np.zeros((N,N),np.uint8); ep=r.get('trait',12)
    for c in 'GD':
        fl=r.get('f'+c)
        if fl is None or c in der: continue
        L=(lisse(fl)*16).astype(np.int32); cv2.polylines(ink,[L.reshape(-1,1,2)],False,255,ep,cv2.LINE_AA,4)
    ia=(ink/255.)*nd.binary_dilation(zone,iterations=3); base=(base*(1-ia[...,None])+ENCRE*ia[...,None]).astype('uint8'); ab=np.maximum(ab,ia*255)
    ab=np.where(zone&~corps&(ia<=0),0,ab)
    pres=nd.binary_dilation(bras['G'][0]|bras['D'][0],iterations=26); ok=nd.binary_dilation(nd.binary_opening(ab>60,iterations=5),iterations=6)|(ia>.2); ab[pres&~ok]=0
    lab,n=nd.label(ab>60); t=nd.sum(ab>60,lab,range(1,n+1)); ab[(lab>0)&(lab!=1+int(np.argmax(t)))]=0
    lab,n=nd.label(ab<=60); t=nd.sum(ab<=60,lab,range(1,n+1)); vt=[lab[y,x] for x,y in r.get('trous',[])]
    for i in range(1,n+1):
        if t[i-1]<700 and i not in vt and nd.binary_dilation(lab==i,iterations=4)[pres].any(): m=nd.binary_dilation(lab==i,iterations=2); base[m]=g2[m]; ab[m]=255
    for p in r.get('vide',[]): ab[poly(p)]=0
    ou=cv2.GaussianBlur((nd.binary_dilation(enleve,iterations=9)).astype(np.float32),(0,0),3.5); base,ab=repasse(base,ab,ou,r.get('ep',6.5))
    # ---- paupières : peau reconstituée + trait
    yeux=[]
    for k,p in enumerate(r['y']):
        m=nd.binary_dilation(poly(p),iterations=5); px,py=r['peau'][k]; ton=np.array(r['ton'][k],float) if r.get('ton') else np.median(rgb[py-5:py+6,px-5:px+6].reshape(-1,3),0); yy=np.linspace(1.05,.93,int(np.ptp(np.array(p)[:,1]))+30); q=np.zeros((N,N,3),np.float32); y00=int(np.array(p)[:,1].min())-15; q[y00:y00+len(yy)]=(ton[None,None]*yy[:,None,None]).clip(0,255); q=q.astype('uint8')
        x0,y0=np.array(p).min(0); x1,y1=np.array(p).max(0); x0,y0,x1,y1=[int(v) for v in(x0-12,y0-12,x1+12,y1+12)]; w,h=x1-x0,y1-y0; cx,cy=(x0+x1)/2,(y0+y1)/2; a=(w-24)/2; b=(h-24)/2
        f=np.clip(nd.distance_transform_edt(m)/4.,0,1); v={}
        for et in('clos','joie','effort'):
            S=4; t=Image.new('L',(w*S,h*S),0); d=ImageDraw.Draw(t); X=lambda u:(u-x0)*S; Y=lambda u:(u-y0)*S; e=max(7,a*.24)*S
            if et=='effort': s=1 if k==0 else -1; pts=[(cx-s*a*.72,cy-b*.42),(cx+s*a*.62,cy+b*.06),(cx-s*a*.72,cy+b*.5)]
            else: u=np.linspace(-1,1,25); pts=[(cx+a*.82*z,cy+b*(.12+.36*(1-z*z)) if et=='clos' else cy+b*(.38-.66*(1-z*z))) for z in u]
            P=[(X(i),Y(j)) for i,j in pts]; d.line(P,fill=255,width=int(e),joint='curve'); [d.ellipse([i-e/2,j-e/2,i+e/2,j+e/2],fill=255) for i,j in(P if et=='effort' else(P[0],P[-1]))]
            t=np.asarray(t.resize((w,h),Image.LANCZOS)).astype(np.float32)/255; c=q[y0:y1,x0:x1].astype(np.float32); c=c*(1-t[...,None])+ENCRE*t[...,None]; al2=np.maximum(f[y0:y1,x0:x1],t)*255
            v[et]=np.dstack([c,al2]).clip(0,255).astype('uint8')
        yeux.append(((x0,y0,w,h),v))
    # ---- atlas 1024×512
    E=512/N; A=Image.new('RGBA',(1024,512),(0,0,0,0))
    def fond(rgb,a):  # la couleur déborde sous le transparent : pas de liseré
        i=nd.distance_transform_edt(a<8,return_distances=False,return_indices=True); return np.dstack([rgb[i[0],i[1]],a]).astype('uint8')
    def pose(arr,x,y,w,h): t=Image.fromarray(arr,'RGBA'); pr=np.asarray(t).astype(np.float32); pm=np.dstack([pr[...,:3]*pr[...,3:]/255,pr[...,3]]); z=[np.asarray(Image.fromarray(pm[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)]; a=np.clip(z[3],0,255); c=np.stack(z[:3],2)/np.maximum(a,1)[...,None]*255; A.paste(Image.fromarray(np.dstack([c.clip(0,255),a]).astype('uint8'),'RGBA'),(x,y))
    pose(fond(base,ab),0,0,512,512); sx,sy,sh=516,4,0; J={}
    def place(arr,x0,y0,k):
        nonlocal sx,sy,sh
        h,w=arr.shape[:2]; ww,hh=max(1,round(w*k)),max(1,round(h*k))
        if sx+ww>1020: sx=516; sy+=sh+4; sh=0
        assert sy+hh<=510,(nom,'atlas plein'); pose(arr,sx,sy,ww,hh); q=[x0,y0,w,h,sx,sy,ww,hh]; sx+=ww+4; sh=max(sh,hh); return q
    for c in 'GD':
        lay,f=bras[c]; a=al*f*lay; ex,ey=r['ep'+c]; yy,xx=np.mgrid[0:N,0:N]; ray=r.get('ray',46); lo=np.clip((np.hypot(xx-ex,yy-ey)-ray)/16.,0,1) if c not in der else np.ones((N,N)); ra,a=repasse(rgb,a,lo.astype(np.float32),r.get('ep',6.5)); ys,xs=np.where(a>4); x0,x1,y0,y1=xs.min()-3,xs.max()+4,ys.min()-3,ys.max()+4; x0=max(0,x0);y0=max(0,y0); g=fond(ra,a)[y0:y1,x0:x1]; J['b'+c]=[int(v) for v in place(g,x0,y0,E)]
    J['y']=[{et:[int(z) for z in place(v[et],b[0],b[1],E)] for et in v} for b,v in yeux]
    A.save(f'atlas/{nom}.png'); A.save(f'atlas/{nom}.webp',quality=88,method=6,alpha_quality=92)
    # ---- maillage du corps et poids (harmoniques : doux entre les zones)
    P=5; n=N//P; ma=nd.binary_dilation(cv2.resize((ab>12).astype(np.uint8),(n,n),interpolation=cv2.INTER_AREA).astype(bool)|(nd.maximum_filter(ab,P)[P//2::P,P//2::P]>12),iterations=2)
    noms=['C','T','JG','JD','Q']; fixe=np.zeros((n,n),int)-1
    for i,k in enumerate(noms):
        z=r.get(k)
        if not z: continue
        for p in (z if k=='C' else [z]): m=poly(p)[P//2::P,P//2::P]; fixe[m&ma]=i
    idx=-np.ones((n,n),int); idx[ma]=np.arange(ma.sum()); q=ma.sum(); I,Jj,V=[],[],[]; B=np.zeros((q,5)); ys,xs=np.where(ma)
    for y,x in zip(ys,xs):
        o=idx[y,x]
        if fixe[y,x]>=0: I.append(o);Jj.append(o);V.append(1.);B[o,fixe[y,x]]=1;continue
        v=[(y+a,x+b) for a,b in((0,1),(0,-1),(1,0),(-1,0)) if 0<=y+a<n and 0<=x+b<n and ma[y+a,x+b]]
        I.append(o);Jj.append(o);V.append(max(1.,len(v))+1e-9)
        for a in v: I.append(o);Jj.append(idx[a]);V.append(-1.)
    M=coo_matrix((V,(I,Jj)),shape=(q,q)).tocsr(); W=np.stack([spsolve(M,B[:,i]) for i in range(5)],1).clip(0,1); W/=np.maximum(W.sum(1,keepdims=True),1e-6)
    F=np.zeros((n,n,5)); F[ys,xs]=W; pi=nd.distance_transform_edt(~ma,return_distances=False,return_indices=True); F=F[pi[0],pi[1]]
    G=32; k=N//G; plein=nd.maximum_filter(ab,3)>6; som={}; S=[];tri=[]
    def so(i,j):
        if (i,j) not in som: som[(i,j)]=len(S); x,y=min(i*G,N-1),min(j*G,N-1); w=F[min(n-1,y//P),min(n-1,x//P)]; S.append([i*G,j*G]+[int(round(v*100)) for v in w])
        return som[(i,j)]
    for j in range(k):
        for i in range(k):
            if plein[j*G:(j+1)*G,i*G:(i+1)*G].any(): a,b,c,d=so(i,j),so(i+1,j),so(i,j+1),so(i+1,j+1); tri+=[a,b,c,b,d,c] if (i+j)%2 else [a,b,d,a,d,c]
    ys2,xs2=np.where(al>40); J.update(v=[c for s in S for c in s],f=tri,b=[int(xs2.min()),int(ys2.min()),int(xs2.max()),int(ys2.max())],**{k:list(r[k]) for k in('epG','maG','epD','maD','haG','piG','haD','piD','cou')},qu=list(r['qu']) if r['qu'] else None,der=der,lG=r.get('limG',r['lim']),lD=r.get('limD',r['lim']))
    json.dump(J,open(f'rigs/{nom}.json','w'),separators=(',',':'))
    v=Image.new('RGB',(1024,512),(120,190,150)); v.paste(A,(0,0),A); v.save(f'vue/r-{nom}.png'); print(nom,'sommets',len(S),'triangles',len(tri)//3,'atlas',os.path.getsize(f'atlas/{nom}.webp')//1024,'Ko','json',os.path.getsize(f'rigs/{nom}.json')//1024,'Ko')
if __name__=='__main__':
    for n in sys.argv[1:] or R: fabrique(n)
