import pickle,glob,collections,math,shapely,json,os,sys
from shapely.ops import linemerge
from shapely.strtree import STRtree
import numpy as np
L=pickle.load(open('lieux.pkl','rb'));print(len(L))
TY=['escape','bowling','laser','patinoire','kart','trampo','accro','escalade','mini','paint','arcade','cine','piscine','anim','attrac','musee','skate','plage','parc']
cel=collections.defaultdict(list)
for x in L:cel[(math.floor(x[2]),math.floor(x[3]))].append(x)
print(len(cel))
def charge(k):
    c=[];g=[]
    for f in sorted(glob.glob('part/'+k+'*.pkl')):
        for a,b in pickle.load(open(f,'rb')):c.append(a);g.append(b)
    g=shapely.from_wkb(np.array(g,dtype=object));return np.array([x or '' for x in c]),g
rc,rg=charge('route');ec,eg=charge('eau');print(len(rg),len(eg))
rt,et=STRtree(rg),STRtree(eg)
def enc(co,x0,y0):
    s=[];px=py=0
    for x,y in co:
        X,Y=round((x-x0)*1e4),round((y-y0)*1e4)
        if s and X==px and Y==py:continue
        for v in(X-px,Y-py):
            v=v<<1 if v>=0 else ~(v<<1)
            while v>=32:s.append(chr((32|(v&31))+63));v>>=5
            s.append(chr(v+63))
        px,py=X,Y
    return ''.join(s).replace('\\','!')
def lignes(g):
    return [l for l in getattr(g,'geoms',[g]) if l.geom_type=='LineString']
os.makedirs('sortie',exist_ok=True);tot=0;TX=[]
for (x0,y0),l in sorted(cel.items()):
    B=shapely.box(x0-.002,y0-.002,x0+1.002,y0+1.002);d={'r':[[],[],[]],'e':[],'v':[]}
    i=rt.query(B,'intersects')
    for k,cl in enumerate([('motorway','trunk'),('primary',),('secondary',)]):
        s=rg[i[np.isin(rc[i],cl)]]
        if not len(s):continue
        m=shapely.line_merge(shapely.multilinestrings(shapely.get_parts(shapely.clip_by_rect(s,*B.bounds)))) if len(s) else None
        for q in lignes(m):
            if q.length<.002:continue
            t=enc(shapely.simplify(q,[.0004,.0005,.0008][k]).coords,x0,y0)
            if len(t)>5:d['r'][k].append(t)
    i=et.query(B,'intersects');ty=shapely.get_type_id(eg[i]);po=eg[i[np.isin(ty,(3,6))]];li=eg[i[np.isin(ty,(1,5))]]
    if len(po):
        u=shapely.union_all(shapely.make_valid(shapely.clip_by_rect(po,*B.bounds)))
        for q in shapely.get_parts(shapely.simplify(u,.0006)):
            if q.geom_type!='Polygon' or q.area<8e-6:continue
            d['e'].append([enc(r.coords,x0,y0) for r in [q.exterior]+[h for h in q.interiors if shapely.Polygon(h).area>2e-5]])
    if len(li):
        m=shapely.line_merge(shapely.multilinestrings(shapely.get_parts(shapely.clip_by_rect(li,*B.bounds))))
        for q in lignes(m):
            if q.length>.03:d['v'].append(enc(shapely.simplify(q,.0009).coords,x0,y0))
    l.sort(key=lambda x:TY.index(x[0]));d['l']=[[TY.index(x[0]),x[1],round((x[2]-x0)*1e4),round((x[3]-y0)*1e4),x[4],x[5],x[6],x[7]] for x in l]
    t='CARTE.cellule(%d,%d,%s)\n'%(x0,y0,json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('\u2028',' '));n='sortie/c%d_%d.js'%(x0+10,y0);open(n,'w').write(t);TX.append((len(t),n,len(json.dumps(d['l'])),len(json.dumps(d['r'])),len(json.dumps(d['e'])),len(json.dumps(d['v']))))
TX.sort(reverse=True);print(sum(t[0] for t in TX)/1e6,'Mo');print(TX[:6]);print([sum(t[i] for t in TX)/1e6 for i in(2,3,4,5)])
