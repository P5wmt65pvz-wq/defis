/* Ratonnerre : raton laveur + tonnerre. Tout est dessiné en pièces, chaque pièce prend de vraies poses. */
(()=>{
const N={enc:'#2b1230',corps:'#938be0',corps2:'#6f63bf',corps3:'#b3adf2',nuit:'#46327a',nuit2:'#35235f',creme:'#fff6dc',creme2:'#ffd9a0',jaune:'#ffd21f',jaune2:'#ff8a1c',rose:'#ff9d92',bouche:'#7d1230',langue:'#ff7b86',blanc:'#ffffff',brun:'#4a2436'};
const CHOC=N;
let C=N,LW=13;const TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,cl=(x,a,b)=>x<a?a:x>b?b:x;
/* courbe fermée ou ouverte ; un 3e nombre = point pointu */
function tra(g,p,ouv){const n=p.length;g.beginPath();g.moveTo(p[0][0],p[0][1]);const T=i=>{const q=p[(i+n)%n];if(q[2]||(ouv&&(i===0||i===n-1)))return[0,0];const a=p[(i-1+n)%n],b=p[(i+1)%n];return[(b[0]-a[0])/6,(b[1]-a[1])/6]};
 for(let i=0;i<(ouv?n-1:n);i++){const a=p[i],b=p[(i+1)%n],u=T(i),v=T((i+1)%n);g.bezierCurveTo(a[0]+u[0],a[1]+u[1],b[0]-v[0],b[1]-v[1],b[0],b[1])}if(!ouv)g.closePath()}
let GR=0;const bruit=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return(v-Math.floor(v))*2-1};
function ech(p,am,gr){const n=p.length,O=[],T=i=>{const q=p[(i+n)%n];if(q[2])return[0,0];const a=p[(i-1+n)%n],b=p[(i+1)%n];return[(b[0]-a[0])/2,(b[1]-a[1])/2]};let k=0;
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],u=T(i),v=T((i+1)%n),d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(2,Math.min(9,Math.round(d/9)));for(let j=0;j<m;j++,k++){const t=j/m,t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2;const w=am*(Math.sin(i*1.7+t*2.1+gr*2.3+GR*1.9)+.55*Math.sin(i*5.1+t*7.3+gr*4));O.push([h0*a[0]+h1*u[0]+h2*b[0]+h3*v[0]+w,h0*a[1]+h1*u[1]+h2*b[1]+h3*v[1]+w*.6])}}return O}
const poly=(g,O)=>{g.beginPath();O.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
let TEX=null;function texture(){if(TEX)return TEX;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');let z=7;const al=()=>(z=(z*16807)%2147483647)/2147483647;x.lineCap='round';
 for(let i=0;i<900;i++){const X=al()*512,Y=al()*512,a=-.9+al()*.5,L=20+al()*70,w=2+al()*13;x.strokeStyle=al()<.5?`rgba(255,250,225,${.05+al()*.12})`:`rgba(35,12,70,${.04+al()*.11})`;x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*L*.5+al()*8,Y+Math.sin(a)*L*.5+al()*8,X+Math.cos(a)*L,Y+Math.sin(a)*L);x.stroke()}
 for(let i=0;i<5200;i++){x.fillStyle=al()<.5?`rgba(255,255,240,${al()*.13})`:`rgba(30,10,50,${al()*.13})`;x.fillRect(al()*512,al()*512,1+al()*2.4,1+al()*2.4)}return TEX=c}
