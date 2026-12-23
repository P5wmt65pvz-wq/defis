/* Hamstournesol : hamster + tournesol. Une collerette de pétales, des bajoues, des graines. */
(()=>{const L=ENCRE,{LW,mix,cl,piece,tache,coup,rond,encre,ech,poly,membre}=L;let C;
const base={blanc:'#fffdf6',oeil:'#2b1417',oeil2:'#7a4128',bouche:'#5e1420',langue:'#ee6f6f',n0:[34,14,18],n1:[72,24,16],n2:[34,20,44]};
/* pétales : longueurs et largeurs toutes différentes */
const PET=[[-2.98,1.02,1],[-2.62,.93,1.06],[-2.3,1.08,.96],[-1.98,.98,1.05],[-1.66,1.1,1],[-1.33,.96,1.06],[-1.0,1.06,.96],[-.68,.94,1],[-.36,1.02,.94],[-.02,.9,.96],[.34,.96,.9],[2.72,.98,.98],[3.0,.9,.9]];
function petales(g,P,arr){const k=1.2+P.her*.17;PET.forEach(([a,l,w],i)=>{if((i%2===0)!==arr)return;const r0=62,r=(112+ (arr?14:4))*l*k,b=23*w;g.save();g.rotate(a+Math.sin(i*2.1+P.balance)*.035+P.her*.05*(i%2?1:-1));g.scale(a>-1.2&&a<1?.92:1,1);
  piece(g,[[r0,-b*.8],[r0+(r-r0)*.45,-b*1.12],[r-13,-b*.55],[r,b*.1,1],[r-17,b*.75],[r0+(r-r0)*.4,b*1.08],[r0,b*.8]],arr?C.petale2:C.petale,{l:10,gr:i+3,trous:[[r0,0,26]],dans(g){tache(g,[[r0-4,-30],[r0+20,-14],[r0+30,0,1],[r0+18,13],[r0-4,30]],arr?C.petale3:C.petale2,.6);coup(g,[[r0+26,-2],[r0+38,1],[r0+50,0]],4.5,arr?C.petale3:C.petale2)}});g.restore()})}
function masse(P){const j=P.sp,q=P.sp2;return[[-74,2],[-102,-14],[-112,-54],[-101-j*8,-86],[-111-j*32,-104],[-116-j*36,-132],[-106-j*22,-166],[-74,-203],[-28,-219],[24,-219],[66,-206],[94,-178],[104+q*14,-144],[105+q*22,-118],[92+q*8,-92],[103,-56],[97,-14],[72,2]]}
function graine(g,x,y,r,k){if(k<.05)return;g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);piece(g,[[0,-34,1],[15,-10],[13,14],[0,24],[-14,13],[-14,-11]],C.graine,{l:9,gr:3,dans(g){tache(g,[[-9,-30],[-3,-30],[-4,30],[-10,30]],C.graine2,.4);tache(g,[[4,-24],[9,-18],[8,30],[3,30]],C.graine2,.4)}});g.restore()}
function pied(g,x,s,P,assis){g.save();g.translate(x,assis?-3:1+P.pie*14);if(assis){g.rotate(s*.2);piece(g,[[-22,-2],[-18,-22],[1,-29],[19,-20],[22,0],[10,11],[-12,10]],C.patte,{l:10,gr:s<0?3:5,dans(g){tache(g,[[-9,-4],[0,-12],[11,-5],[8,5],[-6,6]],C.joue,.5);for(const[a,b]of[[-10,-15],[1,-19],[11,-14]])rond(g,a,b,3.6,4,C.joue)}})}else{g.rotate(P.pie*s*.3);piece(g,[[-22,3],[-19,-10],[-2,-15],[18,-11],[26,2],[13,9],[-11,9]],C.patte,{l:9,gr:s<0?3:5});coup(g,[[9,-6],[11,0],[9,5]],4,C.joue);coup(g,[[18,-5],[19,0],[17,4]],4,C.joue)}g.restore()}
function dessine(g,E,t,pal){C=pal;L.pal(C);const P=E.p,D=E.d;P.balance=t*1.6;g.save();L.socle(g,E,140,-4);const pl=L.plieur(P,-60,70,.5);
 if(!D.assis){pied(g,-46,-1,P);pied(g,48,1,P)}
 /* feuille dans le dos, comme une petite queue */
 g.save();g.translate(-88,-34);g.rotate(-.35+Math.sin(t*2)*.05+(E.s.q||0)*.02);piece(g,[[14,14],[-18,16],[-50,0],[-76,-30,1],[-40,-36],[-6,-24],[16,-6]],C.feuille,{l:10.5,gr:4,dans(g){tache(g,[[20,10],[-20,-2],[-76,-30],[-60,20],[10,30]],C.feuille2,.8);coup(g,[[6,0],[-22,-8],[-52,-20]],4.5,C.feuille3)}});g.restore();
 g.save();L.tete(g,P,-60);g.translate(-4,-146);petales(g,P,true);petales(g,P,false);g.restore();
 /* oreilles rondes, entre les pétales */
 g.save();L.tete(g,P,-60);for(const[x,y,r,s,k]of[[70,-204,.42+P.ored+(E.s.o||0),.86,1],[-60,-204,-.4+P.oreg+(E.s.o||0),1.02,0]]){g.save();g.translate(x,y);g.rotate(r);g.scale(s,1.02);piece(g,[[-25,22],[-31,-6],[-17,-31],[6,-34],[25,-16],[26,20]],C.corps,{l:LW,gr:k?4:3,trous:[[0,34,30]],dans(g){tache(g,[[-15,24],[-18,-3],[-7,-20],[7,-20],[15,-6],[13,24]],C.oreille,.7)}});g.restore()}g.restore();
 const O=ech(masse(P).map(pl),1.1,6);poly(g,O);g.fillStyle=C.corps;g.fill();g.save();g.clip();
 tache(g,[[-150,-160],[-108,-160],[-94,-126],[-100,-96],[-84,-74,1],[-92,-60],[-78,-34,1],[-86,-24],[-64,0,1],[-70,14],[-150,20]].map(pl),C.corps2,1);
 /* ventre */
 tache(g,[[-30,14],[-42,-28],[-34,-70],[-14,-104],[66,-104],[80,-70],[84,-28],[74,14]].map(pl),C.lis,.8);tache(g,[[-23,14],[-34,-28],[-26,-69],[-8,-104],[61,-104],[73,-68],[77,-28],[68,14]].map(pl),C.ventre,.8);
 tache(g,[[-26,14],[-14,-9,1],[-2,-3],[13,-13,1],[28,-4],[43,-11,1],[56,-3],[71,-10,1],[80,14]],C.ventre2,.8);for(const[x,y]of[[14,-32],[27,-35],[41,-31]])coup(g,[[x,y],[x-1,y+6],[x,y+12]],5.5,C.ventre2);
 coup(g,[[-88,-58],[-92,-50],[-90,-40]],6,C.trait);coup(g,[[-76,-48],[-79,-41],[-77,-32]],6,C.trait);
 g.save();L.tete(g,P,-60);const X=P.tx*8,Y=P.ty*8;g.translate(X,Y);
 /* cœur de tournesol sur le front, piqué de graines */
 tache(g,[[-66,-250],[74,-250],[84,-206],[68,-184],[52,-190,1],[40,-168],[24,-176,1],[8,-160],[-10,-176,1],[-28,-172],[-40,-190,1],[-62,-190]],C.coeur,.8);
 for(const[x,y]of[[-34,-202],[-14,-190],[6,-202],[8,-180],[26,-191],[46,-203],[-8,-212],[28,-211],[58,-194]]){const m=[[x,y-6],[x+4,y],[x,y+6],[x-4,y]];tache(g,m,C.graine2,.3)}
 /* joues claires, une de chaque taille */
 const j=P.sp,q=P.sp2;tache(g,[[-124-j*30,-150],[-92,-170],[-58,-164],[-38,-142],[-6,-130],[40,-128],[64,-146],[86,-164],[120+q*20,-150],[124+q*20,-104],[84,-88],[56,-84,1],[36,-90],[14,-80,1],[-8,-90],[-34,-82,1],[-52,-92],[-110-j*20,-92]],C.lis,.8);
 tache(g,[[-130-j*30,-142],[-92,-161],[-61,-155],[-40,-134],[-6,-122],[42,-121],[66,-138],[88,-155],[124+q*20,-142],[126+q*20,-108],[84,-96],[56,-92,1],[36,-98],[14,-88,1],[-8,-98],[-34,-90,1],[-52,-100],[-112-j*20,-98]],C.ventre,.8);
 g.globalAlpha=.55+.4*cl(P.rg,0,1);tache(g,[[-78-j*14,-126],[-60-j*8,-134],[-42,-126],[-48,-113],[-70-j*10,-112]],C.joue,.6);tache(g,[[84,-128],[96,-132],[106+q*10,-125],[100,-114],[86,-116]],C.joue,.6);g.globalAlpha=1;
 L.oeil(g,-28,-146,12,17,P,D.o,{cote:-1,bille:1,f:-.24});L.oeil(g,70,-148,9.5,16,P,D.o,{cote:1,bille:1,f:-.24});
 /* sourcils : l'air appliqué de celui qui prépare un mauvais coup */
 coup(g,[[-46,-172+P.bo*-5],[-32,-176+P.bo*-6],[-18,-170]],7,L.teinte(.4));coup(g,[[60,-170],[72,-176+P.bo*-6],[82,-171]],6.5,L.teinte(.4));
 tache(g,[[24,-139],[34,-143],[44,-138],[40,-130],[33,-127],[27,-131]],C.nez,.4);
 g.save();g.translate(33,-113+Math.max(0,P.lg)*2);
 if(D.b==='.'||D.b==='w'){coup(g,[[0,-13],[0,-6]],5.5);coup(g,[[-24,-10],[-12,0],[0,-6],[11,1],[22,-9]],7.5,null,2);const m=[[-8,-2],[8,-2],[7,13],[-7,12]];poly(g,ech(m,.3,2));g.fillStyle=C.blanc;g.fill();encre(g,ech(m,.3,2),5.5,2);coup(g,[[0,-1],[.4,5],[0,12]],3.5)}else L.bouche(g,P,D.b,1.05,{});g.restore();
 g.restore();g.restore();encre(g,O,LW,6);
 coup(g,[[-108-j*22,-92],[-90-j*4,-84],[-70,-86]].map(pl),10);coup(g,[[95+q*10,-96],[85,-88],[73,-89]].map(pl),9);
 if(D.assis){pied(g,-46,-1,P,1);pied(g,52,1,P,1)}
 if(D.graine)graine(g,(P.agx+P.adx)/2+2,(P.agy+P.ady)/2-10,.1,P.gr===undefined?1:P.gr);
 membre(g,-72,-72,P.agx,P.agy,13,C.patte,{r:14,bout:C.joue,doigts:1,gr:3,l:9.5});membre(g,80,-72,P.adx,P.ady,12,C.patte,{r:13,bout:C.joue,doigts:1,gr:6,l:9.5});
 const n=pl([44,-136]);L.bulleNez(g,n[0]+X,n[1]+Y,P.bul);g.restore()}
const pal=o=>({...base,...o});
BANDE.push({id:'hamstournesol',nom:'Hamstournesol',quoi:'Hamster + tournesol',fond:['#1b6fe0','#28b4ee','#58d2f5'],motif:'fleur',E:.86,boite:[158,142,292],dessine,
 repos:{agx:-26,agy:-58,adx:50,ady:-57,gr:1},haut:{agx:-124,agy:-104,adx:124,ady:-102},ventre:{agx:-6,agy:-50,adx:38,ady:-50},bas:{agx:-20,agy:-54,adx:44,ady:-54},bouche:[34,-104],nez:[44,-138],
 coloris:[
 {nom:'Plein été',rang:0,c:pal({corps:'#d98a45',corps2:'#ad5f2f',trait:'#7c3f24',ventre:'#fff3d6',ventre2:'#f5d4a0',lis:'#f5901f',petale:'#ffcb2b',petale2:'#f79c1d',petale3:'#d96a18',coeur:'#6d3520',oreille:'#f0978a',patte:'#e9a45f',joue:'#f18a80',nez:'#c94f55',graine:'#3d2a2e',graine2:'#f3dfb8',feuille:'#7cbc3e',feuille2:'#4c8f38',feuille3:'#c4e36a'})},
 {nom:'Crépuscule',rang:1,c:pal({corps:'#8f7bb5',corps2:'#64528f',trait:'#43366a',ventre:'#fff1e2',ventre2:'#f0cdb8',lis:'#ff8c61',petale:'#ff7a59',petale2:'#e0486a',petale3:'#a82c64',coeur:'#3c2c60',oreille:'#ffb0a0',patte:'#a893cc',joue:'#ff9a90',nez:'#d2486a',graine:'#2f2446',graine2:'#ffd9a0',feuille:'#4bb39a',feuille2:'#2b7f7f',feuille3:'#a5e8c6',n2:[30,20,60]})},
 {nom:'Cerisier',rang:2,c:pal({corps:'#f6e3d3',corps2:'#dcb3a8',trait:'#b98484',ventre:'#fffaf2',ventre2:'#f8dccf',lis:'#f79aa8',petale:'#ff9fc0',petale2:'#f0668f',petale3:'#c23d72',coeur:'#8a2f56',oreille:'#ff9fb0',patte:'#f2cdc0',joue:'#ff8f9c',nez:'#d6476e',graine:'#5a2440',graine2:'#ffe3ea',feuille:'#8ccf6c',feuille2:'#559c58',feuille3:'#d6f39a'})},
 {nom:'Nuit d’or',rang:3,c:pal({corps:'#3c3f78',corps2:'#272858',trait:'#15163a',ventre:'#fff0c4',ventre2:'#f0cf83',lis:'#ffb52e',petale:'#ffd84a',petale2:'#f0a21f',petale3:'#b8651a',coeur:'#1d1d44',oreille:'#ffb85c',patte:'#5458a0',joue:'#ffa06a',nez:'#ffb52e',graine:'#ffcf3f',graine2:'#fff2b8',feuille:'#35b0a4',feuille2:'#1f6f80',feuille3:'#a0f0d6',n0:[14,12,36],n1:[42,14,44],n2:[16,22,66]})}]});
})();
