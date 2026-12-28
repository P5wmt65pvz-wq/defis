/* Les gestes : un toucher = un seul petit geste, avec une cause et une fin. Trois gestes communs, joués avec le corps de chacun, et deux qui n'appartiennent qu'à lui. */
window.GESTES=(K,A)=>{const{pose,P,V,D,saute,jet,mon,temps:t,libre}=A,h=K.haut,v=K.ventre,b=K.bas,T0={...v},TAU=Math.PI*2;
const communs={
 /* rythme relevé dans la vidéo : 0,25 s tassé, 0,36 s en l'air, écrasé de 15 %, calme en une demi-seconde */
 saut:[[0,()=>pose({sq:.88,hy:14,ty:.3},{o:'n'})],[.25,()=>{pose({...h,sq:1.04,hy:-6,pie:1,bo:.8,ty:-.3,wag:1},{b:'o',o:'n'});saute(620)}],[.62,()=>pose({sq:.87,hy:13,bo:.3,wag:1},{b:'o',o:'n'})],[.74,()=>pose({bo:.3,rg:.8,sq:1.02,hy:-3,wag:1},{b:'o',o:'n'})],[1.2,null]],
 rire:[[0,()=>pose({...v,bo:.7,rg:1,ty:-.15,wag:1},{b:'o',o:'n'},()=>({hy:4+4*Math.sin(t()*24),sq:Math.sin(t()*24)*.012}))],[1.1,()=>pose({...v,rg:1,wag:.6},{o:'n'})],[1.5,null]],
 dodo:[[0,()=>pose({ty:.4,hy:6},{o:'u'})],[.3,()=>pose({...b,tr:.2,ty:.55,tx:.3,sq:.95,hy:11,bul:.35},{o:'u',assis:1},()=>({bul:.28-.28*Math.cos((t()-.3)*2.9),hy:-2.5*Math.sin((t()-.3)*2.9)}))],
  [3.55,()=>{P.bul=V.bul=0;jet('goutte',6,...mon(...K.nez),i=>({vx:Math.cos(i/6*TAU)*120,vy:Math.sin(i/6*TAU)*120,r:6,d:.28}));pose({...b,pup:.75,hy:-3},{b:'plat',assis:1})}],[4.2,()=>pose({...b,ferm:.55,px:.4},{assis:1})],[4.7,null]]};
const siens={
ratonnerre:{
 ampoule:[[0,()=>pose({adx:84,ady:-44,px:.8,py:.6,tx:.5,ty:.3,hy:5})],[.2,()=>{P.amp=.05;pose({adx:140,ady:-84,amp:1,px:1,py:-.1,tx:.8,hy:-2})}],[.8,()=>pose({adx:140,ady:-88,amp:1,lum:1,px:1,py:-.2,tx:.8,ty:-.2,bo:.35,hy:-6,pup:1.05},{b:'o'})],
  [1.25,()=>pose({adx:140,ady:-86,amp:1,lum:1,tx:.3,rg:1,hy:-2},{o:'n'},()=>({tr:Math.sin(t()*6)*.07,ai:Math.sin(t()*6)*.07}))],[2.35,()=>pose({adx:84,ady:-44,amp:0,px:.8,py:.5,tx:.5,ty:.2,hy:4})],[2.65,null]],
 herisse:[[0,()=>pose({sq:.92,hy:10,ty:.3},{o:'x',b:'vague'})],[.3,()=>{pose({her:.85,qp:1.12,pup:.62,sq:1.03,hy:-5},{b:'dents'});A.etinc(4,.6)}],[1.05,()=>pose({her:.8,qp:1.1,ferm:.45,px:.9},{b:'plat'})],[1.6,()=>pose({rg:.7,hy:3},{o:'u'})],[2,null]]},
grenobulle:{
 /* sa gorge gonfle, la bulle se détache, il la suit des yeux, elle éclate */
 bulle:[[0,()=>pose({sq:.93,hy:6,ferm:.5,py:.5},{b:'plat'})],[.25,()=>pose({sp:.55,ferm:.3,rg:.4},{b:'w'})],[.75,()=>pose({sp:1,sq:1.03,hy:-4,rg:.7,pup:1.1},{b:'w'},()=>({sp:.05*Math.sin(t()*12)}))],
  [1.5,()=>{const[x,y]=mon(44+P.sp*0,-64);P.sp=V.sp=0;libre({t:'bulle',x,y,vx:60,vy:-40,r:62*K.E,d:1.55,f(p,q){p.vy+=(-190-p.vy)*q*1.6;p.vx=70*Math.sin(p.a*5+.6)}});pose({sq:.95,hy:4,px:.7,py:-.4},{})}],[1.8,()=>pose({px:.8,py:-1,ty:-.7,tx:.3,ferm:.05,bo:.25,hy:-5},{b:'o'})],
  [3.05,()=>pose({pup:.65,ferm:0,sq:.94,hy:6},{b:'vague'})],[3.45,()=>pose({ferm:.5,px:-.6},{b:'plat'})],[4,null]],
 /* une mouche passe, clac, avalée */
 mouche:[[0,()=>{const o=mon(168,-232);libre({t:'mouche',x:o[0]+150,y:o[1]-60,vx:0,vy:0,r:9,d:1.3,f(p,q){const k=Math.min(1,p.a*1.7),c=mon(172,-196);p.x=c[0]+150*(1-k)+Math.sin(p.a*34)*7;p.y=c[1]-60*(1-k)+Math.cos(p.a*27)*9}});pose({px:1,py:-.7,ferm:.35,tx:.4})}],[.75,()=>pose({px:1,py:-.6,ferm:.05,sq:.93,hy:7,tx:.4,pup:.8},{b:'plat'})],
  [1.12,()=>{P.lg=.1;V.lg=22;pose({lg:1,px:1,py:-.5,ferm:.1,bo:.35,tx:.7,hy:-4},{b:'o'})}],[1.3,()=>pose({lg:0,bo:.3,ferm:.2,hy:4},{b:'o'})],[1.5,()=>pose({ferm:.2,rg:.5,sp:.16,hy:4},{o:'n',b:'w'})],[1.85,()=>pose({rg:1,hy:-2},{o:'n'})],[2.4,null]]},
hamstournesol:{
 /* il sort une graine, la grignote, la range dans sa joue */
 graine:[[0,()=>pose({agx:-66,agy:-30,adx:56,ady:-38,px:-.8,py:.6,tx:-.4,ty:.3,hy:4})],[.25,()=>{P.gr=.05;pose({agx:-10,agy:-52,adx:66,ady:-52,gr:1.15,px:.5,py:.8,ty:.25,pup:1.1},{graine:1})}],[.75,()=>pose({agx:-2,agy:-66,adx:76,ady:-66,gr:1,px:.5,py:.6,bo:.3,ty:.2},{graine:1,b:'o'})],
  [.95,()=>pose({agx:2,agy:-70,adx:72,ady:-70,gr:0,sp:.55,ferm:.2,ty:.15},{graine:1},()=>({hy:2.5*Math.sin(t()*34),ty:.12*Math.sin(t()*34)}))],[1.8,()=>pose({sp:1,sp2:.8,rg:1,hy:-3},{o:'n'})],[2.7,()=>pose({sp:.5,sp2:.3,rg:.6,px:.8})],[3.1,null]],
 /* surprise : tous les pétales s'ouvrent d'un coup */
 fleurit:[[0,()=>pose({sq:.92,hy:9,her:-.35,ty:.3},{o:'x',b:'vague'})],[.3,()=>{pose({...h,her:1.25,sq:1.04,hy:-7,bo:.9,rg:.6},{b:'o',o:'n'});const c=mon(0,-150);jet('petale',5,c[0],c[1]-70,i=>({vx:(i-2)*95,vy:-160-(i%2)*70,r:9+i%3*2,d:1.1+i*.08,w:(i-2)*1.6}))}],[1.15,()=>pose({her:.7,rg:1},{o:'n'})],[1.7,null]]},
narvanille:{
 /* il inspire, souffle un jet de chantilly, elle retombe pile sur sa corne */
 chantilly:[[0,()=>pose({sq:.9,hy:9,ferm:.6,ty:.3},{b:'plat'})],[.35,()=>{pose({sq:1.05,hy:-7,ferm:.1,py:-1,px:.6,ty:-.5,rg:.7},{b:'o'});const c=mon(18,-200);jet('creme',11,c[0],c[1],i=>({vx:-30+i*9,vy:-430-(i%4)*70,r:9+i%4*3,s:i*.022,d:.55+i%3*.04}))}],[.95,()=>pose({py:-1,px:.9,ty:-.4,ferm:0,pup:.9},{b:'plat'})],
  [1.1,()=>{P.sp=.3;V.sp=6;V.sq-=2.5;pose({sp:1,sq:.96,hy:5,rg:.6,py:-.8,px:.8},{b:'o',})}],[1.5,()=>pose({sp:1,rg:1,lg:1,hy:-2},{o:'n'},()=>({tr:Math.sin(t()*7)*.05}))],[2.6,()=>pose({sp:0,rg:.6})],[3,null]],
 /* le cerveau gelé : trop de glace d'un coup */
 gele:[[0,()=>pose({ty:.3,hy:7,lg:1,rg:.5},{o:'n'})],[.55,()=>pose({...v,sq:.95,hy:7,ferm:0,pup:.6},{b:'dents'})],[.8,()=>{pose({...v,sq:.96,hy:8,tr:.05},{o:'x',b:'vague'},()=>({tx:.55*Math.sin(t()*46)}));const c=mon(0,-210);jet('flocon',4,c[0],c[1],i=>({vx:(i-1.5)*70,vy:-110-(i%2)*50,r:11,d:.95,w:(i-1.5)}))}],[1.7,()=>pose({ferm:.5},{b:'plat'})],[2.1,()=>pose({rg:.8},{o:'n'})],[2.6,null]]},
teckroissant:{
 /* il s'ébroue comme un chien mouillé, les miettes volent, il en rattrape une */
 secoue:[[0,()=>pose({sq:.93,hy:8,ferm:.6},{o:'u'})],[.25,()=>{pose({hy:-2},{o:'x'},()=>({tr:.3*Math.sin(t()*42),oreg:.75*Math.sin(t()*42+.7),ored:.6*Math.sin(t()*42+.7),pen:.05*Math.sin(t()*42+1.4)}));const c=mon(-30,-120);jet('miette',14,c[0],c[1],i=>({vx:(i-6.5)*48,vy:-190-(i%5)*48,r:5+i%4*2,s:i*.045,d:.75+i%3*.1,w:(i%3-1)*8}))}],[1.05,()=>pose({ferm:0,px:.9,py:.4,ty:.2,pup:.9},{b:'plat'})],[1.3,()=>pose({lg:1,rg:.8,bo:.3,wag:1,hy:-3},{o:'n',b:'o'})],[2.1,()=>pose({rg:.6,wag:.7})],[2.6,null]],
 /* ça sent bon : il renifle, il aboie, il remue la queue */
 renifle:[[0,()=>pose({px:1,ty:-.5,tx:.5,ferm:.3},{b:'plat'},()=>({ty:.25*Math.max(0,Math.sin(t()*22)),tx:.3*Math.sin(t()*22)}))],[.8,()=>pose({px:1,ferm:-.05,oreg:-.25,ored:.2,hy:-7,ty:-.2,pup:1.1,wag:.6},{b:'plat'})],[1.15,()=>{pose({bo:1,ty:-.75,hy:-9,wag:1},{b:'o'});V.sq+=2;const c=mon(172,-136);jet('trait',3,c[0],c[1],i=>({vx:0,vy:0,r:i,d:.24}))}],[1.4,()=>pose({bo:.1,ty:-.1,hy:3,wag:1},{b:'o'})],[1.62,()=>{pose({bo:1,ty:-.75,hy:-9,wag:1},{b:'o'});V.sq+=2;const c=mon(172,-136);jet('trait',3,c[0],c[1],i=>({vx:0,vy:0,r:i,d:.24}))}],[1.9,()=>pose({lg:.8,rg:.8,wag:1,bo:.25},{b:'o',o:'n'})],[2.7,null]]}}[K.id];
const n=Object.keys(siens);return{s:{...communs,...siens},ordre:[n[0],'saut',n[1],'rire','dodo']}};
