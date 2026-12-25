import pickle,glob,collections,re,unicodedata,math,json
R=[x for f in sorted(glob.glob('part/[0-9]*.pkl')) for x in pickle.load(open(f,'rb'))]
nu=lambda s:''.join(c for c in unicodedata.normalize('NFD',(s or '').lower().replace('œ','oe')) if unicodedata.category(c)!='Mn')
BAD=re.compile(r"\b(associations?|asso|club|ligue|federation|comite|amicale|syndicat|union|ecole|college|lycee|cours de|formation|sarl|sas|eurl|construct\w*|installat\w*|fabrica\w*|grossiste|location|loc|magasin|shop|boutique|store|store|conseil|agence|hotel|camping|gite|residence|restaurant|parking|garage|services?|materiel|equipements?|supporters?|team|staff|coach\w*|prive\w*|chez |mairie|office de tourisme|groupe|holding|architect\w*|entretien|robot|production|films?|distribution|studio|tournage|festival|event|events|evenementiel|domicile|anniversaire|mobile|itinerant)\b")
T=[ # type, catégories acceptées, nom qui suffit, nom obligatoire, confiance
('escape',{'escape_room'},r'escape ?game|escape ?room|live escape',None,.6),
('bowling',{'bowling_alley'},r'\bbowling\b',None,.55),
('laser',{'laser_tag'},r'laser ?(game|quest|league|tag|arena|world|maxx|star|city|zone)|megazone',None,.55),
('patinoire',{'ice_skating_rink','skating_rink'},r'\bpatinoire\b',r'patinoir|ice|glace',.5),
('kart',{'go_kart_club','go_kart_track'},r'\bkarting\b',None,.55),
('trampo',set(),r'trampo\w* ?(park|parc)|jump ?(arena|xl|city|session|park|street|factory)|trampoline',None,.55),
('accro',set(),r'accro ?branche|acro ?branche|accrobranche|parcours aventure|aventure ?parc|parc aventure|foret aventure|accro ?park',None,.55),
('escalade',{'rock_climbing_gym'},r'salle d.?escalade|climb\s?up|block.?out|arkose|vertical.?art|escalade.*(salle|bloc)|(salle|bloc).*escalade|mur d.?escalade|climbing',None,.55),
('mini',{'miniature_golf_course'},r'mini[ -]?golf',None,.5),
('paint',{'paintball'},r'\bpaintball\b',None,.55),
('arcade',{'arcade','karaoke_venue','pool_billiards'},r'realite virtuelle|\bkaraoke\b|salle d.?arcade|bar a jeux',None,.6),
('cine',{'movie_theater'},None,r'cine|path|ugc|gaumont|cgr|mk2|megarama|kinepolis|ecran|\brex\b|eden|palace|majestic|lux|studio|vox|star|etoile|royal|casino',.7),
('piscine',{'swimming_pool','water_park'},r'centre (aquatique|nautique)|piscine (municipale|olympique|intercommunale)|espace aquatique|stade nautique',r'piscine|aqua|nauti|bain|wave|vague|eau',.6),
('anim',{'zoo','aquarium'},r'\bzoo\b|parc animalier|aquarium',r'zoo|parc|aqua|safari|reserve|oceano|nausic|vallee|planet|ferme|animal|sealife|sea life',.75),
('attrac',{'amusement_park'},None,r'parc|park|land|walibi|asterix|nigloland|foire',.85),
('musee',{'museum','history_museum','art_museum','science_museum','planetarium','castle'},None,r'musee|museum|chateau|palais|cite|centre|planetarium|maison|fort|memorial',.85),
('skate',{'skate_park'},r'skate ?park',r'skate|bike ?park|pump',.5),
('plage',{'beach','lake'},None,r'plage|lac |lac$|etang|base|beach|crique|calanque',.75),
('parc',{'park','national_park','botanical_garden','nature_reserve'},None,r'parc|jardin|bois|foret|berges|square|promenade',.75)]
BADT={'cine':r'cine ?(club|concert)|photo|video|academy|voyage|esthet|coiff|beaute','piscine':r'desjoyaux|waterair|magiline|diffazur|mondial piscine|cash|irrijardin|everblue|hydro sud|caron|l.?eau et|toilettage|chimie|carre bleu|piscinier|pisciniste|spa\b|abri|coque|liner|aquagym|aquabike|bebe|thalasso|carrelage|enterree|center|concept|design|plongee','plage':r'bar|resto|club|privee|la plage$','parc':r'auto|expo|activite|logist|affaire|industri|parc des|park ?ing|immobil|scientif|eolien|animalier|aventure|attraction|animation|relais|canin|cimetiere','attrac':r'expo|zoo|aqua|animalier|enfant|kid|trampo|jump|parc des sports|auto|gonflable|laser|bowling|accro|acro|jeux|karting','musee':r'hotel|loge|vin\b|vins|chateau (la|de|du|le|les|haut|grand|petit) .*(bordeaux|medoc)|domaine|traiteur|reception|mariage|associat|amis d|sante|jeune|quartier|medical|commercial|formation|ressource|loisir|culturel|social|equestre','kart':r'pilote|racing team|piece|kart racing','arcade':r'academi|snooker|academy|bar tabac','bowling':r'sport club|petanque|boule|lawn|developpement','accro':r'elagage','escalade':r'corde|falaise|site|spot|grimpeur|via ferrata|mousquet','trampo':r'gym|sport club|acro','laser':r'epil|decoup|gravure|soin|esthe|medical|ophta','anim':r'toilett|animalerie|jardin|veterin|poney|aquariophil|terrari|refuge|pension|dress','paint':r'racing','escape':r'yacht|van|voyage|travel|moto|camp','skate':r'surf|roller','patinoire':r'hockey|artist|synthetique|sport de glace|patinage'}
VIN=re.compile('vignoble|vin|cru|cave|domaine|winery|aoc')
res=[];C=collections.Counter()
for n,lo,la,cat,h,bc,co,st,we,ph,ad,vi,cp,src in R:
    if not n or st=='permanently_closed' or not vi or len(n)>70:continue
    m=nu(n)
    for t,cats,suf,ob,seuil in T:
        ok=(cat in cats and (not ob or re.search(ob,m))) or (suf and re.search(suf,m) and cat not in('automotive_repair','auto_body_shop') and h[0] in('sports_and_recreation','arts_and_entertainment'))
        if not ok or (co or 0)<seuil:continue
        if not (suf and re.search(suf,m)) and not ob and not we:break
        b=BAD.search(m)
        if b and not(t=='cine' and b.group(0)=='studio' ) and not(t in('escape','laser','kart','bowling') and b.group(0) in('events','event','team','services','club') and cat in cats and we):break
        if t in BADT and re.search(BADT[t],m):break
        if t in('attrac','musee','anim') and not we:break
        if t=='musee' and cat=='castle' and VIN.search(nu(' '.join(we or []))+m):break
        w=[u for u in we or [] if re.match(r'https?://[\w.-]+\.\w+',u) and len(u)<140];off=[u for u in w if not re.search('facebook|instagram|google|linktr|tripadvisor|pagesjaunes|wikipedia',u)]
        res.append([t,n.strip(),lo,la,(ad or '').strip()[:70],vi.strip().title() if vi.isupper() or vi.islower() else vi.strip(),(off or w or [''])[0],(ph or [''])[0],co or 0,m]);C[t]+=1;break