/* pièce peinte : gros trait, puis couleur un peu décalée (trait plus épais en bas à gauche, comme à la main) */
function piece(g,p,c,o={}){const l=o.l||LW,gr=o.gr||p.length,O=ech(p,o.am===undefined?1.5:o.am,gr),n=O.length;let ar=0;for(let i=0;i<n;i++){const a=O[i],b=O[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}const sg=ar>0?1:-1;
 const Q=O.map((q,i)=>{const a=O[(i-2+n)%n],b=O[(i+2)%n],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=dy/d*sg,ny=-dx/d*sg,e=l*(.28+.3*Math.max(0,ny*.8-nx*.6)+.16*Math.sin(i/n*31+gr));return[q[0]+nx*e,q[1]+ny*e]});
 g.lineJoin='round';g.fillStyle=g.strokeStyle=C.enc;poly(g,O);g.lineWidth=l*1.45;g.stroke();poly(g,Q);g.lineWidth=l*.5;g.stroke();g.fill();
 g.save();poly(g,O);g.fillStyle=c;g.fill();g.clip();if(o.dans)o.dans(g);
 g.restore()}
/* tache de peinture : bord tremblé */
const tache=(g,p,c,am=2.2)=>{poly(g,ech(p,am,p.length+c.length));g.fillStyle=c;g.fill()};
const rond=(g,x,y,a,b,c,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);g.fillStyle=c;g.fill()};
const poils=(g,L,c,w=5)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';for(const[x,y,dx,dy]of L){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.6-dy*.12,y+dy*.5,x+dx,y+dy);g.stroke()}};
const trait=(g,p,w,c)=>{tra(g,p,1);g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.stroke()};
function eclair(g,x,y,s,r,c=C.jaune,l=8){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.beginPath();[[8,-34],[-18,4],[-3,4],[-10,34],[18,-8],[3,-8]].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.lineJoin='round';if(l){g.strokeStyle=C.enc;g.lineWidth=l*2/s;g.stroke()}g.fillStyle=c;g.fill();g.restore()}


const REPOS={rot:0,sq:1,pen:0,hy:0,tx:0,ty:0,tr:0,ox:0,ferm:0,px:.1,py:0,pup:1,bo:0,rg:0,agx:-36,agy:-66,adx:50,ady:-67,q0:-168,qc:8.2,qp:1,her:0,pie:0,oreg:0,ored:0,bul:0,amp:0,ai:0,lum:0};
const PAS=19.5,RQ=[17,24,30,34,37,38,38,36,33,29,24,18,12];
function chaine(P,S){const L=[];let x=-72,y=-30;const a0=P.q0+(S.q||0);for(let i=0;i<13;i++){const a=a0+P.qc*i*.74+(S.q2||0)*i*.5;L.push([x,y,a*Math.PI/180]);x+=Math.cos(a*Math.PI/180)*PAS;y+=Math.sin(a*Math.PI/180)*PAS}return L}
function queue(g,P,S){const L=chaine(P,S),n=13,G=[],D=[],pic=P.her>.25;L.forEach(([x,y,a],i)=>{const r=RQ[i]*P.qp,h=P.her*(i%2?15:-2),s=Math.sin(a),c=Math.cos(a);G.push([x+s*(r+h),y-c*(r+h),pic?1:0]);D.push([x-s*(r+h),y+c*(r+h),pic?1:0])});
 const e=L[n-1];g.save();g.translate(e[0]+Math.cos(e[2])*8,e[1]+Math.sin(e[2])*8);g.rotate(e[2]);g.scale(.86,.86);
 for(const k of[-11,11]){g.lineCap='round';g.strokeStyle=C.enc;g.lineWidth=18;g.beginPath();g.moveTo(40,k);g.lineTo(60,k);g.stroke();g.strokeStyle='#e9ecff';g.lineWidth=7;g.beginPath();g.moveTo(40,k);g.lineTo(60,k);g.stroke()}
 piece(g,[[-14,-12],[2,-17],[14,-25,1],[42,-25,1],[45,0],[42,25,1],[14,25,1],[2,17],[-14,12]],C.creme,{l:12,dans(g){tache(g,[[8,12],[50,8],[50,40],[8,40]],C.creme2,1)}});g.restore();
 piece(g,[...G,[e[0]+Math.cos(e[2])*9,e[1]+Math.sin(e[2])*9],...D.slice().reverse()],C.nuit,{dans(g){
  const pt=(i,k)=>{const j=Math.min(n-2,Math.floor(i)),f=i-j,A=L[j],B=L[j+1],a=mix(A[2],B[2],f),r=mix(RQ[j],RQ[j+1],f)*P.qp*1.8;return[mix(A[0],B[0],f)-Math.sin(a)*r*k,mix(A[1],B[1],f)+Math.cos(a)*r*k]};
  const bande=(u,v,c)=>{const z=[-1,-.5,0,.5,1],f=k=>.55*(1-k*k);tache(g,[...z.map((k,m)=>[...pt(u+f(k),k),m%4?0:1]),...z.slice().reverse().map((k,m)=>[...pt(v+f(k),k),m%4?0:1])],c,1.2)};
  for(const[u,v]of[[2,4.1],[5.7,7.7],[9.2,10.7]]){bande(u,v,C.jaune2);bande(u+.42,v,C.jaune)}
 }})}
