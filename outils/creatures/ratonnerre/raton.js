/* Ratonnerre : raton laveur + tonnerre. Tout est dessiné en pièces, chaque pièce prend de vraies poses. */
(()=>{
const N={enc:'#231a3d',corps:'#7f86bd',corps2:'#646aa6',corps3:'#a3a9d8',nuit:'#3a3166',nuit2:'#2c2450',creme:'#fff2d2',creme2:'#f3cf9f',jaune:'#ffd426',jaune2:'#ff9f1c',rose:'#ff8f8a',bouche:'#7a1836',langue:'#ff6f7d',blanc:'#ffffff'};
const CHOC={...N,enc:'#fff27a',corps:'#1d1636',corps2:'#1d1636',corps3:'#1d1636',nuit:'#1d1636',nuit2:'#1d1636',creme:'#ffe94d',creme2:'#ffe94d',jaune:'#fffbd0',jaune2:'#ffe94d',rose:'#1d1636',bouche:'#1d1636',langue:'#ffe94d'};
const BRULE={...N,corps:'#4b4452',corps2:'#38323f',corps3:'#5d5566',nuit:'#2b2632',nuit2:'#211d28',creme:'#8d8181',creme2:'#6d6266',jaune:'#7c6a4a',jaune2:'#5b4a38',rose:'#6d6266'};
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
 if(C!==CHOC){g.globalAlpha=o.tex||.5;g.drawImage(texture(),-256+(gr*37%60)-30,-420,512,512);g.globalAlpha=1}
 g.strokeStyle=o.bord||C.bord||'#4b2f7d';g.globalAlpha=.42;g.lineWidth=9;poly(g,O.map(q=>[q[0]+2,q[1]-3]));g.stroke();g.globalAlpha=1;if(o.apres)o.apres(g);g.restore()}
/* tache de peinture : bord tremblé */
const tache=(g,p,c,am=2.2)=>{poly(g,ech(p,am,p.length+c.length));g.fillStyle=c;g.fill()};
const rond=(g,x,y,a,b,c,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);g.fillStyle=c;g.fill()};
const poils=(g,L,c,w=5)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';for(const[x,y,dx,dy]of L){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.6-dy*.12,y+dy*.5,x+dx,y+dy);g.stroke()}};
const trait=(g,p,w,c)=>{tra(g,p,1);g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.stroke()};
function eclair(g,x,y,s,r,c=C.jaune,l=8){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.beginPath();[[8,-34],[-18,4],[-3,4],[-10,34],[18,-8],[3,-8]].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.lineJoin='round';if(l){g.strokeStyle=C.enc;g.lineWidth=l*2/s;g.stroke()}g.fillStyle=c;g.fill();g.restore()}

