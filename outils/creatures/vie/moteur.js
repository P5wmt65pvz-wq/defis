'use strict';
(()=>{
const cv=document.getElementById('scene'), film=/film/.test(location.search+location.hash);
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:film});
if(!gl){document.body.classList.add('sans');return;}
const PI=Math.PI, sin=Math.sin, cos=Math.cos, clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t;
let graine0=7; const alea=film?()=>{graine0=(graine0*16807)%2147483647;return graine0/2147483647}:Math.random;
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* courbes : k(t,[temps,valeur,allure]...) */
const A={l:t=>t,o:t=>1-(1-t)**3,i:t=>t*t*t,s:t=>t*t*(3-2*t),b:t=>{const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2},e:t=>t===0||t===1?t:2**(-9*t)*sin((t*9-.75)*2*PI/3)+1,h:t=>t<1?0:1};
const k=(t,...p)=>{if(t<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(t<p[i][0]){const a=p[i-1],b=p[i];return mix(a[1],b[1],(A[b[2]||'s'])((t-a[0])/(b[0]-a[0])))}return p[p.length-1][1]};
const entre=(t,a,b)=>t>=a&&t<b;
/* --- WebGL : une grille souple par image --- */
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p,u;uniform vec4 v;varying vec2 w;void main(){w=u;gl_Position=vec4(p*v.xy+v.zw,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 w;uniform sampler2D s;uniform vec4 c;uniform float m;void main(){gl_FragColor=m>.5?texture2D(s,w)*c.a:vec4(c.rgb*c.a,c.a);}'));
gl.linkProgram(pr);gl.useProgram(pr);
const L=n=>gl.getUniformLocation(pr,n),uv=L('v'),uc=L('c'),um=L('m'),ap=gl.getAttribLocation(pr,'p'),au=gl.getAttribLocation(pr,'u');
const N=22,vb=gl.createBuffer(),ib=gl.createBuffer(),pt=new Float32Array((N+1)*(N+1)*4),ix=[];
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(au);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,16,0);gl.vertexAttribPointer(au,2,gl.FLOAT,false,16,8);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const tex={},dim={};
const charge=n=>new Promise(ok=>{const im=new Image;im.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);tex[n]=t;dim[n]=[im.width*1.2,im.height*1.2];ok()};im.src=IMAGES[n]});
function dessine(n,f,al=1,w=768,h=768){let q=0;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/N,p=f(u*w,v*h);pt[q++]=p[0];pt[q++]=p[1];pt[q++]=u;pt[q++]=v}
  gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.uniform1f(um,1);gl.uniform4f(uc,1,1,1,al);gl.bufferData(gl.ARRAY_BUFFER,pt,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)}
