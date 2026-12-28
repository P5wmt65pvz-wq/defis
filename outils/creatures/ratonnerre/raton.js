/* Ratonnerre : raton laveur + tonnerre. Dessin à l'encre : trait qui grossit dans les angles, s'affine, change de teinte, s'interrompt.
   Trois quarts, une seule masse, pas de symétrie. Aucune image : tout est tracé, pièce par pièce. */
(()=>{
const C={n0:[24,10,26],n1:[60,15,32],n2:[33,20,58],corps:'#8f80bd',corps2:'#6b5b9c',corps3:'#a99bd2',nuit:'#33284f',nuit2:'#251c3b',creme:'#fff2d4',creme2:'#f6d3a0',jaune:'#ffcb2b',jaune2:'#f58a1f',ocre:'#d9641a',rose:'#f0857c',bouche:'#5e0f28',langue:'#ec6a6f',blanc:'#fffdf6',brun:'#3b1a24',brun2:'#7a3b2c'};
const LW=12.5,TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,cl=(x,a,b)=>x<a?a:x>b?b:x,lis=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
const onde=(i,k)=>.5*Math.sin(i*1.0+k)+.3*Math.sin(i*2.3+k*1.7)+.2*Math.sin(i*4.1+k*.6);
/* courbe échantillonnée ; 3e nombre = angle vif ; u = position stable le long du tracé (rien ne grouille quand ça bouge) */
function ech(p,am=1,gr=1,ouv=false){const n=p.length,O=[],q=i=>p[(i+n)%n],T=i=>{if(q(i)[2]||(ouv&&(i<=0||i>=n-1)))return[0,0];const a=q(i-1),b=q(i+1);return[(b[0]-a[0])/2,(b[1]-a[1])/2]};
 for(let i=0;i<(ouv?n-1:n);i++){const a=q(i),b=q(i+1),u=T(i),v=ouv&&i+1===n-1?[0,0]:T((i+1)%n),m=8;for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2,U=i+t,w=am*onde(U*1.15,gr*1.3);O.push([h0*a[0]+h1*u[0]+h2*b[0]+h3*v[0]+w,h0*a[1]+h1*u[1]+h2*b[1]+h3*v[1]+w*.7,U,j===0&&a[2]?1:0])}}
 if(ouv)O.push([...p[n-1].slice(0,2),n-1,0]);return O}
const poly=(g,O)=>{g.beginPath();for(let i=0;i<O.length;i++)i?g.lineTo(O[i][0],O[i][1]):g.moveTo(O[0][0],O[0][1]);g.closePath()};
const teinte=(k,b)=>{const c=k<0?[mix(C.n0[0],C.n2[0],-k),mix(C.n0[1],C.n2[1],-k),mix(C.n0[2],C.n2[2],-k)]:[mix(C.n0[0],C.n1[0],k),mix(C.n0[1],C.n1[1],k),mix(C.n0[2],C.n1[2],k)];return`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`};
/* l'encre : une suite de petits coups, épaisseur et teinte changent */
function encre(g,O,l,gr,trous,ouv){const n=O.length,N=ouv?n-1:n,W=[];g.lineCap='round';g.lineJoin='round';
 for(let i=0;i<n;i++){const a=O[i],b=O[(i+1)%n],z=O[(i-3+n)%n],y=O[(i+4)%n],d1=Math.atan2(a[1]-z[1],a[0]-z[0]),d2=Math.atan2(y[1]-b[1],y[0]-b[0]);let c=Math.abs(d2-d1);if(c>Math.PI)c=TAU-c;if(ouv&&(i<3||i>n-5))c=0;
  const bas=(b[0]-a[0])/(Math.hypot(b[0]-a[0],b[1]-a[1])||1);W.push(l*(.8+.2*Math.min(1,c*.6)+.2*onde(a[2]*.75,gr)+.12*Math.max(0,-bas)))}
 for(let i=0;i<N;i++){const a=O[i],b=O[(i+1)%n];if(trous&&trous.some(t=>Math.hypot(a[0]-t[0],a[1]-t[1])<t[2]))continue;
  let w=0,k=0;for(let j=-4;j<=4;j++){const m=ouv?cl(i+j,0,n-1):(i+j+n)%n;w+=W[m];k++}w/=k;if(ouv)w*=.25+.75*Math.pow(Math.sin(Math.PI*cl(i/N*.92+.05,0,1)),.55);
  g.strokeStyle=teinte(cl(1.3*onde(a[2]*.5+2,gr*2.1),-.8,.9));g.lineWidth=Math.max(1.5,w);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}
function piece(g,p,c,o={}){const gr=o.gr||p.length,O=ech(p,o.am===undefined?1.1:o.am,gr);poly(g,O);g.fillStyle=c;g.fill();if(o.dans){g.save();g.clip();o.dans(g);g.restore()}encre(g,O,o.l||LW,gr,o.trous);return O}
const tache=(g,p,c,am=1)=>{poly(g,ech(p,am,p.length));g.fillStyle=c;g.fill()};
/* coup de pinceau libre, effilé aux deux bouts */
const coup=(g,p,w,c,gr=1)=>{const O=ech(p,.5,gr,true);if(c){const n=O.length;g.lineCap='round';g.strokeStyle=c;for(let i=0;i<n-1;i++){const t=i/(n-1);g.lineWidth=Math.max(1.2,w*(.3+.7*Math.pow(Math.sin(Math.PI*(t*.9+.06)),.6)));g.beginPath();g.moveTo(O[i][0],O[i][1]);g.lineTo(O[i+1][0],O[i+1][1]);g.stroke()}}else encre(g,O,w,gr,null,true)};
const rond=(g,x,y,a,b,c,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);g.fillStyle=c;g.fill()};
function eclair(g,x,y,s,r,c='#ffcb2b',l=8){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.beginPath();[[10,-36],[-18,5],[-3,3],[-12,36],[19,-9],[4,-7]].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.lineJoin='round';if(l){g.strokeStyle=teinte(.2);g.lineWidth=l*2/s;g.stroke()}g.fillStyle=c;g.fill();g.restore()}
const REPOS={rot:0,sq:1,pen:0,hy:0,tx:0,ty:0,tr:0,ox:0,ferm:.24,px:.3,py:0,pup:1,bo:0,rg:0,agx:-46,agy:-66,adx:44,ady:-64,q0:-176,qc:9.4,qp:1,her:0,pie:0,oreg:0,ored:0,bul:0,amp:0,ai:0,lum:0};

/* queue : grosse, rayée, bords en touffes, posée derrière lui ; au bout, une prise */
const PAS=18.5,RQ=[26,33,38,41,43,43,42,39,35,30,24,18,12];
function chaine(P,S){const L=[];let x=-66,y=-38;const a0=P.q0+(S.q||0);for(let i=0;i<13;i++){const a=a0+P.qc*i*.74+(S.q2||0)*i*.5;L.push([x,y,a*Math.PI/180]);x+=Math.cos(a*Math.PI/180)*PAS;y+=Math.sin(a*Math.PI/180)*PAS}return L}
function queue(g,P,S){const L=chaine(P,S),n=13,G=[],D=[];L.forEach(([x,y,a],i)=>{const r=RQ[i]*P.qp,s=Math.sin(a),c=Math.cos(a),h=P.her*(i%2?15:-2),t=(i===4||i===8)?6:0,t2=(i===3||i===6||i===9)?7:0;G.push([x+s*(r+h+t),y-c*(r+h+t),t||P.her>.25?1:0]);D.push([x-s*(r+h+t2),y+c*(r+h+t2),t2||P.her>.25?1:0])});
 const e=L[n-1];g.save();g.translate(e[0]+Math.cos(e[2])*7,e[1]+Math.sin(e[2])*7);g.rotate(e[2]);g.scale(.84,.84);
 for(const[k,z]of[[-11,62],[10,58]]){coup(g,[[38,k],[50,k+.5],[z,k]],19,teinte(0));coup(g,[[42,k],[50,k],[z-1,k]],7,'#d8d3e6')}
 piece(g,[[-14,-12],[2,-16],[13,-26,1],[41,-23,1],[46,1],[40,25,1],[15,23,1],[2,16],[-14,12]],C.creme,{l:11,dans(g){tache(g,[[4,10],[26,14],[52,6],[52,40],[4,40]],C.creme2,.6);coup(g,[[22,-14],[23,0],[21,12]],5,C.ocre)}});g.restore();
 piece(g,[...G,[e[0]+Math.cos(e[2])*9,e[1]+Math.sin(e[2])*9],...D.slice().reverse()],C.nuit,{gr:5,dans(g){
  const pt=(i,k)=>{const j=Math.min(n-2,Math.floor(i)),f=i-j,A=L[j],B=L[j+1],a=mix(A[2],B[2],f),r=mix(RQ[j],RQ[j+1],f)*P.qp*1.9;return[mix(A[0],B[0],f)-Math.sin(a)*r*k,mix(A[1],B[1],f)+Math.cos(a)*r*k]};
  const bd=(u,v,c,d)=>{const z=[-1,-.55,-.2,.12,.45,1],e1=[.1,.62,.2,.7,.3,0],e2=[0,.5,.95,.4,.8,.1];tache(g,[...z.map((k,m)=>[...pt(u+e1[m]*.7+d,k),m&&m<5?1:0]),...z.slice().reverse().map((k,m)=>[...pt(v+e2[5-m]*.6,k),m&&m<5?1:0])],c,.5)};
  for(const[u,v]of[[1.7,3.5],[5.2,6.9],[8.7,10]]){bd(u,v,C.jaune2,0);bd(u,v,C.jaune,.5)}
}});}

/* le haut du corps suit la tête en douceur : une seule masse */
function plier(P){return p=>{const k=lis((-62-p[1])/86),a=P.tr*.5*k,x=p[0],y=p[1]+72;return[x*Math.cos(a)-y*Math.sin(a)+P.tx*7*k,x*Math.sin(a)+y*Math.cos(a)-72+P.hy*k,p[2]]}}
function masse(P){let p=[[-80,1],[-103,-12],[-113,-46],[-106,-80],[-101,-97],[-132,-108,1],[-116,-122],[-125,-138,1],[-111,-160],[-100,-198],[-69,-231],[-16,-245],[40,-241],[80,-219],[102,-184],[108,-152],[116,-126,1],[105,-117],[108,-103,1],[98,-93],[104,-62],[101,-18],[78,1]];
 if(P.her>.02){const q=[],n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];for(let k=0;k<2;k++){const x=mix(a[0],b[0],k/2),y=mix(a[1],b[1],k/2);if(y>-130){if(!k)q.push(a);continue}const dy=(y+120)*.9,d=Math.hypot(x,dy)||1,h=k?P.her*(20+7*Math.sin(i*2.7)):0;q.push([x+x/d*h,y+dy/d*h,1])}}p=q}return p.map(plier(P))}
