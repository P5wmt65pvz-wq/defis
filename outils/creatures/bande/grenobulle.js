/* Grenobulle : grenouille + bulle de savon. La gorge qui gonfle EST la bulle. */
(()=>{const L=ENCRE,{LW,mix,cl,piece,tache,coup,rond,encre,ech,poly,membre}=L;let C;
const base={blanc:'#fffdf6',oeil:'#33201c',oeil2:'#8a5a26',bouche:'#5e1428',langue:'#ef6f78',n0:[14,28,24],n1:[54,26,16],n2:[14,40,56]};
const M0=[[-92,2],[-124,-16],[-136,-58],[-124,-104],[-96,-142],[-82,-168],[-80,-200],[-52,-224],[-18,-212],[-4,-186],[22,-180],[42,-186],[52,-210],[76,-221],[100,-205],[104,-174],[114,-142],[128,-102],[131,-58],[118,-14],[88,2]];
function mousse(g,l){for(const[x,y,r]of l){g.beginPath();g.arc(x,y,r+7,0,7);g.fillStyle=L.teinte(.1);g.fill()}for(const[x,y,r]of l)rond(g,x,y,r,r,C.mousse);for(const[x,y,r]of l){g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();rond(g,x+r*.35,y+r*.5,r*.95,r*.6,C.mousse2);g.restore();coup(g,[[x-r*.5,y+r*.05],[x-r*.42,y-r*.4],[x-r*.05,y-r*.6]],r*.26,'#ffffff')}}
function bulle(g,x,y,r,t){if(r<2)return;g.save();g.translate(x,y);g.globalAlpha=.8;rond(g,0,0,r,r,C.savon);g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip();g.globalAlpha=.85;tache(g,[[-r*1.1,r*.35],[-r*.4,r*.62],[r*.3,r*.55],[r*1.1,-.1*r],[r*1.1,r*1.2],[-r*1.1,r*1.2]],C.savon2,1);tache(g,[[r*.1,-r*1.1],[r*.55,-r*.6],[r*.75,0],[r*1.2,0],[r*1.2,-r*1.2]],C.savon3,1);g.restore();g.globalAlpha=1;const O=[];for(let i=0;i<36;i++){const a=i/36*L.TAU,q=1+.025*Math.sin(a*3+t*5);O.push([Math.cos(a)*r*q,Math.sin(a)*r/q,i/5,0])}encre(g,O,Math.min(8,2+r*.12),2);if(r>12)coup(g,[[-r*.62,-r*.05],[-r*.5,-r*.42],[-r*.16,-r*.64]],r*.16,'#fff');g.restore()}
function patte(g,x,s,P,arr){const l=P.pie;g.save();g.translate(x,-2+l*20);g.rotate(s*l*.35);
 piece(g,s<0?[[34,-4],[20,-16],[-14,-15],[-34,-11],[-47,-3],[-38,5],[-27,2],[-20,10],[-8,4],[4,10],[30,8]]:[[-32,-3],[-20,-16],[8,-16],[30,-12],[42,-3],[33,6],[22,2],[15,10],[3,4],[-10,9],[-28,7]],C.corps2,{l:9.5,gr:s<0?3:6,dans(g){for(const k of s<0?[-43,-20,4]:[38,15,-10])rond(g,k,5,9,8,C.doigt)}});g.restore()}
function dessine(g,E,t,pal){C=pal;L.pal(C);const P=E.p,D=E.d;g.save();L.socle(g,E,148,-2);const pl=L.plieur(P,-58,70,.45);
 patte(g,-92,-1,P);patte(g,96,1,P);
 const O=ech(M0.map(pl),1.1,7);poly(g,O);g.fillStyle=C.corps;g.fill();g.save();g.clip();
 tache(g,[[-150,-150],[-112,-150],[-98,-122],[-104,-88,1],[-92,-74],[-98,-46,1],[-74,-30],[-80,6],[-160,14]].map(pl),C.corps2,1);
 tache(g,[[-84,-172],[-80,-200],[-52,-228],[-22,-216],[-40,-210],[-58,-196],[-64,-170]].map(pl),C.corps3,1);tache(g,[[52,-212],[76,-226],[92,-216],[74,-208],[62,-196]].map(pl),C.corps3,.8);
 /* ventre et menton clairs, bord déchiré */
 tache(g,[[-78,-116],[-40,-104],[30,-100],[96,-108],[128,-122],[140,-60],[112,10],[-46,12],[-66,-24],[-58,-52,1],[-74,-74],[-66,-92,1]].map(pl),C.lis,.8);tache(g,[[-68,-113],[-38,-99],[30,-95],[96,-103],[130,-116],[140,-60],[110,14],[-38,14],[-57,-22],[-48,-52,1],[-64,-75],[-56,-91,1]].map(pl),C.ventre,.8);
 for(const[x,y]of[[8,-34],[24,-38],[41,-33]])coup(g,[[x,y],[x-1,y+7],[x,y+14]],5.5,C.ventre2);
 /* taches du dos */
 for(const[x,y,a,b]of[[-100,-104,12,9],[-116,-66,9,12],[-86,-134,7,6]]){const q=pl([x,y]);tache(g,[[q[0]-a,q[1]],[q[0]-a*.3,q[1]-b],[q[0]+a,q[1]-b*.3],[q[0]+a*.4,q[1]+b]],C.tache,.6)}
 g.restore();encre(g,O,LW,7);
 {const q=pl([-116,-134]),z=pl([-139,-104]);bulle(g,q[0],q[1]+Math.sin(t*2+1),17,t);bulle(g,z[0],z[1]+Math.sin(t*2+2),10,t+1)}
 /* cuisses, traits ouverts */
 piece(g,[[-116,-2],[-132,-30],[-120,-58],[-92,-62],[-70,-42],[-68,-10],[-84,0]],C.corps,{l:10,gr:4,trous:[[-122,-54,24]],dans(g){tache(g,[[-140,-40],[-112,-34],[-100,-8],[-110,6],[-140,6]],C.corps2,.8);rond(g,-92,-40,8,6,C.corps3)}});
 piece(g,[[78,0],[70,-18],[78,-44],[100,-52],[121,-36],[124,-10],[108,0]],C.corps,{l:9.5,gr:6,trous:[[112,-48,18]]});
 g.save();L.tete(g,P,-58,.45);const X=P.tx*7,Y=P.ty*6;
 /* mousse de savon posée sur la tête */
 mousse(g,[[-4,-189,12],[37,-187,10],[16,-195,18]]);bulle(g,22,-226+Math.sin(t*2)*2,11,t);
 g.translate(X,Y);
 L.oeil(g,-42,-188,25,23,P,D.o,{cote:-1,f:.16,inc:1.5});L.oeil(g,79,-188,16,21,P,D.o,{cote:1,f:.16,inc:1.5});
 coup(g,[[22,-140],[24,-136]],6);coup(g,[[46,-141],[47,-137]],6);
 if(P.rg>.03){g.globalAlpha=cl(P.rg,0,1)*.9;tache(g,[[-66,-136],[-46,-142],[-32,-134],[-40,-126],[-60,-126]],C.joue,.6);tache(g,[[86,-138],[100,-140],[106,-132],[96,-126],[86,-128]],C.joue,.6);g.globalAlpha=1}
 g.restore();
 /* la gorge-bulle, sous la bouche */
 const s=pl([34,-108]);if(P.sp>.02)bulle(g,s[0]+P.sp*10,s[1]+P.sp*44,P.sp*62,t);
 g.save();L.tete(g,P,-58,.45);g.translate(X,Y);
 if(D.b==='o'&&P.sp<.1){const q=P.bo,h=8+q*32,B=ech([[-58,-120,1],[-20,-114],[30,-112],[78,-115],[108,-123,1],[96,-116+h*.55],[56,-114+h],[4,-114+h*.95],[-40,-118+h*.5]],.6,2);poly(g,B);g.fillStyle=C.bouche;g.fill();g.save();g.clip();rond(g,34,-108+h,44,h*.55,C.langue);g.restore();encre(g,B,8.5,2)}
 else if(D.b==='vague')coup(g,[[-50,-112],[-28,-120],[-4,-110],[24,-118],[50,-109],[76,-118],[102,-112]],8.5);
 else if(D.b==='plat')coup(g,[[-48,-114],[10,-112],[60,-113],[98,-117]],8.5);
 else if(D.b==='dents'){coup(g,[[-54,-108],[-20,-116],[30,-118],[78,-116],[104,-108]],8.5)}
 else{coup(g,[[-70,-128],[-60,-119],[-20,-110],[34,-107],[80,-112],[106,-121],[112,-130]],8.5,null,2)}
 /* langue qui part attraper la mouche */
 if(P.lg>.02){const a=-.62,l=P.lg*150,x=52,y=-108,ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l,mx=mix(x,ex,.5),my=mix(y,ey,.5)+14;g.lineCap='round';for(const[w,c]of[[25,L.teinte(.2)],[13,C.langue]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,ex,ey);g.stroke()}rond(g,ex,ey,17,15,L.teinte(.2));rond(g,ex,ey,11,9.5,C.langue)}
 g.restore();
 /* deux petits bras posés devant */
 membre(g,-40,-72,P.agx,P.agy,12,C.corps,{r:14,bout:C.doigt,doigts:1,gr:3,l:9.5});membre(g,76,-70,P.adx,P.ady,11,C.corps,{r:13,bout:C.doigt,doigts:1,gr:6,l:9.5});
 const n=pl([30,-140]);L.bulleNez(g,n[0]+X,n[1]+Y,P.bul);
 g.restore()}
const pal=(o)=>({...base,...o});
BANDE.push({id:'grenobulle',nom:'Grenobulle',quoi:'Grenouille + bulle de savon',fond:['#5b21c9','#a84af0','#cf74f5'],motif:'bulle',E:1.02,boite:[142,140,236],dessine,bulle:(g,x,y,r,t,c)=>{C=c;L.pal(c);bulle(g,x,y,r,t)},
 repos:{agx:-34,agy:-14,adx:68,ady:-13},haut:{agx:-128,agy:-120,adx:134,ady:-116},ventre:{agx:-6,agy:-46,adx:52,ady:-46},bas:{},bouche:[60,-112],nez:[60,-150],
 coloris:[
 {nom:'Mare',rang:0,c:pal({corps:'#86c440',corps2:'#4e983c',corps3:'#b8e05e',tache:'#3f8038',ventre:'#fff3cc',ventre2:'#f3d69a',lis:'#f2a12e',doigt:'#f58a1f',joue:'#f0857c',mousse:'#f3fbff',mousse2:'#bfe3f5',savon:'#bdf0ff',savon2:'#f6b4e4',savon3:'#fff0a6'})},
 {nom:'Lagon',rang:1,c:pal({corps:'#2fb3b8',corps2:'#1c7c92',corps3:'#74dccb',tache:'#17667f',ventre:'#fff1dc',ventre2:'#f4cfae',lis:'#ff8a5c',doigt:'#ff6f4f',joue:'#ff8f86',mousse:'#fff6fb',mousse2:'#f3c5dd',savon:'#ffd7ef',savon2:'#a7e8ff',savon3:'#fff0a6'})},
 {nom:'Framboise',rang:2,c:pal({corps:'#e4588a',corps2:'#a93072',corps3:'#ff94ae',tache:'#8d2566',ventre:'#fff2d8',ventre2:'#f7cda4',lis:'#ffb52e',doigt:'#ffc62e',joue:'#ffb0a0',mousse:'#f4fbff',mousse2:'#c5dcf7',savon:'#c9f3ff',savon2:'#ffe08a',savon3:'#e3c4ff',n1:[70,16,40],n0:[34,10,32]})},
 {nom:'Pépite',rang:3,c:pal({corps:'#f5b92d',corps2:'#cf7d1c',corps3:'#ffe27a',tache:'#b7621a',ventre:'#fffae6',ventre2:'#f4dc9c',lis:'#fff',doigt:'#3f2b7a',joue:'#ff8d6b',mousse:'#ffffff',mousse2:'#d9d2f5',savon:'#ffe9a8',savon2:'#ffb3d4',savon3:'#c4f1ff',n0:[40,18,14],n2:[44,22,52]})}]});
})();