function forme(P,c,al=1){const d=new Float32Array(P.length*4);P.forEach((p,i)=>{d[i*4]=p[0];d[i*4+1]=p[1]});gl.uniform1f(um,0);gl.uniform4f(uc,c[0]/255,c[1]/255,c[2]/255,al);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLE_FAN,0,P.length)}
const poly=(x,y,rx,ry,n=9,a=0,iq=.06)=>Array.from({length:n},(_,i)=>{const t=i/n*2*PI,r=1+iq*((i*5)%3-1),X=cos(t)*rx*r,Y=sin(t)*ry*r;return[x+X*cos(a)-Y*sin(a),y+X*sin(a)+Y*cos(a)]});
/* --- particules : eclats de papier, graines, miettes --- */
let bouts=[];
const jette=(n,o)=>{for(let i=0;i<n;i++){const a=(o.a??-PI/2)+(alea()-.5)*(o.ouv??2),v=(o.v??700)*(.55+alea()*.65);bouts.push({x:o.x+(alea()-.5)*(o.l??30),y:o.y+(alea()-.5)*(o.l??30),vx:cos(a)*v,vy:sin(a)*v,g:o.g??1900,r:alea()*6,vr:(alea()-.5)*14,t:0,d:(o.d??.9)*(.7+alea()*.5),s:(o.s??13)*(.6+alea()*.8),c:o.c&&o.c[Math.floor(alea()*o.c.length)],img:o.img,sol:o.sol})}};
/* --- les huit animaux --- */
const os=(cx,cy,r,px,py)=>({cx,cy,r,px,py});
const Z={
 grenouille:{mil:425,nom:'La grenouille',sol:[310,622],fond:['#f7d9e6','#efa9c6'],os:{o1:os(275,215,120,280,300),o2:os(480,165,120,470,250)},mou:{o1:.5,o2:.5},
  repos(t,P){P.q=1+.05*sin(t*2.1);},
  gags:[[3.5,(t,P,E)=>{ // la bulle l'emporte, puis eclate
     P.q=k(t,[0,1],[.12,.82],[1.35,1.42,'s'],[1.36,0,'h'],[2.35,0],[2.9,1.18,'s'],[3.2,1,'s']);
     P.y=k(t,[0,0],[.35,0],[1.35,-150,'s'],[1.62,0,'i']); P.rot=k(t,[.3,0],[.8,-.12],[1.3,.1],[1.45,0]);
     P.sy=k(t,[0,1],[.1,.86],[.4,1.05],[1.35,1.08],[1.62,1.1],[1.7,.55,'o'],[2.1,1,'e'],[2.4,.94],[3,1.03],[3.3,1]);
     P.tex=entre(t,1.36,1.5)||entre(t,1.64,2.15)?'f':''; P.o1=k(t,[1.62,0],[1.7,.3],[2.2,0,'e']);P.o2=-P.o1;
     E(1.36,()=>jette(26,{x:560,y:190,ouv:6.3,v:760,g:1300,l:120,s:20,c:[[255,63,140],[255,128,180],[233,33,104]]})); E(1.62,poussiere)}],
   [1.5,(t,P,E)=>{saut(t,P,E,190);P.q=k(t,[0,1],[.15,1.12],[.4,.86],[.62,1.2],[1,1,'e']);P.tex=entre(t,.62,.8)?'f':''}]],
  apres(P,f){if(P.q>.02){const[x,y]=f(405,315),q=P.q,a=P.rot+P.lean*.6;dessine('bulle',(u,v)=>{const X=(u-388)*q*(1+(1-P.sy)*.25),Y=(v-330)*q;return[x+X*cos(a)-Y*sin(a),y+X*sin(a)+Y*cos(a)]})}}},
 teckel:{nom:'Le teckel-croissant',sol:[330,655],fond:['#fbe7bf','#f3c46f'],os:{q:os(650,260,190,590,350),or:os(325,340,150,320,190),te:os(190,290,300,330,430)},mou:{or:1.1,q:.5},
  repos(t,P){P.q=.07*sin(t*7)*Math.max(0,sin(t*.9));P.te=.025*sin(t*2+.7)},
  gags:[[2.3,(t,P,E)=>{ // il s'etire comme un accordeon et claque
     P.sx=k(t,[0,1],[.12,.9],[.75,1.22,'o'],[1.05,1.25],[1.14,.74,'i'],[1.7,1,'e']);P.sy=k(t,[0,1],[.12,1.08],[.75,.8,'o'],[1.05,.78],[1.14,1.24,'i'],[1.7,1,'e']);
     P.te=k(t,[.1,0],[.7,-.16],[1.05,-.18],[1.16,.2],[1.7,0,'e']);P.tex=entre(t,.35,1.14)?'f':'';P.x=k(t,[1.05,0],[1.1,8],[1.4,0]);
     E(1.12,()=>jette(16,{x:470,y:360,v:640,ouv:3,l:160,s:15,c:[[246,160,40],[255,205,110],[201,110,20]]}))}],
   [1.7,(t,P,E)=>{saut(t,P,E,130);P.q=.38*sin(t*24)*k(t,[0,0],[.2,1],[1.3,1],[1.7,0]);P.tex=entre(t,.2,1.3)?'f':''}]]},
 narval:{nom:'Le narval',sol:[390,658],fond:['#d5ecf5','#8fcbe3'],os:{q:os(150,350,220,250,450),co:os(630,110,260,585,260),na:os(310,570,110,350,520)},mou:{q:-.6,co:.5,na:.7},
  repos(t,P){P.q=.09*sin(t*2.4);P.na=.12*sin(t*2.4+1);P.co=.02*sin(t*2)},
  gags:[[2.2,(t,P,E)=>{ // salto
     P.sy=k(t,[0,1],[.2,.68,'o'],[.34,1.22,'o'],[.7,1],[1.1,1.12],[1.18,.6,'o'],[1.9,1,'e']);P.y=k(t,[.22,0],[.68,-250,'o'],[1.12,0,'i']);P.rot=k(t,[.26,0],[1.1,2*PI,'s']);if(t>1.1)P.rot=0;
     P.q=k(t,[.2,0],[.4,.5],[1,-.3],[1.2,.45],[1.8,0,'e']);P.tex=entre(t,.1,1.5)?'f':'';
     E(.5,()=>jette(9,{x:560,y:80,ouv:4,v:430,s:22,c:[[126,226,180],[255,110,170]]}));E(1.12,poussiere)}],
   [1.6,(t,P,E)=>{P.co=.34*sin(t*17)*k(t,[0,0],[.12,1],[1.4,0]);P.lean=k(t,[0,0],[.2,.1],[.6,-.08],[1.1,.04],[1.5,0]);P.tex=entre(t,.15,1)?'f':'';P.sy=k(t,[0,1],[.1,.88],[.5,1,'e']);E(.2,()=>jette(8,{x:590,y:230,ouv:3,v:420,s:20,c:[[126,226,180],[255,110,170]]}))}]]},
 vache:{nom:'La vache des Highlands',sol:[380,690],fond:['#f6dcc9','#e9a88a'],os:{q:os(650,570,120,590,560),eg:os(70,290,130,140,280),ed:os(655,290,130,600,280),te:os(380,330,330,380,620)},mou:{eg:.9,ed:-.9,q:.6},
  repos(t,P){P.q=.16*sin(t*3.1)*Math.max(0,sin(t*.7));const c=Math.max(0,sin(t*1.3)-.93)*9;P.eg=c*sin(t*30)*.3},
  gags:[[2.7,(t,P,E)=>{ // elle souffle sur sa frange : surprise
     P.sy=k(t,[0,1],[.35,.84,'s'],[.5,1.16,'o'],[.8,1.03,'e'],[1.95,1.03],[2.05,.86,'o'],[2.5,1,'e']);P.y=k(t,[.4,0],[.52,-34,'o'],[.68,0,'i']);
     P.tex=entre(t,.46,2.0)?'y':'';P.x=entre(t,.8,1.9)?5*sin(t*42)*k(t,[.8,0],[1,1],[1.8,.6]):0;P.eg=k(t,[.35,0],[.5,.4],[1.9,.34],[2.1,-.3],[2.5,0,'e']);P.ed=-P.eg;
     E(.46,()=>jette(9,{x:380,y:180,ouv:3,v:520,s:16,c:[[236,40,50],[150,18,30]]}))}],
   [2,(t,P,E)=>{ // elle s'ebroue
     const f=k(t,[.1,0],[.3,1],[1.2,1],[1.6,0]);P.rot=.09*sin(t*30)*f;P.eg=.5*sin(t*30+1)*f;P.ed=.5*sin(t*30+1)*f;P.sx=1+.05*f;P.tex=f>.5&&sin(t*30)>.8?'y':'';
     E(.4,()=>jette(8,{x:380,y:300,ouv:6,v:560,l:300,s:15,c:[[236,40,50],[150,18,30]]}));E(.9,()=>jette(8,{x:380,y:300,ouv:6,v:560,l:300,s:15,c:[[236,40,50],[150,18,30]]}))}]]},
 loutre:{nom:'La loutre',sol:[400,622],fond:['#d3efe4','#86d3c3'],os:{q:os(690,300,230,630,490),te:os(190,350,260,350,490),p1:os(395,550,100,400,610),p2:os(630,480,100,620,560)},mou:{q:.6,p1:.5},
  repos(t,P){P.sy=1+.045*sin(t*1.7);P.q=.06*sin(t*1.7-.8);P.te=.03*sin(t*1.7-.4);P.cy=-7*sin(t*1.7)},sommeil:1,
  gags:[[3,(t,P,E)=>{ // reveillee en sursaut, elle rattrape son caillou
     P.tex=entre(t,.05,2.15)?'y':'';P.y=k(t,[.03,0],[.2,-70,'o'],[.42,0,'i']);P.sy=k(t,[0,1],[.06,.8],[.2,1.16],[.42,1.05],[.5,.76,'o'],[.9,1,'e'],[1.35,1],[1.42,.8,'o'],[1.8,1,'e'],[2.3,1.06],[3,1]);
     P.cy=k(t,[.05,0],[.72,-330,'o'],[1.38,0,'i']);P.cr=k(t,[.05,0],[1.38,-4*PI,'l']);if(t>1.38)P.cr=0;P.te=k(t,[.1,0],[.5,.22],[1.3,.12],[1.5,0,'e'],[2.1,0],[2.5,-.06],[3,0]);
     P.p1=.3*sin(t*26)*k(t,[.2,0],[.4,1],[1.2,1],[1.4,0]);P.p2=-P.p1;P.q=k(t,[.05,0],[.2,-.3],[.6,.16],[1.4,-.2],[1.9,0,'e']);E(.42,poussiere)}],
   [2.2,(t,P)=>{P.rot=k(t,[0,0],[.35,-.2],[.85,.17],[1.3,-.09],[1.7,.04],[2.1,0]);P.q=-P.rot*1.4;P.cy=k(t,[0,0],[.3,-14],[.8,0],[1.2,-7],[1.6,0])}]],
  apres(P,f){const[x,y]=f(425,395),c=cos(P.rot+(P.cr||0)),s=sin(P.rot+(P.cr||0));dessine('caillou',(u,v)=>{const X=u-425,Y=v-395;return[x+X*c-Y*s,y+X*s+Y*c+(P.cy||0)]})}},
 hamster:{nom:'Le hamster',sol:[375,630],fond:['#fff0c4','#f7ce63'],os:{jg:os(150,420,270,330,420),jd:os(605,420,270,430,420),o1:os(245,215,90,255,260),o2:os(475,205,90,470,250)},gonfle:['jg','jd'],mou:{o1:.8,o2:.8},
  repos(t,P){const m=sin(t*9)*Math.max(0,sin(t*1.1));P.jg=1+.035*m;P.jd=1-.035*m},
  gags:[[2.6,(t,P,E)=>{ // il gonfle... et crache tout
     const g=k(t,[0,1],[.9,1.3,'s'],[1.02,1.34],[1.1,.74,'o'],[1.7,1,'e']);P.jg=g;P.jd=g;P.sy=k(t,[0,1],[.9,1.08],[1.02,1.1],[1.1,.78,'o'],[1.7,1,'e']);P.x=entre(t,.5,1.04)?6*sin(t*70):0;P.lean=k(t,[.9,0],[1.02,-.08],[1.1,.13],[1.7,0,'e']);
     P.tex=entre(t,.55,1.5)?'f':'';E(1.05,()=>jette(13,{x:400,y:420,a:-1,ouv:1.3,v:1150,img:'graine',s:1.05,d:1.5,sol:1}));}],
   [1.5,(t,P,E)=>{saut(t,P,E,150);P.jg=P.jd=k(t,[0,1],[.18,1.12],[.4,.88],[.66,1.2],[1.2,1,'e']);P.tex=entre(t,.6,.85)?'f':''}]]},
 chouette:{nom:'La chouette',sol:[395,588],fond:['#e6dcf3','#b9a0dc'],os:{h:os(390,100,200,390,240),ag:os(120,470,190,225,420),ad:os(672,470,190,565,420)},mou:{h:.5,ag:.8,ad:-.8},
  repos(t,P){P.h=.03*sin(t*1.9);P.lean=.02*sin(t*.95)},
  gags:[[2,(t,P,E)=>{ // elle fait un tour et change d'oeil
     P.tour=k(t,[.12,0],[.95,5*PI,'s']);P.sy=k(t,[0,1],[.14,.8,'o'],[.35,1.1],[.95,1.06],[1.08,.76,'o'],[1.6,1,'e']);P.y=k(t,[.14,0],[.5,-95,'o'],[.95,0,'i']);P.ag=k(t,[.1,0],[.3,.55],[.9,.5],[1.05,-.2],[1.5,0,'e']);P.ad=-P.ag;E(.95,poussiere);E(1.9,z=>{z.miroir=!z.miroir})}],
   [3.4,(t,P,E)=>{ // elle s'endort debout, puis sursaute
     P.tex=t<2.05?'f':entre(t,2.05,3)?'y':'';P.lean=k(t,[.2,0],[1.95,.3,'s'],[2.08,-.1,'o'],[2.7,0,'e']);P.sy=k(t,[.2,1],[1.9,.9],[2.1,1.2,'o'],[2.6,1,'e']);P.y=k(t,[2,0],[2.14,-60,'o'],[2.34,0,'i']);P.ag=k(t,[2,0],[2.1,.75,'o'],[2.8,0,'e']);P.ad=-P.ag;P.h=k(t,[2,0],[2.1,.1],[2.6,0,'e']);
     E(2.1,()=>jette(7,{x:390,y:120,ouv:3.4,v:480,g:900,s:16,c:[[98,50,178],[205,60,170]]}))}]]},
 raton:{nom:'Le raton laveur',sol:[400,612],fond:['#dfe0ee','#a7aad0'],os:{te:os(190,260,290,280,390),q:os(580,350,330,400,520),o1:os(265,120,110,280,190),o2:os(80,250,100,130,290)},gonfle:['q'],mou:{o1:.7,o2:.7,te:.25},
  repos(t,P){P.q=1+.025*sin(t*1.8);P.te=.025*sin(t*1.8-.6)},
  gags:[[2.4,(t,P,E)=>{ // il roule comme une bouee
     P.rot=k(t,[0,0],[.25,-.28,'s'],[1.05,2*PI,'s'],[1.35,2*PI+.2],[1.7,2*PI-.09],[2.1,2*PI]);P.x=k(t,[0,0],[.25,-46],[.65,40],[1.05,18],[1.6,0]);P.y=k(t,[.25,0],[.65,-64,'o'],[1.02,0,'i']);P.sy=k(t,[1.02,1],[1.1,.8,'o'],[1.6,1,'e']);P.tex=entre(t,.3,1.6)?'f':'';if(t>=2.1)P.rot=0;E(1.02,poussiere)}],
   [2.4,(t,P)=>{ // il se cache dans sa queue, puis guette
     P.te=k(t,[0,0],[.3,-.42,'o'],[1.2,-.4],[1.45,.13,'o'],[2,0]);P.q=k(t,[0,1],[.3,1.12,'o'],[1.2,1.1],[1.5,.96],[2,1,'e']);P.sy=k(t,[0,1],[.3,.86,'o'],[1.2,.88],[1.45,1.06],[2,1,'e']);P.tex=entre(t,.1,1.3)||entre(t,1.62,1.74)?'f':'';P.o1=.25*sin(t*30)*k(t,[.4,0],[.5,1],[.9,1],[1,0])}]]}
};
function saut(t,P,E,h){P.sy=k(t,[0,1],[.16,.74,'o'],[.28,1.18,'o'],[.5,1.02],[.74,1.1],[.82,.68,'o'],[1.3,1,'e']);P.y=k(t,[.17,0],[.46,-h,'o'],[.76,0,'i']);P.rot=k(t,[.2,0],[.45,.08],[.76,-.03],[1,0]);E(.76,poussiere)}
function poussiere(){const z=Z[qui];for(const s of[-1,1])jette(5,{x:z.sol[0]+s*150,y:z.sol[1]-4,a:s>0?-.35:PI+.35,ouv:.7,v:430,g:500,d:.45,s:15,c:[[255,250,236]]})}
/* --- boucle --- */
const noms=Object.keys(Z);let qui=noms[0],T=0,gag=null,gt=0,faits={},tour={},avant=null,melange=0,mou=0,vmou=0,yp=0,clin=2,pris=null,chute=null,prochain=7,ech=1,cx=0,cy=0,W=1,H=1,entree=0;
const mouille=(P,z)=>{for(const n in z.os)P[n]=P[n]??(z.gonfle?.includes(n)?1:0)};
const neuf=z=>{const P={sx:null,sy:1,rot:0,x:0,y:0,lean:0,tour:0,tex:''};mouille(P,z);return P};
function pose(dt){const z=Z[qui],P=neuf(z);if(!calme||gag)P.sy=1+.028*sin(T*2.1);z.repos(T,P);
  if(gag){gt+=dt;const E=(q,f)=>{if(gt>=q&&!faits[q]){faits[q]=1;f(z)}};z.gags[gag-1][1](gt,P,E);if(gt>=z.gags[gag-1][0])gag=null}
  else if(!pris&&!chute){clin-=dt;if(clin<0&&!z.sommeil){if(tex[qui+'_f'])P.tex='f';if(clin<-.12)clin=1.6+alea()*3.2}prochain-=dt;if(prochain<0&&!film){joue()}}
  if(entree<1){entree=Math.min(1,entree+dt/.55);P.y+=k(entree,[0,-620],[.45,0,'i']);P.sy*=k(entree,[.45,1.1],[.55,.7,'o'],[1,1,'e'])}
  if(pris){P.x=pris.x;P.y=pris.y;P.rot=pris.r;P.sy=1.13+.02*sin(T*9);P.tex=z.sommeil||qui==='vache'?'y':'';for(const n in z.mou)P[n]+=.18*sin(T*13+n.charCodeAt(0))}
  if(chute){chute.t+=dt;chute.v+=5200*dt;chute.y+=chute.v*dt;chute.x*=1-dt*3;chute.r*=1-dt*7;if(chute.y>=0&&!chute.s){chute.s=1;chute.t=0;chute.y=0;poussiere()}
    if(chute.s){chute.y=0;chute.v=0;P.sy=k(chute.t,[0,1.1],[.07,.52,'o'],[.75,1,'e']);P.tex=chute.t<.5&&tex[qui+'_f']?'f':'';if(chute.t>.8)chute=null}else{P.sy=1.18;P.y=chute.y;P.tex=z.sommeil||qui==='vache'?'y':''}if(chute){P.x=chute.x;P.rot=chute.r}}
  // ce qui est mou suit avec du retard
  const vy=clamp((P.y-yp)/Math.max(dt,.004),-1500,1500);yp=P.y;const pas=Math.min(dt,.033);vmou+=(-mou*190-vmou*9+vy*.055-(P.sy-1)*26)*pas;mou+=vmou*pas;for(const n in z.mou)if(!z.gonfle?.includes(n))P[n]+=clamp(mou,-.7,.7)*z.mou[n];
  if(P.sx==null)P.sx=1/Math.sqrt(Math.max(.3,P.sy))*(P.sy<1?1.0+(1-P.sy)*.25:1);
  if(avant&&melange>0){const m=melange*melange;for(const n in P)if(typeof P[n]==='number'&&typeof avant[n]==='number')P[n]=mix(P[n],avant[n],m);melange-=dt/.09}
  return P}