function oreille(g,P,x,y,r,s,pres){g.save();g.translate(x,y);g.rotate(r);g.scale(s,1);
 if(pres)piece(g,[[-33,24],[-38,-10],[-24,-41],[2,-47],[25,-27],[33,22]],C.corps,{l:LW*1.05,gr:3,trous:[[0,38,34]],dans(g){tache(g,[[-26,26],[-27,-7],[-12,-31],[4,-31],[16,-10],[13,26]],C.nuit,.8);tache(g,[[-9,30],[-15,4],[-4,-15],[8,4],[6,30]],C.creme2,.6)}});
 else piece(g,[[-25,24],[-23,-17],[-4,-41],[17,-35],[28,-6],[25,24]],C.corps2,{l:LW,gr:4,trous:[[0,38,30]],dans(g){tache(g,[[-15,26],[-11,-10],[4,-25],[16,-6],[14,26]],C.nuit,.8)}});g.restore()}
/* œil : une forme blanche coupée par la paupière, une pupille simple, sans reflet de jouet */
function oeil(g,x,y,w,h,P,O,cote){g.save();g.translate(x,y);
 if(O==='x')coup(g,cote<0?[[-15,-12],[12,1,1],[-13,13]]:[[11,-12],[-9,1,1],[10,12]],9,C.creme);
 else if(O==='n')coup(g,cote<0?[[-19,8],[-3,-9],[17,5]]:[[-11,5],[1,-8],[11,7]],9,C.creme);
 else if(O==='u')coup(g,cote<0?[[-19,-4],[0,7],[17,-6]]:[[-11,-5],[1,6],[11,-4]],9,C.creme);
 else{const f=cl(P.ferm,0,1);if(f>.9)coup(g,[[-w,1],[0,4],[w,0]],8,C.creme);else{const ht=-h+2*h*f*.8,inc=cote*(P.bo>.25||P.pup<.8?0:2.6);
  const F=ech([[-w,ht+inc+4],[-w*.2,ht-1],[w*.75,ht-inc],[w,ht+h*.6],[w*.55,h*.8],[-w*.1,h],[-w*.85,h*.62]],.5,3);poly(g,F);g.fillStyle=C.blanc;g.fill();g.save();g.clip();
  const X=P.px*w*.34,Y=P.py*h*.3+h*.06,r=P.pup;rond(g,X,Y,w*.64*r,h*.8*r,C.brun);rond(g,X+w*.08,Y+h*.34*r,w*.38*r,h*.28*r,C.brun2);g.restore();
  coup(g,[[-w-3,ht+inc+6],[-w*.2,ht-3],[w+2,ht-inc+2]],8,teinte(0))}}
 g.restore()}
