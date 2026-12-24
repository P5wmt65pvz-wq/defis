from ov import *
import pyarrow.compute as pc,pickle
kn=liste('theme=divisions/type=division')[0];f=F(*kn);pf=pq.ParquetFile(f);m=pf.metadata
c={m.schema.column(i).path:i for i in range(m.num_columns)};print([k for k in c if '.' not in k or 'primary' in k or 'bbox' in k])
g=[i for i in range(m.num_row_groups) if m.row_group(i).column(c['bbox.xmin']).statistics.min<=9.7 and m.row_group(i).column(c['bbox.xmax']).statistics.max>=-5.3 and m.row_group(i).column(c['bbox.ymin']).statistics.min<=51.2 and m.row_group(i).column(c['bbox.ymax']).statistics.max>=41.3];print(len(g),m.num_row_groups)
def un(l):
    t=pq.ParquetFile(F(*kn),pre_buffer=False).read_row_groups(l,columns=['names.primary','country','subtype','class','population','bbox.xmin','bbox.ymin','admin_level','id','local_type.key_value.key','local_type.key_value.value']);return t.filter(pc.equal(t['country'],'FR')).to_pylist()
with ThreadPoolExecutor(8) as e:R=[x for r in e.map(un,[g[i:i+6] for i in range(0,len(g),6)]) for x in r]
pickle.dump(R,open('div.pkl','wb'));import collections
print(len(R),collections.Counter((x['subtype'],x['class']) for x in R).most_common(20));print([x for x in R if x['names']['primary'] in('Lyon','Nantes')])