/* petite patte ronde : posée sur le corps ; au bout d'un bras court quand elle s'écarte */
function mainP(g,sx,sy,mx,my,cote){const bord=cote<0?-90:88,dep=cote<0?mx<bord:mx>bord;
 if(dep){const dx=mx-sx,dy=my-sy;const p=[[sx,sy],[sx+dx*.5,sy+dy*.5+7],[mx,my]];trait(g,p,24+LW*1.7,C.enc);trait(g,p,24,C.nuit)}
 const a=dep?Math.atan2(my-sy,mx-sx):(cote<0?.5:2.6);g.save();g.translate(mx,my);g.rotate(a);
 piece(g,[[-19,-9],[-4,-16],[13,-13],[21,0],[13,13],[-4,16],[-19,9]],C.nuit,{l:10,dans(g){rond(g,9,1,9,8.5,C.jaune2);rond(g,10,-1.5,7,6,'#ffb04d')}});g.restore()}
function pied(g,x,s,P,assis){g.save();g.translate(x,assis?-4:2+P.pie*15);
 if(assis){g.rotate(s*.22);piece(g,[[-23,0],[-20,-22],[0,-31],[20,-22],[23,0],[13,12],[-13,12]],C.nuit,{l:11,dans(g){rond(g,1,-5,11,9,C.rose);rond(g,-10,-18,4,4,C.rose);rond(g,1,-21,4,4,C.rose);rond(g,12,-17,4,4,C.rose)}})}
 else{g.rotate(P.pie*s*.35);piece(g,[[-24,2],[-20,-13],[0,-17],[20,-13],[25,2],[12,9],[-14,9]],C.nuit2,{l:10})}g.restore()}
const encre=(g,p,l=LW)=>{const O=ech(p,1.2,p.length);g.lineJoin='round';g.strokeStyle=g.fillStyle=C.enc;poly(g,O);g.lineWidth=l*2;g.stroke();g.save();g.translate(-2.5,3.5);g.stroke();g.restore();g.fill();return O};
const CORPS=[[-74,-128],[-88,-84],[-95,-38],[-90,-6],[-58,2],[0,3],[58,2],[88,-6],[93,-38],[86,-84],[74,-128]];
function tetePts(P){let p=[[-68,-246],[2,-257],[74,-246],[113,-212],[124,-170],[141,-124,1],[108,-112],[62,-100],[8,-96],[-52,-100],[-104,-112],[-143,-126,1],[-124,-172],[-111,-214]];
 if(P.her>.02){const q=[],n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];for(let k=0;k<2;k++){const x=mix(a[0],b[0],k/2),y=mix(a[1],b[1],k/2);if(y>-140){if(!k)q.push(a);continue}const dx=x,dy=y+150,d=Math.hypot(dx,dy)||1,h=k?P.her*(26+9*Math.sin(i*2.7)):-P.her*2;q.push([x+dx/d*h,y+dy/d*h,1])}}p=q}return p}
function oreille(g,x,y,r,s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,1);piece(g,[[-27,18],[-29,-14],[-12,-36],[12,-36],[29,-14],[27,18]],C.nuit,{dans(g){tache(g,[[-13,22],[-13,-8],[0,-20],[14,-8],[15,22]],C.creme2,1)}});g.restore()}
function oeil(g,x,y,s,P,O,cote){g.save();g.translate(x,y);g.scale(s,s);
 if(O==='x')trait(g,cote<0?[[-15,-13,1],[12,0,1],[-15,13,1]]:[[15,-13,1],[-12,0,1],[15,13,1]],8,C.creme);
 else if(O==='n')trait(g,[[-18,7],[0,-10],[18,7]],8,C.creme);
 else if(O==='u')trait(g,[[-18,-3],[0,8],[18,-3]],8,C.creme);
 else{const f=cl(P.ferm,0,1),H=30*(1-f);if(H<4)trait(g,[[-20,0],[0,3],[20,0]],8,C.creme);else{g.beginPath();g.ellipse(0,0,25,30,0,0,TAU);g.save();g.clip();g.beginPath();g.rect(-40,-30+60*f*.62,80,80);g.clip();
   rond(g,0,0,25,30,C.blanc);const X=P.px*6,Y=P.py*6+1,r=P.pup;rond(g,X,Y,18.5*r,22.5*r,C.brun);rond(g,X+1,Y+9*r,12*r,10*r,'#8a4a4f');rond(g,X-6*r,Y-9*r,6*r,7*r,C.blanc);g.restore();
   if(f>.12)trait(g,[[-24,-30+60*f*.62],[0,-33+60*f*.62],[24,-30+60*f*.62]],7,C.enc)}}
 g.restore()}