function visage(g,P,D){const X=P.tx*8,Y=P.ty*9;g.save();g.translate(X,Y);
 /* sourcils crème à bord déchiré, liseré orange */
 tache(g,[[-88,-150],[-72,-188,1],[-61,-184],[-46,-208,1],[-30,-202],[-6,-211,1],[20,-194],[35,-168],[10,-150],[-40,-138]],C.jaune2,.8);tache(g,[[-86,-146],[-67,-181,1],[-56,-177],[-42,-199,1],[-27,-194],[-6,-202,1],[15,-188],[30,-164],[10,-146],[-40,-134]],C.creme,.8);
 tache(g,[[50,-172],[60,-203,1],[70,-200],[84,-207,1],[95,-190],[112,-170],[104,-148],[60,-150]],C.jaune2,.8);tache(g,[[52,-168],[63,-196,1],[72,-193],[84,-199,1],[93,-185],[110,-164],[104,-146],[62,-148]],C.creme,.8);
 /* bas du visage */
 tache(g,[[-76,-120,1],[-44,-138],[0,-150],[60,-152],[100,-140],[112,-120,1],[98,-116],[92,-98,1],[76,-100],[60,-86,1],[42,-90],[20,-78,1],[0,-88],[-20,-82,1],[-34,-98],[-54,-96,1],[-56,-110]],C.jaune2,.8);
 tache(g,[[-66,-119,1],[-40,-132],[0,-146],[60,-150],[98,-136],[104,-122,1],[92,-120],[86,-106,1],[73,-108],[59,-95,1],[42,-99],[21,-88,1],[2,-97],[-17,-91,1],[-30,-106],[-46,-104,1],[-49,-114]],C.creme,.8);
 /* raie du front, qui descend sur le nez */
 tache(g,[[6,-262],[46,-262],[50,-222],[47,-186],[44,-160],[38,-160],[31,-184],[20,-220]],C.nuit,.8);
 /* masque : deux taches différentes, pas un bandeau */
 tache(g,[[-104,-112,1],[-84,-134],[-62,-160],[-42,-181],[-12,-186],[18,-178],[36,-160],[30,-142],[8,-134],[-18,-130],[-36,-118,1],[-46,-122],[-66,-106,1],[-76,-113]],C.nuit,.8);
 tache(g,[[52,-160],[62,-177],[82,-182],[98,-172],[110,-150],[122,-122,1],[104,-128],[95,-122,1],[84,-136],[62,-142]],C.nuit,.8);
 if(P.rg>.03){g.globalAlpha=cl(P.rg,0,1)*.9;tache(g,[[-34,-121],[-14,-127],[0,-120],[-6,-111],[-26,-110]],C.rose,.6);tache(g,[[76,-124],[90,-126],[96,-119],[88,-112],[77,-114]],C.rose,.6);g.globalAlpha=1}
 oeil(g,-10,-156,24,22,P,D.o,-1);oeil(g,80,-157,14,20,P,D.o,1);
 /* museau court, tourné vers la droite */
 const o=P.bo,b=D.b;
 tache(g,[[16,-128],[26,-143],[48,-150],[70,-143],[78,-128],[68,-115],[46,-111],[24,-115]],C.creme,.5);
 if(b==='o'){const y=-117+o*7,h=4+o*15,w=12+o*9;const M=ech([[47-w,y-h*.7,1],[49,y-h*.45],[49+w*.85,y-h*.8,1],[50+w*.7,y+h*.4],[50,y+h],[48-w*.75,y+h*.35]],.5,2);poly(g,M);g.fillStyle=C.bouche;g.fill();g.save();g.clip();rond(g,52,y+h*.95,w*.62,h*.6,C.langue);g.fillStyle=C.blanc;g.beginPath();g.moveTo(47-w*.62,y-h);g.lineTo(47-w*.12,y-h);g.lineTo(47-w*.42,y-h*.62+9);g.fill();g.restore();encre(g,M,8,2)}
 else if(b==='plat')coup(g,[[34,-119],[48,-122],[62,-118]],7);
 else if(b==='vague')coup(g,[[27,-115],[37,-123,1],[46,-115],[56,-123,1],[68,-115]],7);
 else if(b==='dents'){const M=ech([[25,-125,1],[50,-128],[74,-124,1],[70,-110],[48,-107],[28,-111]],.5,2);poly(g,M);g.fillStyle=C.blanc;g.fill();encre(g,M,7,2);coup(g,[[28,-117],[50,-118],[70,-116]],4);for(const x of[38,49,60])coup(g,[[x,-124],[x+.5,-117],[x-.5,-110]],4)}
 else{coup(g,[[50,-133],[50,-125],[47,-120]],6);coup(g,[[12,-123],[23,-115],[36,-115],[47,-121],[57,-116],[68,-121]],7.5,null,2);g.fillStyle=C.blanc;g.beginPath();g.moveTo(21,-115);g.lineTo(32,-114);g.lineTo(25,-104);g.closePath();g.fill();coup(g,[[21,-114],[25,-104,1],[32,-113]],4.5)}
 tache(g,[[36,-146],[50,-152],[65,-146],[61,-136],[50,-131],[40,-137]],teinte(0),.5);coup(g,[[43,-145],[48,-147],[53,-146]],4,'#8c7fa6');
 g.restore()}
