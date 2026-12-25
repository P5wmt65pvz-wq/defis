from ov import *
import pyarrow.compute as pc,pickle,os,sys
from concurrent.futures import ProcessPoolExecutor
FR=(-5.3,41.3,9.7,51.2)
C=['geometry','confidence','websites','phones','addresses','names.primary','operating_status','basic_category','taxonomy.primary','taxonomy.hierarchy','sources','bbox.xmin','bbox.ymin']
CLE=pa.array(['sports_and_recreation','arts_and_entertainment','cultural_and_historic','geographic_entities','travel_and_transportation'])
def un(a):
    n,kn,l=a;o='part/%04d.pkl'%n
    if os.path.exists(o):return 0
    t=pq.ParquetFile(F(*kn),pre_buffer=False).read_row_groups(l,columns=[c for c in C if c!='geometry'])
    tx=t['taxonomy'].combine_chunks();h=pc.struct_field(tx,'hierarchy')
    prem=pc.list_element(pc.if_else(pc.greater(pc.fill_null(pc.list_value_length(h),0),0),h,pa.scalar(['x'],h.type)),0)
    q=t.filter(pc.fill_null(pc.is_in(prem,CLE.cast(prem.type)),False)).to_pylist();r=[]
    for x in q:
        ad=(x['addresses'] or [{}])[0]
        if ad.get('country')!='FR':continue
        r.append((x['names']['primary'],round(x['bbox']['xmin'],5),round(x['bbox']['ymin'],5),x['taxonomy']['primary'],x['taxonomy']['hierarchy'],x['basic_category'],x['confidence'],x['operating_status'],x['websites'],x['phones'],ad.get('freeform'),ad.get('locality'),ad.get('postcode'),sorted({s['dataset'] for s in x['sources'] or []})))
    pickle.dump(r,open(o+'.t','wb'));os.rename(o+'.t',o);return len(r)
if __name__=='__main__':
    t=[(kn,l[i:i+6]) for kn,l,_ in groupes('theme=places/type=place',FR) for i in range(0,len(l),6)];print(len(t),'morceaux',flush=True)
    import multiprocessing as mp
    with ProcessPoolExecutor(10,mp_context=mp.get_context('spawn')) as e:
        for i,n in enumerate(e.map(un,[(i,*x) for i,x in enumerate(t)])):
            if i%20==0:print(i,flush=True)
    print('fini')