function dessine(g,E,t){const P=E.p,S=E.s,D=E.d;C=N;
 const h=Math.max(0,-E.y),om=cl(1-h/520,.4,1);g.save();g.globalAlpha=.34;rond(g,E.x-14,5,150*om,24*om,'#2a0b33');g.restore();
 g.save();g.translate(E.x+P.ox,E.y-Math.abs(Math.sin(P.rot))*90);g.rotate(P.rot);const sq=P.sq;g.transform(1/Math.sqrt(sq),0,P.pen,sq,0,0);
 queue(g,P,S);
 if(!D.assis){pied(g,-50,-1,P);pied(g,54,1,P)}
 const HX=P.tx*7,HY=P.hy,T=tetePts(P);
 g.save();g.translate(HX,HY);g.translate(0,-120);g.rotate(P.tr*.55);g.translate(0,120);oreille(g,-74,-240,-.34+P.oreg+(S.o||0),1);oreille(g,78,-240,.32+P.ored+(S.o||0)*.8,.88);encre(g,T);g.restore();
 /* corps : une seule masse avec la tête, sans trait au menton */
 const O=encre(g,CORPS);poly(g,O);g.save();g.fillStyle=C.corps;g.fill();g.clip();
 tache(g,[[-140,-130],[-78,-126],[-70,-84],[-76,-46],[-60,-22],[-66,10],[-140,20]],C.corps2,2.5);
 tache(g,[[-38,10],[-50,-28],[-42,-72],[-20,-120],[50,-120],[66,-72],[74,-28],[64,10]],C.jaune2,1.6);tache(g,[[-31,12],[-42,-28],[-34,-70],[-14,-120],[45,-120],[59,-70],[67,-28],[57,12]],C.creme,1.6);
 poils(g,[[4,-34,-1,10],[18,-34,1,10],[33,-34,2,10]],C.creme2,5);poils(g,[[-78,-62,-2,12],[-66,-50,-2,11]],C.nuit,5);g.restore();
 /* tête */
 g.save();g.translate(HX,HY);g.translate(0,-120);g.rotate(P.tr*.55);g.translate(0,120);
 const Q=ech(T,1.2,T.length);poly(g,Q);g.save();g.fillStyle=C.corps;g.fill();g.clip();
 tache(g,[[-170,-260],[-100,-250],[-96,-206],[-108,-168],[-92,-140],[-100,-90],[-180,-90]],C.corps2,2.5);tache(g,[[20,-270],[70,-252],[104,-214],[150,-200],[150,-280]],C.corps3,2);
 const X=20+P.tx*13,Y=-164+P.ty*12;g.save();g.translate(X,Y);g.rotate(P.tr*.45);
 tache(g,[[-12,-110],[14,-110],[13,-66],[7,-32],[-5,-32],[-12,-66]],C.nuit,1.4);
 /* sourcils et bas du visage crème, liseré orange */
 tache(g,[[-108,0],[-92,-38],[-52,-55],[-10,-34],[0,-26],[12,-34],[50,-53],[86,-38],[100,0],[0,20]],C.jaune2,1.6);tache(g,[[-110,6],[-90,-31],[-52,-47],[-12,-27],[0,-18],[13,-27],[50,-45],[84,-31],[100,6],[0,24]],C.creme,1.6);
 tache(g,[[-86,96],[-70,48],[-34,24],[0,14],[34,24],[66,48],[80,96]],C.jaune2,1.6);tache(g,[[-78,100],[-62,53],[-31,31],[0,22],[31,31],[59,53],[72,100]],C.creme,1.6);
 /* masque */
 tache(g,[[-150,52,1],[-104,0],[-82,-26],[-48,-36],[-14,-20],[2,-12],[17,-20],[48,-35],[80,-24],[100,0],[142,52,1],[84,44],[46,36],[22,26],[2,24],[-20,28],[-50,38],[-94,48]],C.nuit,1.6);
 g.globalAlpha=cl(P.rg*.9,0,.9);if(P.rg>.03){rond(g,-68,45,17,10,C.rose);rond(g,68,43,14,9,C.rose)}g.globalAlpha=1;
 oeil(g,-49,2,1,P,D.o,-1);oeil(g,50,2,.88,P,D.o,1);
 g.restore();g.restore();g.save();g.translate(HX*.5,HY*.5);tache(g,[[-46,-122],[66,-122],[72,-104],[70,-74],[66,-60],[-42,-60],[-47,-74],[-52,-104]],C.jaune2,.4);tache(g,[[-38,-124],[59,-124],[64,-104],[62,-74],[59,-56],[-34,-56],[-39,-74],[-44,-104]],C.creme,.4);g.restore();g.save();g.save();g.translate(X,Y);g.rotate(P.tr*.45);
 /* museau */
 const o=P.bo;rond(g,3,32,23,15,C.creme);piece(g,[[-10,17],[3,14],[16,17],[11,28],[3,32],[-5,28]],C.enc,{l:2});rond(g,-1,20,4,2.4,'#a58fc4');
 const b=D.b;if(b==='o'){const w=11+o*8,h=4+o*13,y=43+o*9;g.beginPath();g.moveTo(3-w,y-h);g.quadraticCurveTo(3,y-h+4,3+w,y-h);g.quadraticCurveTo(3+w,y+h,3,y+h);g.quadraticCurveTo(3-w,y+h,3-w,y-h);g.lineJoin='round';g.lineWidth=8;g.strokeStyle=C.enc;g.stroke();g.fillStyle=C.bouche;g.fill();g.save();g.clip();rond(g,4,y+h,w*.7,h*.75,C.langue);g.restore()}
 else if(b==='plat')trait(g,[[-9,43],[3,41],[15,43]],6,C.enc);else if(b==='vague')trait(g,[[-15,45],[-6,39],[3,45],[12,39],[21,45]],6,C.enc);
 else if(b==='dents'){piece(g,[[-17,37],[23,37],[21,50],[-15,50]],C.blanc,{l:7});g.strokeStyle=C.enc;g.lineWidth=4;g.beginPath();for(const k of[-7,3,13]){g.moveTo(k,36);g.lineTo(k,51)}g.stroke()}
 else trait(g,[[-12,38],[-5,44],[3,38],[11,44],[18,38]],6,C.enc);
 g.restore();g.restore();g.save();g.save();g.translate(X,Y);g.rotate(P.tr*.45);
 if(P.bul>.03){const r=P.bul*36,bx=16+r*.8,by=24-r*.4;rond(g,bx,by,r+4,r+4,'#fff');rond(g,bx,by,r,r,'#9fe6ff');rond(g,bx-r*.35,by-r*.38,r*.24,r*.3,'#fff')}
 g.restore();g.restore();
 /* sous les joues seulement, un bout de trait : la tête se détache du corps */
 trait(g,[[-141,-126],[-104,-111],[-80,-106]],LW*.9,C.enc);trait(g,[[139,-124],[108,-111],[84,-106]],LW*.9,C.enc);
 g.restore();
 if(D.assis){pied(g,-52,-1,P,1);pied(g,58,1,P,1)}
 mainP(g,-78,-82,P.agx,P.agy,-1);
 if(P.amp>.04){g.save();g.translate(P.adx+4,P.ady-12);g.rotate(P.ai);g.scale(P.amp*.8,P.amp*.8);ampoule(g,0,0,P.lum,t);g.restore()}
 mainP(g,76,-82,P.adx,P.ady,1);
 g.restore()}
function ampoule(g,x,y,l,t){g.save();g.translate(x,y);if(l>.05){g.save();g.globalAlpha=.28*l;g.fillStyle='#fff7a8';for(const r of[118,82]){g.beginPath();for(let i=0;i<24;i++){const a=i/24*TAU+t*.6,d=r*(i%2?1:.78);g.lineTo(Math.cos(a)*d,-30+Math.sin(a)*d)}g.fill()}g.restore()}
 piece(g,[[-13,16],[13,16],[13,-6],[-13,-6]].map(q=>[...q,1]),'#b9bfd6',{l:10});piece(g,[[-13,-4],[-34,-32],[-26,-62],[0,-74],[26,-62],[34,-32],[13,-4]],l>.3?'#fff27a':'#dff3ff',{l:10,dans(g){rond(g,-9,-48,8,13,'#fff',.4)}});trait(g,[[-9,-12],[-7,-32],[0,-22],[7,-32],[9,-12]],5,l>.3?'#ff9f1c':C.enc);trait(g,[[-9,4],[9,2]],5,C.enc);g.restore()}

window.RATON={chaine,dessine,REPOS,N,eclair,rond,piece,trait};
})();