print(C)
# doublons : même type, tout près, ou même site dans la même ville
res.sort(key=lambda x:-(x[8]+(.3 if x[6] else 0)+(.2 if x[7] else 0)));G=collections.defaultdict(list);out=[]
def mots(m,v):return set(w for w in re.findall('[a-z0-9]{3,}',m) if w not in nu(v))
for x in res:
    kx,ky=int(x[2]*50),int(x[3]*50);dup=False
    for i in(-1,0,1):
        for j in(-1,0,1):
            for y in G[(x[0],kx+i,ky+j)]:
                d=math.hypot((x[2]-y[2])*math.cos(math.radians(x[3])),x[3]-y[3])*111000
                if d<(90 if x[0]!='parc' else 200) or (d<1200 and (x[9]==y[9] or (x[6] and re.sub(r'https?://(www\.)?','',x[6]).split('/')[0]==re.sub(r'https?://(www\.)?','',y[6]).split('/')[0]) or len(mots(x[9],x[5])&mots(y[9],y[5]))>=2 or (x[0] in('bowling','patinoire','laser','kart','piscine','cine','skate') and d<450))):dup=True
    if dup:continue
    G[(x[0],kx,ky)].append(x);out.append(x)
print(len(out),collections.Counter(x[0] for x in out));pickle.dump(out,open('lieux.pkl','wb'))
