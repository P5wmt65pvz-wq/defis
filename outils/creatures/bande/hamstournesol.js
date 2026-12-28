/* Hamstournesol : hamster + tournesol. Un mini-lion : la crinière est faite de pétales, le visage est le cœur sombre de la fleur. */
(()=>{const L=ENCRE,{LW,mix,cl,piece,tache,coup,rond,encre,ech,poly}=L;let C;
const base={blanc:'#fffdf6',oeil:'#2b1417',oeil2:'#8a4a2a',bouche:'#5e1420',langue:'#ee6f6f',n0:[34,14,18],n1:[72,24,16],n2:[34,20,44]};
/* pétales : longueurs, largeurs et pointes toutes différentes, courts dessous pour laisser voir les pattes */
const AR=[-2.95,-2.5,-2.08,-1.66,-1.24,-.84,-.42,.03,.48,2.7],AV=[-3.18,-2.74,-2.3,-1.88,-1.45,-1.03,-.62,-.2,.26,2.98];
function petales(g,P,arr){const k=1+P.her*.17;(arr?AR:AV).forEach((a,i)=>{const h=Math.sin(i*2.7+(arr?0:1.3)),bas=Math.max(0,Math.sin(a)),l=(arr?164:146)*(1+h*.05)*(1-bas*.3)*k,b=(arr?27:29)*(1+Math.cos(i*1.9)*.1),r0=70;g.save();g.rotate(a+Math.sin(i*2.1+P.balance)*.03+P.her*.05*(i%2?1:-1));
  piece(g,[[r0,-b*.7],[r0+(l-r0)*.42,-b*1.1],[l-20,-b*.62],[l,h*7,1],[l-24,b*.72],[r0+(l-r0)*.38,b*1.06],[r0,b*.7]],arr?C.petale2:C.petale,{l:10.5,gr:i+3,trous:[[r0,0,26]],dans(g){tache(g,[[r0-4,b*.1],[r0+34,b*.25,1],[l-26,h*5],[l+6,h*7],[l-14,b*1.3],[r0-4,b*1.4]],arr?C.petale3:C.petale2,.6);coup(g,[[r0+30,-6],[r0+44,-4],[r0+56,-2]],4.5,arr?C.petale3:C.petale2)}});g.restore()})}
function tetep(P){const j=P.sp,q=P.sp2;return[[-58,-78],[-86,-86,1],[-84,-97],[-112-j*26,-106,1],[-104-j*34,-124],[-108-j*24,-152],[-97,-194],[-64,-223],[-12,-236],[44,-231],[84,-208],[104,-172],[108+q*18,-140],[120+q*20,-122,1],[104+q*12,-111],[106,-94,1],[84,-88],[60,-76],[28,-69],[-18,-68]]}
function oreille(g,x,y,r,s,gr){g.save();g.translate(x,y);g.rotate(r);g.scale(s,1);piece(g,[[-29,24],[-35,-8],[-20,-37],[4,-42],[25,-24],[29,22]],C.corps,{l:LW,gr,trous:[[0,36,32]],dans(g){tache(g,[[-20,26],[-23,-5],[-9,-26],[5,-27],[15,-9],[14,26]],C.oreille,.8);tache(g,[[2,28],[-2,2],[6,-14],[16,0],[16,28]],C.corps2,.6)}});g.restore()}
function graine(g,x,y,r,k){if(k<.05)return;g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);piece(g,[[0,-36,1],[16,-10],[14,15],[0,26],[-15,14],[-15,-11]],C.graine2,{l:9,gr:3,dans(g){tache(g,[[-9,-30],[-3,-30],[-4,30],[-10,30]],C.graine,.4);tache(g,[[4,-24],[9,-18],[8,30],[3,30]],C.graine,.4)}});g.restore()}
function visage(g,P,D){const j=P.sp,q=P.sp2;g.save();g.translate(P.tx*8,P.ty*9);
 /* cœur de tournesol : masque sombre à bord déchiré, piqué de graines sur le front */
 tache(g,[[-104,-168,1],[-92,-210],[-60,-250],[70,-250],[112,-190],[112,-150,1],[96,-141],[84,-128,1],[66,-140],[50,-132],[34,-146],[16,-128],[-2,-130,1],[-20,-116],[-38,-122,1],[-54,-110],[-68,-126,1],[-84,-126],[-86,-146,1]],C.coeur,.9);
 tache(g,[[-70,-250],[-60,-214],[-30,-222],[8,-226],[14,-250]],C.coeur2,.9);
 for(const[x,y,s]of[[-52,-203,1],[-31,-213,.9],[-8,-206,1.1],[14,-217,.9],[34,-206,1.05],[56,-212,.9],[20,-194,.8],[74,-196,.8],[-72,-184,.8]])tache(g,[[x,y-8*s,1],[x+5*s,y],[x,y+8*s,1],[x-5*s,y]],C.graine2,.3);
 /* joues et museau clairs, liseré */
 tache(g,[[-130-j*30,-150],[-92,-140,1],[-80,-130],[-66,-136,1],[-56,-118],[-38,-128,1],[-20,-124],[-4,-138],[30,-154],[62,-150],[84,-134,1],[98,-150],[130+q*20,-150],[130+q*20,-96],[88,-82],[74,-92,1],[60,-78],[44,-86],[26,-72,1],[8,-82],[-14,-72,1],[-30,-86],[-54,-78,1],[-62,-92],[-120-j*20,-92]],C.lis,.8);
 tache(g,[[-130-j*30,-140],[-92,-130,1],[-80,-121],[-66,-126,1],[-54,-108],[-38,-119,1],[-18,-115],[0,-130],[32,-146],[60,-142],[84,-124,1],[99,-140],[130+q*20,-140],[130+q*20,-104],[90,-92],[75,-101,1],[60,-88],[44,-95],[26,-82,1],[8,-92],[-14,-82,1],[-31,-95],[-52,-88,1],[-64,-100],[-120-j*20,-100]],C.ventre,.8);
 g.globalAlpha=.75+.25*cl(P.rg,0,1);tache(g,[[-90-j*16,-117],[-72-j*8,-124],[-56,-116],[-62,-104],[-82-j*12,-103]],C.joue,.6);tache(g,[[88,-120],[100,-124],[109+q*10,-117],[103,-107],[91,-108]],C.joue,.6);g.globalAlpha=1;
 L.oeil(g,-18,-164,25,23,P,D.o,{cote:-1,inc:4,c:C.ventre});L.oeil(g,78,-166,15,21,P,D.o,{cote:1,inc:3.4,c:C.ventre});
 tache(g,[[29,-151],[42,-156],[56,-150],[52,-140],[43,-135],[33,-141]],C.nez,.4);coup(g,[[36,-149],[41,-151],[46,-150]],4,C.blanc);
 g.save();g.translate(42,-118);const b=D.b;
 if(b==='.'||b==='w'){coup(g,[[1,-16],[1,-7]],6);const m=ech([[-11,-5],[11,-6],[10,14],[1,17],[-9,14]],.3,2);poly(g,m);g.fillStyle=C.blanc;g.fill();encre(g,m,6,2);coup(g,[[.5,-2],[1,6],[.5,14]],4);coup(g,[[-36,-13],[-25,-2],[-10,-1],[1,-8],[12,-2],[24,-3],[33,-12]],7.8,null,2)}else L.bouche(g,P,b,1.1,{});g.restore();
 g.restore()}
function dessine(g,E,t,pal){C=pal;L.pal(C);const P=E.p,D=E.d,S=E.s;P.balance=t*1.6;g.save();L.socle(g,E,140,-4);
 if(!D.assis){L.pied(g,-46,-1,P,0,C.coeur,C.joue);L.pied(g,48,1,P,0,C.coeur,C.joue)}
 /* deux feuilles dans le dos, comme une queue */
 const f=(x,y,r,s,gr)=>{g.save();g.translate(x,y);g.rotate(r+Math.sin(t*2+gr)*.04+(S.q||0)*.02);g.scale(s,s);piece(g,[[14,14],[-22,20],[-62,8],[-88,-16,1],[-76,-28],[-92,-48,1],[-50,-42],[-8,-26],[16,-6]],C.feuille,{l:10.5,gr,dans(g){tache(g,[[24,8],[-22,-2],[-90,-34],[-80,30],[10,34]],C.feuille2,.8);coup(g,[[8,-1],[-28,-10],[-66,-24]],5,C.feuille3)}});g.restore()};f(-80,-22,-.1,.98,4);f(-84,-40,.5,.72,6);
 /* corps */
 const B=ech([[-66,1],[-90,-13],[-97,-46],[-86,-84],[-60,-110],[66,-110],[86,-82],[96,-46],[90,-13],[68,1]],1.1,5);poly(g,B);g.fillStyle=C.corps;g.fill();g.save();g.clip();
 tache(g,[[-150,-140],[-70,-140],[-70,-60,1],[-78,-46],[-64,-22,1],[-72,-14],[-52,14],[-150,20]],C.corps2,1);tache(g,[[-28,14],[-40,-26],[-32,-110],[72,-110],[80,-28],[72,14]],C.lis,.8);tache(g,[[-20,14],[-31,-26],[-24,-110],[64,-110],[72,-28],[65,14]],C.ventre,.8);
 tache(g,[[-24,14],[-14,-9,1],[-2,-3],[13,-13,1],[28,-4],[43,-11,1],[56,-3],[70,-10,1],[76,14]],C.ventre2,.8);for(const[x,y]of[[12,-34],[25,-37],[39,-33]])coup(g,[[x,y],[x-1,y+6],[x,y+12]],5.5,C.ventre2);
 coup(g,[[-78,-44],[-82,-36],[-80,-27]],6,C.trait);coup(g,[[-66,-34],[-69,-27],[-67,-19]],6,C.trait);g.restore();encre(g,B,LW,5);
 /* crinière, puis visage par-dessus */
 g.save();L.tete(g,P,-62);g.save();g.translate(4,-152);petales(g,P,true);petales(g,P,false);g.restore();
 oreille(g,80,-218,.5+P.ored+(S.o||0)*.8,.84,4);oreille(g,-68,-214,-.5+P.oreg+(S.o||0),1.02,3);
 const O=ech(tetep(P),1.1,6);poly(g,O);g.fillStyle=C.corps;g.fill();g.save();g.clip();tache(g,[[-150,-190],[-100,-190],[-88,-150],[-96,-120],[-80,-90],[-150,-80]],C.corps2,1);visage(g,P,D);g.restore();encre(g,O,LW,6);
 g.restore();
 if(D.assis){L.pied(g,-46,-1,P,1,C.coeur,C.joue);L.pied(g,52,1,P,1,C.coeur,C.joue)}
 L.patte(g,-76,-74,P.agx,P.agy,-1,C.coeur,C.lis);L.patte(g,78,-74,P.adx,P.ady,1,C.coeur,C.lis);
 if(D.graine)graine(g,(P.agx+P.adx)/2+2,(P.agy+P.ady)/2-16,.1,P.gr===undefined?1:P.gr);
 g.save();L.tete(g,P,-62);L.bulleNez(g,54+P.tx*8,-146+P.ty*9,P.bul);g.restore();g.restore()}
const pal=o=>({...base,...o});
BANDE.push({id:'hamstournesol',nom:'Hamstournesol',quoi:'Hamster + tournesol',fond:['#1b6fe0','#28b4ee','#58d2f5'],motif:'fleur',E:.92,boite:[170,170,318],dessine,
 repos:{agx:-38,agy:-40,adx:46,ady:-39,gr:1},haut:{agx:-124,agy:-104,adx:124,ady:-102},ventre:{agx:-14,agy:-34,adx:36,ady:-34},bas:{agx:-26,agy:-36,adx:44,ady:-36},bouche:[42,-114],nez:[54,-146],
 coloris:[
 {nom:'Plein été',rang:0,c:pal({corps:'#d98a45',corps2:'#ad5f2f',trait:'#7c3f24',ventre:'#fff3d6',ventre2:'#f5d4a0',lis:'#f5901f',petale:'#ffcb2b',petale2:'#f79c1d',petale3:'#d96a18',coeur:'#6d3520',coeur2:'#8c4a2a',oreille:'#f0978a',patte:'#e9a45f',joue:'#f18a80',nez:'#c94f55',graine:'#3d2a2e',graine2:'#f3dfb8',feuille:'#7cbc3e',feuille2:'#4c8f38',feuille3:'#c4e36a'})},
 {nom:'Crépuscule',rang:1,c:pal({corps:'#8f7bb5',corps2:'#64528f',trait:'#43366a',ventre:'#fff1e2',ventre2:'#f0cdb8',lis:'#ff8c61',petale:'#ff7a59',petale2:'#e0486a',petale3:'#a82c64',coeur:'#3c2c60',coeur2:'#574285',oreille:'#ffb0a0',patte:'#a893cc',joue:'#ff9a90',nez:'#d2486a',graine:'#2f2446',graine2:'#ffd9a0',feuille:'#4bb39a',feuille2:'#2b7f7f',feuille3:'#a5e8c6',n2:[30,20,60]})},
 {nom:'Cerisier',rang:2,c:pal({corps:'#f6e3d3',corps2:'#dcb3a8',trait:'#b98484',ventre:'#fffaf2',ventre2:'#f8dccf',lis:'#f79aa8',petale:'#ff9fc0',petale2:'#f0668f',petale3:'#c23d72',coeur:'#8a2f56',coeur2:'#b04a74',oreille:'#ff9fb0',patte:'#f2cdc0',joue:'#ff8f9c',nez:'#d6476e',graine:'#5a2440',graine2:'#ffe3ea',feuille:'#8ccf6c',feuille2:'#559c58',feuille3:'#d6f39a'})},
 {nom:'Nuit d’or',rang:3,c:pal({corps:'#3c3f78',corps2:'#272858',trait:'#15163a',ventre:'#fff0c4',ventre2:'#f0cf83',lis:'#ffb52e',petale:'#ffd84a',petale2:'#f0a21f',petale3:'#b8651a',coeur:'#1d1d44',coeur2:'#33336a',oreille:'#ffb85c',patte:'#5458a0',joue:'#ffa06a',nez:'#ffb52e',graine:'#ffcf3f',graine2:'#fff2b8',feuille:'#35b0a4',feuille2:'#1f6f80',feuille3:'#a0f0d6',n0:[14,12,36],n1:[42,14,44],n2:[16,22,66]})}]});
})();
