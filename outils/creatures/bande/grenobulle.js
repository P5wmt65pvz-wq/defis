/* Grenobulle : grenouille + bulle de savon. Une collerette de mousse, un chapelet de bulles en guise de queue, l'air de tout savoir. */
(()=>{const L=ENCRE,{LW,TAU,cl,piece,tache,coup,rond,encre,ech,poly}=L;let C;
const base={blanc:'#fffdf6',oeil:'#33201c',oeil2:'#8a5a26',bouche:'#5e1428',langue:'#ef6f78',n0:[14,28,24],n1:[54,26,16],n2:[14,40,56]};
function bulle(g,x,y,r,t){if(r<2)return;g.save();g.translate(x,y);g.globalAlpha=.8;rond(g,0,0,r,r,C.savon);g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip();g.globalAlpha=.85;tache(g,[[-r*1.1,r*.35],[-r*.4,r*.62],[r*.3,r*.55],[r*1.1,-.1*r],[r*1.1,r*1.2],[-r*1.1,r*1.2]],C.savon2,1);tache(g,[[r*.1,-r*1.1],[r*.55,-r*.6],[r*.75,0],[r*1.2,0],[r*1.2,-r*1.2]],C.savon3,1);g.restore();g.globalAlpha=1;const O=[];for(let i=0;i<36;i++){const a=i/36*L.TAU,q=1+.025*Math.sin(a*3+t*5);O.push([Math.cos(a)*r*q,Math.sin(a)*r/q,i/5,0])}encre(g,O,Math.min(8,2+r*.12),2);if(r>12)coup(g,[[-r*.62,-r*.05],[-r*.5,-r*.42],[-r*.16,-r*.64]],r*.16,'#fff');g.restore()}
/* mousse : des bosses inégales qui se fondent, ombre bleutée dessous, le trait seulement autour */
function nuage(g,B,gr,l=11){const bos=(x,y,r,k)=>{const O=[];for(let i=0;i<22;i++){const a=i/22*TAU,q=1+.05*Math.sin(a*3+x)+.04*Math.sin(a*2+y);O.push([x+Math.cos(a)*(r*q+k),y+Math.sin(a)*(r*q*.94+k)])}poly(g,O);g.fill()};
 B.forEach(([x,y,r],i)=>{g.fillStyle=L.teinte(.7*Math.sin(i*1.9+gr));bos(x,y,r,l*(1+.14*Math.sin(i*2.3)))});g.fillStyle=C.mousse2;for(const[x,y,r]of B)bos(x,y,r,.5);
 g.fillStyle=C.mousse;for(const[x,y,r]of B)bos(x-r*.05,y-r*.24,r*.86,0);for(const[x,y,r]of B)if(r>15)coup(g,[[x-r*.46,y-r*.12],[x-r*.3,y-r*.46],[x+r*.04,y-r*.56]],4.5,C.blanc);
 for(let i=1;i<B.length-1;i+=2){const[x,y,r]=B[i];coup(g,[[x+r*.72,y-r*.1],[x+r*.62,y+r*.3],[x+r*.3,y+r*.52]],5)}}
const COL=[[0,-84,30],[-50,-84,26],[52,-84,26],[-104,-74,19],[-92,-52,22],[-60,-41,23],[-22,-35,25],[18,-36,22],[52,-41,24],[84,-53,21],[98,-76,18]];
const TOP=[[14,-214,17],[-14,-212,14],[-6,-230,15],[16,-240,17],[38,-228,14],[38,-211,12]];
const TETE=[[-60,-72],[-94,-82],[-113,-106],[-112,-138],[-101,-166],[-105,-204],[-86,-236],[-50,-242],[-20,-224],[-2,-211],[30,-211],[46,-228],[72,-243],[100,-230],[109,-198],[106,-166],[114,-140],[114,-108],[96,-84],[60,-71],[0,-67]];
function visage(g,P,D){g.save();g.translate(P.tx*8,P.ty*8);const o=P.bo;
 /* masque sombre : deux larmes différentes qui filent vers l'arrière */
 tache(g,[[-128,-122,1],[-116,-164],[-108,-216],[-70,-250],[-26,-230],[-14,-198],[-26,-170],[-52,-160,1],[-72,-162],[-92,-144,1],[-104,-146]],C.tache,.9);
 tache(g,[[40,-200],[50,-234],[74,-248],[108,-232],[116,-196],[118,-160],[128,-138,1],[108,-148],[98,-158,1],[76,-164],[52,-172]],C.tache,.9);
 tache(g,[[-94,-222],[-76,-238],[-52,-240],[-42,-232],[-66,-230],[-84,-214]],C.corps3,.7);tache(g,[[56,-226],[70,-237],[88,-234],[82,-228],[68,-228]],C.corps3,.6);
 /* mâchoire claire, liseré, sous la bouche */
 const yb=o*12;tache(g,[[-140,-134],[-84,-134],[-50,-122],[-16,-113],[20,-112],[56,-117],[92,-132],[140,-142],[140,-40],[-140,-40]],C.lis,.7);tache(g,[[-140,-122],[-86,-122],[-50,-111],[-16,-103],[20,-102],[58,-107],[96,-121],[140,-130],[140,-40],[-140,-40]],C.ventre,.7);
 for(const[x,y,r]of[[-14,-184,5],[0,-172,4],[24,-186,4.5],[-34,-150,4],[88,-150,3.5]])rond(g,x,y,r*1.25,r,C.corps3,.3);
 g.globalAlpha=.5+.5*cl(P.rg,0,1);tache(g,[[-92,-108],[-78,-115],[-62,-108],[-67,-98],[-85,-97]],C.joue,.6);tache(g,[[80,-110],[92,-115],[102,-108],[97,-98],[84,-99]],C.joue,.6);g.globalAlpha=1;
 L.oeil(g,-58,-196,26,25,P,D.o,{cote:-1,inc:-1.5,f:.1,c:C.ventre});L.oeil(g,78,-199,17,23,P,D.o,{cote:1,inc:-1.5,f:.1,c:C.ventre});
 coup(g,[[20,-159],[24,-154],[22,-150]],6);coup(g,[[48,-160],[51,-155],[49,-151]],5.5);
 const b=D.b;
 if(b==='o'){const h=10+o*34,M=ech([[-78,-134,1],[-20,-122],[30,-122],[92,-138,1],[78,-124+h*.5],[34,-122+h],[-14,-122+h],[-58,-126+h*.55]],.6,3);poly(g,M);g.fillStyle=C.bouche;g.fill();g.save();g.clip();tache(g,[[-30,-104+h*.7],[10,-114+h*.7],[50,-106+h*.7],[50,-80+h],[-30,-80+h]],C.langue,.8);g.restore();encre(g,M,9,3)}
 else if(b==='plat')coup(g,[[-66,-126],[-10,-119],[40,-119],[86,-130]],9);else if(b==='vague')coup(g,[[-64,-122],[-40,-134],[-14,-117],[14,-129],[40,-116],[62,-130],[84,-124]],9);
 else if(b==='dents'){const M=ech([[-50,-134,1],[14,-128],[76,-138,1],[70,-112],[14,-102],[-42,-110]],.5,2);poly(g,M);g.fillStyle=C.blanc;g.fill();encre(g,M,8,2);coup(g,[[-44,-122],[14,-115],[72,-126]],4.5);for(const x of[-22,4,30,54])coup(g,[[x,-130],[x,-118],[x,-106]],4)}
 else{coup(g,[[-64,-143],[-46,-130],[-16,-122],[18,-121],[52,-126],[78,-137],[92,-154]],9.5,null,2);coup(g,[[-72,-137],[-65,-144],[-56,-147]],7);coup(g,[[84,-159],[93,-155],[99,-147]],7)}
 g.restore()}
function dessine(g,E,t,pal){C=pal;L.pal(C);const P=E.p,D=E.d,S=E.s;g.save();L.socle(g,E,144,-6);const pl=L.plieur(P,-62,70,.5);
 /* chapelet de bulles, comme une queue */
 const q=(S.q||0)*.8;bulle(g,-186,-128+Math.sin(t*2+2)*4-q,13,t+2);bulle(g,-172,-84+Math.sin(t*1.8+1)*3-q*.6,23,t+1);bulle(g,-128,-42+Math.sin(t*1.6)*1.5,38,t);
 if(!D.assis){L.pied(g,-56,-1,P,0,C.tache,C.doigt);L.pied(g,54,1,P,0,C.tache,C.doigt)}
 const B=ech([[-74,2],[-102,-10],[-110,-40],[-96,-84],[-60,-104],[62,-104],[94,-82],[106,-40],[98,-10],[76,2]],1.1,5);poly(g,B);g.fillStyle=C.corps;g.fill();g.save();g.clip();
 tache(g,[[-150,-120],[-84,-120],[-82,-54,1],[-90,-42],[-74,-20,1],[-80,-10],[-58,14],[-150,20]],C.corps2,1);for(const[x,y,a,b]of[[-90,-34,10,8],[-66,-14,8,6],[92,-30,7,8]])rond(g,x,y,a,b,C.tache,.3);
 tache(g,[[-32,14],[-46,-24],[-38,-110],[76,-110],[84,-26],[74,14]],C.lis,.8);tache(g,[[-24,14],[-37,-24],[-30,-110],[68,-110],[76,-26],[66,14]],C.ventre,.8);for(const[x,y]of[[10,-24],[24,-27],[38,-23]])coup(g,[[x,y],[x-1,y+6],[x,y+11]],5.5,C.ventre2);g.restore();encre(g,B,LW,5);
 g.save();g.translate(P.tx*3,P.hy*.5);nuage(g,COL,4,11);g.restore();
 g.save();L.tete(g,P,-62);const O=ech(TETE,1.1,6);poly(g,O);g.fillStyle=C.corps;g.fill();g.save();g.clip();tache(g,[[-150,-170],[-112,-160],[-92,-132],[-98,-106],[-76,-60],[-150,-50]],C.corps2,1);visage(g,P,D);g.restore();encre(g,O,LW,6);
 nuage(g,TOP,3,9);bulle(g,52,-252+Math.sin(t*2)*2.5,12,t);
 /* la langue sort de la tête : dessinée par-dessus */
 g.save();g.translate(P.tx*8,P.ty*8);if(P.lg>.05){const l=P.lg,q=(e,w)=>{g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.strokeStyle=e;g.beginPath();g.moveTo(44,-112);g.quadraticCurveTo(44+70*l,-128-10*l,44+130*l,-112-90*l);g.stroke()};q(L.teinte(.1),25);q(C.langue,12);rond(g,44+130*l,-112-90*l,16,14,L.teinte(.1));rond(g,44+130*l,-112-90*l,10,8.5,C.langue)}g.restore();
 g.restore();
 if(P.sp>.02){const s=pl([34,-108]);bulle(g,s[0]+P.sp*10,s[1]+P.sp*44,P.sp*62,t)}
 if(D.assis){L.pied(g,-54,-1,P,1,C.tache,C.doigt);L.pied(g,58,1,P,1,C.tache,C.doigt)}
 L.patte(g,-86,-60,P.agx,P.agy,-1,C.tache,C.doigt);L.patte(g,86,-60,P.adx,P.ady,1,C.tache,C.doigt);
 g.save();L.tete(g,P,-62);L.bulleNez(g,46+P.tx*8,-156+P.ty*8,P.bul);g.restore();g.restore()}
const pal=o=>({...base,...o});
BANDE.push({id:'grenobulle',nom:'Grenobulle',quoi:'Grenouille + bulle de savon',fond:['#5b21c9','#a84af0','#cf74f5'],motif:'bulle',E:.98,boite:[204,128,266],dessine,bulle:(g,x,y,r,t,c)=>{C=c;L.pal(c);bulle(g,x,y,r,t)},
 repos:{agx:-46,agy:-26,adx:50,ady:-25},haut:{agx:-126,agy:-104,adx:122,ady:-102},ventre:{agx:-16,agy:-30,adx:34,ady:-30},bas:{agx:-28,agy:-30,adx:44,ady:-30},bouche:[44,-112],nez:[46,-156],
 coloris:[
 {nom:'Mare',rang:0,c:pal({corps:'#86c440',corps2:'#4e983c',corps3:'#b8e05e',tache:'#3f8038',ventre:'#fff3cc',ventre2:'#f3d69a',lis:'#f2a12e',doigt:'#f58a1f',joue:'#f0857c',mousse:'#f3fbff',mousse2:'#bfe3f5',savon:'#bdf0ff',savon2:'#f6b4e4',savon3:'#fff0a6'})},
 {nom:'Lagon',rang:1,c:pal({corps:'#2fb3b8',corps2:'#1c7c92',corps3:'#74dccb',tache:'#17667f',ventre:'#fff1dc',ventre2:'#f4cfae',lis:'#ff8a5c',doigt:'#ff6f4f',joue:'#ff8f86',mousse:'#fff6fb',mousse2:'#f3c5dd',savon:'#ffd7ef',savon2:'#a7e8ff',savon3:'#fff0a6'})},
 {nom:'Framboise',rang:2,c:pal({corps:'#e4588a',corps2:'#a93072',corps3:'#ff94ae',tache:'#8d2566',ventre:'#fff2d8',ventre2:'#f7cda4',lis:'#ffb52e',doigt:'#ffc62e',joue:'#ffb0a0',mousse:'#f4fbff',mousse2:'#c5dcf7',savon:'#c9f3ff',savon2:'#ffe08a',savon3:'#e3c4ff',n1:[70,16,40],n0:[34,10,32]})},
 {nom:'Pépite',rang:3,c:pal({corps:'#f5b92d',corps2:'#cf7d1c',corps3:'#ffe27a',tache:'#b7621a',ventre:'#fffae6',ventre2:'#f4dc9c',lis:'#fff',doigt:'#3f2b7a',joue:'#ff8d6b',mousse:'#ffffff',mousse2:'#d9d2f5',savon:'#ffe9a8',savon2:'#ffb3d4',savon3:'#c4f1ff',n0:[40,18,14],n2:[44,22,52]})}]});
})();