function bulle(g,P){const X=P.tx*8,Y=P.ty*9;g.save();g.translate(P.tx*7,P.hy-72);g.rotate(P.tr*.5);g.translate(X,72+Y);
 if(P.bul>.03){const r=P.bul*34,x=62+r*.8,y=-138-r*.4;g.globalAlpha=.9;rond(g,x,y,r,r,'#8fdcf5');g.globalAlpha=1;g.lineCap='round';g.strokeStyle='#e9fbff';g.lineWidth=5;g.beginPath();g.arc(x,y,r,.6,5.6);g.stroke();coup(g,[[x-r*.55,y-r*.1],[x-r*.42,y-r*.45],[x-r*.1,y-r*.6]],7,'#ffffff')}
 g.restore()}
/* patte : au repos, une petite goutte posée sur le corps, trait ouvert à l'épaule */
function mainP(g,sx,sy,mx,my,cote){const dep=cote<0?mx<-92:mx>86;
 if(dep){const dx=mx-sx,dy=my-sy,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,a=Math.atan2(dy,dx),p=[[sx+nx*15,sy+ny*15],[sx+dx*.55+nx*12,sy+dy*.55+ny*12+4],[mx+nx*13,my+ny*13],[mx+Math.cos(a)*18,my+Math.sin(a)*18],[mx-nx*14,my-ny*14],[sx+dx*.5-nx*13,sy+dy*.5-ny*13+4],[sx-nx*15,sy-ny*15]];
  piece(g,p,C.nuit,{l:10,gr:3,trous:[[sx,sy,19]],dans(g){tache(g,[[mx-2,my-10],[mx+22,my-12],[mx+24,my+14],[mx,my+11]],C.jaune2,.5)}});const c=Math.cos(a),s=Math.sin(a);for(const k of[-5,5])coup(g,[[mx+c*17-s*k,my+s*17+c*k],[mx+c*9-s*k,my+s*9+c*k]],4.5);return}
 g.save();g.translate(mx,my);g.rotate(cote<0?-.28:.42);piece(g,[[-15,-26],[4,-30],[17,-12],[17,9],[4,21],[-12,16],[-19,-4]],C.nuit,{l:9.5,gr:cote<0?3:6,trous:[[-6,-34,13]],dans(g){tache(g,[[-16,9],[-4,3],[12,6],[14,26],[-14,26]],C.jaune2,.6)}});g.restore()}
