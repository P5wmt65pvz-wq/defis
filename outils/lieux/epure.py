import pickle,re,math
L=pickle.load(open('lieux.pkl','rb'));n0=len(L)
K={'bowling':r'bowl|quill|strike|lanes','laser':r'laser|quasar|lazer|megazone|level','patinoire':r'patin|glace|skating|ice','kart':r'kart|circuit','escalade':r'escalad|bloc|climb|grimp|vertic|arkose|altissimo|boulder|block|8 ?assure','paint':r'paint ?ball|air ?soft','cine':r'cine|cgr|gaumont|pathe|ugc|megarama|theatre|mk2|kinepolis|imax|ecran','piscine':r'pisc|aqua|nauti|bains|swim|natat|balneo|baignade','arcade':r'arcade|karaok|billard|virtu|\beva\b|jeux|game|gaming|bowl|\bvr\b|room|snook|hache','mini':r'golf'}
NON={'piscine':r'^piscines\b|piscines? (et|&)|plan d.eau|toilett','kart':r'expo|motors?\b|moteur','cine':r'^studios?\b|studios? (gustave|dames|riviera|d.arpajon)'}
FIXE=[('asterix',2.571,49.134),('cerza',.31,49.18),('disneyland',2.78,48.87),('futuroscope',.369,46.669),('puy du fou',-.93,46.89),('beauval',1.355,47.247),('thoiry',1.80,48.866),('nausicaa',1.593,50.73),('walibi',5.57,45.62)]
def bon(l):
    t,m,w=l[0],l[9],(l[6] or '').lower()
    if t in K and not re.search(K[t],m) and not re.search(K[t],w):return False
    if t in NON and re.search(NON[t],m):return False
    for a,x,y in FIXE:
        if a in m and a!='walibi' and math.hypot((l[2]-x)*.67,l[3]-y)>.12:return False
    return True
L=[l for l in L if bon(l)]
for l in L:l[1]=re.sub(r'\s*(<3|[<>])','',l[1])
print(n0,len(L));pickle.dump(L,open('lieux.pkl','wb'))