function deforme(z,P){const B=Object.keys(z.os).map(n=>{const o=z.os[n],g=z.gonfle?.includes(n);return[o,g?0:P[n],g?P[n]:1]}).filter(b=>Math.abs(b[1])>1e-4||Math.abs(b[2]-1)>1e-4),[sx0,sy0]=z.sol,c=cos(P.rot),s=sin(P.rot),my=384-sy0,tc=P.tour?cos(P.tour):1,mi=z.miroir?-1:1;
  return(x,y)=>{let X=x,Y=y;for(const[o,a,e]of B){const d=Math.hypot(x-o.cx,y-o.cy)/o.r;if(d>=1)continue;const w=(1-d*d)**2*1.0,q=a*Math.min(1,w*1.6),dx=X-o.px,dy=Y-o.py,C=cos(q),S=sin(q);X=o.px+dx*C-dy*S;Y=o.py+dx*S+dy*C;if(e!==1){const f=1+(e-1)*Math.min(1,w*1.5);X=o.px+(X-o.px)*f;Y=o.cy+(Y-o.cy)*f}}
    let u=(X-sx0)*P.sx*tc*mi,v=(Y-sy0)*P.sy;u+=-v*P.lean;const U=u*c-(v-my)*s,V=u*s+(v-my)*c+my;return[sx0+U+P.x,sy0+V+P.y]}}
