/* La vie de la bande : un ressort par partie du corps, une vraie gravité (celle du téléphone quand il la donne) et des bords invisibles. */
(()=>{const L=ENCRE,{TAU,cl,rond,eclair,teinte,poly,coup}=L,film=/film/.test(location.hash+location.search),$=i=>document.getElementById(i);
let gz=11;const al=()=>film?(gz=(gz*16807)%2147483647)/2147483647:Math.random();
const cv=$('c'),g=cv.getContext('2d');let W,H,E1,CX,SOL,fond,K=BANDE[0],teint={},G;
const doux=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RES={ferm:[9,.9],px:[6,.95],py:[6,.95],pup:[6,.8],bo:[6,.8],sq:[5,.5],hy:[4.6,.55],q0:[2.4,.75],qc:[2.4,.75],qp:[4,.7],her:[6,.5],bul:[3,1],lum:[7,.9],amp:[6,.75],ai:[4,.7],rg:[3,1],tx:[3.6,.8],ty:[3.8,.75],tr:[3.6,.75],wag:[3,1],gr:[5,.8],sp:[3.6,.6],sp2:[3.6,.6],lg:[6,.75]};
const P={},V={},S={q:0,q2:0,o:0},SV={q:0,q2:0,o:0},D={};let repos,cible,osc=null,T=0,scene=null,ts=0,etape=0,suite=0,cligne=2,regard=1.2,calme=0,part=[],pris=null,app=null;
/* corps : centre (X,Y), Y=0 au sol ; base = le bord sur lequel il tient (vers le bas de la gravité) */
let X=0,Y=-600,vX=0,vY=0,R=0,vR=0,base=[0,1],pose0=true,repit=0,secousse=0,etourdi=0,arrive=false,grav=[0,1],gv=[0,1],touche=false;
const CT=110,angle=b=>Math.atan2(-b[0],b[1]),plus=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const pose=(p={},d={},o=null)=>{cible={...repos,...p};for(const k in D)delete D[k];Object.assign(D,{o:'.',b:'w'},d);osc=o};
/* un point du dessin → un point de l'écran */
const mon=(x,y)=>{const e=K.E,a=x*e,b=(y+CT)*e,c=Math.cos(R),s=Math.sin(R);return[X+a*c-b*s,Y+a*s+b*c]};
/* la vraie silhouette : on dessine le perso en petit, une fois, et on relève jusqu'où il va dans 64 directions */
const ND=64,mesure=document.createElement('canvas'),qm=mesure.getContext('2d',{willReadFrequently:true});mesure.width=mesure.height=240;const formes={};
function silhouette(){const id=K.id;if(formes[id])return formes[id];const N=240,z=N/640,F=new Float32Array(ND);for(const pz of[{},{...K.haut,pie:1,hy:-6},{hy:9,lg:1}]){qm.setTransform(1,0,0,1,0,0);qm.clearRect(0,0,N,N);qm.setTransform(z,0,0,z,N/2,N/2+(CT+20)*z);
 K.dessine(qm,{p:{...repos,...pz},s:{q:0,q2:0,o:0},d:{o:'.',b:'w'},ombre:0},0,couleur().c);const d=qm.getImageData(0,0,N,N).data;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>90&&(y%2===x%2)){const a=(x+.5-N/2)/z,b=(y+.5-N/2)/z-20;if(K.queue&&a<-150)continue;for(let k=0;k<ND;k++){const v=a*Math.cos(k/ND*TAU)+Math.min(b,CT)*Math.sin(k/ND*TAU);if(v>F[k])F[k]=v}}}
 for(let k=0;k<ND;k++)F[k]+=3;return formes[id]=F}
/* place prise autour du centre, quelle que soit l'inclinaison ; les pieds touchent toujours le bord d'appui */
function place(r=R){const F=silhouette(),e=K.E,sq=P.sq||1,kx=1/Math.sqrt(sq),qu=K.queue&&K.queue(P,S);const v=(X,Y)=>{const c=X*Math.cos(r)+Y*Math.sin(r),s=-X*Math.sin(r)+Y*Math.cos(r),a=c*kx,b=s*sq,n=Math.hypot(a,b),k=((Math.atan2(b,a)/TAU*ND)%ND+ND)%ND,i=k|0;let h=n*(F[i]*(1-k+i)+F[(i+1)%ND]*(k-i))+s*CT*(1-sq);if(qu)for(const p of qu)h=Math.max(h,c*p[0]*kx+s*(CT+p[1]*sq)+p[2]);return h*e};return{g:v(-1,0),d:v(1,0),h:v(0,-1),b:v(0,1)}}
const bords=()=>({g:-CX/E1+24,d:(W-CX)/E1-24,h:-SOL/E1+24,b:0});
const saute=v=>{vX-=base[0]*v;vY-=base[1]*v;touche=false};
const jet=(t,n,x,y,f)=>{for(let i=0;i<n;i++)part.push({t,x,y,a:0,n:i,...f(i)})},libre=p=>part.push({a:0,...p});
const etinc=(n=5,f=1)=>{if(!K.bout)return;const[x,y]=mon(...K.bout(P,S));jet('eclair',n,x,y,()=>{const a=al()*TAU,v=(150+al()*230)*f;return{vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,r:.35+al()*.4,w:(al()-.5)*9,d:.4+al()*.3}})};
function poussiere(b,n,x,y){for(const k of[-1,1])jet('fumee',n,x-b[1]*k*74,y+b[0]*k*74,()=>({vx:-b[1]*k*(70+al()*90)-b[0]*40,vy:b[0]*k*(70+al()*90)-b[1]*30,r:7+al()*8,d:.45+al()*.2}))}
const etoiles=()=>{const[x,y]=mon(0,-K.boite[2]*.96);jet('etoile',4,x,y,i=>({vx:(i-1.5)*85,vy:-90-(i%2)*60,r:12+i%2*4,d:.75,w:(i-1.5)*2}))};
function joue(n){scene=G.s[n];ts=0;etape=0;calme=0}
function choque(){scene=[[.55,()=>pose({ferm:.4},{b:'plat'})],[1.05,null]];ts=0;etape=0;pose({sq:.92,hy:9},{o:'x',b:'vague'});etoiles()}
/* il se cogne : il s'écrase contre le bord, rebondit, fait de la poussière ; b = direction du bord */
function cogne(b,v){const c=Math.cos(R),s=Math.sin(R),axe=Math.abs(-b[0]*s+b[1]*c),f=cl(v/95,1,10);if(axe>.7)V.sq-=f;else V.sq+=f*.8;V.px=V.px||0;V.tr+=b[0]*-f*.25;const e=place();if(v>150){poussiere(b,v>650?4:2,b[0]?X+(b[0]>0?e.d:-e.g):X,b[1]?Y+(b[1]>0?e.b:-e.h):Y);if(b!==base&&(b[0]!==base[0]||b[1]!==base[1]))jet('onde',1,b[0]?X+(b[0]>0?e.d:-e.g):X,b[1]?Y+(b[1]>0?e.b:-e.h):Y,()=>({vx:0,vy:0,b,d:.35,r:cl(v/9,40,130)}))}
 if(arrive)arrive=false;else if(v>1150&&!pris&&etourdi<=0)choque();else if(v>280&&!pris&&!scene){pose({sq:.95,hy:6,...K.haut},{o:v>650?'x':'.',b:'o'});cible.bo=.3;repit=.35}}
function pas(h){T+=h;ts+=h;
 /* gravité lissée, bord d'appui */
 gv[0]+=(grav[0]-gv[0])*Math.min(1,h*9);gv[1]+=(grav[1]-gv[1])*Math.min(1,h*9);const m=Math.hypot(...gv)||1,gx=gv[0]/m,gy=gv[1]/m,fo=2300*cl(m*1.3,.55,1);
 if(gx*base[0]+gy*base[1]<.56){base=Math.abs(gx)>Math.abs(gy)?[Math.sign(gx),0]:[0,Math.sign(gy)];if(!pris){scene=null;pose({...K.haut,pup:.75,bo:.5,pie:1},{b:'o'});repit=.3}}
 if(repit>0&&(repit-=h)<=0&&!scene&&!pris)pose();
 if(scene&&!pris)while(scene&&etape<scene.length&&ts>=scene[etape][0]){const f=scene[etape++][1];if(f)f();else{scene=null;pose()}}
 if(secousse>0)secousse=Math.max(0,secousse-h*1.3);
 if(etourdi>0&&(etourdi-=h)<=0&&!pris)choque();
 const tang=base[1]?gx*base[1]:-gy*base[0],glisse=touche&&Math.abs(tang)>.3&&!pris; /* la pente le fait glisser */
 if(!scene&&!pris&&touche&&!glisse&&repit<=0){calme+=h;if((cligne-=h)<0){cligne=al()<.25?.22:1.8+al()*2.6;P.ferm=.95}if((regard-=h)<0){regard=.8+al()*2.2;cible.px=[.3,.3,1,-.8,.1][al()*5|0];cible.py=al()<.3?-.6:0;cible.tx=cible.px*.32;if(al()<.4)V[al()<.5?'oreg':'ored']+=7*(al()<.5?1:-1)}
  /* loin du milieu : il y revient en petits bonds */
  if(base[1]===1&&Math.abs(X)>70&&calme>.9&&!film){calme=.45;vY=-330;vX=-Math.sign(X)*Math.min(270,Math.abs(X)*2);touche=false;V.sq+=1.5}
  if(calme>(film||doux?1e9:6.5))joue(G.ordre[suite++%5])}
 if(glisse&&!scene&&repit<=0){repit=.12;pose({...K.haut,pup:.75,bo:.35,ferm:0,px:Math.sign(gx)*.9,sq:.97,hy:4},{b:'o'})}
 const add=osc&&!pris?osc():null,vit=!scene&&!pris;
 for(const k in P){const[f,z]=RES[k]||[4.4,.72],w=f*TAU;let c=cible[k];if(vit&&k==='sq')c+=Math.sin(T*4.2)*.014;if(vit&&k==='hy')c+=Math.sin(T*4.2-.9)*3.2;if(add&&add[k])c+=add[k];V[k]+=((c-P[k])*w*w-2*z*w*V[k])*h;P[k]+=V[k]*h}
 P.sq=cl(P.sq,.5,1.4);P.bul=cl(P.bul,0,1.1);P.amp=Math.max(0,P.amp);P.sp=Math.max(0,P.sp);P.lg=Math.max(0,P.lg);if(P.her<0&&K.id==='ratonnerre')P.her=0;
 /* il tourne pour retomber sur ses pattes */
 const pen=pris?cl(vX/1500,-.5,.5):(touche?cl(-tang*.35,-.24,.24):cl((vX*base[1])/2600,-.3,.3)),but=angle(base)+pen;vR+=(plus(R,but)*230-vR*24)*h;R+=vR*h;
 /* mouvement */
 let ax=0,ay=0;const oX=vX,oY=vY;if(pris){ax=(pris.x-X)*300-vX*27;ay=(pris.y-Y)*300-vY*27}else{ax=gx*fo;ay=gy*fo}
 vX+=ax*h;vY+=ay*h;vX=cl(vX,-2600,2600);vY=cl(vY,-2600,2600);
 if(touche&&!pris){const fr=glisse?1.1:11;if(base[1])vX-=vX*Math.min(1,fr*h);else vY-=vY*Math.min(1,fr*h);if(!glisse){if(base[1]){vX-=gx*fo*h}else vY-=gy*fo*h}}
 X+=vX*h;Y+=vY*h;
 /* bords invisibles : il ne sort jamais */
 const e=place(),B=bords();let pose1=false;const mur=(b,dep,v)=>{const appui=b[0]===base[0]&&b[1]===base[1];if(b[0]){X-=dep*b[0]}else Y-=dep*b[1];if(appui)pose1=true;if(v>0){const r=pris?0:v>(appui?420:160)?(appui?.24:.42):0;if(v>(appui?150:120))cogne(b,v);if(b[0])vX=-b[0]*v*r;else vY=-b[1]*v*r;if(appui&&v>150&&!scene&&!pris&&repit<=0&&v<=280)pose()}};
 let d;if((d=X+e.d-B.d)>0)mur([1,0],d,vX);if((d=B.g-X+e.g)>0)mur([-1,0],d,-vX);if((d=Y+e.b-B.b)>0)mur([0,1],d,vY);if((d=B.h-Y+e.h)>0)mur([0,-1],d,-vY);
 touche=pose1||(touche&&!pris&&Math.abs(base[0]?vX:vY)<14);
 /* queue et oreilles : un peu en retard sur le reste */
 const c=Math.cos(R),s=Math.sin(R),lx=vX*c+vY*s,ly=-vX*s+vY*c;SV.q+=((Math.sin(T*1.9)*3+ly*.012-V.sq*.5-lx*.012-S.q)*170-SV.q*9)*h;S.q+=SV.q*h;SV.q2+=((Math.sin(T*1.9-1.1)*2.4+ly*.006-V.sq*.35-lx*.006-S.q2)*110-SV.q2*7)*h;S.q2+=SV.q2*h;SV.o+=((cl(ly*.0005,-.5,.5)-V.sq*.02-S.o)*300-SV.o*11)*h;S.o+=SV.o*h;
 for(const p of part){if(p.s>0){p.s-=h;continue}p.a+=h/p.d;if(p.f)p.f(p,h);p.x+=(p.vx||0)*h;p.y+=(p.vy||0)*h;if(p.t==='fumee'){p.vx*=1-2.5*h;p.vy*=1-1.5*h}else if(!p.f&&!/onde|rond|eclat|trait/.test(p.t)){const k=p.t==='creme'?1150:p.t==='petale'||p.t==='flocon'?190:p.t==='miette'?900:420;p.vx+=gx*k*h;p.vy+=gy*k*h}if(p.w)p.rr=(p.rr||0)+p.w*h;if(p.a>=1&&p.t==='bulle')jet('goutte',9,p.x,p.y,i=>({vx:Math.cos(i/9*TAU)*210,vy:Math.sin(i/9*TAU)*210,r:8,d:.32}))}part=part.filter(p=>p.a<1);
 if(!scene&&!pris&&K.bout&&al()<h*.22)etinc(2,.55);
 if(couleur().rang===3&&al()<h*2.2){const[l,r,t]=K.boite,[x,y]=mon(-l*.6+al()*(l+r)*.7,-20-al()*(t-60));jet('eclat',1,x,y,()=>({vx:0,vy:0,r:11+al()*9,d:.7}))}}
const couleur=()=>K.coloris[teint[K.id]||0];
function motif(f,m,c){f.fillStyle=f.strokeStyle=c;f.lineWidth=5;f.lineCap='round';f.beginPath();if(m==='eclair')return eclair(f,0,0,.95,.15,c,0);if(m==='bulle'){f.arc(0,0,22,0,TAU);f.stroke();f.beginPath();f.arc(28,-18,9,0,TAU);f.stroke()}else if(m==='fleur'){for(let i=0;i<8;i++){f.save();f.rotate(i/8*TAU);f.beginPath();f.ellipse(18,0,11,6,0,0,TAU);f.fill();f.restore()}}else if(m==='cornet'){f.moveTo(-17,-6);f.lineTo(17,-6);f.lineTo(0,34);f.fill();f.beginPath();f.arc(0,-12,17,Math.PI,0);f.fill()}else{f.lineWidth=17;f.arc(0,14,23,Math.PI*1.08,-Math.PI*.08);f.stroke()}}
function toile(){const d=Math.min(3,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;E1=Math.min(W/1130,H/1150,.62);CX=W/2+10*E1;SOL=H*.57;const[a,b,c]=K.fond;
 fond=document.createElement('canvas');fond.width=cv.width;fond.height=cv.height;const f=fond.getContext('2d');f.scale(d,d);const q=f.createLinearGradient(0,0,0,SOL);q.addColorStop(0,a);q.addColorStop(1,b);f.fillStyle=q;f.fillRect(0,0,W,H);f.save();f.globalAlpha=.07;f.translate(W/2,H/2);f.rotate(-.24);const n=Math.ceil(Math.max(W,H)/90);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){if((i+j)&1)continue;f.save();f.translate(i*92,j*84);motif(f,K.motif,'#2a0b33');f.restore()}f.restore();
 f.fillStyle=c;f.beginPath();f.moveTo(0,SOL-70*E1);f.quadraticCurveTo(W/2,SOL-74*E1,W,SOL-70*E1);f.lineTo(W,H);f.lineTo(0,H);f.fill();document.body.style.background=c;const t=document.querySelector('meta[name=theme-color]');if(t)t.content=a}
function etoile(x,y,r,a,c,l){g.save();g.translate(x,y);g.rotate(a);g.beginPath();for(let i=0;i<8;i++){const q=i/8*TAU-Math.PI/2,z=i%2?r*.42:r;g.lineTo(Math.cos(q)*z,Math.sin(q)*z)}g.closePath();g.lineJoin='round';if(l){g.strokeStyle=teinte(.1);g.lineWidth=l;g.stroke()}g.fillStyle=c;g.fill();g.restore()}
function image(){const d=cv.width/W,C=couleur().c;L.pal(C);g.setTransform(1,0,0,1,0,0);g.drawImage(fond,0,0);g.setTransform(d*E1,0,0,d*E1,d*CX,d*SOL);
 const e=place(),B=bords(),loin=base[0]?(base[0]>0?B.d-X-e.d:X-e.g-B.g):(base[1]>0?B.b-Y-e.b:Y-e.h-B.h);
 K.dessine(g,{p:P,s:S,d:D,ombre:cl(1-Math.max(0,loin)/520,.4,1),pivot(q,o){if(o){q.translate(base[0]?(base[0]>0?B.d+3:B.g-3):X,base[1]?(base[1]>0?0:B.h-3):Y);q.rotate(angle(base));q.scale(K.E,K.E)}else{q.translate(X,Y);q.rotate(R);q.scale(K.E,K.E);q.translate(0,CT)}}},T,C);
 for(const p of part){if(p.s>0)continue;const k=1-p.a,rr=p.rr||0;if(p.t==='fumee'){const r=p.r*(1+p.a*.9);g.globalAlpha=Math.min(1,k*1.6)*.92;rond(g,p.x,p.y,r+4,r+4,K.fond[2]);rond(g,p.x-2,p.y-3,r,r,'#fffaf0');g.globalAlpha=1}
  else if(p.t==='eclair')eclair(g,p.x,p.y,p.r*Math.min(1,k*2),rr,C.jaune||'#ffe23d',5);else if(p.t==='goutte')rond(g,p.x,p.y,p.r*k,p.r*k,'#d6f5ff');else if(p.t==='etoile')etoile(p.x,p.y,p.r*Math.min(1,k*2),rr,'#ffe14a',9);
  else if(p.t==='eclat')etoile(p.x,p.y,p.r*Math.sin(p.a*Math.PI),.2,'#fffbe0',0);else if(p.t==='bulle')K.bulle(g,p.x,p.y,p.r*(1+p.a*.08),T,C);
  else if(p.t==='mouche'){const w=Math.sin(T*90)*.5;g.globalAlpha=.8;rond(g,p.x-7,p.y-9,9,5,'#e9f6ff',.7+w);rond(g,p.x+7,p.y-9,9,5,'#e9f6ff',-.7-w);g.globalAlpha=1;rond(g,p.x,p.y,p.r,p.r*.85,'#231526')}
  else if(p.t==='creme'){const r=p.r*Math.min(1,k*3);rond(g,p.x,p.y,r+5,r+5,teinte(.1));rond(g,p.x,p.y,r,r,C.creme)}
  else if(p.t==='petale'){g.save();g.translate(p.x,p.y);g.rotate(rr);g.scale(1,Math.cos(p.a*7));rond(g,0,0,p.r*1.7+4,p.r+4,teinte(.2));rond(g,0,0,p.r*1.7,p.r,C.petale);g.restore()}
  else if(p.t==='miette'){g.save();g.translate(p.x,p.y);g.rotate(rr);const m=[[-p.r,-p.r*.5],[p.r*.4,-p.r],[p.r,p.r*.3],[-p.r*.2,p.r]];g.beginPath();m.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.lineJoin='round';g.strokeStyle=teinte(.2);g.lineWidth=8;g.stroke();g.fillStyle=p.n%2?C.pate:C.pate3;g.fill();g.restore()}
  else if(p.t==='flocon'){g.save();g.translate(p.x,p.y);g.rotate(rr);g.globalAlpha=Math.min(1,k*2);g.lineCap='round';for(const[w,c]of[[11,teinte(-.6)],[5,'#eafaff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<3;i++){const a=i/3*Math.PI;g.moveTo(-Math.cos(a)*p.r,-Math.sin(a)*p.r);g.lineTo(Math.cos(a)*p.r,Math.sin(a)*p.r)}g.stroke()}g.restore();g.globalAlpha=1}
  else if(p.t==='trait'){const a=-.75+p.r*.42,z=8+p.a*16;coup(g,[[p.x+Math.cos(a)*z,p.y+Math.sin(a)*z],[p.x+Math.cos(a)*(z+13),p.y+Math.sin(a)*(z+13)],[p.x+Math.cos(a)*(z+26),p.y+Math.sin(a)*(z+26)]],9,'#fffaf0')}
  else if(p.t==='onde'){g.globalAlpha=k*.9;g.strokeStyle='#fffaf0';g.lineWidth=12*k;g.lineCap='round';g.beginPath();const a=Math.atan2(-p.b[1],-p.b[0]);g.arc(p.x,p.y,p.r*(.4+p.a),a-1.1,a+1.1);g.stroke();g.globalAlpha=1}
  else if(p.t==='rond'){g.globalAlpha=k;g.strokeStyle='#fff3b0';g.lineWidth=11*k;g.beginPath();g.arc(p.x,p.y,14+p.a*58,0,TAU);g.stroke();g.globalAlpha=1}}}
/* choisir un perso, un coloris */
const RANGS=['Commun','Rare','Épique','Légendaire'];
function choisit(i,c){K=BANDE[i];if(c!==undefined)teint[K.id]=c;try{sessionStorage.setItem('bande',JSON.stringify([i,teint]))}catch(e){}L.pal(couleur().c);repos={...L.REPOS,wag:0,...K.repos};for(const k in P){delete P[k];delete V[k]}for(const k in repos){P[k]=repos[k];V[k]=0}
 G=GESTES(K,{pose,P,V,D,saute,jet,mon,libre,etinc,temps:()=>ts});scene=null;suite=0;part=[];$('nom').textContent=K.nom;$('quoi').textContent=K.quoi;cv.setAttribute('aria-label',K.nom+', '+K.quoi+'. Touche pour le faire réagir.');toile();panneau()}
function panneau(){$('persos').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',BANDE[i]===K);portrait(b.firstChild,BANDE[i])});const c=couleur();$('edition').textContent=c.nom;$('rang').textContent=RANGS[c.rang];$('rang').dataset.r=c.rang;$('coloris').innerHTML='';K.coloris.forEach((q,i)=>{const b=document.createElement('button');b.setAttribute('aria-pressed',q===c);b.setAttribute('aria-label',q.nom+', '+RANGS[q.rang]);const u=q.c,a=u.pate||u.corps,z=u.petale||u.creme2&&K.id==='narvanille'&&u.creme||u.jaune||u.poil||u.ventre;b.style.background=`linear-gradient(135deg,${a} 50%,${z} 50%)`;b.onclick=()=>{if(q===couleur())return;teint[K.id]=i;try{sessionStorage.setItem('bande',JSON.stringify([BANDE.indexOf(K),teint]))}catch(e){}panneau();joue('saut');jet('eclat',9,X,Y,()=>({vx:(al()-.5)*700,vy:(al()-.5)*700,r:16,d:.5}))};$('coloris').append(b)})}
function portrait(c,k){const n=c.getContext('2d'),q=k.coloris[teint[k.id]||0].c,[l,r,h]=k.boite,z=c.width/Math.max(l+r,h)/k.E*.9;n.setTransform(1,0,0,1,0,0);n.clearRect(0,0,c.width,c.height);n.setTransform(z*k.E,0,0,z*k.E,c.width/2+(l-r)/2*z*k.E,c.height/2+h/2*z*k.E);k.dessine(n,{p:{...L.REPOS,wag:0,...k.repos},s:{q:0,q2:0,o:0},d:{o:'.',b:'w'},ombre:0},1,q)}
BANDE.forEach((k,i)=>{const b=document.createElement('button'),c=document.createElement('canvas');c.width=c.height=144;b.append(c);b.setAttribute('aria-label',k.nom);b.onclick=()=>{if(K===k)return;choisit(i);entre()};$('persos').append(b)});
function entre(){X=0;vX=0;vR=0;R=angle(base);if(base[1]===1){Y=-SOL/E1+K.boite[2];vY=0}else Y=-240;arrive=true;touche=false;pose({...K.haut,pup:.8,bo:.6,pie:1},{b:'o'});repit=0;calme=0}
/* doigt ou souris */
const ici=e=>[(e.clientX-CX)/E1,(e.clientY-SOL)/E1];let traces=[];
cv.addEventListener('pointerdown',e=>{const[a,b]=ici(e),z=place();if(a<X-z.g-30||a>X+z.d+30||b<Y-z.h-30||b>Y+z.b+30)return;try{cv.setPointerCapture(e.pointerId)}catch(q){}app={x:a,y:b,X,Y};traces=[];jet('rond',1,a,b,()=>({vx:0,vy:0,d:.35}));V.sq-=1.5});
cv.addEventListener('pointermove',e=>{if(!app)return;const[a,b]=ici(e);if(!pris&&Math.hypot(a-app.x,b-app.y)>16){scene=null;etourdi=0;pose({...K.haut,pup:.8,bo:.4,pie:1,sq:1.05,hy:-6},{b:'o'});pris={x:X,y:Y}}if(pris){const z=place(),B=bords();pris.x=cl(app.X+a-app.x,B.g+z.g,B.d-z.d);pris.y=cl(app.Y+b-app.y,B.h+z.h,-z.b);traces.push([performance.now(),a,b]);if(traces.length>6)traces.shift()}});
const fin=()=>{if(!app)return;if(pris){pris=null;touche=false;const a=traces[0],b=traces[traces.length-1];if(a&&b&&b[0]-a[0]>12&&performance.now()-b[0]<70){const q=1000/(b[0]-a[0]);vX=cl((b[1]-a[1])*q,-2400,2400);vY=cl((b[2]-a[2])*q,-2400,2400)}repit=.3;pose({...K.haut,pup:.7,bo:.7,pie:1},{b:'o'})}else{joue(G.ordre[suite++%5]);$('aide').classList.add('vu')}app=null};
cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);addEventListener('keydown',e=>{if(e.target===document.body&&(e.key===' '||e.key==='Enter')){joue(G.ordre[suite++%5]);e.preventDefault()}});
/* le téléphone : son inclinaison devient la gravité, ses secousses bousculent le perso */
const mv={vu:0,sens:0},oriente=(x,y)=>{const a=((screen.orientation&&screen.orientation.angle)||window.orientation||0),k=((a%360)+360)%360;return k===90?[y,-x]:k===180?[-x,-y]:k===270?[-y,x]:[x,y]};
function incline(e){if(e.beta===null||e.gamma===null||e.beta===undefined)return;mv.vu++;const b=e.beta*Math.PI/180,c=e.gamma*Math.PI/180,x=Math.cos(b)*Math.sin(c),y=Math.sin(b);mv.bas=[x,-y,-Math.cos(b)*Math.cos(c)];const q=oriente(x,y);grav=Math.hypot(...q)<.32?[q[0],.6]:q}
function bouge(e){const a=e.accelerationIncludingGravity,l=e.acceleration;if(!l||l.x===null||l.x===undefined)return;mv.vu++;
 /* iPhone et Android donnent des signes opposés : on compare avec la vraie direction du bas */
 if(mv.bas&&a&&Math.hypot(l.x,l.y,l.z||0)<1.5){const s=a.x*mv.bas[0]+a.y*mv.bas[1]+a.z*mv.bas[2];if(Math.abs(s)>6)mv.sens=Math.sign(s)}
 const s=mv.sens||(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform))?1:-1),q=oriente(l.x*s,-l.y*s),n=Math.hypot(...q);if(n<2.5||pris||app)return;
 const k=Math.min(.06,(e.interval>1?e.interval/1000:e.interval)||.016)*430;vX+=q[0]*k;vY+=q[1]*k;if(touche&&n>5){touche=false;const v=(vX*base[0]+vY*base[1]);if(v>-120){vX-=base[0]*140;vY-=base[1]*140}}
 secousse=Math.min(1.6,secousse+n*.012);calme=0;if(n>6&&scene)scene=null;if(n>6&&etourdi<=0&&repit<=0){pose({...K.haut,pup:.65,bo:.6,ferm:-.05,pie:1},{b:'o'});repit=.3}if(secousse>1.1)etourdi=.45}
let ecoute=false;function brancher(rien){if(!ecoute){ecoute=true;addEventListener('deviceorientation',incline);addEventListener('devicemotion',bouge)}mv.vu=0;setTimeout(()=>{if(mv.vu<2){grav=[0,1];rien()}else{$('bouger').hidden=true;note('Penche ou secoue ton téléphone !')}},1100)}
const sans=()=>{$('bouger').hidden=true;note('Pas de capteur de mouvement ici. Tu peux quand même le lancer au doigt.')};
const note=t=>{if(t){$('aide').textContent=t;$('aide').classList.remove('vu')}};
const demande=()=>['DeviceMotionEvent','DeviceOrientationEvent'].map(n=>window[n]&&window[n].requestPermission?window[n].requestPermission():Promise.resolve('granted'));
(async()=>{const tactile=matchMedia('(pointer:coarse)').matches,bt=$('bouger');if(!window.DeviceMotionEvent||(!tactile&&!film&&!/capteur/.test(location.hash)))return;
 const iOS=!!DeviceMotionEvent.requestPermission,hote=window.claude&&claude.use;let perm=null,etat='granted';
 if(hote){try{perm=await claude.use('permissions');etat=perm?await perm.state('motion'):'unavailable'}catch(e){etat='unavailable'}if(etat==='unavailable'){note('Pour le pencher ou le secouer, ouvre cette page dans Safari ou Chrome.');return}}
 const ok=()=>etat==='granted';
 /* on écoute d'abord : le bouton n'apparaît que si le navigateur attend une autorisation */
 if(ok()&&!doux)brancher(()=>{if(iOS)bt.hidden=false});else bt.hidden=false;
 bt.onclick=async()=>{try{if(ok()){const r=await Promise.all(demande());if(r.every(x=>x==='granted'))brancher(sans);else{bt.hidden=true;note('Mouvement refusé. Tu peux quand même le lancer au doigt.')}}else{const r=await perm.request(['motion']);etat=await perm.state('motion');if(ok()&&!iOS)brancher(sans);else if(!ok()){bt.hidden=true;note('Mouvement refusé. Tu peux quand même le lancer au doigt.')}}}catch(e){bt.hidden=true;note('Le mouvement n’est pas disponible ici. Tu peux quand même le lancer au doigt.')}}})();
addEventListener('resize',()=>{toile();const z=place(),B=bords();X=cl(X,B.g+z.g,B.d-z.d);Y=Math.min(Y,-z.b)});
let d0=0;try{const m=JSON.parse(sessionStorage.getItem('bande'));if(m&&BANDE[m[0]]&&!film){d0=m[0];teint=m[1]||{}}}catch(e){}for(const k of BANDE)if(!k.coloris[teint[k.id]||0])delete teint[k.id];
W=innerWidth;H=innerHeight;choisit(d0);entre();document.fonts&&document.fonts.load('40px Titre').catch(()=>{});
const avance=dt=>{const n=Math.max(1,Math.round(dt*240));for(let i=0;i<n;i++)pas(dt/n)};
window.VIE={seul(q,m){q.setTransform(E1,0,0,E1,CX+m,SOL+m);K.dessine(q,{p:P,s:S,d:D,ombre:0,pivot(q){q.translate(X,Y);q.rotate(R);q.scale(K.E,K.E);q.translate(0,CT)}},T,couleur().c)},avance:n=>{for(let i=0;i<n;i++)avance(1/60)},joue,choisit,entre,ordre:()=>G.ordre,gravite(x,y){grav=[x,y]},secoue(x,y){bouge({acceleration:{x,y,z:0},accelerationIncludingGravity:{x:0,y:0,z:0},interval:16})},lance(x,y){vX=x;vY=y;touche=false},etat(){const z=place(),B=bords();return{id:K.id,scene:!!scene,X,Y,vX,vY,R,base:base.join(),touche,pris:!!pris,parts:part.length,dehors:Math.max(B.g-X+z.g,X+z.d-B.d,B.h-Y+z.h,Y+z.b-B.b)}},image(dt){avance(dt);image()}};
if(!film){let a=0;const b=t=>{if(!document.hidden){avance(Math.min(.05,a?(t-a)/1000:.016));image()}a=t;requestAnimationFrame(b)};requestAnimationFrame(b)}
})();