const REPOS={rot:0,sq:1,pen:0,tx:0,ty:0,tr:0,ox:0,ferm:.2,px:.3,py:0,pup:1,sou:0,bo:0,bl:1,jg:0,vt:0,rg:0,agx:-46,agy:-52,adx:70,ady:-54,q0:-172,qc:15.5,qp:1,her:0,pie:0,oreg:0,ored:0,bul:0,amp:0,ax:120,ay:-150,lum:0};
function queue(g,P,S){const n=13,L=[],a0=P.q0+(S.q||0);let x=-62,y=-30,a=a0;const pas=27*(.6+.4*P.qp);
 for(let i=0;i<n;i++){L.push([x,y,a*Math.PI/180]);const z=(i%4<2?1:-1)*(i>1?26:0);a=a0+P.qc*i*.74+(S.q2||0)*i*.5+z*.0;x+=Math.cos(a*Math.PI/180)*pas;y+=Math.sin(a*Math.PI/180)*pas}
 const R=i=>[17,27,37,44,48,50,49,46,41,35,28,20,13][i]*P.qp,G=[],D=[];
 L.forEach(([x,y,a],i)=>{const r=R(i),h=P.her*(i%2?20:-2),s=Math.sin(a),c=Math.cos(a);G.push([x+s*(r+h),y-c*(r+h),P.her>.3?1:0]);D.push([x-s*(r+h),y+c*(r+h),P.her>.3?1:0])});
 const e=L[n-1],bout=[e[0]+Math.cos(e[2])*8,e[1]+Math.sin(e[2])*8];
 g.save();g.translate(bout[0],bout[1]);g.rotate(e[2]);g.scale(1.12,1.12);for(const k of[-11,11]){g.lineCap='round';g.strokeStyle=C.enc;g.lineWidth=17;g.beginPath();g.moveTo(40,k);g.lineTo(62,k);g.stroke();g.strokeStyle='#dfe4f5';g.lineWidth=7;g.beginPath();g.moveTo(40,k-1);g.lineTo(62,k-1);g.stroke()}
 piece(g,[[-14,-12],[2,-17],[14,-25,1],[42,-25,1],[45,0],[42,25,1],[14,25,1],[2,17],[-14,12]],C.creme,{l:11,dans(g){rond(g,30,22,30,12,C.creme2);trait(g,[[17,-24],[17,24]],5,C.jaune2)}});g.restore();
 piece(g,[...G,bout,...D.slice().reverse()],C.nuit,{dans(g){
  for(const[i0,i1]of[[1.6,3.5],[5.1,7],[8.6,10.4]]){const pt=(i,k)=>{const j=Math.min(n-2,Math.floor(i)),f=i-j,A=L[j],B=L[j+1],a=mix(A[2],B[2],f),r=mix(R(j),R(j+1),f)*1.7;return[mix(A[0],B[0],f)-Math.sin(a)*r*k,mix(A[1],B[1],f)+Math.cos(a)*r*k]};
   const z=[-1,-.5,0,.5,1],p=[...z.map((k,m)=>pt(i0+(m%2?.55:0),k)),...z.slice().reverse().map((k,m)=>pt(i1+(m%2?.55:0),k))];
   g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle=C.jaune2;g.fill();
   const q=[...z.map((k,m)=>pt(i0+.22+(m%2?.55:0),k-.16)),...z.slice().reverse().map((k,m)=>pt(i1-.12+(m%2?.55:0),k-.16))];g.beginPath();q.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle=C.jaune;g.fill()}
  g.globalAlpha=.3;g.strokeStyle=C.enc;g.lineWidth=20;tra(g,D,1);g.stroke();g.globalAlpha=1}})}
function patte(g,x,y,r,s=1){g.save();g.translate(x,y);g.rotate(r);piece(g,[[-27*s,-2],[-22*s,-26],[0,-35],[22*s,-26],[27*s,-2],[16*s,13],[-16*s,13]],C.nuit,{dans(g){rond(g,2,-5,13,11,C.rose);rond(g,-13,-20,5,5,C.rose);rond(g,2,-25,5,5,C.rose);rond(g,16,-19,5,5,C.rose)}});g.restore()}
function bras(g,x,y,mx,my,c){const dx=mx-x,dy=my-y,d=Math.hypot(dx,dy)||1,k=Math.min(1,96/d);mx=x+dx*k;my=y+dy*k;const cx=(x+mx)/2+(-dy/d)*c,cy=(y+my)/2+(dx/d)*c,p=[[x,y],[cx,cy],[mx,my]];
 trait(g,p,33+LW*1.7,C.enc);g.save();g.translate(1.5,-2);trait(g,p,33,C.nuit);const h=[[mix(cx,mx,.45),mix(cy,my,.45)],[mx,my]];trait(g,h,32,C.nuit2);g.restore();
 const a=Math.atan2(my-cy,mx-cx);rond(g,mx+Math.cos(a)*7,my+Math.sin(a)*7,9,8,C.rose);return[mx,my]}