function image(dt){T+=dt;const z=Z[qui],P=pose(dt);dernier=P;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  const e=ech;gl.uniform4f(uv,2*e/W,-2*e/H,2*(cx-(z.mil||388)*e)/W-1,1-2*(cy-z.sol[1]*e)/H);
  const ht=clamp(-P.y/420,0,1);forme(poly(z.sol[0]+P.x,z.sol[1]+4,mix(238,130,ht)*P.sx,mix(30,17,ht),22,0,.015),[70,40,60],mix(.3,.15,ht));
  const f=deforme(z,P),n=P.tex&&tex[qui+'_'+P.tex]?qui+'_'+P.tex:qui;dessine(n,f);z.apres&&z.apres(P,f);
  bouts=bouts.filter(b=>(b.t+=dt)<b.d);for(const b of bouts){b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.vr*dt;if(b.sol&&b.y>z.sol[1]+20){b.y=z.sol[1]+20;b.vy*=-.35;b.vx*=.6;b.vr*=.5}const al=clamp((b.d-b.t)/.18,0,1);
    if(b.img){const[w,h]=dim[b.img],c=cos(b.r),s=sin(b.r);dessine(b.img,(u,v)=>{const X=(u-w/2)*b.s,Y=(v-h/2)*b.s;return[b.x+X*c-Y*s,b.y+X*s+Y*c]},al,w,h)}
    else{forme(poly(b.x,b.y,b.s+4,(b.s+4)*.72,6,b.r,.2),b.c.map(v=>v*.3),al*(b.c[0]>250&&b.c[2]>200?0:1));forme(poly(b.x,b.y,b.s,b.s*.72,6,b.r,.2),b.c,al)}}}
