import pickle,glob,collections,math,json,unicodedata,re,numpy as np
from shapely.strtree import STRtree
import shapely
nu=lambda s:re.sub(r'[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',(s or '').lower().replace('œ','oe')) if unicodedata.category(c)!='Mn')).strip()
R=[x for f in sorted(glob.glob('part/[0-9]*.pkl')) for x in pickle.load(open(f,'rb'))]
P=[(x[1],x[2],x[12],nu(x[11])) for x in R if x[12] and re.fullmatch(r'\d{5}',x[12])]
pt=shapely.points([(a,b) for a,b,_,_ in P]);T=STRtree(pt)
D=[d for d in pickle.load(open('div.pkl','rb')) if d['subtype']=='locality' and d['class'] in('village','town','city',None) and -5.3<d['bbox']['xmin']<9.7 and 41.3<d['bbox']['ymin']<51.2]
print(len(D));out=[]
for d in D:
    x,y=d['bbox']['xmin'],d['bbox']['ymin'];n=d['names']['primary'];i=T.query(shapely.box(x-.12,y-.09,x+.12,y+.09))
    if not len(i):continue
    k=nu(n);m=[P[j][2][:2] for j in i if P[j][3]==k];
    if not m:
        o=sorted(i,key=lambda j:(P[j][0]-x)**2+(P[j][1]-y)**2)[:7];m=[P[j][2][:2] for j in o]
    dep=collections.Counter(m).most_common(1)[0][0];out.append((n,dep,x,y,d['population'] or 0,d['class']))
vu={};
for o in sorted(out,key=lambda o:-o[4]):vu.setdefault((nu(o[0]),o[1]),o)
V=sorted(vu.values(),key=lambda o:-o[4]);print(len(V),V[:3],[v for v in V if v[0] in('Saint-Denis','Bron','Villefranche-sur-Saône','Ajaccio','Laval')][:9])
pickle.dump(V,open('villes.pkl','wb'));A=collections.defaultdict(list)
V=[v for v in V if nu(v[0])]
for v in V:A[nu(v[0])[0]].append([v[0],v[1],round(v[2]*1e3),round(v[3]*1e3)])
import os
for a,l in A.items():open('sortie/v_%s.js'%a,'w').write('CARTE.villes(%s,%s)\n'%(json.dumps(a),json.dumps('\n'.join('|'.join(map(str,x)) for x in l),ensure_ascii=False)))
print(sorted((os.path.getsize('sortie/v_%s.js'%a),a) for a in A)[-4:])
# les noms sur la carte
C=collections.defaultdict(list)
for v in V:C[(math.floor(v[2]),math.floor(v[3]))].append(v)
n=0
for (x,y),l in C.items():
    f='sortie/c%d_%d.js'%(x+10,y)
    if not os.path.exists(f):continue
    s=open(f).read()
    if '"n":[' in s:continue
    t=[[v[0],round((v[2]-x)*1e4),round((v[3]-y)*1e4),4 if v[4]>=80000 else 3 if v[4]>=20000 else 2 if v[4]>=5000 else 1 if v[4]>=1200 else 0] for v in l[:170]]
    open(f,'w').write(s.rstrip()[:-2]+',"n":'+json.dumps(t,ensure_ascii=False,separators=(',',':'))+'})\n');n+=1
print(n,sum(os.path.getsize(f) for f in glob.glob('sortie/*'))/1e6,len(glob.glob('sortie/*')))
