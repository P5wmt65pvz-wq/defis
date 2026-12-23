/* Narvanille : narval + glace à la vanille. Sa corne est un cornet, la glace lui coule sur le front. */
(()=>{const L=ENCRE,{LW,mix,cl,piece,tache,coup,rond,encre,ech,poly,membre}=L;let C;
const base={blanc:'#fffdf6',oeil:'#1f1c33',oeil2:'#5a5f96',bouche:'#5a1230',langue:'#f07a86',n0:[18,16,36],n1:[62,20,38],n2:[16,34,72]};
const M0=[[-62,2],[-104,-12],[-128,-52],[-124,-104],[-104,-148],[-68,-184],[-18,-203],[40,-200],[88,-174],[116,-130],[124,-82],[114,-30],[84,1]];
function cornet(g,P,t){/* corne = cornet gaufré, pointe en l'air */
 g.save();g.translate(50,-190);g.rotate(.3+(P.co||0));
 const p=[[-25,16],[-21,-10],[-9,-66],[2,-112,1],[11,-68],[22,-8],[25,16]];
 piece(g,p,C.gaufre,{l:11.5,gr:4,trous:[[0,18,28]],dans(g){tache(g,[[4,-120],[40,-120],[40,30],[8,30],[12,-10]],C.gaufre2,.8);for(let i=0;i<7;i++){coup(g,[[-30,14-i*17],[0,4-i*17],[30,-10-i*17]],5,C.gaufre3)}for(let i=0;i<6;i++)coup(g,[[-26,-12-i*17],[2,6-i*17],[28,20-i*17]],4,C.gaufre3)}});
 /* chantilly posée sur la pointe */
 const k=P.sp;if(k>.04){g.translate(1,-92);g.scale(k*.9,k*.9);piece(g,[[-30,10],[-34,-8],[-22,-20],[-21,-34],[-9,-42],[-2,-60,1],[9,-41],[20,-33],[21,-20],[33,-9],[28,10],[0,16]],C.creme,{l:10,gr:3,dans(g){tache(g,[[4,-60],[40,-40],[40,20],[-6,20],[10,4],[8,-14],[12,-26]],C.creme2,.8);coup(g,[[-22,-15],[-4,-9],[17,-17]],4.5,C.creme2);coup(g,[[-14,-32],[0,-28],[12,-33]],4.5,C.creme2)}})}
 g.restore()}
function queue(g,P,S,t){const a=Math.max(-.22,Math.min(.22,(S.q||0)*.012))+Math.sin(t*2)*.05;g.save();g.translate(-92,-34);g.rotate(a-P.pie*.25);
 piece(g,[[18,30],[-22,28],[-54,6],[-66,-36],[-62,-66],[-34,-64],[-34,-40],[-18,-20],[20,-14]],C.corps,{gr:4,dans(g){tache(g,[[20,34],[-30,34],[-70,0],[-74,-60],[-56,-66],[-50,-30],[-28,-2],[20,10]],C.corps2,.8)}});
 g.translate(-49,-62);g.rotate(a*1.6-.12);piece(g,[[-13,10],[-22,-8],[-48,-16],[-66,-40,1],[-36,-46],[-10,-34],[2,-22,1],[16,-37],[42,-48],[70,-38,1],[50,-14],[22,-6],[14,11]],C.corps,{gr:6,trous:[[0,12,14]],dans(g){tache(g,[[-70,-44],[-40,-26],[-8,-10],[10,-8],[40,-22],[74,-36],[60,20],[-60,20]],C.corps2,.8);tache(g,[[-40,-42],[-20,-38],[-26,-32],[-44,-36]],C.corps3,.5)}});g.restore()}
function dessine(g,E,t,pal){C=pal;L.pal(C);const P=E.p,D=E.d,S=E.s;g.save();L.socle(g,E,146,-8);const pl=L.plieur(P,-54,80,.5);
 queue(g,P,S,t);g.save();L.tete(g,P,-54);cornet(g,P,t);g.restore();
 const O=ech(M0.map(pl),1.1,7);poly(g,O);g.fillStyle=C.corps;g.fill();g.save();g.clip();
 tache(g,[[-160,-150],[-108,-156],[-96,-118],[-106,-88],[-90,-62],[-94,-34],[-66,-8],[-70,14],[-160,20]].map(pl),C.corps2,1);
 /* ventre clair qui remonte sur les joues */
 tache(g,[[-76,14],[-84,-34],[-76,-76],[-50,-104],[-20,-106],[8,-92],[40,-92],[66,-106],[100,-110],[136,-92],[130,0],[90,14]].map(pl),C.lis,.8);tache(g,[[-68,14],[-76,-34],[-69,-72],[-47,-97],[-21,-98],[8,-84],[42,-84],[69,-98],[102,-102],[136,-84],[130,4],[90,14]].map(pl),C.ventre,.8);
 for(const[x,y]of[[-2,-26],[14,-29],[31,-26]])coup(g,[[x,y],[x-1,y+6],[x,y+12]],5.5,C.ventre2);tache(g,[[-70,14],[-52,-5],[-20,1],[16,-6],[50,1],[86,-7],[112,14]],C.ventre2,.8);
 for(const[x,y,a]of[[-100,-104,6],[-110,-78,4.5],[-88,-122,4],[-104,-54,5],[-92,-84,3.5]]){const q=pl([x,y]);rond(g,q[0],q[1],a,a*1.25,C.tache,.3)}
 g.save();L.tete(g,P,-54);
 /* glace qui coule, coulures toutes différentes */
 const co=[[-96,-250],[-104,-164],[-92,-150],[-80,-158],[-70,-168],[-60,-152],[-55,-134],[-44,-131],[-37,-144],[-31,-162],[-18,-167],[-8,-158],[-2,-148],[8,-149],[13,-160],[26,-167],[37,-156],[41,-138],[49,-132],[58,-139],[61,-156],[72,-164],[83,-155],[92,-146],[106,-152],[112,-176],[112,-250]];
 const c2=ech(co,.6,3);poly(g,c2);g.fillStyle=C.creme;g.fill();g.save();g.clip();tache(g,[[52,-220],[80,-200],[98,-170],[120,-150],[120,-250],[60,-250]],C.creme2,.8);for(const[x,y]of[[-60,-176],[-34,-186],[-8,-180],[14,-184],[-50,-148],[62,-176],[84,-172],[-78,-170],[46,-150],[-20,-194]])rond(g,x,y,2.6,3.2,C.gousse);coup(g,[[-74,-182],[-58,-194],[-40,-199]],8,'#ffffff');g.restore();encre(g,c2,7,3,[[0,-250,34]]);
 g.save();g.translate(P.tx*8,P.ty*8);
 L.oeil(g,-26,-117,17,21,P,D.o,{cote:-1,f:-.04,inc:3});L.oeil(g,80,-118,12.5,20,P,D.o,{cote:1,f:-.04,inc:3});
 g.globalAlpha=.6+.35*cl(P.rg,0,1);tache(g,[[-66,-88],[-50,-95],[-36,-88],[-42,-77],[-60,-77]],C.joue,.6);tache(g,[[92,-90],[104,-94],[113,-86],[106,-77],[94,-79]],C.joue,.6);g.globalAlpha=1;
 g.save();g.translate(34,-93);if(P.lg>.05&&D.b!=='o'){piece(g,[[2,2],[4,14+P.lg*10],[14,19+P.lg*10],[22,12+P.lg*8],[20,0]],C.langue,{l:6.5,am:.3,trous:[[11,0,10]]})}L.bouche(g,P,D.b,.95,{trait:[[-20,-6],[-8,3],[8,3],[22,-7]],dent:D.b==='o'?1:0});g.restore();
 g.restore();g.restore();g.restore();encre(g,O,LW,7,[]);
 /* nageoires */
 const na=(sx,sy,mx,my,s,gr)=>{const dx=mx-sx,dy=my-sy,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);g.save();g.translate(sx,sy);g.rotate(a);piece(g,[[-4,-17],[d*.45,-21*1.05],[d*.85,-15],[d+8,-1*s,1],[d*.8,12],[d*.35,15],[-4,15]],C.corps,{l:10.5,gr,trous:[[-4,0,20]],dans(g){tache(g,s<0?[[-10,2],[d*.5,4],[d+12,-4],[d,30],[-10,30]]:[[-10,-2],[d*.5,-4],[d+12,4],[d,-30],[-10,-30]],C.corps2,.8)}});g.restore()};
 na(-92,-66,P.agx,P.agy,-1,3);na(98,-64,P.adx,P.ady,1,6);
 const n=pl([46,-108]);L.bulleNez(g,n[0]+P.tx*8,n[1]+P.ty*8,P.bul);g.restore()}
const pal=o=>({...base,...o});
BANDE.push({id:'narvanille',nom:'Narvanille',quoi:'Narval + glace à la vanille',fond:['#f0397f','#ff7aa8','#ffa9c4'],motif:'cornet',E:.92,boite:[196,130,296],dessine,
 repos:{agx:-66,agy:-12,adx:84,ady:-10,co:0},haut:{agx:-146,agy:-108,adx:150,ady:-104},ventre:{agx:-42,agy:-40,adx:54,ady:-40},bas:{},bouche:[40,-86],nez:[46,-108],
 coloris:[
 {nom:'Vanille',rang:0,c:pal({corps:'#4fa9d6',corps2:'#3179b3',corps3:'#97d8ec',tache:'#265f96',ventre:'#f7fbf1',ventre2:'#cfe3e6',lis:'#f7ab4a',creme:'#fff0bd',creme2:'#f5d17f',gousse:'#6b4426',gaufre:'#eea74c',gaufre2:'#d17f2e',gaufre3:'#a8571f',joue:'#f58f8c'})},
 {nom:'Pistache',rang:1,c:pal({corps:'#8a78c9',corps2:'#6350a5',corps3:'#bdb0ec',tache:'#4a3988',ventre:'#fdf6ec',ventre2:'#e2d6e8',lis:'#ff9f6b',creme:'#c9e78f',creme2:'#93c566',gousse:'#3f6b36',gaufre:'#e9a052',gaufre2:'#c77631',gaufre3:'#985020',joue:'#f58fa0'})},
 {nom:'Fraise',rang:2,c:pal({corps:'#f3efe6',corps2:'#c9c8dc',corps3:'#ffffff',tache:'#a3a2c4',ventre:'#fffdf7',ventre2:'#eedfe0',lis:'#ff9aa0',creme:'#ff8fae',creme2:'#e85a86',gousse:'#fff0c0',gaufre:'#8b5036',gaufre2:'#673422',gaufre3:'#46201a',joue:'#ff8f9c',ombre:'#5a1138'})},
 {nom:'Minuit chocolat',rang:3,c:pal({corps:'#2f3c7c',corps2:'#1f2758',corps3:'#5a6bbd',tache:'#f7c948',ventre:'#ffeec9',ventre2:'#edcb92',lis:'#ffb52e',creme:'#6b3a26',creme2:'#45221b',gousse:'#ffd34d',gaufre:'#ffce45',gaufre2:'#ea9a22',gaufre3:'#b8641a',joue:'#ff9a78',n0:[14,10,28]})}]});
})();
