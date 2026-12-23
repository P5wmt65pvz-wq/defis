"""Les créatures à quatre pattes de planche-six.jpg -> calques animables (queue, corps, têtes, expressions). Le dessin n'est jamais refait : on coupe, on prolonge la couleur sous les coupes, et on ajoute seulement les yeux et bouches des expressions.
   Une créature = une fiche dans BETES. Coordonnées lues sur detoure/<nom>.png (dessin agrandi 3 fois). Moteur : pompes/betes.js."""
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
import numpy as np,cv2,os
ICI=os.path.dirname(os.path.abspath(__file__));H9=9999
def masque(T,p,fl=1.6):
    m=Image.new('L',T,0);ImageDraw.Draw(m).polygon([(x,y) for x,y in p],fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(fl)),float)/255
def prolonge(A,m,dessous,large=30):
    """garde les pixels de m ; dans la bande cachée par ce qui passe devant (dessous), continue la couleur voisine"""
    a=A[...,3]/255;moi=(m>.5)&(a>.5);bande=dessous&~moi&(nd.distance_transform_edt(~moi)<=large)&(a>.5)
    c=cv2.inpaint(A[...,:3].astype('uint8'),((~moi&(nd.distance_transform_edt(~moi)<=2*large+25))*255).astype('uint8'),7,cv2.INPAINT_TELEA).astype(float)
    # au-delà d'une trentaine de pixels, rien : personne ne le verra jamais
    al=np.where(bande,1.,a*m);al=np.where(moi,a,al);o=np.where((moi)[...,None],A[...,:3],c);return Image.fromarray(np.dstack([o,al*255]).clip(0,255).astype('uint8'),'RGBA')