function corpsPts(P){const j=P.jg,v=P.vt;let p=[[-78,3],[-103-v*8,-14],[-106-v*17,-46],[-97-v*6,-78],[-118-j*18,-92],[-150-j*30,-104,1],[-144-j*18,-150],[-122,-200],[-76,-238],[-6,-249],[62,-240],[106,-206],[128+j*16,-154],[137+j*30,-104,1],[112+j*18,-90],[98+v*6,-76],[106+v*17,-46],[102+v*8,-14],[78,3]];
 if(P.her>.02){const q=[];const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];for(let k=0;k<2;k++){const f=k/2,x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);if(y>-14){q.push([x,y]);continue}const dx=x,dy=(y+118)*.9,d=Math.hypot(dx,dy)||1,h=k?P.her*(27+11*Math.sin(i*2.7)):-P.her*3;q.push([x+dx/d*h,y+dy/d*h,1])}}p=q}return p}
function oreille(g,x,y,r,s,k){g.save();g.translate(x,y);g.rotate(r);g.scale(s,1);piece(g,[[-36,20],[-37,-22],[-18,-54],[12,-56],[33,-26],[36,20]],C.nuit,{dans(g){tache(g,[[-19,24],[-18,-16],[-5,-34],[13,-30],[20,-6],[20,24]],C.jaune2);tache(g,[[-10,24],[-10,-9],[2,-22],[13,-16],[15,24]],C.creme)}});g.restore()}
function oeil(g,x,y,s,P,O,cote){g.save();g.translate(x,y);g.scale(s,1.2);
 if(O==='x'){trait(g,cote<0?[[-18,-15,1],[14,0,1],[-18,14,1]]:[[18,-15,1],[-14,0,1],[18,14,1]],9,C.creme)}
 else if(O==='n')trait(g,[[-20,8],[0,-13],[20,8]],9,C.creme);
 else if(O==='u')trait(g,[[-20,-4],[0,9],[20,-4]],9,C.creme);
 else{const h=31;g.beginPath();g.ellipse(0,0,27,h,0,0,TAU);g.fillStyle=C.enc;g.fill();g.save();g.beginPath();g.ellipse(1,-1,22,h-5,0,0,TAU);g.fillStyle=C.blanc;g.fill();g.clip();
  const r=17.5*P.pup,ix=P.px*10,iy=P.py*12+3;rond(g,ix,iy,r,r*1.2,C.enc);if(P.pup>.55){rond(g,ix,iy+r*.45,r*.62,r*.5,C.jaune2);rond(g,ix-r*.35,iy-r*.5,r*.36,r*.36,C.blanc)}
  const f=cl(P.ferm,0,1),yb=-h+f*h*2;g.beginPath();g.moveTo(-40,-60);g.lineTo(40,-60);g.lineTo(40,yb+cote*P.sou*14);g.lineTo(-40,yb-cote*P.sou*14);g.fillStyle=C.nuit2;g.fill();g.lineWidth=7;g.strokeStyle=C.enc;g.beginPath();g.moveTo(-40,yb-cote*P.sou*14);g.lineTo(40,yb+cote*P.sou*14);g.stroke();g.restore()}
 g.restore()}
