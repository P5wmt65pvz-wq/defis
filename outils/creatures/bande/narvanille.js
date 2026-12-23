/* Narvanille : narval + glace à la vanille. La corne est un cornet, le glaçage lui fait une mèche, la queue remonte derrière lui. */
(()=>{const L=ENCRE,{LW,cl,piece,tache,coup,rond,encre,ech,poly}=L;let C;
const base={blanc:'#fffdf6',oeil:'#1f1c33',oeil2:'#5a5f96',bouche:'#5a1230',langue:'#f07a86',cerise:'#e8354a',cerise2:'#a81d42',n0:[18,16,36],n1:[62,20,38],n2:[16,34,72]};
function corne(g,P,t){g.save();g.translate(52,-216);g.scale(1.12,1.12);g.rotate(.3+(P.co||0));
 piece(g,[[-29,18],[-22,-22],[-12,-62],[0,-104,1],[11,-62],[22,-20],[29,16]],C.gaufre,{l:LW,gr:3,trous:[[0,24,28]],dans(g){tache(g,[[6,-110],[40,-60],[40,20],[12,20],[8,-40]],C.gaufre2,.8);for(const y of[4,-20,-44,-68])coup(g,[[-32,y+10],[0,y-2],[32,y-20]],5.5,C.gaufre3);for(const y of[-6,-30,-56])coup(g,[[-30,y-16],[0,y],[30,y+12]],5,C.gaufre3);coup(g,[[-15,-14],[-9,-44],[-4,-66]],5,C.blanc)}});
 const k=P.sp;if(k>.04){g.translate(1,-92);g.scale(k*.9,k*.9);piece(g,[[-30,10],[-34,-8],[-22,-20],[-21,-34],[-9,-42],[-2,-60,1],[9,-41],[20,-33],[21,-20],[33,-9],[28,10],[0,16]],C.creme,{l:10,gr:3,dans(g){tache(g,[[4,-60],[40,-40],[40,20],[-6,20],[10,4],[8,-14],[12,-26]],C.creme2,.8);coup(g,[[-22,-15],[-4,-9],[17,-17]],4.5,C.creme2);coup(g,[[-14,-32],[0,-28],[12,-33]],4.5,C.creme2)}})}g.restore()}
/* queue : une tige qui remonte, deux palmes en éventail */
function queue(g,P,S,t){const a=Math.max(-.2,Math.min(.2,(S.q||0)*.012))+Math.sin(t*2)*.04-P.pie*.12;g.save();g.translate(-76,-28);g.rotate(a);
 piece(g,[[26,26],[-24,24],[-66,4],[-90,-34],[-94,-66],[-66,-70],[-54,-44],[-26,-24],[20,-22]],C.corps,{l:LW,gr:4,trous:[[24,2,34]],dans(g){tache(g,[[30,10],[-24,6],[-62,-14],[-84,-60],[-120,-50],[-90,20],[-20,40],[30,40]],C.corps2,.9);tache(g,[[-34,-22],[-52,-36],[-60,-58],[-72,-60],[-66,-34],[-44,-14]],C.corps3,.6)}});
 g.translate(-81,-68);g.rotate(-.12+a*.8);piece(g,[[-12,10],[-40,4],[-68,-20],[-78,-54,1],[-46,-52],[-18,-40],[-2,-28,1],[16,-46],[44,-60],[70,-58,1],[62,-28],[38,-2],[12,10]],C.corps,{l:LW,gr:6,dans(g){tache(g,[[-16,14],[-50,0],[-90,-50],[-70,-46],[-40,-22],[-6,-10],[30,-20],[80,-50],[70,0],[20,24]],C.corps2,.9);coup(g,[[-56,-40],[-40,-28],[-24,-22]],5,C.corps3);coup(g,[[26,-38],[40,-44],[52,-46]],5,C.corps3)}});g.restore()}
const CORPS=[[-76,2],[-101,-12],[-111,-46],[-106,-82],[-110,-120],[-104,-164],[-84,-206],[-46,-232],[0,-240],[46,-234],[84,-210],[106,-170],[113,-126],[105,-84],[108,-46],[98,-12],[74,2]];
const GL=[[-130,-150],[-112,-166],[-104,-146],[-100,-120],[-91,-112],[-83,-122],[-80,-152],[-72,-172],[-62,-174],[-55,-160],[-46,-151],[-36,-160],[-28,-186],[-12,-196],[4,-190],[12,-174],[23,-170],[32,-180],[38,-198],[54,-202],[66,-190],[76,-187],[84,-196],[96,-206],[130,-200],[130,-270],[-130,-270]];
function visage(g,P,D){g.save();g.translate(P.tx*8,P.ty*8);
 /* masque plus sombre autour des yeux, taches de rousseur */
 tache(g,[[-124,-128,1],[-96,-140],[-78,-176],[-40,-196],[-4,-196],[26,-184],[40,-162],[30,-146],[6,-134],[-22,-128],[-42,-114,1],[-56,-120],[-78,-104,1],[-90,-114]],C.corps2,.9);tache(g,[[50,-164],[60,-186],[84,-194],[104,-184],[120,-160],[126,-118,1],[108,-128],[96,-120,1],[82,-138],[62,-146]],C.corps2,.9);
 /* bas du visage clair, une vague, liseré */
 tache(g,[[-140,-104,1],[-92,-112],[-76,-100,1],[-54,-116],[-38,-108,1],[-14,-126],[16,-136],[48,-146],[76,-138],[92,-120,1],[106,-128],[140,-118],[118,-82],[92,-74],[70,-56],[-24,-56],[-46,-74],[-100,-82]],C.lis,.8);tache(g,[[-140,-94,1],[-92,-102],[-76,-90,1],[-53,-106],[-37,-98,1],[-12,-116],[18,-127],[48,-137],[74,-129],[91,-110,1],[107,-118],[140,-108],[114,-88],[86,-80],[66,-50],[-20,-50],[-38,-80],[-98,-88]],C.ventre,.8);
 for(const[x,y,r]of[[-70,-112,0],[-58,-108,0]])0;
 g.globalAlpha=.7+.3*cl(P.rg,0,1);tache(g,[[-62,-100],[-44,-107],[-27,-99],[-33,-87],[-54,-86]],C.joue,.6);tache(g,[[84,-106],[96,-110],[105,-104],[99,-94],[87,-95]],C.joue,.6);g.globalAlpha=1;
 L.oeil(g,-16,-150,25,23,P,D.o,{cote:-1,inc:3.4,f:.04,c:C.ventre});L.oeil(g,80,-152,15,21,P,D.o,{cote:1,inc:2.6,f:.04,c:C.ventre});
 const b=D.b;g.save();g.translate(44,-104);
 if(b==='.'||b==='w'){coup(g,[[-30,-9],[-18,3],[2,7],[20,2],[31,-12]],8.5,null,2);coup(g,[[24,-15],[32,-13],[38,-7]],6.5);if(P.lg<.05){g.fillStyle=C.blanc;g.beginPath();g.moveTo(-15,4);g.lineTo(-2,6);g.lineTo(-11,18);g.closePath();g.fill();coup(g,[[-16,4],[-11,18,1],[-1,7]],4.8)}}else L.bouche(g,P,b,1.25,{dent:0});
 if(P.lg>.05){const l=P.lg;piece(g,[[-4,4],[-3,15+l*9],[7,22+l*9],[18,14+l*8],[18,2]],C.langue,{l:7.5,gr:3,trous:[[7,1,12]],dans(g){coup(g,[[7,5],[8,12],[7,17+l*4]],4,C.bouche)}})}g.restore();
 g.restore()}
function glacage(g,P){const gl=ech(GL,.8,5);poly(g,gl);g.fillStyle=C.creme;g.fill();g.save();g.clip();
 tache(g,[[-130,-160],[-112,-176],[-98,-156],[-92,-128],[-82,-126],[-78,-160],[-66,-184],[-56,-170],[-46,-162],[-32,-176],[-22,-200],[-8,-206],[10,-190],[24,-184],[36,-208],[54,-212],[74,-200],[96,-218],[130,-210],[130,-150],[-130,-90]],C.creme2,.8);
 coup(g,[[-76,-206],[-58,-220],[-34,-228]],9,C.blanc);coup(g,[[-24,-229],[-17,-230],[-11,-230]],8,C.blanc);
 for(const[x,y,r]of[[-88,-182,.6],[-58,-198,-.4],[-34,-210,1.2],[-8,-214,.2],[18,-206,-.7],[88,-218,.5],[-90,-150,1.4]])coup(g,[[x-4*Math.cos(r),y-4*Math.sin(r)],[x,y],[x+4*Math.cos(r),y+4*Math.sin(r)]],6,C.gousse);g.restore();encre(g,gl,10,4)}
function nageoire(g,mx,my,cote,sx,sy){const dep=cote<0?mx<-96:mx>92;if(dep){const dx=mx-sx,dy=my-sy,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);g.save();g.translate(sx,sy);g.rotate(a);piece(g,[[0,-17],[d*.5,-23],[d*.95,-15],[d+20,cote<0?9:-7,1],[d*.8,16],[d*.4,19],[0,16]],C.corps2,{l:11,gr:cote<0?3:6,trous:[[0,0,20]],dans(g){tache(g,[[d*.72,-30],[d+30,-30],[d+30,30],[d*.76,30],[d*.84,6]],C.lis,.6)}});g.restore();return}
 g.save();g.translate(mx,my);g.rotate(cote<0?-.5:.55);piece(g,[[-17,-32],[8,-36],[22,-12],[18,14],[2,34,1],[-15,16],[-23,-8]],C.corps2,{l:10.5,gr:cote<0?3:6,trous:[[-6,-40,17]],dans(g){tache(g,[[-26,14],[-6,8],[24,4],[20,44],[-20,44]],C.lis,.6);coup(g,[[-9,-14],[-11,-4],[-8,4]],4.5,C.corps3)}});g.restore()}
function dessine(g,E,t,pal){C=pal;L.pal(C);const P=E.p,D=E.d,S=E.s;g.save();L.socle(g,E,144,-6);queue(g,P,S,t);const pl=L.plieur(P,-62,86,.5);
 g.save();L.tete(g,P,-62);corne(g,P,t);
 g.restore();
 const O=ech(CORPS.map(pl),1.1,7);poly(g,O);g.fillStyle=C.corps;g.fill();g.save();g.clip();
 tache(g,[[-150,-170],[-100,-160],[-88,-110],[-92,-82],[-78,-52,1],[-84,-40],[-64,-8,1],[-70,14],[-150,20]].map(pl),C.corps2,1);
 for(const[x,y,a,b]of[[-90,-62,6,8],[-76,-38,7,6],[-92,-34,5,5],[-72,-70,4,5],[94,-50,5,7]])rond(g,...pl([x,y]).slice(0,2),a,b,C.tache,.3);
 /* ventre rayé de plis, comme une baleine */
 tache(g,[[-34,14],[-48,-30],[-44,-76],[-20,-104],[74,-104],[92,-74],[94,-30],[82,14]].map(pl),C.lis,.8);tache(g,[[-26,14],[-39,-30],[-35,-74],[-12,-104],[70,-104],[84,-72],[86,-30],[75,14]].map(pl),C.ventre,.8);
 for(const x of[-10,8,26,44,62])coup(g,[[x-1,-46],[x-3,-24],[x,-4]].map(pl),5,C.ventre2);
 g.save();L.tete(g,P,-62);visage(g,P,D);glacage(g,P);g.restore();g.restore();encre(g,O,LW,7);
 /* la cerise */
 g.save();L.tete(g,P,-62);g.translate(-26,-243);g.rotate((S.o||0)*.6+P.oreg*.3);coup(g,[[2,-14],[-4,-38],[-22,-56]],9);piece(g,[[-24,2],[-19,-19],[-2,-20],[17,-20],[25,0],[16,19],[-2,23],[-18,18]],C.cerise,{l:11,gr:3,dans(g){tache(g,[[10,-24],[34,-10],[28,30],[-20,32],[-16,16],[6,12]],C.cerise2,.8);coup(g,[[-13,-2],[-11,-9],[-5,-12]],6,C.blanc)}});g.restore();
 coup(g,[[-107,-84],[-94,-77],[-80,-78]].map(pl),10);coup(g,[[106,-82],[96,-78],[86,-80]].map(pl),9);
 nageoire(g,P.agx,P.agy,-1,-88,-66);nageoire(g,P.adx,P.ady,1,88,-66);
 g.save();L.tete(g,P,-62);L.bulleNez(g,52+P.tx*8,-126+P.ty*8,P.bul);g.restore();g.restore()}
const pal=o=>({...base,...o});
BANDE.push({id:'narvanille',nom:'Narvanille',quoi:'Narval + glace à la vanille',fond:['#f0397f','#ff7aa8','#ffa9c4'],motif:'cornet',E:.94,boite:[236,122,326],dessine,
 repos:{agx:-52,agy:-50,adx:62,ady:-48,co:0},haut:{agx:-146,agy:-112,adx:142,ady:-108},ventre:{agx:-24,agy:-44,adx:42,ady:-44},bas:{agx:-40,agy:-42,adx:56,ady:-42},bouche:[44,-100],nez:[52,-126],
 coloris:[
 {nom:'Vanille',rang:0,c:pal({corps:'#4fa9d6',corps2:'#3179b3',corps3:'#97d8ec',tache:'#265f96',ventre:'#f7fbf1',ventre2:'#cfe3e6',lis:'#f7ab4a',creme:'#fff0bd',creme2:'#f5d17f',gousse:'#6b4426',gaufre:'#eea74c',gaufre2:'#d17f2e',gaufre3:'#a8571f',joue:'#f58f8c'})},
 {nom:'Pistache',rang:1,c:pal({corps:'#8a78c9',corps2:'#6350a5',corps3:'#bdb0ec',tache:'#4a3988',ventre:'#fdf6ec',ventre2:'#e2d6e8',lis:'#ff9f6b',creme:'#c9e78f',creme2:'#93c566',gousse:'#3f6b36',gaufre:'#e9a052',gaufre2:'#c77631',gaufre3:'#985020',joue:'#f58fa0'})},
 {nom:'Fraise',rang:2,c:pal({corps:'#f3efe6',corps2:'#c9c8dc',corps3:'#ffffff',tache:'#a3a2c4',ventre:'#fffdf7',ventre2:'#eedfe0',lis:'#ff9aa0',creme:'#ff8fae',creme2:'#e85a86',gousse:'#fff0c0',gaufre:'#8b5036',gaufre2:'#673422',gaufre3:'#46201a',joue:'#ff8f9c',ombre:'#5a1138'})},
 {nom:'Minuit chocolat',rang:3,c:pal({corps:'#2f3c7c',corps2:'#1f2758',corps3:'#5a6bbd',tache:'#f7c948',ventre:'#ffeec9',ventre2:'#edcb92',lis:'#ffb52e',creme:'#6b3a26',creme2:'#45221b',gousse:'#ffd34d',gaufre:'#ffce45',gaufre2:'#ea9a22',gaufre3:'#b8641a',joue:'#ff9a78',n0:[14,10,28]})}]});
})();
