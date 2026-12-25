/* La vie de Ratonnerre : ressorts pour chaque pièce, scènes = suite de poses. */
(()=>{const R=RATON,TAU=Math.PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,film=/film/.test(location.hash+location.search);
let gz=11;const al=()=>film?(gz=(gz*16807)%2147483647)/2147483647:Math.random();
const cv=document.getElementById('c'),g=cv.getContext('2d');let W,H,E1,CX,SOL,fond;
const RES={ferm:[9,.9],px:[6,.95],py:[6,.95],pup:[6,.8],bo:[6,.8],sq:[5,.5],hy:[4.6,.55],q0:[2.4,.75],qc:[2.4,.75],qp:[4,.7],her:[7,.5],bul:[3,1],lum:[7,.9],amp:[6,.75],ai:[4,.7],rg:[3,1],rot:[2.6,.7],tx:[3.6,.8],ty:[3.8,.75],tr:[3.6,.75]};
const P={...R.REPOS},V={},S={q:0,q2:0,o:0},SV={q:0,q2:0,o:0};for(const k in P)V[k]=0;
let D={o:'.',b:'coin',c:''},cible={...R.REPOS},T=0,y=0,vy=0,x=0,vx=0,scene=null,ts=0,etape=0,prochaine=0,osc=null,choc=0,cligne=2,regard=1.2,pris=null,part=[],calme=0,ombre=0;
const pose=(p={},d={},o=null)=>{cible={...R.REPOS,...p};D={o:'.',b:'w',c:'',...d};osc=o};
const saut=v=>{vy=-v;V.sq+=5},tape=k=>{V.sq-=k};
/* petites choses qui volent */
const jet=(t,n,X,Y,f)=>{for(let i=0;i<n;i++)part.push({t,x:X,y:Y,a:0,...f(i)})};
const fumee=(X,Y,n=3)=>jet('fumee',n,X,Y,()=>({vx:(al()-.5)*50,vy:-70-al()*60,r:12+al()*14,d:1+al()*.5}));
const etinc=(X,Y,n=5,f=1)=>jet('eclair',n,X,Y,()=>{const a=al()*TAU,v=(150+al()*230)*f;return{vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,r:.35+al()*.4,w:(al()-.5)*9,d:.4+al()*.3}});
const poussiere=n=>{for(const k of[-1,1])jet('fumee',n,k*74,-4,()=>({vx:k*(70+al()*90),vy:-20-al()*30,r:7+al()*8,d:.45+al()*.2}))};
const bout=()=>{const L=R.chaine(P,S),e=L[L.length-1];return[e[0]+Math.cos(e[2])*60,e[1]+Math.sin(e[2])*60]};
/* Un toucher = un seul petit geste, avec une cause et une fin. L'objet reste dans la patte, la queue reste derrière. */
const SC={
 /* il sort une ampoule de derrière lui, elle s'allume dans sa patte, il est fier, il la range */
 ampoule:[[0,()=>pose({adx:84,ady:-44,px:.8,py:.6,tx:.5,ty:.3,hy:5},{})],
  [.2,()=>{P.amp=.05;pose({adx:140,ady:-84,amp:1,px:1,py:-.1,tx:.8,hy:-2},{})}],
  [.8,()=>pose({adx:140,ady:-88,amp:1,lum:1,px:1,py:-.2,tx:.8,ty:-.2,bo:.35,hy:-6,pup:1.05},{b:'o'})],
  [1.25,()=>pose({adx:140,ady:-86,amp:1,lum:1,tx:.3,rg:1,hy:-2},{o:'n'},t=>({tr:Math.sin((t-ts)*0+ts*6)*.07,ai:Math.sin(ts*6)*.07}))],
  [2.35,()=>pose({adx:84,ady:-44,amp:0,px:.8,py:.5,tx:.5,ty:.2,hy:4},{})],[2.65,null]],
 /* durées relevées dans la vidéo : 0,25 s tassé, 0,36 s en l'air, écrasé de 15 %, fini en une demi-seconde */
 saut:[[0,()=>pose({sq:.88,hy:14,ty:.3,agx:-44,agy:-52,adx:58,ady:-53},{o:'n'})],
  [.25,()=>{pose({sq:1.04,hy:-6,agx:-120,agy:-104,adx:116,ady:-104,pie:1,bo:.8,ty:-.3},{b:'o',o:'n'});vy=-620}],
  [.62,()=>pose({sq:.87,hy:13,bo:.3,agx:-46,agy:-54,adx:60,ady:-55},{b:'o',o:'n'})],
  [.74,()=>pose({bo:.3,rg:.8,sq:1.02,hy:-3},{b:'o',o:'n'})],[1.2,null]],
 /* il se tasse, le poil se dresse d'un coup, étincelle à la prise, il se calme */
 herisse:[[0,()=>pose({sq:.92,hy:10,ty:.3},{o:'x',b:'vague'})],
  [.3,()=>{pose({her:.85,qp:1.12,pup:.62,sq:1.03,hy:-5},{b:'dents'});const[X,Y]=bout();etinc(X,Y,4,.6)}],
  [1.05,()=>pose({her:.8,qp:1.1,ferm:.45,px:.9},{b:'plat'})],[1.6,()=>pose({rg:.7,hy:3},{o:'u'})],[2,null]],
 /* il s'assoit et s'endort, la bulle pousse au nez, éclate, il se réveille */
 dodo:[[0,()=>pose({ty:.4,hy:6},{o:'u'})],
  [.3,()=>pose({tr:.2,ty:.55,tx:.3,sq:.96,hy:11,agx:-28,agy:-50,adx:44,ady:-50,bul:.35},{o:'u',assis:1},t=>({bul:.28-.28*Math.cos((ts-.3)*2.9),hy:-2.5*Math.sin((ts-.3)*2.9)}))],
  [3.55,()=>{P.bul=V.bul=0;jet('goutte',6,88,-150,i=>({vx:Math.cos(i/6*TAU)*120,vy:Math.sin(i/6*TAU)*120,r:6,d:.28}));pose({pup:.75,hy:-3,agx:-28,agy:-50,adx:44,ady:-50},{b:'plat',assis:1})}],
  [4.2,()=>pose({ferm:.55,px:.4,agx:-28,agy:-50,adx:44,ady:-50},{assis:1})],[4.7,null]],
 /* il rit, pattes sur le ventre */
 rire:[[0,()=>pose({agx:-20,agy:-54,adx:34,ady:-54,bo:.7,rg:1,ty:-.15},{b:'o',o:'n'},t=>({hy:4+4*Math.sin(ts*24),sq:Math.sin(ts*24)*.012}))],
  [1.1,()=>pose({agx:-20,agy:-54,adx:34,ady:-54,rg:1},{o:'n'})],[1.5,null]]};
const ORDRE=['ampoule','saut','herisse','rire','dodo'];
function joue(n){scene=SC[n];ts=0;etape=0;choc=0;calme=0}
function pas(h){T+=h;ts+=h;
 if(scene&&!pris){while(scene&&etape<scene.length&&ts>=scene[etape][0]){const f=scene[etape++][1];if(f)f();else{scene=null;pose()}}}
 if(!scene&&!pris&&y===0){calme+=h;if((cligne-=h)<0){cligne=al()<.25?.22:1.8+al()*2.6;P.ferm=.95}if((regard-=h)<0){regard=.8+al()*2.2;cible.px=[.3,.3,1,-.8,.1][al()*5|0];cible.py=al()<.3?-.6:0;cible.tx=cible.px*.32;if(al()<.4)V[al()<.5?'oreg':'ored']+=7*(al()<.5?1:-1)}
  if(calme>(film?1e9:6.5)){const n=ORDRE[prochaine++%5];joue(n)}}
 if(choc>0)choc-=h;
 const add=osc&&!pris?osc(T):null,res=!scene&&!pris?Math.sin(T*4.2)*.014:0;
 for(const k in P){const[f,z]=RES[k]||[4.4,.72],w=f*TAU;let c=cible[k];if(k==='sq')c+=res;if(k==='hy'&&!scene&&!pris)c+=Math.sin(T*4.2-.9)*3.2;if(add&&add[k])c+=add[k];V[k]+=((c-P[k])*w*w-2*z*w*V[k])*h;P[k]+=V[k]*h}
 P.sq=cl(P.sq,.42,1.5);P.bul=cl(P.bul,0,1.1);P.amp=Math.max(0,P.amp);P.her=Math.max(0,P.her);
 /* corps en l'air */
 let ax=0,ay=0;
 if(pris){const kx=(pris.x-x)*260-vx*24,ky=(pris.y-y)*260-vy*24;vx+=kx*h;vy+=ky*h;ax=kx;ay=ky;x+=vx*h;y+=vy*h;if(y>0)y=0}
 else{if(y<0||vy<0){vy+=2300*h;y+=vy*h;x+=vx*h;if(y>=0){const c=vy;y=0;vy=0;vx=0;V.sq-=cl(c/95,2,9);poussiere(c>650?4:2);if(c>900&&!scene){pose({sq:.88,hy:13},{o:'x',b:'vague'});scene=[[.55,()=>pose({ferm:.4},{b:'plat'})],[1.1,null]];ts=0;etape=0}else if(!scene)pose()}}else if(Math.abs(x)>.5&&!scene)x+=(0-x)*Math.min(1,h*4);else if(Math.abs(x)>.5)x+=(0-x)*Math.min(1,h*4)}
 const inc=pris?cl(vx/1100,-.6,.6):0;cible.rot=pris?inc:cible.rot;
 /* queue et oreilles qui suivent avec du retard */
 SV.q+=((Math.sin(T*1.9)*3+vy*.012-V.sq*.5-vx*.012-S.q)*170-SV.q*9)*h;S.q+=SV.q*h;SV.q2+=((Math.sin(T*1.9-1.1)*2.4+vy*.006-V.sq*.35-vx*.006-S.q2)*110-SV.q2*7)*h;S.q2+=SV.q2*h;SV.o+=((cl(vy*.0005,-.5,.5)-V.sq*.02-S.o)*300-SV.o*11)*h;S.o+=SV.o*h;
 for(const p of part){p.a+=h/p.d;p.x+=p.vx*h;p.y+=p.vy*h;if(p.t==='fumee'){p.vx*=1-2.5*h;p.vy*=1-1.5*h}else p.vy+=420*h;if(p.w)p.rr=(p.rr||0)+p.w*h}part=part.filter(p=>p.a<1);
 if(!scene&&!pris&&al()<h*.22){const[X,Y]=bout();etinc(X,Y,2,.55)}
 if(choc>0&&al()<h*22)etinc((al()-.5)*300,-60-al()*190+y,1)}
function toile(){const d=Math.min(3,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;E1=Math.min(W/1180,H/1050,.66);CX=W/2+22*E1;SOL=H*.56;
 fond=document.createElement('canvas');fond.width=cv.width;fond.height=cv.height;const f=fond.getContext('2d');f.scale(d,d);let q=f.createLinearGradient(0,0,0,SOL);q.addColorStop(0,'#f2453d');q.addColorStop(1,'#ff7a5c');f.fillStyle=q;f.fillRect(0,0,W,H);
 f.save();f.globalAlpha=.06;f.translate(W/2,H/2);f.rotate(-.24);for(let i=-9;i<10;i++)for(let j=-9;j<10;j++){if((i+j)&1)continue;const X=i*92,Y=j*84;f.save();f.translate(X,Y);if((i-j)%4)R.eclair(f,0,0,.95,.15,'#7a0f2c',0);else{f.fillStyle='#7a0f2c';f.fillRect(-20,-14,40,34);f.fillRect(-13,-32,8,20);f.fillRect(6,-32,8,20);f.fillRect(-4,20,8,16)}f.restore()}f.restore();
 f.fillStyle='#ffa27c';f.beginPath();f.moveTo(0,SOL-70*E1);f.quadraticCurveTo(W/2,SOL-74*E1,W,SOL-70*E1);f.lineTo(W,H);f.lineTo(0,H);f.fill();}
function image(){const d=cv.width/W;g.setTransform(1,0,0,1,0,0);g.drawImage(fond,0,0);if(choc>0){g.fillStyle=`rgba(35,10,60,${.62*cl(choc*6,0,1)})`;g.fillRect(0,0,cv.width,cv.height)}g.setTransform(d*E1,0,0,d*E1,d*CX,d*SOL);
 R.dessine(g,{p:P,s:S,d:D,x,y,choc:choc>0&&Math.floor(T*13)%3!==0},T);
 for(const p of part){const k=1-p.a;if(p.t==='fumee'){g.globalAlpha=Math.min(1,k*1.6)*.9;R.rond(g,p.x,p.y,p.r*(1+p.a*.9)+4,p.r*(1+p.a*.9)+4,D.c==='brule'?'#3a3340':'#ffe3cf');R.rond(g,p.x-2,p.y-3,p.r*(1+p.a*.9),p.r*(1+p.a*.9),D.c==='brule'?'#6d6474':'#fff6ea');g.globalAlpha=1}
  else if(p.t==='eclair')R.eclair(g,p.x,p.y,p.r*Math.min(1,k*2),p.rr||0,'#ffe23d',5);else if(p.t==='goutte')R.rond(g,p.x,p.y,p.r*k,p.r*k,'#bfeeff');
  else if(p.t==='rond'){g.globalAlpha=k;g.strokeStyle='#fff3b0';g.lineWidth=11*k;g.beginPath();g.arc(p.x,p.y,14+p.a*58,0,TAU);g.stroke();g.globalAlpha=1}}}
/* doigt / souris */
let app=null;const ici=e=>[(e.clientX-CX)/E1,(e.clientY-SOL)/E1];
cv.addEventListener('pointerdown',e=>{const[a,b]=ici(e);if(Math.abs(a-x)>220||b-y<-320||b-y>60)return;cv.setPointerCapture(e.pointerId);app={x:a,y:b,X:x,Y:y,t:T};part.push({t:'rond',x:a,y:b,vx:0,vy:0,a:0,d:.35});tape(1.5)});
cv.addEventListener('pointermove',e=>{if(!app)return;const[a,b]=ici(e);if(!pris&&Math.hypot(a-app.x,b-app.y)>16){scene=null;choc=0;pose({pup:.8,bo:.4,agx:-106,agy:-52,adx:108,ady:-52,pie:1,sq:1.05,hy:-8,q0:-196,qc:4},{b:'o'});pris={x:0,y:0}}if(pris){const l=W/2/E1-130;pris.x=cl(app.X+a-app.x,-l,l);pris.y=cl(app.Y+b-app.y,-SOL/E1+330,0)}});
const fin=()=>{if(!app)return;if(pris){pris=null;vx=cl(vx,-500,500);cible.rot=0;if(y>-6)pose();else pose({pup:.7,bo:.7,agx:-120,agy:-104,adx:116,ady:-104,pie:1},{b:'o'})}else{joue(ORDRE[prochaine++%5]);const a=document.getElementById('aide');if(a)a.classList.add('vu')}app=null};
cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){joue(ORDRE[prochaine++%5]);e.preventDefault()}});
addEventListener('resize',toile);toile();y=-560;vy=0;pose({pup:.8,bo:.6,agx:-120,agy:-104,adx:116,ady:-104,pie:1},{b:'o'});
const avance=dt=>{const n=Math.max(1,Math.round(dt*240));for(let i=0;i<n;i++)pas(dt/n)};
window.VIE={joue,etat:()=>({scene:!!scene,y,pris:!!pris,etape}),image(dt){avance(dt);image()}};
if(!film){let a=0;const b=t=>{if(!document.hidden){avance(Math.min(.05,a?(t-a)/1000:.016));image()}a=t;requestAnimationFrame(b)};requestAnimationFrame(b)}
})();
