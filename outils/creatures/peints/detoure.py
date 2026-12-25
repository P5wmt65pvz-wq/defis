"""planche-six.jpg (Gemini, fond magenta) -> un dessin détouré par créature, agrandi 3 fois : detoure/<nom>.png. Le dessin n'est pas retouché : seul le fond (et sa couleur qui bave sur le contour) s'en va."""
from PIL import Image
from scipy import ndimage as nd
import numpy as np,os
ICI=os.path.dirname(os.path.abspath(__file__))
BOITES={'panda2':(70,70,440,365),'tortue':(490,58,870,365),'fennec':(920,38,1260,365),'cerbere':(52,398,446,728),'mouton':(494,424,874,728),'chat':(934,434,1280,728)}
I=np.asarray(Image.open(ICI+'/planche-six.jpg').convert('RGB')).astype(float)
def detoure(b):
    x0,y0,x1,y1=b;C=I[y0:y1,x0:x1];m=np.minimum(C[...,0],C[...,2])-C[...,1]
    fond=m>(200 if b!=BOITES['cerbere'] and b!=BOITES['chat'] else 70);l,n=nd.label(~fond);t=nd.sum(np.ones_like(l),l,range(1,n+1));corps=l==1+int(np.argmax(t)) # le plus gros morceau : les gouttes et l'étincelle détachées ne flottent pas autour
    pres=nd.distance_transform_edt(corps);ext=nd.binary_dilation(corps,iterations=1)
    a=np.where(pres<=4,1-np.clip((m-30)/215,0,1),1.)*ext
    F=(C-(1-a[...,None])*np.array([255,0,255]))/np.maximum(a,.08)[...,None]
    bord=pres<=7;ex=np.maximum(np.minimum(F[...,0],F[...,2])-F[...,1]-6,0)*bord*(F[...,0]-F[...,2]<75) # reste de rose sur le contour (mais pas le rose des pétales)
    F[...,0]-=ex;F[...,2]-=ex;F=F.clip(0,255)
    if b==BOITES['chat']:q=pres<=8;F[...,0]=np.where(q,np.minimum(F[...,0],F[...,1]*.86),F[...,0]);F[...,2]=np.where(q,np.minimum(F[...,2],F[...,1]*1.24+8),F[...,2]) # contour bleu de la glace
    v=nd.distance_transform_edt(a<.5,return_indices=True)[1];F=np.where((a<.5)[...,None],F[v[0],v[1]],F) # la couleur continue sous la transparence : pas de liseré
    g=lambda z,q:Image.fromarray(z.clip(0,255).astype('uint8')).resize(((x1-x0)*3,(y1-y0)*3),q)
    c=np.asarray(g(F,Image.LANCZOS));k=np.asarray(g(a*255,Image.BICUBIC)).astype(float);k=((k/255-.5)*1.7+.5).clip(0,1)*255
    return Image.fromarray(np.dstack([c,k.astype('uint8')]),'RGBA')
if __name__=='__main__':
    os.makedirs(ICI+'/detoure',exist_ok=True)
    for n,b in BOITES.items(): i=detoure(b);i.save(ICI+'/detoure/'+n+'.png');print(n,i.size,i.getbbox())
