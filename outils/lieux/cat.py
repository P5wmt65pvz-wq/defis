import pickle,glob,collections
R=[x for f in sorted(glob.glob('part/[0-9]*.pkl')) for x in pickle.load(open(f,'rb'))];print(len(R))
c=collections.Counter(x[3] for x in R)
W='bowling_alley escape_room laser_tag ice_skating_rink skating_rink roller_skating_rink trampoline_park go_kart_club miniature_golf_course swimming_pool water_park movie_theater amusement_park zoo aquarium rock_climbing_gym rock_climbing_spot climbing_service arcade karaoke_venue paintball adventure_park adventure_sports_center tree_top high_ropes_course museum history_museum art_museum science_museum park castle beach skate_park pool_billiards virtual_reality_center national_park theme_park planetarium badminton_court padel_court tennis_court ropes_course playground comedy_club theatre_venue table_tennis_club indoor_playground board_game escape'.split()
for w in W:print(w,c.get(w),end=' | ')
print();print([ (k,v) for k,v in c.items() if k and any(t in k for t in('climb','skat','ice','tramp','rope','virtual','game','kart','golf','trail','theme','cinema','adventure','padel','squash','play'))])
import re
for t,n in [('patinoire','patinoire'),('trampo','trampo|jump'),('acrobranche','accrobranche|acrobranche|parcours aventure|arbre'),('padel','padel'),('escalade','escalade|climb|bloc'),('laser','laser'),('kart','kart'),('vr','réalité virtuelle|virtual room|vr '),('bowling','bowling'),('jeux','bar à jeux|bar a jeux|jeux de société')]:
    k=[x for x in R if re.search(n,x[0] or '',re.I)];print(t,len(k),collections.Counter(x[3] for x in k).most_common(9))