function pied(g,x,s,P,assis){g.save();g.translate(x,assis?-3:1+P.pie*14);
 if(assis){g.rotate(s*.2);piece(g,[[-23,-2],[-19,-23],[1,-30],[20,-21],[23,0],[11,12],[-13,11]],C.nuit,{l:10,gr:s<0?3:5,dans(g){tache(g,[[-10,-4],[0,-13],[12,-5],[9,5],[-6,6]],C.rose,.5);for(const[x,y]of[[-11,-15],[1,-20],[12,-14]])rond(g,x,y,4,4.5,C.rose)}})}
 else{g.rotate(P.pie*s*.3);piece(g,[[-23,3],[-20,-11],[-2,-16],[19,-12],[27,2],[14,9],[-12,9]],C.nuit2,{l:9,gr:s<0?3:5});coup(g,[[9,-6],[11,0],[9,5]],4,'#6b5b9c');coup(g,[[18,-5],[19,0],[17,4]],4,'#6b5b9c')}g.restore()}
function halo(g,l,t){if(l>.05){g.save();g.globalAlpha=.3*l;g.fillStyle='#fff0a0';for(const r of[104,72]){g.beginPath();for(let i=0;i<22;i++){const a=i/22*TAU+t*.5,d=r*(i%2?1:.77);g.lineTo(Math.cos(a)*d,-34+Math.sin(a)*d)}g.fill()}g.restore()}}
function ampoule(g,x,y,l,t){g.save();g.translate(x,y);
 piece(g,[[-13,14,1],[13,15,1],[14,-7,1],[-13,-6,1]],'#a9a3bd',{l:9});piece(g,[[-13,-5],[-32,-31],[-25,-62],[1,-73],[27,-60],[33,-30],[14,-6]],l>.3?'#ffe95c':'#cfe9f2',{l:9.5,dans(g){tache(g,[[8,-70],[40,-60],[40,-10],[14,-2],[22,-34]],l>.3?'#ffc21f':'#a5cfe0',.6);coup(g,[[-19,-38],[-15,-52],[-6,-60]],8,'#fff')}});coup(g,[[-8,-10],[-7,-30],[0,-20,1],[7,-31],[8,-10]],5,l>.3?C.ocre:null);coup(g,[[-9,4],[0,6],[10,4]],5);g.restore()}