function visage(g,P,D,haut){const X=20+P.tx*24,Y=-138+P.ty*17;g.save();g.translate(X,Y);g.rotate(P.tr);
 if(!haut){
 tache(g,[[-122,-2],[-100,-52],[-52,-64],[-14,-40],[10,-38],[46,-62],[88,-50],[108,-4],[60,10],[0,10],[-70,14]],C.jaune2);
 tache(g,[[-124,4],[-98,-44],[-54,-56],[-14,-32],[10,-30],[46,-55],[86,-43],[108,2],[60,14],[0,14],[-70,18]],C.creme);
 tache(g,[[-12,-124],[14,-124],[13,-70],[8,-30],[-6,-30],[-13,-70]],C.nuit);
 tache(g,[[-152,34,1],[-104,-16],[-62,-34],[-20,-22],[2,-10],[24,-22],[58,-33],[96,-16],[140,36,1],[92,42],[52,30],[0,16],[-54,34],[-104,44]],C.nuit);
 poils(g,[[-116,20,-14,10],[-104,30,-12,10],[100,20,13,10]],C.corps3,4);
 /* museau */
 const o=P.bo;tache(g,[[-36,32],[-24,8],[2,-2],[28,8],[40,32],[33,50+o*20],[4,58+o*34],[-28,50+o*20]],C.creme2);
 tache(g,[[-33,29],[-21,7],[3,-1],[28,7],[38,29],[31,45+o*18],[5,52+o*32],[-25,45+o*18]],C.creme);
 if(P.rg>.02){g.globalAlpha=cl(P.rg,0,1)*.85;rond(g,-84,42,23,13,C.rose,-.1);rond(g,84,40,18,12,C.rose,.1);g.globalAlpha=1}

 g.restore();return}
 const o=P.bo;oeil(g,-52,1,1.2,P,D.o,-1);oeil(g,56,0,1.06,P,D.o,1);
 rond(g,4,11,15,10.5,C.enc);rond(g,0,8,5,3,C.corps3);
 const b=D.b;
 if(b==='coin'){trait(g,[[-11,30],[2,36],[17,33],[25,24]],7,C.enc)}
 else if(b==='plat')trait(g,[[-12,37],[4,34],[20,37]],7,C.enc);
 else if(b==='vague')trait(g,[[-20,38],[-9,31],[2,39],[13,31],[25,38]],7,C.enc);
 else if(b==='w'){trait(g,[[-20,28],[-8,37],[4,28],[16,37],[28,28]],7,C.enc)}
 else{const w=(24+o*13)*P.bl,h=6+o*31,y=32+o*17;tra(g,[[4-w,y-h*.75],[4,y-h],[4+w,y-h*.75],[4+w*.92,y+h*.5],[4,y+h],[4-w*.92,y+h*.5]]);g.fillStyle=g.strokeStyle=C.enc;g.lineWidth=12;g.lineJoin='round';g.stroke();g.fill();g.save();g.clip();g.fillStyle=C.bouche;g.fillRect(-80,-60,180,220);
  if(b==='dents'){g.fillStyle=C.blanc;g.fillRect(-80,-60,180,220);g.strokeStyle=C.enc;g.lineWidth=5;g.beginPath();g.moveTo(-60,y);g.lineTo(70,y);for(let k=-40;k<60;k+=15){g.moveTo(k,y-60);g.lineTo(k,y+60)}g.stroke()}
  else{rond(g,6,y+h*.95,w*.72,h*.62,C.langue);g.fillStyle=C.blanc;for(const k of[-1,1]){g.beginPath();g.moveTo(4+k*w*.72,y-h-4);g.lineTo(4+k*w*.4,y-h-4);g.lineTo(4+k*w*.55,y-h*.8+14*Math.min(1,o*2));g.fill()}}g.restore()}
 g.restore()}
function ampoule(g,x,y,l,t){g.save();g.translate(x,y);if(l>.05){g.save();g.globalAlpha=.28*l;g.fillStyle='#fff7a8';for(const r of[118,82]){g.beginPath();for(let i=0;i<24;i++){const a=i/24*TAU+t*.6,d=r*(i%2?1:.78);g.lineTo(Math.cos(a)*d,-30+Math.sin(a)*d)}g.fill()}g.restore()}
 piece(g,[[-13,16],[13,16],[13,-6],[-13,-6]].map(q=>[...q,1]),'#b9bfd6',{l:10});piece(g,[[-13,-4],[-34,-32],[-26,-62],[0,-74],[26,-62],[34,-32],[13,-4]],l>.3?'#fff27a':'#dff3ff',{l:10,dans(g){rond(g,-9,-48,8,13,'#fff',.4)}});trait(g,[[-9,-12],[-7,-32],[0,-22],[7,-32],[9,-12]],5,l>.3?'#ff9f1c':C.enc);trait(g,[[-9,4],[9,2]],5,C.enc);g.restore()}

