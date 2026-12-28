from ov import *
import pyarrow.compute as pc,pickle,os,sys,shapely,multiprocessing as mp
from concurrent.futures import ProcessPoolExecutor
B=(-5.3,41.3,9.7,51.2);K=sys.argv[1] if len(sys.argv)>1 else 'route'
T={'route':'theme=transportation/type=segment','eau':'theme=base/type=water'}
def un(a):
    K,n,kn,l=a;o='part/%s%04d.pkl'%(K,n)
    if os.path.exists(o):return
    r=[];pf=pq.ParquetFile(F(*kn),pre_buffer=False)
    t=pf.read_row_groups(l,columns=['class','subtype','geometry','names.primary'] if K=='eau' else ['class','geometry'])
    if K=='route':t=t.filter(pc.is_in(t['class'],pa.array(['motorway','trunk','primary','secondary'])))
    else:t=t.filter(pc.is_in(t['subtype'],pa.array(['river','canal','lake','reservoir','ocean','sea','water'])))
    g=shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False));c=t['class'].to_pylist()
    if K=='eau':
        d=shapely.get_type_id(g);aire=shapely.area(g)
        for i,x in enumerate(g):
            if d[i] in(3,6):
                if aire[i]<4e-6:continue
                r.append((c[i],shapely.to_wkb(shapely.simplify(shapely.clip_by_rect(x,*B),.0004))))
            elif d[i] in(1,5) and c[i] in('river','canal') and t['names'][i].as_py() and t['names'][i].as_py().get('primary'):r.append((c[i],shapely.to_wkb(shapely.simplify(x,.0004))))
    else:
        for i,x in enumerate(shapely.simplify(g,.0003)):r.append((c[i],shapely.to_wkb(x)))
    pickle.dump(r,open(o+'.t','wb'));os.rename(o+'.t',o)
if __name__=='__main__':
    t=[(kn,l[i:i+4]) for kn,l,_ in groupes(T[K],B) for i in range(0,len(l),4)];print(len(t),'morceaux',flush=True)
    with ProcessPoolExecutor(8,mp_context=mp.get_context('spawn')) as e:
        for i,_ in enumerate(e.map(un,[(K,i,*x) for i,x in enumerate(t)])):
            if i%20==0:print(i,flush=True)
    print('fini')