let dernier=null;
function joue(n){avant=dernier&&{...dernier};melange=1;const z=Z[qui];tour[qui]=(tour[qui]??-1)+1;gag=n||(tour[qui]%z.gags.length)+1;gt=0;faits={};chute=null;prochain=6+alea()*4}
function taille(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;ech=Math.min(W/850,H/930);cx=W/2;cy=H*.78}
const titre=document.getElementById('nom'),bande=document.getElementById('bande');
function montre(n){qui=n;gag=null;chute=pris=null;avant=null;bouts=[];entree=0;mou=vmou=0;yp=-620;prochain=5;clin=1.5;titre.textContent=Z[n].nom;document.documentElement.style.setProperty('--ciel',Z[n].fond[0]);document.documentElement.style.setProperty('--sol',Z[n].fond[1]);bande.querySelectorAll('button').forEach(b=>{const o=b.dataset.n===n;b.setAttribute('aria-pressed',o);if(o)bande.scrollTo({left:b.offsetLeft-bande.clientWidth/2+30,behavior:'smooth'})})}
for(const n of noms){const b=document.createElement('button');b.dataset.n=n;b.setAttribute('aria-label',Z[n].nom);b.innerHTML='<img alt="" src="'+IMAGES[n]+'">'+(n==='grenouille'?'<img alt="" src="'+IMAGES.bulle+'">':n==='loutre'?'<img alt="" src="'+IMAGES.caillou+'">':'');b.onclick=()=>montre(n);bande.append(b)}
const suivant=d=>montre(noms[(noms.indexOf(qui)+d+noms.length)%noms.length]);
document.getElementById('g').onclick=()=>suivant(-1);document.getElementById('d').onclick=()=>suivant(1);
let dep=null;
cv.addEventListener('pointerdown',e=>{dep={x:e.clientX,y:e.clientY,lx:e.clientX};try{cv.setPointerCapture(e.pointerId)}catch(_){}document.body.classList.add('vu')});
cv.addEventListener('pointermove',e=>{if(!dep)return;const dx=e.clientX-dep.x,dy=e.clientY-dep.y;if(!pris&&Math.hypot(dx,dy)>9){pris={x:0,y:0,r:0};gag=null;avant=null}if(pris){pris.r=clamp(pris.r*.8+(e.clientX-dep.lx)*.012,-.6,.6);pris.x=clamp(dx/ech,-Math.max(60,W/2/ech-330),Math.max(60,W/2/ech-330));pris.y=clamp(dy/ech,-Math.max(120,cy/ech-660),25);dep.lx=e.clientX}});
const lache=()=>{if(!dep)return;dep=null;if(pris){chute={x:pris.x,y:Math.min(pris.y,-1),r:pris.r,v:0,t:0};pris=null;prochain=6}else joue()};
cv.addEventListener('pointerup',lache);cv.addEventListener('pointercancel',lache);
addEventListener('keydown',e=>{if(e.key==='ArrowRight')suivant(1);else if(e.key==='ArrowLeft')suivant(-1);else if((e.key===' '||e.key==='Enter')&&document.activeElement===cv){e.preventDefault();joue()}});
addEventListener('resize',taille);
Promise.all(Object.keys(IMAGES).map(charge)).then(()=>{taille();montre(noms[0]);document.body.classList.add('pret');
  window.VIE={montre,joue,image,noms,etat:()=>({qui,gag,pris:!!pris,chute:!!chute,entree,bouts:bouts.length})};
  if(film)return;let av=performance.now();const b=m=>{const dt=Math.min(.05,(m-av)/1000);av=m;if(dt>0)image(dt);requestAnimationFrame(b)};requestAnimationFrame(b)});
})();