def visages(T,tete,F):
    """les expressions d'une tête : yeux et bouche effacés dans la couleur autour, puis redessinés avec le trait du dessin"""
    base=np.asarray(tete);rgb=base[...,:3].copy();al=base[...,3];Y=F['yeux'];B=F['bouche'];enc=F['trait'];lum=F.get('oeil',enc);e=F.get('ep',9)
    x0=min([y[0]-y[2]*1.7 for y in Y]+[B[0]-B[2]*1.5]);x1=max([y[0]+y[2]*1.7 for y in Y]+[B[0]+B[2]*1.5]);y0=min(y[1]-y[3]*1.7 for y in Y);y1=B[1]+B[2]*1.45
    b=[max(0,int(x0)-14),max(0,int(y0)-14),min(T[0],int(x1)+14),min(T[1],int(y1)+14)]
    def efface(im,zones):
        m=np.zeros(im.shape[:2],'uint8')
        for z in zones:cv2.fillPoly(m,[np.array(z,'int32')],255)
        return cv2.inpaint(im,m,9,cv2.INPAINT_TELEA)
    ell=lambda x,y,a,c,h=-9999:[(x+a*np.cos(t),max(h,y+c*np.sin(t))) for t in np.linspace(0,6.283,40)]
    zy=[ell(y[0],y[1],y[2]+F.get('marge',8),y[3]+F.get('marge',8),F.get('sourcil',-9999)) for y in Y];zb=[F['zoneB']]
    def fait(yeux,bouche):
        im=rgb.copy()
        if yeux:
            if 'fond' in F: # yeux qui brillent ou sourcils collés : on repose la couleur unie de la fourrure
                g=Image.new('L',T,0);[ImageDraw.Draw(g).polygon(z,fill=255) for z in zy];g=np.asarray(g.filter(ImageFilter.GaussianBlur(2.2)),float)[...,None]/255;im=(im*(1-g)+np.array(F['fond'])*g).astype('uint8')
            else:im=efface(im,zy)
        if bouche:im=efface(im,zb)
        q=Image.fromarray(im).convert('RGBA').resize((T[0]*2,T[1]*2),Image.LANCZOS);d=ImageDraw.Draw(q);S=2
        rond=lambda x,y,r,c:d.ellipse(((x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S),fill=c)
        def trait(L,r,c):
            for (xa,ya),(xb,yb) in zip(L,L[1:]):
                n=max(2,int(np.hypot(xb-xa,yb-ya)));[rond(xa+(xb-xa)*i/n,ya+(yb-ya)*i/n,r,c) for i in range(n+1)]
        for k,y in enumerate(Y):
            if not yeux:break
            x,v,a,c=y[:4];a=a*1.06;h=max(12,c*.5);pen=y[4] if len(y)>4 else 0;arc=lambda s:[(x-a+2*a*i/24,v+pen*(i/12-1)+s*h*(1-(i/12-1)**2)) for i in range(25)]
            if yeux=='clos':trait([(p,q0-h*.3) for p,q0 in arc(1)],e*.62,lum)
            if yeux=='joie':trait([(p,q0+h*.5) for p,q0 in arc(-1.35)],e*.66,lum)
            if yeux=='serre':
                s=1 if k==0 else -1;g=min(a,c)*.86 if a>20 else a;trait([(x-g*s,v-g*.72),(x+g*.8*s,v+2),(x-g*s,v+g*.72)],e*.62,lum)
        x,v,w=B
        if bouche:
            n=enc;l=F.get('langue',(222,110,104,255))
            if bouche=='o':d.ellipse(((x-w*.3)*S,(v-w*.1)*S,(x+w*.3)*S,(v+w*.62)*S),fill=n);d.ellipse(((x-w*.18)*S,(v+w*.22)*S,(x+w*.18)*S,(v+w*.54)*S),fill=l)
            if bouche=='rit':
                haut=[(x-w*.7+w*1.4*i/30,v+w*.16*np.sin(np.pi*i/30*2+0)*(1 if i<15 else -1)) for i in range(31)];bas=[(x-w*.62+w*1.24*i/30,v+w*.78*(1-(i/15-1)**2)**.62) for i in range(31)]
                m=Image.new('L',q.size,0);P=[(a*S,b2*S) for a,b2 in haut+bas[::-1]];ImageDraw.Draw(m).polygon(P,fill=255);q.paste(n,(0,0),m);z=Image.new('L',q.size,0);ImageDraw.Draw(z).ellipse(((x-w*.36)*S,(v+w*.4)*S,(x+w*.36)*S,(v+w*1.0)*S),fill=255);q.paste(l,(0,0),Image.fromarray(np.minimum(np.asarray(m),np.asarray(z))));d=ImageDraw.Draw(q);trait(bas,e*.5,n);trait(haut,e*.5,n)
                if F.get('crocs'):
                    for s in(-1,1):d.polygon([((x+s*w*.42-9)*S,(v+4)*S),((x+s*w*.42+9)*S,(v+4)*S),((x+s*w*.42)*S,(v+26)*S)],fill=(250,240,225,255))
            if bouche=='serre':trait([(x-w*.55+w*1.1*i/40,v+w*.16+w*.09*np.sin(i/40*np.pi*4)) for i in range(41)],e*.55,n)
        q=np.asarray(q.resize(T,Image.LANCZOS)).copy();g=Image.new('L',T,0);ImageDraw.Draw(g).rectangle((b[0]+9,b[1]+9,b[2]-9,b[3]-9),fill=255);g=np.asarray(g.filter(ImageFilter.GaussianBlur(3)),float)/255;q[...,3]=(al*g).astype('uint8');return Image.fromarray(q,'RGBA')
    E=dict(clos=('clos',None),joie=('joie','rit'),effort=('serre','serre'),oh=(None,'o'),parle=(None,'rit'));return {n:(fait(*v),b) for n,v in E.items() if n not in F.get('sans',())}
N=(46,26,20,255)
# pattes : [gauche, droite, hanche, sol], dans l'ordre arrière proche, avant proche, arrière loin, avant loin
BETES={
 'panda-1d':dict(src='panda2',sous=[(430,140),(930,140),(930,630),(430,630)],pattes=[[75,290,600,835],[418,650,600,862],[345,408,715,800],[722,910,640,832]],mil=520,cou=[(655,470)],prise=[440,150],ventre=[330,560],
  queue=[(-9,150),(120,190),(152,236),(118,285),(88,340),(66,380),(-9,420)],qp=[112,300],
  tetes=[dict(p=[(436,-9),(438,130),(447,172),(468,206),(478,224),(455,290),(430,395),(446,472),(478,514),(520,557),(575,584),(650,608),(750,624),(850,618),(930,604),(H9,590),(H9,-9)],yeux=[(706,364,28,34),(942,358,24,31)],oeil=(240,232,214,255),bouche=(867,474,60),zoneB=[(768,455),(850,455),(850,474),(884,474),(884,455),(934,452),(934,508),(768,508)],trait=N,
   plis=[['oreille',560,165,528,40,120],['oreille',945,165,950,35,110]])]),
 'tortue-1':dict(src='tortue',sous=[(690,392),(775,398),(850,470),(950,520),(950,730),(680,730)],pattes=[[95,268,680,862],[468,655,690,903],[372,464,785,832],[785,945,715,858]],mil=520,cou=[(740,600)],prise=[620,440],ventre=[420,700],
  queue=[(-9,560),(90,596),(112,620),(135,646),(150,668),(136,690),(-9,700)],qp=[140,645],plis=[['fleur',460,400,460,30,420]],
  tetes=[dict(p=[(812,-9),(812,316),(843,336),(848,370),(806,392),(788,400),(748,450),(726,498),(712,548),(694,600),(694,650),(728,690),(790,702),(850,714),(920,716),(1010,706),(H9,690),(H9,-9)],yeux=[(863,537,36,15,-6),(1074,527,21,13,5)],marge=9,bouche=(972,612,62),zoneB=[(850,592),(1000,592),(1084,588),(1086,622),(1015,642),(850,630)],trait=(52,28,20,255),sans=('clos',),plis=[['pousse',930,398,930,268,110]])]),
 'fennec-1':dict(src='fennec',sous=[(425,480),(785,480),(785,650),(425,650)],assis=1,pattes=[],mil=590,cou=[(610,600)],prise=[620,215],ventre=[640,830],
  queue=[(-9,440),(262,455),(318,532),(354,600),(368,700),(372,728),(346,800),(345,860),(372,905),(330,960),(-9,960)],qp=[345,840],plis=[['brille',690,712,690,600,115]],
  tetes=[dict(p=[(-9,-9),(H9,-9),(H9,470),(906,480),(890,532),(832,588),(792,608),(740,618),(640,624),(540,620),(440,609),(375,581),(340,559),(316,522),(312,470),(250,432),(-9,420)],yeux=[(563,461,34,36),(775,454,25,34)],bouche=(709,531,46),zoneB=[(644,520),(700,520),(700,531),(719,531),(719,520),(752,520),(752,554),(644,554)],trait=(70,36,26,255),plis=[['oreille',395,350,195,40,190],['oreille',845,330,955,30,150]])]),
 'cerbere-1':dict(src='cerbere',sous=[(236,585),(400,520),(990,520),(990,660),(236,660)],pattes=[[170,318,750,940],[500,665,760,965],[378,492,810,912],[752,900,780,940]],mil=560,cou=[(1000,560),(420,590),(760,560)],prise=[470,560],ventre=[420,700],
  queue=[(-9,250),(180,250),(236,520),(240,562),(214,590),(200,612),(190,625),(-9,625)],qp=[205,592],flammeQ=[110,520,100,285],
  tetes=[dict(des=265,p=[(919,-9),(919,216),(924,262),(930,302),(936,360),(929,425),(955,470),(945,510),(906,565),(890,578),(940,599),(1000,613),(1060,617),(1130,596),(H9,560),(H9,-9)],yeux=[(1000,441,32,35),(1112,447,13,24)],oeil=(255,160,60,255),fond=(74,71,73),marge=9,crocs=0,bouche=(1098,538,34),zoneB=[(1022,526),(1094,526),(1094,538),(1115,538),(1115,530),(1130,536),(1126,562),(1026,562)],trait=(24,16,18,255),plis=[['flamme',1050,360,1000,160,110]]),
   dict(des=265,p=[(225,-9),(225,240),(250,400),(230,500),(234,552),(284,612),(365,642),(402,630),(470,618),(540,588),(583,541),(570,505),(545,470),(537,440),(558,405),(572,365),(563,310),(546,255),(528,205),(520,-9)],yeux=[(297,472,21,27),(443,466,37,33)],oeil=(255,160,60,255),fond=(74,71,73),marge=9,crocs=1,bouche=(341,553,52),zoneB=[(288,550),(328,546),(328,554),(352,554),(352,546),(426,540),(426,604),(288,604)],trait=(24,16,18,255),plis=[['flamme',375,375,420,125,150]]),
   dict(p=[(520,-9),(528,205),(546,255),(563,310),(572,365),(558,405),(537,440),(545,470),(570,505),(583,541),(612,574),(690,602),(780,612),(850,602),(890,578),(906,565),(945,510),(955,470),(929,425),(936,360),(930,302),(924,262),(919,216),(919,-9)],yeux=[(705,414,40,32),(874,409,24,34)],oeil=(255,160,60,255),fond=(74,71,73),marge=9,crocs=1,bouche=(827,490,58),zoneB=[(728,478),(817,478),(817,491),(839,491),(839,478),(896,474),(896,534),(728,534)],trait=(24,16,18,255),plis=[['flamme',770,300,690,25,230]])]),
 'mouton-1':dict(src='mouton',large=150,lisse=[(405,415),(560,405),(560,500),(405,500)],sous=[(425,108),(478,116),(540,132),(620,150),(1000,260),(1000,620),(380,620),(370,330)],pattes=[[200,314,705,860],[536,652,752,888],[400,496,755,838],[755,860,730,862]],mil=530,cou=[(740,480)],prise=[430,130],ventre=[380,600],
  queue=[(-9,260),(120,270),(150,300),(132,340),(146,395),(104,440),(92,475),(-9,490)],qp=[128,375],
  tetes=[dict(p=[(455,-9),(450,112),(466,205),(520,240),(530,282),(380,340),(376,400),(420,442),(500,448),(556,424),(590,428),(604,530),(668,566),(686,606),(800,614),(905,600),(988,551),(H9,540),(H9,-9)],yeux=[(725,433,24,27),(917,427,17,23)],marge=5,sourcil=414,fond=(254,230,199),bouche=(858,514,44),zoneB=[(806,508),(848,508),(848,515),(870,515),(870,506),(894,512),(892,546),(806,546)],trait=(46,28,26,255),plis=[['oreille',560,365,390,385,90],['oreille',995,345,1115,345,80]])]),
 'chat-1':dict(src='chat',sous=[(390,416),(830,416),(830,545),(390,545)],pattes=[[140,272,670,832],[455,600,680,855],[332,446,705,803],[668,800,690,830]],mil=480,cou=[(620,460)],prise=[420,430],ventre=[320,600],
  queue=[(-9,200),(170,220),(200,400),(238,438),(205,470),(184,500),(170,520),(-9,520)],qp=[212,474],
  tetes=[dict(p=[(394,-9),(394,215),(387,300),(387,396),(411,441),(450,471),(520,497),(600,515),(680,527),(760,529),(830,513),(905,489),(950,472),(H9,472),(H9,-9)],yeux=[(650,333,33,39),(845,325,26,37)],bouche=(775,404,52),zoneB=[(704,394),(764,394),(764,405),(787,405),(787,394),(828,394),(828,434),(704,434)],trait=(58,86,112,255),langue=(150,190,220,255),plis=[['oreille',525,185,482,40,110],['oreille',855,165,880,35,90]])]),
}
# La patte avant proche, à part : quand la créature s'accroche, elle se lève à côté de l'autre et se pose sur le bord. p = son contour, ventre = la ligne du ventre derrière elle, comble = les deux colonnes entre lesquelles on prolonge la couleur du ventre.
MAIN={
 'panda-1d':dict(p=[(402,600),(640,600),(634,700),(636,770),(676,800),(672,850),(640,874),(480,874),(446,830),(424,760),(408,700)],ventre=[(398,726),(520,744),(640,728)]),
 'tortue-1':dict(p=[(468,700),(520,682),(590,682),(640,712),(652,780),(662,850),(655,892),(560,914),(480,900),(462,850),(462,780)],ventre=[(455,818),(560,818),(662,792)],comble=(436,676)),
 'mouton-1':dict(p=[(520,742),(662,742),(660,800),(668,872),(640,900),(560,900),(540,830)],ventre=None),
 'chat-1':dict(p=[(440,640),(596,650),(594,770),(618,810),(610,850),(560,868),(480,864),(458,790)],ventre=[(440,712),(520,738),(604,736)],comble=(418,618)),
 'cerbere-1':dict(p=[(484,740),(650,740),(664,850),(684,900),(676,950),(620,976),(530,974),(502,930),(500,820)],ventre=[(470,828),(570,842),(676,838)]),
}
def main(nom,T,corps):
    """(le corps sans sa patte avant proche, la patte seule)"""
    F=MAIN[nom];A=np.asarray(corps).astype(float);m=masque(T,F['p'],1.2);y=np.arange(T[1])[:,None];h=min(q[1] for q in F['p']);patte=A.copy();patte[...,3]*=m*np.clip((y-h)/34,0,1)
    v=F['ventre'];sans=A.copy();large=nd.maximum_filter(m,9)
    if v is None:sans[...,3]*=1-large*(y>770)
    else:
        c=np.polyfit(*zip(*v),2);yb=np.polyval(c,np.arange(T[0]))[None,:]
        if F.get('comble'):
            g,e=F['comble'];cg,ce=[nd.gaussian_filter1d(A[:,k-6:k+7,:3].mean(1),5,axis=0)[:,None,:] for k in(g,e)];u=np.clip((np.arange(T[0])-g)/(e-g),0,1)[None,:,None];plein=np.clip(nd.gaussian_filter((large>.3)&(y>h+10),5)*1.6,0,1)[...,None];sans[...,:3]=A[...,:3]*(1-plein)+(cg*(1-u)+ce*u)*plein
        zone=(large>.3)&(y<yb);sans[...,3]=np.where(zone&(A[...,3]>128),255,sans[...,3]);sans[...,3]*=1-large*np.clip(y-yb,0,1)
        im=Image.fromarray(sans.clip(0,255).astype('uint8'),'RGBA');d=ImageDraw.Draw(im);t=tuple(BETES[nom]['tetes'][0]['trait'][:3])+(255,)
        for x in np.arange(v[0][0]+6,v[-1][0]-6,1.5):
            q=np.polyval(c,x);d.ellipse((x-5.5,q-5.5,x+5.5,q+5.5),fill=t)
        sans=np.asarray(im)
    f=lambda z:Image.fromarray(np.asarray(z).clip(0,255).astype('uint8'),'RGBA');return f(sans),f(patte)
# Le tour en volume (voir betes.js) : chaque ligne du dessin est lue comme le bord d'une boule. [y, gauche, milieu, droite] = où passe le milieu du visage ou du poitrail sur le dessin de trois quarts ;
# de face, ce milieu vient au centre et les deux bords gardent leur place. Têtes : bords mesurés sur le dessin. ox = place de face (cerbère), tourne = part du tour (les têtes de côté regardent dehors), bord = bords donnés à la main quand les oreilles ou les moustaches dépassent.
TOUR={
 'panda-1d':dict(corps=[[0,28,720,1080,300],[590,28,720,1080,300],[680,28,700,1130,340],[900,28,700,1130,340]],tetes=[dict(m=[(40,790),(225,802),(422,846),(610,825)])]),
 'tortue-1':dict(corps=[[0,85,460,808,362],[330,85,460,808,362],[420,65,560,900,372],[500,62,735,1110,372],[690,66,750,1110,372],[760,70,735,1150,400],[920,70,735,1150,400]],tetes=[dict(m=[(253,929),(390,935),(535,985),(557,1000),(700,985)])]),
 'fennec-1':dict(corps=[[500,360,630,815,225],[700,350,668,822,235],[960,345,650,828,240]],tetes=[dict(m=[(20,600),(190,638),(320,668),(492,704),(620,690)],bord=[(11,160,1000),(250,215,970),(380,320,895),(520,320,892),(633,400,830)])]),
 'cerbere-1':dict(corps=[[500,165,740,1120,330],[660,165,740,1120,330],[740,165,720,1110,350],[960,165,720,1110,350]],tetes=[dict(m=[(200,1020),(600,1060)],ox=240,tourne=.2),dict(m=[(150,400),(650,360)],ox=-240,tourne=.2),dict(m=[(60,725),(300,775),(445,802),(600,795)])]),
 'mouton-1':dict(corps=[[100,75,700,1160,385],[540,70,740,1160,385],[680,75,720,1110,390],[900,120,700,1080,360]],tetes=[dict(m=[(20,740),(90,770),(330,808),(480,850),(615,828)],bord=[(2,450,1005),(300,505,1010),(623,540,1010)])]),
 'chat-1':dict(corps=[[400,125,620,960,275],[540,125,620,960,275],[640,125,600,960,295],[870,125,600,960,295]],tetes=[dict(m=[(30,690),(100,715),(250,755),(366,772),(530,735)],bord=[(20,425,905),(200,396,915),(450,400,925),(538,440,890)])]),
}
def tour(nom,F,L):
    t=TOUR[nom];r={'corps':[*t['corps']]};pat=F['pattes']
    if pat: # les deux pattes avant se retrouvent de part et d'autre du milieu
        a,b=[(pat[i][0]+pat[i][1])/2 for i in(1,3)]
        for q in r['corps']:
            c,h=(q[1]+q[3])/2,(q[3]-q[1])/2;u,v=(a-c)/h,(b-c)/h;p=lambda s,x:(x-s)/(1-x*s);lo,hi=u,v
            for _ in range(40):
                m=(lo+hi)/2
                if p(m,u)+p(m,v)>0:lo=m
                else:hi=m
            if q[0]>=680 or nom=='chat-1' and q[0]>600:q[2]=round(c+h*m)
    ims={n:im for n,im,_ in L}
    for j,d in enumerate(t['tetes']):
        A=np.asarray(ims['tete%d'%j])[...,3]>128;ys=np.flatnonzero(A.any(1));y0,y1=ys[0],ys[-1];g=np.array([np.flatnonzero(A[y])[0] if A[y].any() else np.nan for y in range(y0,y1+1)],float);e=np.array([np.flatnonzero(A[y])[-1] if A[y].any() else np.nan for y in range(y0,y1+1)],float)
        for v in(g,e):
            k=np.isnan(v);v[k]=np.interp(np.flatnonzero(k),np.flatnonzero(~k),v[~k])
        g=nd.gaussian_filter1d(nd.minimum_filter1d(g,31),16);e=nd.gaussian_filter1d(nd.maximum_filter1d(e,31),16);R=[]
        for y in np.linspace(y0,y1,13).round().astype(int):
            a,b=[np.interp(y,[k[0] for k in d['bord']],[k[i] for k in d['bord']]) for i in(1,2)] if 'bord' in d else (g[y-y0],e[y-y0]);m=np.interp(y,*zip(*d['m']));R.append([int(y),round(a),round(min(b-.12*(b-a),max(a+.12*(b-a),m))),round(b),round((b-a)/2)])
        r['tete%d'%j]=R
        for n in('ox','tourne'):
            if n in d:r.setdefault(n,{})[str(j)]=d[n]
    return r
def coupe(nom):
    F=BETES[nom];P=Image.open(ICI+'/detoure/'+F['src']+'.png').convert('RGBA');T=P.size;A=np.asarray(P).astype(float);tetes=F['tetes'];ms=[masque(T,t['p']) for t in tetes];L=[];vide=np.zeros(ms[0].shape,bool)
    u=Image.new('L',T,0);[ImageDraw.Draw(u).polygon(t['p'],fill=255) for t in tetes];u=nd.binary_closing(np.pad(np.asarray(u)>0,9),iterations=4)[9:-9,9:-9] # les têtes ensemble, sans fente entre elles
    devant=np.asarray(Image.fromarray((u*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)),float)/255
    mq=masque(T,F['queue'])*(1-devant);corps=np.clip(1-devant-mq,0,1);l,n=nd.label((corps*A[...,3])>8);corps=corps*(l==1+int(np.argmax(nd.sum(np.ones_like(l),l,range(1,n+1)))))
    L.append(('queue',prolonge(A,mq,(corps>.5)|(devant>.5),26),None));li=masque(T,F['lisse'],2)>.5 if 'lisse' in F else vide # une ombre portée par la tête sur le corps : effacée, sinon elle reste là quand la tête bouge
    L.append(('corps',prolonge(A,np.where(li,0,corps),(devant>.5)&(masque(T,F['sous'],1)>.5)|li,F.get('large',60)),None))
    for j,(t,m) in enumerate(zip(tetes,ms)):
        over=vide.copy()
        for m2 in ms[j+1:]:over|=m2>.5
        mj=m*(1-over) if len(ms)>1 else m;H=np.arange(T[1])[:,None]>t.get('des',0);im=prolonge(A,mj,over&H,24) if over.any() else Image.fromarray(np.dstack([A[...,:3],A[...,3]*mj]).clip(0,255).astype('uint8'),'RGBA');L.append(('tete%d'%j,im,None));L+=[('%s%d'%(n,j),*v) for n,v in visages(T,im,t).items()]
    # les poussières du détourage (quelques pixels isolés) s'en vont
    for i,(n,im,b) in enumerate(L):
        if b is None:
            z=np.asarray(im).copy();l,k=nd.label(z[...,3]>6);t=nd.sum(np.ones_like(l),l,range(1,k+1));z[...,3]=np.where(np.isin(l,1+np.flatnonzero(t>max(260,.004*t.max()))),z[...,3],0);L[i]=(n,Image.fromarray(z,'RGBA'),b)
    if nom in MAIN: # même cadre pour les deux corps : on passe de l'un à l'autre sans que rien bouge
        i=[n for n,_,_ in L].index('corps');c=L[i][1];bo=c.point(lambda v:255 if v>2 else 0).getchannel('A').getbbox();sans,patte=main(nom,T,c);L[i:i+1]=[('corps',c,bo),('corpsA',sans,bo),('patte',patte,None)]
    h=cv2.convexHull(np.argwhere(A[...,3]>128)[:,::-1].astype('int32'))[:,0];h=h[::max(1,len(h)//18)].tolist();ys=np.argwhere(A[...,3]>128);y0=int(ys[:,0].min());y1=int(ys[:,0].max());x0=int(ys[:,1].min());x1=int(ys[:,1].max())
    d=dict(q4=1,sol=y1-4,haut=y0,mil=F['mil'],lar=x1-x0,g=x0,d=x1,cou=[list(c) for c in F['cou']],prise=F['prise'],ventre=F['ventre'],qp=F['qp'],pattes=F['pattes'],plis=F.get('plis',[]),plisT=[t.get('plis',[]) for t in tetes],bord=h)
    d['tour']=tour(nom,F,L)
    if 'flammeQ' in F:d['flammeQ']=F['flammeQ']
    if F.get('assis'):d['assis']=1
    return T,L,d
