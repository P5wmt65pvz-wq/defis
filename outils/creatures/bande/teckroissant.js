/* Teckroissant : teckel + croissant. Assis, ses deux oreilles sont des croissants, son corps est roulé dans la pâte. */
(()=>{const L=ENCRE,{LW,TAU,mix,cl,piece,tache,coup,rond,encre,ech,poly}=L;let C;
const base={blanc:'#fffdf6',oeil:'#2c1512',oeil2:'#8a4c2c',bouche:'#5e1420',langue:'#f0777c',n0:[36,16,14],n1:[84,32,14],n2:[40,20,40]};
/* un croissant : une suite de rouleaux le long d'une courbe, chacun un peu bombé, du plus gros au bout pointu */
function rouleaux(g,A,R,gr,o={}){const n=A.length-1,G=[],D=[],N=[];const nor=i=>{const a=A[Math.max(0,i-1)],b=A[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/d,(b[0]-a[0])/d]};
 for(let i=0;i<=n;i++){const m=nor(i);N.push(m);G.push([A[i][0]-m[0]*R[i]*.93,A[i][1]-m[1]*R[i]*.93,i&&i<n?1:0]);D.push([A[i][0]+m[0]*R[i]*.93,A[i][1]+m[1]*R[i]*.93,i&&i<n?1:0]);if(i<n){const x=(A[i][0]+A[i+1][0])/2,y=(A[i][1]+A[i+1][1])/2,r=(R[i]+R[i+1])/2*1.13,q=nor(i),z=nor(i+1),mx=(q[0]+z[0])/2,my=(q[1]+z[1])/2;G.push([x-mx*r,y-my*r]);D.push([x+mx*r,y+my*r])}}
 const e=A[n],f=A[n-1],d=Math.hypot(e[0]-f[0],e[1]-f[1])||1;piece(g,[...G,[e[0]+(e[0]-f[0])/d*R[n]*.8,e[1]+(e[1]-f[1])/d*R[n]*.8],...D.reverse()],C.pate,{gr,l:o.l||11.5,trous:o.trous,dans(g){
  for(let i=0;i<n;i++){const m=N[i],a=A[i],b=A[i+1],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,r=(R[i]+R[i+1])/2,s=o.s||1;tache(g,[[x+m[0]*r*.35*s,y+m[1]*r*.35*s],[b[0]+N[i+1][0]*r*.2*s,b[1]+N[i+1][1]*r*.2*s],[b[0]+N[i+1][0]*r*1.5*s,b[1]+N[i+1][1]*r*1.5*s],[a[0]+m[0]*r*1.5*s,a[1]+m[1]*r*1.5*s],[a[0]+m[0]*r*.5*s,a[1]+m[1]*r*.5*s]],C.pate2,1);
   tache(g,[[x-m[0]*r*.78*s-6,y-m[1]*r*.78*s-3],[x-m[0]*r*.7*s+7,y-m[1]*r*.7*s-4],[x-m[0]*r*.4*s+6,y-m[1]*r*.4*s+3],[x-m[0]*r*.45*s-6,y-m[1]*r*.45*s+3]],C.pate3,.6)}
  for(let i=1;i<n;i++){const m=N[i],a=A[i],b=A[i+1],u=[(b[0]-a[0])*.34,(b[1]-a[1])*.34];coup(g,[[a[0]-m[0]*R[i]*1.2,a[1]-m[1]*R[i]*1.2],[a[0]+u[0],a[1]+u[1]],[a[0]+m[0]*R[i]*1.2,a[1]+m[1]*R[i]*1.2]],7.5)}}})}
function queue(g,P,S,t){const q=(S.q||0)*.02+Math.sin(t*(3+P.wag*17))*(.05+P.wag*.26);g.save();g.translate(-84,-30);g.rotate(q);rouleaux(g,[[24,4],[-14,4],[-50,-6],[-80,-32],[-92,-70],[-80,-104],[-54,-122]],[34,38,37,32,25,17,8],3,{trous:[[24,0,26]],s:-1});g.restore()}
/* oreilles de teckel : longues, larges en bas, une pliée par-dessus la joue, l'autre qui dépasse derrière */
function oreilleG(g,r){g.save();g.translate(-62,-206);g.rotate(r);piece(g,[[26,-10],[4,-27],[-24,-20],[-46,12],[-62,58],[-66,98],[-50,126],[-24,130],[-5,108],[2,70],[10,34]],C.oreille,{l:LW,gr:5,trous:[[24,4,18]],dans(g){tache(g,[[-90,40],[-52,36],[-50,80],[-38,104],[-16,112],[4,96],[10,150],[-90,150]],C.oreille2,1);tache(g,[[-26,-12],[-8,-19],[8,-14],[-6,-4],[-26,8],[-38,24]],C.poil3,.8);coup(g,[[-34,34],[-41,52],[-42,68]],6,C.oreille2);coup(g,[[-17,28],[-23,46],[-22,62]],6,C.oreille2)}});g.restore()}
function oreilleD(g,r){g.save();g.translate(58,-216);g.rotate(r-.16);g.scale(.94,.94);piece(g,[[-22,6],[-4,-18],[24,-24],[50,-12],[70,14],[78,40],[64,54],[44,44],[26,30],[4,24]],C.oreille2,{l:LW,gr:4,trous:[[-20,16,18]],dans(g){tache(g,[[-6,-12],[24,-18],[48,-6],[40,2],[20,-6],[0,0]],C.oreille,.8)}});g.restore()}
const TETE=[[-62,-88],[-90,-104],[-99,-140],[-90,-186],[-60,-222],[-14,-238],[34,-234],[68,-212],[84,-184],[108,-172],[134,-160],[145,-138],[136,-114],[112,-98],[70,-86],[30,-78],[-20,-79]];
function visage(g,P,D){g.save();g.translate(P.tx*8,P.ty*9);
 /* feu : joues, museau et gorge, bord en poils, liseré */
 tache(g,[[-104,-122,1],[-74,-138],[-58,-128,1],[-40,-138],[-8,-138],[20,-152],[56,-166],[92,-168],[160,-172],[160,-80],[60,-60],[-70,-60],[-72,-92,1],[-88,-96]],C.lis,.9);
 tache(g,[[-104,-112,1],[-74,-127],[-57,-117,1],[-38,-128],[-6,-128],[24,-143],[58,-157],[92,-158],[160,-162],[160,-76],[60,-56],[-60,-56],[-62,-86,1],[-88,-88]],C.feu,.9);
 /* chanfrein sombre qui descend jusqu'à la truffe */
 tache(g,[[22,-196],[60,-206],[86,-188],[112,-172],[126,-150],[112,-144],[86,-152],[60,-156],[34,-166]],C.poil,.8);
 tache(g,[[-60,-246],[-70,-214],[-44,-222],[-14,-228],[14,-224],[16,-246]],C.poil3,1);
 /* taches de sourcil */
 tache(g,[[-40,-202],[-24,-213],[-6,-207],[-4,-196],[-22,-194]],C.feu,.7);tache(g,[[48,-207],[60,-214],[70,-206],[66,-198],[54,-198]],C.feu,.7);
 g.globalAlpha=.75+.25*cl(P.rg,0,1);tache(g,[[-64,-118],[-46,-125],[-29,-117],[-35,-104],[-56,-104]],C.joue,.6);g.globalAlpha=1;
 L.oeil(g,-18,-168,25,23,P,D.o,{cote:-1,inc:-3.6,f:.06,c:C.feu});L.oeil(g,60,-172,15,21,P,D.o,{cote:1,inc:-3,f:.06,c:C.feu});
 /* grosse truffe */
 tache(g,[[98,-164],[116,-174],[136,-168],[140,-153],[126,-142],[108,-146]],L.teinte(0),.6);coup(g,[[108,-163],[116,-167],[125,-164]],5,C.poil3);
 const b=D.b,o=P.bo;
 if(b==='o'){const h=6+o*22;const M=ech([[42,-117,1],[70,-114],[98,-122],[116,-128,1],[112,-118+h*.7],[92,-112+h],[62,-110+h*.8]],.5,2);poly(g,M);g.fillStyle=C.bouche;g.fill();g.save();g.clip();rond(g,86,-108+h*1.05,24,h*.62,C.langue);g.fillStyle=C.blanc;g.beginPath();g.moveTo(52,-120);g.lineTo(64,-118);g.lineTo(58,-105);g.fill();g.restore();encre(g,M,8,2)}
 else if(b==='plat')coup(g,[[58,-112],[82,-111],[106,-120]],7.5);else if(b==='vague')coup(g,[[48,-108],[60,-117,1],[72,-109],[86,-119,1],[104,-114]],7.5);
 else if(b==='dents'){const M=ech([[44,-121,1],[78,-119],[114,-130,1],[110,-110],[80,-101],[50,-105]],.5,2);poly(g,M);g.fillStyle=C.blanc;g.fill();encre(g,M,7,2);coup(g,[[48,-112],[80,-110],[110,-119]],4);for(const x of[62,78,94])coup(g,[[x,-120],[x+1,-111],[x,-102]],4)}
 else{coup(g,[[121,-144],[119,-133],[112,-125]],6.5);coup(g,[[34,-124],[44,-113],[62,-108],[86,-111],[112,-125]],8,null,2);coup(g,[[112,-125],[122,-120],[131,-126]],7);g.fillStyle=C.blanc;g.beginPath();g.moveTo(47,-112);g.lineTo(60,-109);g.lineTo(51,-97);g.closePath();g.fill();coup(g,[[46,-112],[51,-97,1],[60,-108]],4.8)}
 if(P.lg>.05){const l=P.lg,M=[[70,-112],[72,-96+l*16],[84,-86+l*18],[97,-94+l*16],[98,-115]];piece(g,M,C.langue,{l:8,gr:3,trous:[[84,-116,13]],dans(g){coup(g,[[84,-112],[85,-100],[84,-90+l*8]],4,C.bouche)}})}
 g.restore()}
function dessine(g,E,t,pal){C=pal;L.pal(C);const P=E.p,D=E.d,S=E.s;g.save();L.socle(g,E,144,-6);queue(g,P,S,t);
 if(!D.assis){L.pied(g,-54,-1,P,0,C.poil,C.feu);L.pied(g,52,1,P,0,C.poil,C.feu)}
 /* corps roulé : trois tours de pâte, le poitrail dépasse */
 const O=ech([[-74,2],[-104,-8],[-114,-30],[-103,-49,1],[-110,-64],[-99,-82,1],[-94,-104],[-60,-118],[64,-118],[92,-100],[98,-80,1],[108,-62],[100,-47,1],[110,-28],[100,-7],[76,2]],1.1,7);poly(g,O);g.fillStyle=C.pate;g.fill();g.save();g.clip();
 tache(g,[[-140,-120],[-84,-120],[-90,-84],[-82,-50,1],[-92,-44],[-78,-12,1],[-60,14],[-140,20]],C.pate2,1);tache(g,[[-140,-12],[-60,-8],[0,-3],[60,-8],[140,-16],[140,20],[-140,20]],C.pate2,1);
 for(const[x,y,r]of[[-62,-70,-.15],[-66,-34,-.1],[84,-66,.2],[88,-34,.15]]){g.save();g.translate(x,y);g.rotate(r);tache(g,[[-12,-5],[4,-8],[13,-2],[4,5],[-10,5]],C.pate3,.5);g.restore()}
 coup(g,[[-108,-50],[-60,-40],[0,-36],[56,-39],[106,-49]],9);coup(g,[[-104,-84],[-60,-74],[0,-70],[50,-73],[104,-82]],9);
 for(const[x,y]of[[-34,-26],[-8,-23],[20,-24],[48,-27]])coup(g,[[x,y],[x+5,y+8],[x+6,y+17]],5.5,C.croute);
 tache(g,[[-44,-130],[-44,-84],[-34,-52],[-22,-58,1],[-10,-26],[4,-36,1],[16,-19],[30,-40,1],[44,-54],[58,-84],[62,-130]],C.lis,.8);tache(g,[[-36,-130],[-36,-86],[-29,-64],[-19,-68,1],[-9,-36],[4,-46,1],[16,-29],[28,-49,1],[39,-63],[50,-86],[54,-130]],C.feu,.8);
 g.restore();encre(g,O,LW,7);
 g.save();L.tete(g,P,-70);
 oreilleD(g,P.ored*.9+(S.o||0)*.7-P.wag*.05);
 const T=ech(TETE,1.1,6);poly(g,T);g.fillStyle=C.poil;g.fill();g.save();g.clip();tache(g,[[-140,-240],[-96,-200],[-80,-160],[-86,-128],[-74,-100],[-70,-70],[-140,-70]],C.poil2,1);visage(g,P,D);g.restore();encre(g,T,LW,6);
 oreilleG(g,-P.oreg*.8+(S.o||0)+P.tr*-.2);
 L.bulleNez(g,136+P.tx*8,-150+P.ty*9,P.bul);g.restore();
 if(D.assis){L.pied(g,-54,-1,P,1,C.poil,C.feu);L.pied(g,58,1,P,1,C.poil,C.feu)}
 L.patte(g,-82,-72,P.agx,P.agy,-1,C.poil,C.feu);L.patte(g,82,-72,P.adx,P.ady,1,C.poil,C.feu);g.restore()}
const pal=o=>({...base,...o});
BANDE.push({id:'teckroissant',nom:'Teckroissant',quoi:'Teckel + croissant',fond:['#0f8f8a','#22b8a0','#66d6b4'],motif:'croissant',E:.96,boite:[176,152,250],dessine,
 repos:{wag:0,agx:-40,agy:-46,adx:44,ady:-45},haut:{agx:-122,agy:-100,adx:120,ady:-98},ventre:{agx:-18,agy:-40,adx:32,ady:-40},bas:{agx:-28,agy:-38,adx:42,ady:-38},bouche:[86,-114],nez:[136,-150],
 coloris:[
 {nom:'Beurre',rang:0,c:pal({pate:'#efab46',pate2:'#d07f2a',pate3:'#ffd98a',croute:'#a9561c',poil:'#8c4a2c',poil2:'#6b3421',poil3:'#b8683f',feu:'#f2bf7c',lis:'#d98a3f',oreille:'#74391f',oreille2:'#52241a',joue:'#f0857c'})},
 {nom:'Chocolat',rang:1,c:pal({pate:'#7d4530',pate2:'#5a2c22',pate3:'#b9775a',croute:'#33160f',poil:'#efd3a5',poil2:'#d3a878',poil3:'#fff0d0',feu:'#fff4dd',lis:'#e6a765',oreille:'#d79a5e',oreille2:'#ad6d3e',joue:'#f58f86'})},
 {nom:'Myrtille',rang:2,c:pal({pate:'#8d86e0',pate2:'#5f55b8',pate3:'#cbc8ff',croute:'#3f328e',poil:'#3d3560',poil2:'#2b2448',poil3:'#6a5f98',feu:'#ffc9a0',lis:'#f58a6a',oreille:'#332a55',oreille2:'#211a3c',joue:'#ff8f94',n1:[54,20,50],n2:[24,18,66]})},
 {nom:'Feuille d’or',rang:3,c:pal({pate:'#ffd23f',pate2:'#f09c1e',pate3:'#fff3b0',croute:'#c56a14',poil:'#f7f1e6',poil2:'#d5c8cf',poil3:'#ffffff',feu:'#ffd88a',lis:'#f5a53a',oreille:'#efa03a',oreille2:'#c96f1e',joue:'#ff9a88',ombre:'#0b3a45'})}]});
})();
