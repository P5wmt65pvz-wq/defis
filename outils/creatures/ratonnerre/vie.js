/* La vie de Ratonnerre : ressorts pour chaque pièce, scènes = suite de poses. */
(()=>{const R=RATON,TAU=Math.PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,film=/film/.test(location.hash+location.search);
let gz=11;const al=()=>film?(gz=(gz*16807)%2147483647)/2147483647:Math.random();
const cv=document.getElementById('c'),g=cv.getContext('2d');let W,H,E1,CX,SOL,fond;
const RES={ferm:[9,.75],px:[6,.8],py:[6,.8],pup:[6,.5],bo:[6,.5],bl:[6,.6],sq:[3.3,.24],q0:[2.6,.42],qc:[2.4,.4],qp:[4,.35],her:[6,.32],bul:[1.6,.8],lum:[9,.8],amp:[5,.45],rg:[3,1],rot:[2.6,.5],tx:[3.6,.5],ty:[3.6,.45],tr:[3.2,.42],jg:[4,.35],vt:[3.4,.3]};
const P={...R.REPOS},V={},S={q:0,q2:0,o:0},SV={q:0,q2:0,o:0};for(const k in P)V[k]=0;
let D={o:'.',b:'coin',c:''},cible={...R.REPOS},T=0,y=0,vy=0,x=0,vx=0,scene=null,ts=0,etape=0,prochaine=0,osc=null,choc=0,cligne=2,regard=1.2,pris=null,part=[],calme=0,ombre=0;
const pose=(p={},d={},o=null)=>{cible={...R.REPOS,...p};D={o:'.',b:'coin',c:'',...d};osc=o};
const saut=v=>{vy=-v;V.sq+=5},tape=k=>{V.sq-=k};
/* petites choses qui volent */
const jet=(t,n,X,Y,f)=>{for(let i=0;i<n;i++)part.push({t,x:X,y:Y,a:0,...f(i)})};
const fumee=(X,Y,n=3)=>jet('fumee',n,X,Y,()=>({vx:(al()-.5)*50,vy:-70-al()*60,r:12+al()*14,d:1+al()*.5}));
const etinc=(X,Y,n=5,f=1)=>jet('eclair',n,X,Y,()=>{const a=al()*TAU,v=(150+al()*230)*f;return{vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,r:.35+al()*.4,w:(al()-.5)*9,d:.4+al()*.3}});
const poussiere=n=>{for(const k of[-1,1])jet('fumee',n,k*84,-6,()=>({vx:k*(70+al()*90),vy:-20-al()*30,r:7+al()*8,d:.45+al()*.2}))};
const bout=()=>{const n=13;let X=-62,Y=-30;const a0=P.q0+S.q,pas=27*(.6+.4*P.qp);let a=a0;for(let i=0;i<n;i++){a=a0+P.qc*i*.74+S.q2*i*.5;X+=Math.cos(a*Math.PI/180)*pas;Y+=Math.sin(a*Math.PI/180)*pas}return[X+Math.cos(a*Math.PI/180)*45,Y+Math.sin(a*Math.PI/180)*45]};
/* les scènes, simples : un geste, une chute */
const SC={
 ampoule:[[0,()=>{pose({ferm:.05,adx:44,ady:-30,tx:-.3,pen:-.05},{b:'w'});tape(4)}],
  [.3,()=>{pose({ferm:0,adx:150,ady:-104,ax:152,ay:-116,amp:1,px:1,py:.1,tx:.7,pup:1.15,tr:.05},{b:'o',});cible.bo=.12;tape(3)}],
  [1.05,()=>{pose({ferm:.05,bo:1,adx:92,ady:-112,ax:96,ay:-112,amp:1,px:.7,py:.6,ty:-.2},{b:'o'})}],
  [1.3,()=>{P.ax=60;pose({ferm:1,amp:1,jg:.35,sq:.93},{b:'coin',o:'u',enBouche:1});tape(5)}],
  [1.6,()=>{pose({amp:1.12,lum:1,jg:.6,rg:1,agx:-62,agy:-66,adx:96,ady:-70,oreg:-.12,ored:.12,ty:-.2},{o:'n',b:'coin',enBouche:1},t=>({sq:Math.sin(t*15)*.022,tr:Math.sin(t*7.5)*.06,lum:Math.sin(t*41)>.86?-.6:0}));V.sq+=4;etinc(140,-130,5)}],
  [3,()=>{pose({ferm:.1,amp:1,ax:148,ay:-90,adx:146,ady:-78,rg:.8,px:.9,py:.3,tx:.3},{b:'coin'});tape(4)}],
  [3.5,()=>{pose({ferm:.45,rg:.6},{b:'coin'});tape(3)}],[4.1,null]],
 jus:[[0,()=>{pose({q0:14,qc:-13.2,ferm:0,px:1,py:.2,tx:.6,ty:0,pup:1.2,adx:118,ady:-96},{devant:1,b:'o'});cible.bo=.1;tape(4)}],
  [.75,()=>{pose({q0:14,qc:-13.2,ferm:.5,px:1,py:.2,tx:.9,ty:.1,tr:.1,sou:.6,adx:122,ady:-108},{devant:1,b:'plat'})}],
  [1.35,()=>{choc=.75;pose({q0:12,qc:-13,her:1,qp:1.25,ferm:0,pup:.3,bo:.5,agx:-150,agy:-108,adx:160,ady:-108,sq:1.1},{devant:1,b:'dents'},t=>({tr:Math.sin(t*90)*.06,rot:Math.sin(t*71)*.03,pen:Math.sin(t*83)*.05}));vy=-430;etinc(110,-40,9,1.3)}],
  [2.12,()=>{pose({her:.62,qp:1.15,pup:.4,ferm:0,sq:.95,agx:-62,agy:-30,adx:86,ady:-30},{c:'brule',b:'plat'});tape(7);fumee(0,-240,5)}],
  [2.75,()=>{pose({her:.55,qp:1.1,pup:.5,ferm:.25,px:.1},{c:'brule',b:'plat'});tape(1)}],
  [3.15,()=>{pose({her:.5,ferm:1,bo:.38,sq:1.06,tx:.35},{c:'brule',b:'o',o:'u'});V.sq+=3;fumee(70,-100,4)}],
  [3.6,()=>{pose({her:.2,ferm:1,bo:.2},{c:'brule',b:'vague',o:'x'},t=>({tr:Math.sin(t*46)*.16,pen:Math.sin(t*46+1)*.12}));}],
  [4.05,()=>{pose({ferm:.05,rg:.8,agx:-30,agy:-70},{b:'coin',o:'n'});tape(6);fumee(-90,-90,2);fumee(90,-90,2);etinc(0,-150,4)}],[4.8,null]],
 cache:[[0,()=>{pose({ferm:0,pup:.6,bo:.3,agx:-120,agy:-118,adx:126,ady:-120},{b:'o'});saut(330)}],
  [.5,()=>{pose({q0:-47,qc:17,qp:1.02,ferm:1,ty:.7,sq:.86,oreg:-.5,ored:.5},{devant:1,b:'vague',o:'u'},t=>({pen:Math.sin(t*60)*.012}));tape(5)}],
  [1.3,()=>{pose({q0:-47,qc:17,qp:1.02,ferm:0,ty:-1.25,px:-1,sq:.97,pup:.9,oreg:-.2,ored:.2},{devant:1})}],
  [1.75,()=>{pose({q0:-47,qc:17,qp:1.02,ferm:0,ty:-1.25,px:1,sq:.97,pup:.9,oreg:-.2,ored:.2},{devant:1})}],
  [2.2,()=>{pose({q0:-47,qc:17,qp:1.02,ferm:1,ty:.8,sq:.82},{devant:1,o:'u'})}],
  [2.6,()=>{pose({ferm:0,bo:1.1,agx:-150,agy:-124,adx:158,ady:-128,sq:1.12,rg:1,q0:-190},{b:'o',o:'n'},t=>({agx:Math.sin(t*26)*9,adx:-Math.sin(t*26)*9}));saut(560);etinc(0,-140,7)}],
  [3.55,()=>{pose({ferm:.3,rg:.8,bo:.4},{b:'o',o:'n'},t=>({sq:Math.sin(t*24)*.035}))}],[4.3,null]],
 dodo:[[0,()=>{pose({ferm:1,bo:.95,agx:-52,agy:-50,adx:84,ady:-96,ty:-.5,tr:-.1,sq:1.07},{b:'o',o:'u'})}],
  [.75,()=>{pose({ferm:1,tr:.26,ty:.7,tx:.3,sq:.88,agx:-26,agy:-34,adx:48,ady:-36,q0:-160,qc:19,bul:.35},{o:'u',b:'coin',assis:1},t=>({bul:.45+.45*Math.sin(t*2.6-1.2),sq:.03*Math.sin(t*2.6-1.2)}));tape(5)}],
  [4,()=>{P.bul=V.bul=0;jet('goutte',7,120,-150,i=>({vx:Math.cos(i/7*TAU)*170,vy:Math.sin(i/7*TAU)*170,r:6,d:.35}));pose({ferm:0,pup:.4,bo:.35,her:.35,agx:-118,agy:-104,adx:126,ady:-106},{b:'o'});saut(450)}],
  [4.7,()=>{pose({ferm:.1,px:-1},{b:'plat'});tape(2)}],[5.05,()=>{pose({ferm:.1,px:1},{b:'plat'})}],[5.45,()=>{pose({ferm:.62,rg:.7},{b:'coin'});tape(2)}],[6.1,null]]};
const ORDRE=['jus','ampoule','cache','dodo'];
function joue(n){scene=SC[n];ts=0;etape=0;choc=0;calme=0}
function pas(h){T+=h;ts+=h;
 if(scene&&!pris){while(scene&&etape<scene.length&&ts>=scene[etape][0]){const f=scene[etape++][1];if(f)f();else{scene=null;pose()}}}
 if(!scene&&!pris&&y===0){calme+=h;if((cligne-=h)<0){cligne=al()<.25?.22:1.8+al()*2.6;P.ferm=.95}if((regard-=h)<0){regard=.8+al()*2.2;cible.px=[.3,.3,1,-.8,.1][al()*5|0];cible.py=al()<.3?-.6:0;cible.tx=cible.px*.32;if(al()<.4)V[al()<.5?'oreg':'ored']+=7*(al()<.5?1:-1)}
  if(calme>(film?1e9:6.5)){const n=ORDRE[prochaine++%4];joue(n)}}
 if(choc>0)choc-=h;
 const add=osc&&!pris?osc(T):null,res=!scene&&!pris?Math.sin(T*3.3)*.026:0;
 for(const k in P){const[f,z]=RES[k]||[4.2,.42],w=f*TAU;let c=cible[k];if(k==='sq')c+=res;if(add&&add[k])c+=add[k];V[k]+=((c-P[k])*w*w-2*z*w*V[k])*h;P[k]+=V[k]*h}
 P.sq=cl(P.sq,.42,1.5);P.bul=cl(P.bul,0,1.1);P.amp=Math.max(0,P.amp);P.her=Math.max(0,P.her);
 /* corps en l'air */
 let ax=0,ay=0;
 if(pris){const kx=(pris.x-x)*260-vx*24,ky=(pris.y-y)*260-vy*24;vx+=kx*h;vy+=ky*h;ax=kx;ay=ky;x+=vx*h;y+=vy*h;if(y>0)y=0}
 else{if(y<0||vy<0){vy+=2300*h;y+=vy*h;x+=vx*h;if(y>=0){const c=vy;y=0;vy=0;vx=0;V.sq-=cl(c/55,3,17);S.q+=0;poussiere(c>650?6:3);if(c>900&&!scene){pose({ferm:1,sq:.8,agx:-104,agy:-20,adx:110,ady:-20},{o:'x',b:'vague'},t=>({tr:Math.sin(t*9)*.09}));scene=[[.95,()=>{pose({ferm:.5,sou:.7},{b:'plat'});tape(-3)}],[1.6,null]];ts=0;etape=0}else if(!scene)pose()}}else if(Math.abs(x)>.5&&!scene)x+=(0-x)*Math.min(1,h*4);else if(Math.abs(x)>.5)x+=(0-x)*Math.min(1,h*4)}
 const inc=pris?cl(vx/1100,-.6,.6):0;cible.rot=pris?inc:cible.rot;
 /* queue et oreilles qui suivent avec du retard */
 SV.q+=((Math.sin(T*2.1)*5+vy*.022-V.sq*1.1-vx*.02-S.q)*170-SV.q*9)*h;S.q+=SV.q*h;SV.q2+=((Math.sin(T*2.1-1.1)*4.6+vy*.012-V.sq*.8-vx*.01-S.q2)*110-SV.q2*7)*h;S.q2+=SV.q2*h;SV.o+=((cl(vy*.0005,-.5,.5)-V.sq*.02-S.o)*300-SV.o*11)*h;S.o+=SV.o*h;
 for(const p of part){p.a+=h/p.d;p.x+=p.vx*h;p.y+=p.vy*h;if(p.t==='fumee'){p.vx*=1-2.5*h;p.vy*=1-1.5*h}else p.vy+=420*h;if(p.w)p.rr=(p.rr||0)+p.w*h}part=part.filter(p=>p.a<1);
 if(!scene&&!pris&&al()<h*.5){const[X,Y]=bout();etinc(X,Y,2,.55)}
 if(choc>0&&al()<h*22)etinc((al()-.5)*300,-60-al()*190+y,1)}
function toile(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;E1=Math.min(W/500,H/720,1.2);CX=W/2+30*E1;SOL=H*.68;
 fond=document.createElement('canvas');fond.width=cv.width;fond.height=cv.height;const f=fond.getContext('2d');f.scale(d,d);let q=f.createLinearGradient(0,0,0,SOL);q.addColorStop(0,'#f2453d');q.addColorStop(1,'#ff7a5c');f.fillStyle=q;f.fillRect(0,0,W,H);
 f.save();f.globalAlpha=.09;f.translate(W/2,H/2);f.rotate(-.24);for(let i=-9;i<10;i++)for(let j=-9;j<10;j++){if((i+j)&1)continue;const X=i*92+(j&1)*0,Y=j*84;f.save();f.translate(X,Y);if((i-j)%4)R.eclair(f,0,0,.95,.15,'#7a0f2c',0);else{f.fillStyle='#7a0f2c';f.fillRect(-20,-14,40,34);f.fillRect(-13,-32,8,20);f.fillRect(6,-32,8,20);f.fillRect(-4,20,8,16)}f.restore()}f.restore();
 f.fillStyle='#ffa27c';f.beginPath();f.moveTo(0,SOL-46*E1);f.quadraticCurveTo(W/2,SOL-62*E1,W,SOL-46*E1);f.lineTo(W,H);f.lineTo(0,H);f.fill();f.globalAlpha=.35;f.fillStyle='#ffc39b';f.beginPath();f.ellipse(CX,SOL+4*E1,250*E1,50*E1,0,0,TAU);f.fill()}
function image(){const d=cv.width/W;g.setTransform(1,0,0,1,0,0);g.drawImage(fond,0,0);if(choc>0){g.fillStyle=`rgba(35,10,60,${.62*cl(choc*6,0,1)})`;g.fillRect(0,0,cv.width,cv.height)}g.setTransform(d*E1,0,0,d*E1,d*CX,d*SOL);
 R.dessine(g,{p:P,s:S,d:D,x,y,choc:choc>0&&Math.floor(T*13)%3!==0},T);
 for(const p of part){const k=1-p.a;if(p.t==='fumee'){g.globalAlpha=Math.min(1,k*1.6)*.9;R.rond(g,p.x,p.y,p.r*(1+p.a*.9)+4,p.r*(1+p.a*.9)+4,D.c==='brule'?'#3a3340':'#ffe3cf');R.rond(g,p.x-2,p.y-3,p.r*(1+p.a*.9),p.r*(1+p.a*.9),D.c==='brule'?'#6d6474':'#fff6ea');g.globalAlpha=1}
  else if(p.t==='eclair')R.eclair(g,p.x,p.y,p.r*Math.min(1,k*2),p.rr||0,'#ffe23d',5);else if(p.t==='goutte')R.rond(g,p.x,p.y,p.r*k,p.r*k,'#bfeeff');
  else if(p.t==='rond'){g.globalAlpha=k;g.strokeStyle='#fff3b0';g.lineWidth=11*k;g.beginPath();g.arc(p.x,p.y,14+p.a*58,0,TAU);g.stroke();g.globalAlpha=1}}}
/* doigt / souris */
let app=null;const ici=e=>[(e.clientX-CX)/E1,(e.clientY-SOL)/E1];
cv.addEventListener('pointerdown',e=>{const[a,b]=ici(e);if(Math.abs(a-x)>240||b-y<-330||b-y>60)return;cv.setPointerCapture(e.pointerId);app={x:a,y:b,X:x,Y:y,t:T};part.push({t:'rond',x:a,y:b,vx:0,vy:0,a:0,d:.35});tape(4)});
cv.addEventListener('pointermove',e=>{if(!app)return;const[a,b]=ici(e);if(!pris&&Math.hypot(a-app.x,b-app.y)>16){scene=null;choc=0;pose({ferm:0,pup:.62,bo:.55,agx:-140,agy:-26,adx:146,ady:-28,pie:1,sq:1.13,q0:-215,qc:7,her:.12},{b:'o'},t=>0);osc=null;pris={x:0,y:0}}if(pris){const l=W/2/E1-110;pris.x=cl(app.X+a-app.x,-l,l);pris.y=cl(app.Y+b-app.y,-SOL/E1+330,0)}});
const fin=()=>{if(!app)return;if(pris){pris=null;vx=cl(vx,-500,500);cible.rot=0;if(y>-6)pose();else pose({ferm:0,pup:.5,bo:.8,agx:-150,agy:-120,adx:158,ady:-122,pie:1,q0:-215,qc:7},{b:'o'})}else{joue(ORDRE[prochaine++%4]);const a=document.getElementById('aide');if(a)a.classList.add('vu')}app=null};
cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){joue(ORDRE[prochaine++%4]);e.preventDefault()}});
addEventListener('resize',toile);toile();y=-560;vy=0;pose({ferm:0,pup:.5,bo:.7,agx:-150,agy:-120,adx:158,ady:-122,pie:1},{b:'o'});
const avance=dt=>{const n=Math.max(1,Math.round(dt*240));for(let i=0;i<n;i++)pas(dt/n)};
window.VIE={joue,etat:()=>({scene:!!scene,y,pris:!!pris,etape}),image(dt){avance(dt);image()}};
if(!film){let a=0;const b=t=>{if(!document.hidden){avance(Math.min(.05,a?(t-a)/1000:.016));image()}a=t;requestAnimationFrame(b)};requestAnimationFrame(b)}
})();
