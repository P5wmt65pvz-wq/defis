/* Teckroissant : teckel + croissant. Le corps EST le croissant : pointes, bosses, feuilletage. */
(()=>{const L=ENCRE,{LW,mix,cl,piece,tache,coup,rond,encre,ech,poly,membre}=L;let C;
const base={blanc:'#fffdf6',oeil:'#2c1512',oeil2:'#80492c',bouche:'#5e1420',langue:'#f0777c',n0:[36,16,14],n1:[84,32,14],n2:[40,20,40]};
/* bosses du croissant : chaque bosse est un tour de pâte */
const B0=[[-168,-70,1],[-158,-92],[-140,-100],[-124,-96,1],[-112,-122],[-86,-134],[-60,-124,1],[-42,-143],[-8,-149],[22,-136,1],[42,-140],[66,-130],[82,-104],[84,-66],[70,-34],[40,-24,1],[12,-16],[-22,-15],[-44,-24,1],[-68,-17],[-98,-24],[-112,-38,1],[-134,-34],[-156,-48]];
function pate(g,x,s,P,loin){g.save();const l=P.pie;g.translate(x,-20+l*6);g.rotate(s*l*.5);piece(g,[[-17,-18],[-17,8],[-20,18],[-10,24],[12,24],[27,20],[24,8],[16,4],[17,-18]],loin?C.poil2:C.poil,{l:9.5,gr:x>0?4:3,trous:[[0,-24,20]],dans(g){tache(g,[[-24,6],[-6,2],[10,7],[34,0],[34,30],[-24,30]],C.feu,.6)}});coup(g,[[9,13],[11,17],[9,21]],4);coup(g,[[18,13],[19,17],[17,21]],4);g.restore()}
function oreille(g,x,y,a,loin,l=1){g.save();g.translate(x,y);g.rotate(a);piece(g,loin?[[-14,-6],[4,-15],[20,-2],[25,34],[18,62],[4,69],[-7,52],[-12,20]]:[[-20,-4],[0,-17],[21,-6],[27,30],[24,68],[8,84],[-13,76],[-24,44]],loin?C.poil2:C.oreille,{gr:loin?6:4,trous:[[0,-14,16]],dans(g){tache(g,[[-30,40],[-10,50],[8,38],[40,50],[40,100],[-30,100]],C.oreille2,.8);if(!loin){coup(g,[[-8,14],[-11,28],[-9,40]],5,C.oreille2);coup(g,[[6,10],[5,22],[7,32]],5,C.oreille2)}}});g.restore()}
function dessine(g,E,t,pal){C=pal;L.pal(C);const P=E.p,D=E.d,S=E.s;g.save();L.socle(g,E,170,-26);
 /* queue fine qui remue */
 const q=(S.q||0)*.02+Math.sin(t*(3+P.wag*17))*(.06+P.wag*.32);g.save();g.translate(-146,-84);g.rotate(q);piece(g,[[14,14],[-10,6],[-30,-20],[-34,-54],[-22,-78,1],[-14,-50],[-4,-26],[18,-10]],C.poil,{l:10.5,gr:5,trous:[[16,2,16]],dans(g){tache(g,[[-60,-40],[-28,-46],[-24,-56],[0,-52],[0,-90],[-60,-90]],C.feu,.5)}});g.restore();
 pate(g,-104,-1,P,1);pate(g,58,1,P,1);
 const ond=Math.sin(t*4)*.8,O=ech(B0.map(p=>[p[0],p[1]*(1+(P.hy||0)*-.0012)+(p[1]<-90?ond:0),p[2]]),1,7);poly(g,O);g.fillStyle=C.pate;g.fill();g.save();g.clip();
 /* dessous cuit, dessus doré */
 tache(g,[[-180,-52],[-140,-58],[-112,-50],[-84,-46],[-44,-44],[0,-42],[44,-50],[90,-64],[96,0],[-180,0]],C.pate2,1);
 tache(g,[[-104,-114],[-86,-126],[-70,-120],[-84,-112],[-98,-104]],C.pate3,.8);tache(g,[[-40,-132],[-10,-141],[10,-134],[-12,-126],[-34,-120]],C.pate3,.8);tache(g,[[34,-130],[50,-133],[62,-124],[46,-120]],C.pate3,.8);tache(g,[[-152,-86],[-140,-93],[-132,-88],[-144,-80]],C.pate3,.6);
 /* plis de pâte brunis */
 for(const[a,b,c,d]of[[[-124,-98],[-118,-76],[-114,-56],[-112,-34]],[[-60,-126],[-46,-94],[-40,-58],[-44,-20]],[[22,-138],[36,-104],[44,-62],[40,-20]]]){tache(g,[a,[b[0]+11,b[1]],[c[0]+12,c[1]],[d[0]+3,d[1]],[c[0]-1,c[1]],[b[0]-1,b[1]]],C.croute,.6);coup(g,[a,b,c,d],8)}
 for(const l of[[[-98,-96],[-90,-78],[-88,-62]],[[-80,-104],[-70,-84],[-68,-70]],[[-28,-110],[-18,-88],[-16,-66]],[[-4,-116],[8,-92],[10,-74]],[[56,-112],[64,-92],[64,-76]],[[-142,-74],[-136,-62],[-136,-54]]])coup(g,l,5.5,C.croute);
 g.restore();encre(g,O,LW,7);
 pate(g,-72,-1,P,0);pate(g,28,1,P,0);
 /* tête : elle part du bout du croissant */
 g.save();g.translate(66+P.tx*8,-112+P.hy*1.1);g.rotate(P.tr*.7+P.ty*.12);g.scale(1.06,1.06);
 oreille(g,34,-88,-.42+(S.o||0)-P.ored*1,1);
 const T=ech([[-38,26],[-52,-12],[-48,-62],[-24,-96],[16,-107],[52,-94],[68,-64],[84,-50],[104,-40],[111,-22],[101,0],[74,13],[48,24],[24,38],[-10,40]],1,5);poly(g,T);g.fillStyle=C.poil;g.fill();g.save();g.clip();
 tache(g,[[-60,60],[-60,-20],[-34,-12],[-20,14],[4,24],[30,20],[30,60]],C.poil2,.8);
 tache(g,[[30,60],[26,14],[40,-6],[62,-22],[88,-28],[128,-34],[140,10],[80,60]],C.lis,.7);tache(g,[[34,60],[33,17],[46,0],[66,-14],[90,-20],[130,-24],[140,10],[80,60]],C.feu,.7);
 tache(g,[[-30,60],[-20,34],[-4,26],[14,34,1],[22,24],[36,30],[40,60]],C.feu,.7);
 tache(g,[[0,-84],[12,-92],[24,-87],[20,-78],[6,-77]],C.feu,.5);tache(g,[[48,-85],[56,-84],[60,-76],[51,-75]],C.feu,.5);
 coup(g,[[-14,-88],[-4,-95],[8,-98]],6,C.poil3);
 if(P.rg>.03){g.globalAlpha=cl(P.rg,0,1)*.85;tache(g,[[14,-18],[30,-26],[44,-20],[38,-9],[20,-8]],C.joue,.6);g.globalAlpha=1}g.restore();
 encre(g,T,LW,5,[[-12,42,34]]);
 L.oeil(g,17,-51,18,21,P,D.o,{cote:1,f:-.1,inc:5,c:(D.o==='.')?undefined:C.feu});L.oeil(g,57,-53,9,17,P,D.o,{cote:-1,f:-.1,inc:4,c:(D.o==='.')?undefined:C.feu,ep:7});
 /* truffe et gueule */
 tache(g,[[92,-45],[107,-49],[118,-40],[116,-28],[104,-22],[94,-31]],L.teinte(0),.4);coup(g,[[100,-41],[105,-43],[110,-41]],4,'#b39a94');
 if(D.b==='o'){const h=6+P.bo*22,M=ech([[36,-2,1],[64,2],[98,-9,1],[97,h*.5],[77,h+2],[52,h]],.5,2);poly(g,M);g.fillStyle=C.bouche;g.fill();g.save();g.clip();rond(g,74,h+3,22,h*.6,C.langue);g.restore();encre(g,M,8,2);if(P.lg>.05)piece(g,[[64,h-4],[66,h+12+P.lg*12],[76,h+18+P.lg*12],[86,h+10+P.lg*10],[86,h-6]],C.langue,{l:7,am:.3,trous:[[76,h-6,12]]})}
 else if(D.b==='vague')coup(g,[[42,2],[56,-5,1],[70,4],[84,-4,1],[104,0]],7.5);else if(D.b==='plat')coup(g,[[46,0],[74,1],[106,-7]],7.5);
 else if(D.b==='dents'){const M=ech([[44,-6,1],[74,-6],[108,-14,1],[104,4],[74,11],[48,8]],.5,2);poly(g,M);g.fillStyle=C.blanc;g.fill();encre(g,M,7,2);coup(g,[[48,1],[74,2],[104,-5]],4);for(const x of[60,74,90])coup(g,[[x,-5],[x+.5,2],[x,8]],4)}
 else{if(P.lg>.05)piece(g,[[62,2],[64,15+P.lg*13],[74,21+P.lg*13],[84,13+P.lg*12],[83,-2]],C.langue,{l:6.5,am:.3,trous:[[73,-2,12]]});coup(g,[[30,-8],[43,4],[66,6],[88,-2],[101,-19]],8,null,2)}
 oreille(g,-31,-76,.2+(S.o||0)*1.2+P.oreg*1,0);
 L.bulleNez(g,112,-34,P.bul);g.restore();
 g.restore()}
const pal=o=>({...base,...o});
BANDE.push({id:'teckroissant',nom:'Teckroissant',quoi:'Teckel + croissant',fond:['#0f8f8a','#22b8a0','#66d6b4'],motif:'croissant',E:.88,boite:[172,196,236],dessine,
 repos:{wag:0},haut:{},ventre:{},bas:{},bouche:[150,-110],nez:[190,-146],
 coloris:[
 {nom:'Beurre',rang:0,c:pal({pate:'#efab46',pate2:'#d07f2a',pate3:'#ffd98a',croute:'#a9561c',poil:'#8c4a2c',poil2:'#6b3421',poil3:'#b8683f',feu:'#f2bf7c',lis:'#d98a3f',oreille:'#74391f',oreille2:'#52241a',joue:'#f0857c'})},
 {nom:'Chocolat',rang:1,c:pal({pate:'#7d4530',pate2:'#5a2c22',pate3:'#b9775a',croute:'#33160f',poil:'#efd3a5',poil2:'#d3a878',poil3:'#fff0d0',feu:'#fff4dd',lis:'#e6a765',oreille:'#d79a5e',oreille2:'#ad6d3e',joue:'#f58f86'})},
 {nom:'Myrtille',rang:2,c:pal({pate:'#8d86e0',pate2:'#5f55b8',pate3:'#cbc8ff',croute:'#3f328e',poil:'#3d3560',poil2:'#2b2448',poil3:'#6a5f98',feu:'#ffc9a0',lis:'#f58a6a',oreille:'#332a55',oreille2:'#211a3c',joue:'#ff8f94',n1:[54,20,50],n2:[24,18,66]})},
 {nom:'Feuille d’or',rang:3,c:pal({pate:'#ffd23f',pate2:'#f09c1e',pate3:'#fff3b0',croute:'#c56a14',poil:'#f7f1e6',poil2:'#d5c8cf',poil3:'#ffffff',feu:'#ffd88a',lis:'#f5a53a',oreille:'#efa03a',oreille2:'#c96f1e',joue:'#ff9a88',ombre:'#0b3a45'})}]});
})();
