# Repeint une planche façon papier découpé et aquarelle (style voulu par monsieur le 23/12).
# pip install opencv-python-headless scipy ; python3 peindre.py bande-4.jpg sortie.png
import cv2,numpy as np,sys
from scipy import ndimage as nd
rng=np.random.default_rng(7)
def bruit(h,w,s):
    n=cv2.GaussianBlur(rng.standard_normal((h,w)).astype('f4'),(0,0),s); return n/n.std()
def nettoie(im,a):
    im=im.copy(); fond=np.median(im[:12].reshape(-1,3),0)
    if a:
        for x0,y0,x1,y1,ex,ey,t in [(170,665,505,730,480,712,17),(925,672,1365,725,960,692,17),(180,1385,605,1450,230,1415,17),(925,1400,1375,1455,950,1420,9)]:
            r=im[y0:y1,x0:x1]; o=im[ey-3:ey+4,ex-3:ex+4].reshape(-1,3).mean(0)
            p=np.linalg.norm(r.astype(float)-o,axis=2)<t
            p=cv2.dilate(cv2.morphologyEx(p.astype('u1'),cv2.MORPH_OPEN,np.ones((5,5),'u1')),np.ones((5,5),'u1'))>0
            r[p&(np.linalg.norm(r.astype(float)-o,axis=2)<t*1.7)]=fond
        B=[(545,238,668,360)]
    else: B=[(268,995,365,1052),(120,1235,225,1295),(580,1220,680,1280),(900,1160,1020,1212),(1030,1292,1115,1335),(1436,1005,1500,1125),(945,1318,1000,1355)]
    m=np.zeros(im.shape[:2],'u1'); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    for x0,y0,x1,y1 in B: m[y0:y1,x0:x1]=((hsv[y0:y1,x0:x1,1]<120)&(hsv[y0:y1,x0:x1,2]>95))|((hsv[y0:y1,x0:x1,0]>80)&(hsv[y0:y1,x0:x1,0]<112)&(hsv[y0:y1,x0:x1,2]>150))
    return cv2.inpaint(im,cv2.dilate(m,np.ones((9,9),'u1')),7,cv2.INPAINT_TELEA)