function dessine(g,E,t){const P=E.p,S=E.s,D=E.d;C=E.choc?CHOC:D.c==='brule'?BRULE:N;
 const h=Math.max(0,-E.y),om=cl(1-h/420,.35,1);g.save();g.globalAlpha=.32;rond(g,E.x+P.ox*.6,4,142*om*(1+(1-P.sq)*.6),21*om,'#1a0b33');g.restore();
 g.save();g.translate(E.x+P.ox,E.y-Math.abs(Math.sin(P.rot))*96);g.rotate(P.rot);const sq=P.sq,sx=1/Math.sqrt(sq);g.transform(sx,0,P.pen,sq,0,0);
 if(!D.devant)queue(g,P,S);
 oreille(g,-88+P.tx*9,-206+P.ty*5,-.5+P.oreg+(S.o||0),1,1);oreille(g,84+P.tx*7,-208+P.ty*5,.46+P.ored+(S.o||0)*.8,.9,1);
 if(!D.assis){patte(g,-48,4+P.pie*14,-.2+P.pie*.25,.86);patte(g,54,4+P.pie*18,.2-P.pie*.2,.82)}
 piece(g,corpsPts(P),C.corps,{dans(g){
  tache(g,[[-190,-96],[-96,-92],[-78,-60],[-74,-24],[-40,24],[-190,40]],C.corps2,3);tache(g,[[-170,-150],[-138,-120],[-100,-96],[-60,-88],[-170,-70]],C.corps2,3);
  tache(g,[[40,-262],[92,-226],[116,-176],[190,-170],[190,-270]],C.corps3,3);tache(g,[[-60,-252],[-20,-240],[30,-243],[10,-262]],C.corps3,2);
  const v=P.vt;tache(g,[[-54-v*8,8],[-64-v*16,-30],[-42-v*8,-68],[8,-84-v*6],[58+v*8,-68],[76+v*16,-30],[64+v*8,8]],C.jaune2);tache(g,[[-46-v*8,8],[-55-v*16,-28],[-34-v*8,-61],[10,-76-v*6],[54+v*8,-61],[70+v*16,-28],[60+v*8,8]],C.creme);
  poils(g,[[2,-36,-1,11],[18,-36,2,11],[10,-22,0,10]],C===N?'#e2a86c':C.creme2,5);
  poils(g,[[-88,-52,-3,13],[-76,-36,-2,12],[-112,-176,6,-11],[-100,-188,7,-10],[94,-206,-5,-9]],C.nuit,5);
  visage(g,P,D)},apres(g){visage(g,P,D,1)}});
 const mains=[bras(g,-82,-74,P.agx,P.agy,-14)];
 if(P.amp>.02&&!D.enBouche){g.save();g.translate(P.ax,P.ay);g.scale(P.amp,P.amp);ampoule(g,0,0,P.lum,t);g.restore()}
 if(P.amp>.02&&D.enBouche){g.save();g.translate(26+P.tx*24,-104+P.ty*17);g.rotate(P.tr+Math.PI*.36);g.translate(0,-6);g.scale(P.amp*.96,P.amp*.96);ampoule(g,0,0,P.lum,t);g.restore()}
 mains.push(bras(g,84,-74,P.adx,P.ady,14));
 if(D.assis){patte(g,-56,-1,-.25,.9);patte(g,62,-1,.25,.86)}
 if(D.devant)queue(g,P,S);
 if(P.bul>.03){const r=P.bul*46,bx=34+P.tx*24+r*.8,by=-128+P.ty*17-r*.35;g.globalAlpha=.85;rond(g,bx,by,r+4,r+4,'#fff');g.globalAlpha=1;rond(g,bx,by,r,r,'#9be3ff');rond(g,bx-r*.35,by-r*.38,r*.24,r*.3,'#fff',.5)}
 g.restore()}
window.RATON={dessine,REPOS,N,eclair,rond,piece,trait};
})();