function dessine(g,E,t){const P=E.p,S=E.s,D=E.d,h=Math.max(0,-E.y),om=cl(1-h/520,.4,1);
 g.save();g.globalAlpha=.36;rond(g,E.x-8,6,142*om,23*om,'#2a0b33');g.restore();
 g.save();g.translate(E.x+P.ox,E.y-Math.abs(Math.sin(P.rot))*90);g.rotate(P.rot);g.transform(1/Math.sqrt(P.sq),0,P.pen,P.sq,0,0);
 if(P.amp>.04){g.save();g.translate(P.adx+4,P.ady-12);g.scale(P.amp*.95,P.amp*.95);halo(g,P.lum,t);g.restore()}
 queue(g,P,S);if(!D.assis){pied(g,-52,-1,P);pied(g,50,1,P)}
 const pl=plier(P),oa=pl([-58,-222]),ob=pl([72,-226]);
 oreille(g,P,ob[0],ob[1],.42+P.tr*.5+P.ored+(S.o||0)*.8,.92,false);oreille(g,P,oa[0],oa[1],-.44+P.tr*.5+P.oreg+(S.o||0),1.02,true);
 const M=masse(P),O=ech(M,1.1,7);poly(g,O);g.fillStyle=C.corps;g.fill();g.save();g.clip();
 /* ombre et lumière en aplats, bords au pinceau */
 tache(g,[[-140,-150],[-104,-150],[-92,-118],[-84,-84,1],[-90,-72],[-76,-44,1],[-84,-34],[-62,-6,1],[-70,14],[-150,20]].map(pl),C.corps2,1);
 tache(g,[[-60,-262],[-70,-226],[-46,-232],[-20,-238],[4,-236],[6,-262]].map(pl),C.corps3,1);
 /* ventre décalé vers la droite, bas en dents */
 tache(g,[[-26,14],[-36,-30],[-30,-72],[-8,-108],[60,-110],[80,-74],[84,-30],[74,14]].map(pl),C.jaune2,.8);tache(g,[[-19,14],[-28,-30],[-22,-70],[-2,-108],[56,-110],[73,-72],[77,-30],[68,14]].map(pl),C.creme,.8);
 tache(g,[[-20,14],[-12,-8,1],[0,-3],[14,-13,1],[28,-4],[44,-11,1],[56,-3],[72,-10,1],[80,14]],C.creme2,.8);
 coup(g,[[14,-40],[12,-33],[14,-26]],5.5,C.creme2);coup(g,[[27,-43],[27,-35],[26,-28]],5.5,C.creme2);coup(g,[[41,-39],[42,-32],[40,-26]],5.5,C.creme2);
 coup(g,[[-86,-60],[-90,-52],[-88,-42]],6,C.nuit);coup(g,[[-74,-50],[-77,-43],[-75,-34]],6,C.nuit);
 /* la tête, même transformation que le haut du corps */
 g.save();g.translate(P.tx*7,P.hy-72);g.rotate(P.tr*.5);g.translate(0,72);
 coup(g,[[-84,-206],[-78,-214],[-70,-218]],6,C.nuit);coup(g,[[-92,-190],[-86,-199],[-80,-203]],6,C.nuit);visage(g,P,D);g.restore();g.restore();
 encre(g,O,LW,7,[[oa[0]+9,oa[1]+4,25],[ob[0]-2,ob[1]+4,0]]);
 /* coups libres : joue et épaule, le trait s'arrête avant de se fermer */
 coup(g,[[-101,-96],[-88,-88],[-73,-88]].map(pl),10);coup(g,[[99,-94],[90,-90],[79,-92]].map(pl),9);
 bulle(g,P);if(D.assis){pied(g,-48,-1,P,1);pied(g,54,1,P,1)}
 mainP(g,-84,-76,P.agx,P.agy,-1);
 if(P.amp>.04){g.save();g.translate(P.adx+4,P.ady-12);g.rotate(P.ai);g.scale(P.amp*.8,P.amp*.8);ampoule(g,0,0,P.lum,t);g.restore()}
 mainP(g,82,-76,P.adx,P.ady,1);
 g.restore()}
window.RATON={chaine,dessine,REPOS,eclair,rond,piece};
})();
