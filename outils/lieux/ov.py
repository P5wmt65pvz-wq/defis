import requests,re,io,pyarrow.parquet as pq,pyarrow as pa,time,sys
from concurrent.futures import ThreadPoolExecutor
H='https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/';REL='release/2026-12-16.0/'
S=requests.Session();S.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=32,max_retries=4))
class F(io.RawIOBase):
    def __init__(s,k,n):s.k=k;s.n=n;s.p=0;s.oct=0
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def size(s):return s.n
    def read(s,n=-1):
        n=s.n-s.p if n is None or n<0 else min(n,s.n-s.p)
        if n<=0:return b''
        for e in range(6):
            try:r=S.get(H+s.k,headers={'Range':'bytes=%d-%d'%(s.p,s.p+n-1)},timeout=60);r.raise_for_status();d=r.content;break
            except Exception:
                if e==5:raise
                time.sleep(1+e)
        s.p+=n;s.oct+=n;return d
    def readinto(s,b):d=s.read(len(b));b[:len(d)]=d;return len(d)
def liste(t):
    s=S.get(H+'?list-type=2&prefix='+REL+t+'/',timeout=60).text;return list(zip(re.findall(r'<Key>(.*?)</Key>',s),map(int,re.findall(r'<Size>(\d+)',s))))
def groupes(t,B):
    """les morceaux de fichier qui touchent la zone B = (ouest, sud, est, nord)"""
    def un(kn):
        f=F(*kn);m=pq.ParquetFile(f).metadata;c={m.schema.column(i).path:i for i in range(m.num_columns)};g=[];oct=0
        for i in range(m.num_row_groups):
            r=m.row_group(i);v=lambda n,a:getattr(r.column(c[n]).statistics,a)
            if v('bbox.xmin','min')<=B[2] and v('bbox.xmax','max')>=B[0] and v('bbox.ymin','min')<=B[3] and v('bbox.ymax','max')>=B[1]:g.append(i)
        return kn,g,m.num_row_groups
    with ThreadPoolExecutor(12) as e:return list(e.map(un,liste(t)))
