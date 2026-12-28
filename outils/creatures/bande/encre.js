/* L'encre commune à toute la bande. Dessin à l'encre : trait qui grossit dans les angles, s'affine, change de teinte, s'interrompt.
   Trois quarts, une seule masse, pas de symétrie. Aucune image : tout est tracé, pièce par pièce. */
(()=>{
let C={n0:[24,10,26],n1:[60,15,32],n2:[33,20,58]};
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

/* la tête et le haut du corps suivent en douceur : une seule masse. y0 = où ça commence à plier, h = sur quelle hauteur */
const plieur=(P,y0,h,f=.5)=>p=>{const k=lis((y0-p[1])/h),a=P.tr*f*k,x=p[0],y=p[1]-y0+10;return[x*Math.cos(a)-y*Math.sin(a)+P.tx*7*k,x*Math.sin(a)+y*Math.cos(a)+y0-10+P.hy*k,p[2]]};
const tete=(g,P,y0,f=.5)=>{g.translate(P.tx*7,P.hy+y0-10);g.rotate(P.tr*f);g.translate(0,10-y0)};
/* œil simple : blanc coupé par la paupière, pupille sombre, une tache plus claire en bas */
function oeil(g,x,y,w,h,P,O,o={}){const s=w/22,cote=o.cote||-1,c=o.c===undefined?null:o.c,ep=o.ep||8.5;g.save();g.translate(x,y);
 if(O==='x')coup(g,cote<0?[[-14*s,-12],[11*s,1,1],[-12*s,13]]:[[13*s,-12],[-11*s,1,1],[12*s,12]],ep,c);
 else if(O==='n')coup(g,[[-18*s,7],[-1,-9],[17*s,6]],ep,c);else if(O==='u')coup(g,[[-18*s,-4],[0,7],[17*s,-5]],ep,c);
 else{const f=cl(P.ferm+(o.f||0),0,1);if(f>.88)coup(g,[[-w,1],[0,5],[w,0]],ep,c);
  else if(o.bille){const H=h*(1-f*.8);const F=ech([[-w,0],[-w*.5,-H*.9],[w*.4,-H],[w,-H*.1],[w*.6,H*.85],[-w*.4,H]],.4,3);poly(g,F);g.fillStyle=o.pupille||C.oeil;g.fill();if(H>8){rond(g,-w*.25+P.px*w*.2,-H*.4+P.py*4,w*.3,H*.26,C.blanc);rond(g,w*.15+P.px*w*.1,H*.5,w*.42,H*.24,C.oeil2)}}
  else{const ht=-h+2*h*f*.8,inc=cote*(P.bo>.25||P.pup<.8?0:(o.inc===undefined?2.6:o.inc));const F=ech([[-w,ht+inc+4],[-w*.2,ht-1],[w*.75,ht-inc],[w,ht+h*.6],[w*.55,h*.8],[-w*.1,h],[-w*.85,h*.62]],.5,3);poly(g,F);g.fillStyle=C.blanc;g.fill();g.save();g.clip();const X=P.px*w*.34,Y=P.py*h*.3+h*.06,r=P.pup;rond(g,X,Y,w*.64*r,h*.8*r,C.oeil);rond(g,X+w*.08,Y+h*.36*r,w*.4*r,h*.28*r,C.oeil2);g.restore();if(o.bord)encre(g,F,o.bord,3);coup(g,[[-w-3,ht+inc+6],[-w*.2,ht-3],[w+2,ht-inc+2]],ep-.5)}}
 g.restore()}
/* bouches : petites, posées un peu de travers */
function bouche(g,P,b,l=1,o={}){const q=P.bo;
 if(b==='o'){const h=(4+q*16)*(o.h||1),w=(11+q*9)*l,y=3+q*7,M=ech([[-w,y-h*.7,1],[2,y-h*.45],[w*.9,y-h*.8,1],[w*.75,y+h*.4],[3,y+h],[-w*.72,y+h*.35]],.5,2);poly(g,M);g.fillStyle=C.bouche;g.fill();g.save();g.clip();rond(g,4,y+h*.95,w*.62,h*.6,C.langue);if(o.dent){g.fillStyle=C.blanc;g.beginPath();g.moveTo(-w*.6,y-h);g.lineTo(-w*.1,y-h);g.lineTo(-w*.38,y-h*.55+8);g.fill()}g.restore();encre(g,M,8,2)}
 else if(b==='plat')coup(g,[[-14*l,1],[0,-2],[14*l,2]],7);else if(b==='vague')coup(g,[[-20*l,4],[-10*l,-4,1],[0,4],[10*l,-4,1],[21*l,4]],7);
 else if(b==='dents'){const w=23*l,M=ech([[-w,-6,1],[2,-9],[w,-5,1],[w-4,9],[0,12],[4-w,8]],.5,2);poly(g,M);g.fillStyle=C.blanc;g.fill();encre(g,M,7,2);coup(g,[[-w+3,2],[0,1],[w-4,3]],4);for(const x of[-.45,0,.45])coup(g,[[x*w,-5],[x*w+.5,2],[x*w-.5,9]],4)}
 else{coup(g,o.trait||[[-24*l,-4],[-11*l,4],[0,-1],[11*l,5],[23*l,-3]],7.5,null,2);if(o.dent){const x=o.dent===1?-15*l:o.dent;g.fillStyle=C.blanc;g.beginPath();g.moveTo(x-6,2);g.lineTo(x+6,2);g.lineTo(x-1,14);g.closePath();g.fill();coup(g,[[x-7,2],[x-1,14,1],[x+6,3]],4.5)}}}
/* membre court : tube ouvert à l'épaule, bout coloré */
function membre(g,sx,sy,mx,my,w,c,o={}){const dx=mx-sx,dy=my-sy,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,ux=dx/d,uy=dy/d,r=o.r||w*.95,v=o.v===undefined?4:o.v;
 const p=[[sx+nx*w,sy+ny*w],[sx+dx*.55+nx*w*.86,sy+dy*.55+ny*w*.86+v],[mx+nx*r,my+ny*r],[mx+ux*r*1.1,my+uy*r*1.1],[mx-nx*r,my-ny*r],[sx+dx*.5-nx*w*.9,sy+dy*.5-ny*w*.9+v],[sx-nx*w,sy-ny*w]];
 piece(g,p,c,{l:o.l||10,gr:o.gr||3,trous:[[sx,sy,w*1.25]],dans(g){if(o.bout){const a=.05*d;tache(g,[[mx-ux*a+nx*40,my-uy*a+ny*40],[mx+ux*4,my+uy*4],[mx-ux*a-nx*40,my-uy*a-ny*40],[mx+ux*50-nx*40,my+uy*50-ny*40],[mx+ux*50+nx*40,my+uy*50+ny*40]],o.bout,.5)}if(o.dans)o.dans(g)}});
 if(o.doigts)for(const k of[-.36,.36])coup(g,[[mx+ux*r*1.05-nx*r*k*1.1,my+uy*r*1.05-ny*r*k*1.1],[mx+ux*r*.4-nx*r*k,my+uy*r*.4-ny*r*k]],4.5)}
const bulleNez=(g,x,y,k)=>{if(k<.03)return;const r=k*34;x+=r*.8;y-=r*.4;g.globalAlpha=.94;rond(g,x,y,r,r,'#8fdcf5');g.globalAlpha=1;g.lineCap='round';g.strokeStyle='#e9fbff';g.lineWidth=5;g.beginPath();g.arc(x,y,r,.6,5.6);g.stroke();coup(g,[[x-r*.55,y-r*.1],[x-r*.42,y-r*.45],[x-r*.1,y-r*.6]],7,'#ffffff')};
/* patte tenue devant soi : au repos une goutte sombre posée sur le corps ; tendue, un petit bras */
function patte(g,sx,sy,mx,my,cote,c,bout,o={}){const dep=cote<0?mx<-92:mx>86;
 if(dep)return membre(g,sx,sy,mx,my,14,c,{r:15,bout,doigts:1,gr:cote<0?3:6,l:10});
 const k=o.k||1;g.save();g.translate(mx,my);g.rotate(cote<0?-.28:.42);g.scale(k,k);piece(g,[[-15,-26],[4,-30],[17,-12],[17,9],[4,21],[-12,16],[-19,-4]],c,{l:9.5,gr:cote<0?3:6,trous:[[-6,-34,13]],dans(g){tache(g,[[-16,9],[-4,3],[12,6],[14,26],[-14,26]],bout,.6)}});g.restore()}
function pied(g,x,s,P,assis,c,clair){g.save();g.translate(x,assis?-3:1+P.pie*14);
 if(assis){g.rotate(s*.2);piece(g,[[-23,-2],[-19,-23],[1,-30],[20,-21],[23,0],[11,12],[-13,11]],c,{l:10,gr:s<0?3:5,dans(g){tache(g,[[-10,-4],[0,-13],[12,-5],[9,5],[-6,6]],clair,.5);for(const[a,b]of[[-11,-15],[1,-20],[12,-14]])rond(g,a,b,4,4.5,clair)}})}
 else{g.rotate(P.pie*s*.3);piece(g,[[-23,3],[-20,-11],[-2,-16],[19,-12],[27,2],[14,9],[-12,9]],c,{l:9,gr:s<0?3:5});coup(g,[[9,-6],[11,0],[9,5]],4,clair);coup(g,[[18,-5],[19,0],[17,4]],4,clair)}g.restore()}
/* ombre au sol + corps posé, étiré, tourné */
function socle(g,E,l,x0=-8){const P=E.p;if(E.ombre!==0){const om=E.ombre===undefined?1:E.ombre;g.save();if(E.pivot)E.pivot(g,true);g.globalAlpha=.36;rond(g,x0,6,l*om,23*om,C.ombre||'#2a0b33');g.restore()}if(E.pivot)E.pivot(g);g.transform(1/Math.sqrt(P.sq),0,P.pen,P.sq,0,0)}
const REPOS={rot:0,sq:1,pen:0,hy:0,tx:0,ty:0,tr:0,ox:0,ferm:.24,px:.3,py:0,pup:1,bo:0,rg:0,agx:0,agy:0,adx:0,ady:0,her:0,pie:0,oreg:0,ored:0,bul:0,sp:0,sp2:0,lg:0};
window.ENCRE={get C(){return C},pal(c){C=c},LW,TAU,mix,cl,lis,ech,poly,teinte,encre,piece,tache,coup,rond,eclair,plieur,tete,oeil,bouche,membre,patte,pied,bulleNez,socle,REPOS};window.BANDE=[];
})();