def peindre(src,k=15,eps=3.6,mini=70):
    im=cv2.imread(src); im=nettoie(im,'bande-4' in src)
    if 'bande-4' in src:
        f0=np.median(im[:12].reshape(-1,3),0).astype('u1'); n2=np.zeros_like(im)+f0; n2[:728]=im[:728]; n2[768:1532]=im[728:1492]; im=n2
    h,w=im.shape[:2]
    fond=np.median(im[:12].reshape(-1,3),0)
    g=cv2.pyrMeanShiftFiltering(im,9,26)
    lab=cv2.cvtColor(g,cv2.COLOR_BGR2LAB).astype('f4')
    fl=cv2.cvtColor(np.uint8([[fond]]),cv2.COLOR_BGR2LAB)[0,0].astype('f4')
    out=np.zeros((h,w,3),'f4')+np.array([63,72,74],'f4')
    enc=np.full((h,w),0,'u1')
    for qy in(0,1):
      for qx in(0,1):
        s=np.s_[qy*768:(qy+1)*768,qx*768:(qx+1)*768]
        L=lab[s]; masque=(np.linalg.norm(L-fl,axis=2)>16).astype('u1')
        masque=cv2.morphologyEx(masque,cv2.MORPH_OPEN,np.ones((3,3),'u1'))
        # corps = composantes assez grandes, trous bouches ; ombre au sol retiree
        n,lb,st,_=cv2.connectedComponentsWithStats(masque)
        corps=np.zeros_like(masque)
        for i in range(1,n):
            if st[i,4]>150: corps|=(lb==i).astype('u1')
        g0=1+int(np.argmax(st[1:,4])) ; corps=(lb==g0).astype('u1')
        if 'bande-3' in src and qx==1 and qy==0:
            for i in range(1,n):
                if st[i,4]>1500 and st[i,1]>380: corps|=(lb==i).astype('u1')   # les graines
        corps=cv2.morphologyEx(corps,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
        corps=nd.binary_fill_holes(corps).astype('u1')
        px=L[corps>0]
        _,et,ce=cv2.kmeans(px,k,None,(3,40,.5),3,cv2.KMEANS_PP_CENTERS)
        carte=np.full(corps.shape,-1,int); carte[corps>0]=et[:,0]
        # couches peintes de la plus grande a la plus petite, bords coupes au couteau
        ordre=np.argsort(-np.bincount(et[:,0],minlength=k))
        toile=out[s].copy()
        sil,_=cv2.findContours(corps,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        sombre=int(np.argmin(ce[:,0])); coul=cv2.cvtColor(np.uint8([ce]),cv2.COLOR_LAB2BGR)[0].astype('f4')
        S=np.zeros_like(corps)
        for c in sil: cv2.fillPoly(S,[cv2.approxPolyDP(c,eps*1.3,True)],1)
        toile[S>0]=coul[sombre]
        aires=[]
        for j in range(k):
            m=cv2.medianBlur((carte==j).astype('u1'),5)
            cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
            if hi is None: continue
            for a,c in enumerate(cs):
                if hi[0][a][3]>=0: continue
                ar=cv2.contourArea(c)
                if ar<mini: continue
                P=[cv2.approxPolyDP(c,min(eps,.012*cv2.arcLength(c,True)),True)]
                b=hi[0][a][2]
                while b>=0:
                    if cv2.contourArea(cs[b])>mini: P.append(cv2.approxPolyDP(cs[b],eps,True))
                    b=hi[0][b][0]
                aires.append((ar,j,P))
        aires.sort(key=lambda t:-t[0])
        for ar,j,P in aires:
            m=np.zeros_like(corps); cv2.fillPoly(m,P,1); m&=S
            if j!=sombre: m=cv2.dilate(m,np.ones((2,2),'u1'))
            c=coul[j].copy()
            d=cv2.distanceTransform(m,cv2.DIST_L2,3)
            lum=c.mean()
            v=1+ .045*bruit(768,768,34)+.02*bruit(768,768,6)
            bord=np.exp(-d/3.2)*(.16 if lum>70 else 0)        # le pigment s'accumule au bord du lavis
            t=c[None,None]*(v-bord)[...,None]
            toile[m>0]=t[m>0]
        # trait qui change de teinte et d'epaisseur
        o=cv2.dilate(S,np.ones((3,3),'u1'))
        dd=cv2.distanceTransform(S,cv2.DIST_L2,5); ep=8.5+2.4*bruit(768,768,22)
        tr=(S>0)&(dd<ep)
        base=coul[sombre]*.75; teinte=np.clip(.3+.3*bruit(768,768,40),0,.7)[...,None]
        vif=coul[[j for j in ordre if j!=sombre][0]]*.36
        toile[tr]=(base*(1-teinte)+vif*teinte)[tr]
        out[s]=toile
    hs=cv2.cvtColor(np.clip(out*1.06,0,255).astype('u1'),cv2.COLOR_BGR2HSV).astype('f4'); hs[...,1]=np.clip(hs[...,1]*1.1,0,255); fnd=np.linalg.norm(out-np.array([63,72,74]),axis=2)<1; o2=cv2.cvtColor(hs.astype('u1'),cv2.COLOR_HSV2BGR).astype('f4'); o2[fnd]=out[fnd]; out=o2
    grain=1+.018*bruit(h,w,.9)+.012*bruit(h,w,2.5)
    out=np.clip(out*grain[...,None],0,255).astype('u1')
    # adoucit juste l'escalier
    return cv2.GaussianBlur(out,(0,0),.9)
cv2.imwrite(sys.argv[2],peindre(sys.argv[1]))
