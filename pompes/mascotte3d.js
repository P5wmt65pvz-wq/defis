/* Mascottes en vraie 3D, sans bibliothèque : chaque forme est une fonction de distance dessinée par la carte graphique.
   Style « petite figurine » : une idée simple par perso ; rendu doux et lumineux : dégradé, fin contour clair, visage très simple.
   Repère d'une pose : boîte de 100 unités de large, pieds au sol à y = 104, z vers nous, corps de rayon 30 (= 1 dans les formes, y vers le haut). */
(function () {
  /* corps : distance du corps (d) · plus : pièces rapportées, P(distance, couleur) · motif : peinture sur le corps (c)
     bras/main/pied : couleurs · rm/rp : rayon des mains et des pieds · vis : [hauteur, écart, taille des yeux, pente des sourcils] · clair : yeux clairs */
  const PEAUX = {
    braise: { haut: '#ff9d1c', bas: '#f21d12', base: '#ff5a1c', bras: '#f0400f', main: '#f0400f', pied: '#c92a0a', vis: [-.1, .3, 1, .28], sourcil: '#b32406',
      corps: 'd=ell(q-vec3(0.,-.16,0.),vec3(1.,.86,.86));d=su(d,ell(q-vec3(0.,.42,0.),vec3(.7,.62,.62)),.4);d=su(d,cap(q,vec3(.02,.85,0.),vec3(.1,1.16,.02),.3),.25);d=su(d,cap(q,vec3(.12,1.2,.02),vec3(.32,1.52,.06),.1),.24);d=su(d,cap(q,vec3(-.66,.42,-.05),vec3(-.86,.92,0.),.09),.26);d=su(d,cap(q,vec3(.7,.36,-.05),vec3(.9,.72,0.),.08),.24);',
      motif: 'vec2 u=q.xy;float f=su(length((u-vec2(0.,-.3))/vec2(.74,.6))-1.,length((u-vec2(.02+.1*max(u.y,0.),.28))/vec2(.4,.66))-1.,.5);c=mix(c,vec3(1.,.55,.02),bord(f)*av);c=mix(c,vec3(1.,.78,.1),bord(f+.2)*av);' },
    pepin: { haut: '#9be03e', bas: '#1a8f45', base: '#4c9a2a', bras: '#4c9a2a', main: '#4c9a2a', pied: '#2f6b1c', vis: [.3, .27, .86, .2], sourcil: '#2f6b1c',
      corps: 'd=su(ell(q-vec3(0.,-.24,0.),vec3(1.02,.84,.8)),ell(q-vec3(0.,.55,-.02),vec3(.66,.66,.58)),.5);',
      plus: 'P(length(q-vec3(0.,-.38,.5))-.4,vec3(.32,.13,.05));P(cap(q,vec3(0.,1.1,0.),vec3(.08,1.36,0.),.07),vec3(.28,.14,.05));',
      motif: 'float f=su(length((q.xy-vec2(0.,-.24))/vec2(.84,.68))-1.,length((q.xy-vec2(0.,.55))/vec2(.5,.5))-1.,.6);c=mix(c,vec3(.5,.76,.14),bord(f-.06)*av);c=mix(c,vec3(.93,.93,.5),bord(f+.08)*av);' },
    bloc: { haut: '#8d9cf0', bas: '#3b3f86', base: '#46557a', bras: '#46557a', main: '#ff4242', pied: '#ff4242', vis: [-.02, .33, 1, .34], sourcil: '#20283d', clair: 1,
      corps: 'd=ell(q-vec3(0.,-.1,0.),vec3(1.02,.9,.92));',
      plus: 'float a=min(cap(vec3(abs(q.x),q.yz),vec3(.46,.6,0.),vec3(.52,1.2,0.),.15),cap(q,vec3(-.46,1.27,0.),vec3(.46,1.27,0.),.16));P(a,vec3(.095,.14,.31));',
      motif: 'c=mix(c,vec3(1.,.72,.05),bord(abs(q.y+.62)-.12));' },
    patate: { haut: '#fbd07c', bas: '#c96f2c', base: '#e0a552', bras: '#c98a3a', main: '#c98a3a', pied: '#8a5420', vis: [-.12, .3, .95, .1], sourcil: '#8a5420',
      corps: 'd=su(ell(q-vec3(.05,-.24,0.),vec3(1.04,.82,.88)),ell(q-vec3(-.12,.5,0.),vec3(.78,.68,.7)),.45);',
      plus: 'float yb=q.y-.42-.1*q.z+.1*q.x;float b=length(vec2(cb+.02,max(abs(yb)-.09,0.)))-.09;P(b,mix(vec3(.85,.04,.06),vec3(1.),step(abs(yb),.035)));P(cap(q,vec3(-.2,.4,-.78),vec3(-.05+pl.x*.6,.05,-1.2+pl.z*.4),.09),vec3(.85,.04,.06));P(cap(q,vec3(-.2,.4,-.78),vec3(-.45+pl.x*.6,-.02,-1.12+pl.z*.4),.08),vec3(.85,.04,.06));',
      motif: 'float t=min(min(length(q.xy-vec2(-.68,-.3))-.07,length(q.xy-vec2(.66,-.5))-.09),min(length(q.xy-vec2(-.42,-.68))-.06,length(q.xy-vec2(.35,.88))-.06));c=mix(c,vec3(.5,.25,.07),bord(t)*av);' },
    nuage: { haut: '#ffffff', bas: '#9db2ff', base: '#eaf1ff', bras: '#a9bff2', main: '#a9bff2', pied: '#ffc414', vis: [-.12, .32, 1, .36], sourcil: '#5570b8',
      corps: 'd=ell(q-vec3(0.,-.26,0.),vec3(1.1,.7,.8));d=su(d,length(q-vec3(-.6,.2,-.05))-.5,.1);d=su(d,length(q-vec3(.08,.42,-.08))-.62,.1);d=su(d,length(q-vec3(.74,.08,-.05))-.44,.1);',
      plus: 'vec3 z=q-vec3(.12,1.3,-.05);float e1=boite(vec3(z.x*.9+(z.y-.2)*-.42+.02,z.y-.2,z.z),vec3(.15,.27,.1),.04),e2=boite(vec3(z.x*.9+(z.y+.16)*-.42-.05,z.y+.16,z.z),vec3(.12,.26,.1),.04);P(min(min(e1,e2),boite(z-vec3(.0,.02,0.),vec3(.25,.07,.1),.04))*.85,vec3(1.,.6,.0));',
      motif: 'c=mix(c,vec3(.45,.58,.92),bord(q.y+.52+.07*sin(q.x*7.)));' },
    bulle: { haut: '#ffb9d4', bas: '#f04f9a', base: '#ff8fbd', bras: '#ff8fbd', main: '#e3172a', pied: '#ff6aa3', rm: .36, vis: [.12, .34, 1, .3], sourcil: '#c23a74',
      corps: 'd=su(ell(q-vec3(0.,-.18,0.),vec3(.98,.84,.86)),ell(q-vec3(0.,.3,0.),vec3(.86,.66,.76)),.35);d=su(d,cap(q,vec3(-.36,.8,-.05),vec3(-.5,1.5,-.1),.2),.14);d=su(d,cap(q,vec3(.36,.8,-.05),vec3(.56,1.22,-.05),.2),.14);d=su(d,cap(q,vec3(.56,1.24,-.02),vec3(.92,1.08,.14),.18),.1);',
      plus: 'P(ell(vec3(abs(q.x)-.13,q.y+.2,q.z-.78),vec3(.2,.16,.16)),vec3(1.));P(ell(q-vec3(0.,-.09,.93),vec3(.09,.065,.07)),vec3(.6,.05,.2));P(boite(q-vec3(0.,-.38,.8),vec3(.085,.09,.05),.03),vec3(1.));P(length(q-vec3(0.,-.3,-.95))-.24,vec3(1.));',
      motif: 'c=mix(c,vec3(1.,.62,.78),bord(length((q.xy-vec2(-.46,1.2))/vec2(.1,.34))-1.)*av);c=mix(c,vec3(1.,.93,.96),bord(length((q.xy-vec2(0.,-.62))/vec2(.55,.36))-1.)*av);' },
    glacon: { haut: '#b4f4ff', bas: '#3b97f7', base: '#7fdcff', bras: '#4dbdf0', main: '#4dbdf0', pied: '#2b8fd0', vis: [-.16, .32, 1, .16], sourcil: '#1f6fa8',
      corps: 'd=boite(q-vec3(0.,-.18,0.),vec3(.9,.74,.8),.3);',
      plus: 'float b=max(ell(q-vec3(0.,.5,0.),vec3(1.,.8,.92)),.5-q.y);P(b,mix(vec3(.9,.05,.1),vec3(.62,.0,.06),step(.5,fract(q.x*4.5+.25))));P(boite(q-vec3(0.,.48,0.),vec3(1.02,.15,.95),.15),vec3(1.));P(length(q-vec3(0.,1.38,0.))-.23,vec3(1.));',
      motif: 'float l=min(boite2(q.xy-vec2(-.66,-.25),vec2(.045,.24)),boite2(q.xy-vec2(-.66,-.66),vec2(.045,.05)));c=mix(c,vec3(1.),bord(l-.03)*av);c=mix(c,vec3(.32,.72,.95),bord(q.y+.72));' },
    roi: { haut: '#ffd83f', bas: '#ff8414', base: '#ffb319', bras: '#ffb319', main: '#ffb319', pied: '#e8860c', vis: [.1, .3, .95, .24], sourcil: '#7a2c0a',
      corps: 'd=ell(q-vec3(0.,-.1,.04),vec3(.94,.88,.88));',
      plus: 'float an=atan(q.x,q.y-.12),r=length(q.xy-vec2(0.,.12));float cr=length(vec2(r-.93,q.z*1.15))-.27-.06*cos(an*11.);P(cr*.8,vec3(.42,.055,.02));P(ell(vec3(abs(q.x)-.15,q.y+.24,q.z-.82),vec3(.23,.18,.17)),vec3(1.,.83,.5));P(ell(q-vec3(0.,-.1,.98),vec3(.13,.085,.08)),vec3(.25,.05,.02));float a5=atan(q.x,q.z),w=length(q.xz)-.4-.2*(q.y-1.1);P(max(abs(w)-.035,max(1.02-q.y,q.y-1.32-.2*cos(a5*5.)))*.6-.025,vec3(1.,.72,.02));P(length(q-vec3(0.,1.24,.45))-.09,vec3(.85,.0,.12));P(cap(q,vec3(.3,-.6,-.8),vec3(.95,-.2,-1.1),.08),vec3(1.,.45,.01));P(length(q-vec3(1.,-.1,-1.12))-.2,vec3(.42,.055,.02));',
      motif: 'c=mix(c,vec3(1.,.8,.42),bord(length((q.xy-vec2(0.,-.66))/vec2(.5,.34))-1.)*av);' }
  };
  const rvb = h => { const n = parseInt(h.slice(1), 16); return 'vec3(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.pow(v / 255, 2.2).toFixed(4)).join(',') + ')' }, nb = v => { const s = String(v); return /\./.test(s) ? s : s + '.' };
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = k => `precision highp float;varying vec2 v;
uniform vec4 cadre;uniform vec3 C;uniform mat3 R;uniform vec3 E;uniform vec3 M[8];uniform vec4 oeil;uniform vec3 plie;uniform vec3 bou;uniform float px;uniform vec3 t1;uniform vec3 t2;uniform vec3 t3;uniform float teinte;
float su(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-4),0.,1.))-r;}
float boudin(vec3 p,vec3 a,vec3 b,float r,float R){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/max(dot(d,d),1e-4),0.,1.);return length(q-d*h)-mix(r,R,h);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float boite(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float boite2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float bord(float d){float s=px*1.6;return 1.-smoothstep(-s,s,d);}
/* la couleur principale est un dégradé (clair en haut à gauche, profond en bas à droite) ; une autre tenue change ce dégradé (t1 → t3) et les accents (t2) */
vec3 teint(vec3 c,vec3 p,float piece){vec3 b=${rvb(k.base)};float M=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b)),B=max(b.r,max(b.g,b.b)),sb=(B-min(b.r,min(b.g,b.b)))/B;
 float loin=smoothstep(mix(.3,.1,piece),mix(.55,.25,piece),length(c/(M+.02)-b/(B+.02))),vif=smoothstep(.04,.2,(M-m)/(M+.001)),blanc=sb<.3?0.:1.-vif;
 vec2 g=(p.xy-C.xy)*vec2(.34,-.42);float t=smoothstep(-.62,.62,g.x+g.y);
 vec3 pr=(teinte>.5?mix(t1,t3,t):mix(${rvb(k.haut)},${rvb(k.bas)},t))*mix(.55,1.,clamp(M/B,0.,1.));
 if(teinte>.5)c=mix(c,t2*clamp(M*1.3,.16,1.),loin*vif);return mix(c,pr,(1.-loin)*(1.-blanc));}
vec3 loc(vec3 p){vec3 q=((p-C)*R)/E;float h=max(q.y-.6,0.);q.xz-=plie.xy*h*h*1.1;return q;}
float corps(vec3 q){float d;${k.corps}return d;}
void pose(inout float d,float x,inout vec3 c,vec3 k){if(x<d){d=x;c=k;}}
#define P(x,k) pose(d,x,c,k)
float plus(vec3 q,float cb,inout vec3 c){float d=9.;vec3 pl=plie;${k.plus || ''}return d;}
/* bras, mains, jambes, pieds */
float membres(vec3 p,inout vec3 c){float d=9.,b=min(boudin(p,M[0],M[1],.18,.235),boudin(p,M[2],M[3],.18,.235)),j=min(boudin(p,M[4],M[5],.2,.235),boudin(p,M[6],M[7],.2,.235));P(b,${rvb(k.bras)});P(j,${rvb(k.bras)});
 P(min(length(p-M[1]),length(p-M[3]))-${nb(k.rm || .25)},${rvb(k.main)});P(min(ell(p-M[5]-vec3(0.,0.,.05),vec3(.27,.235,.31)),ell(p-M[7]-vec3(0.,0.,.05),vec3(.27,.235,.31))),${rvb(k.pied)});return d;}
float carte(vec3 p){vec3 q=loc(p),x;float e=min(E.x,min(E.y,E.z)),c=corps(q);return min(min(c,plus(q,c,x))*e,membres(p,x));}
void main(){vec3 o=vec3(cadre.xy+v*cadre.zw,4.),d=vec3(0.,0.,-1.);float t=0.,h=1.,m=9.;bool ok=false;
 for(int i=0;i<52;i++){h=carte(o+d*t);m=min(m,h);if(h<.004){ok=true;break;}t+=h*.88;if(t>7.)break;}
 if(!ok){float a=1.-smoothstep(.042-px,.042+px,m),om=(1.-smoothstep(0.,.34,m))*.2;vec3 k=vec3(1.,.965,.89);gl_FragColor=vec4(k*a+vec3(.02,.0,.05)*om*(1.-a),a+om*(1.-a));return;}
 vec3 p=o+d*t,n=vec3(0.);for(int i=0;i<4;i++){float fi=float(i);vec3 e=vec3(mod(floor((fi+3.)*.5),2.),mod(floor(fi*.5),2.),mod(fi,2.))*2.-1.;n+=e*carte(p+e*.006);}n=normalize(n);
 vec3 q=loc(p),c=${rvb(k.base)},cp=c,cm=c;float ec=min(E.x,min(E.y,E.z)),cq=corps(q),pq=plus(q,cq,cp),mq=membres(p,cm),av=step(.0,q.z);
 bool memb=mq<min(cq,pq)*ec;
 if(memb)c=teint(cm,p,0.);else{if(pq<cq)c=cp;else{${k.motif || ''}}
  c=teint(c,p,step(pq,cq));
  /* visage */
  if(q.z>.1&&q.y<.95){vec2 u=q.xy-vec2(oeil.x,oeil.y+${nb(k.vis[0])});float s=px*1.3/ec,T=${nb(k.vis[2])};vec2 a=vec2(abs(u.x)-${nb(k.vis[1])},u.y)/T;float ty=oeil.z,enc=0.;vec3 noir=${k.clair ? 'vec3(1.,.97,.86)' : 'vec3(.022,.01,.03)'};
   /* joues */ c=mix(c,vec3(1.,.2,.2),(1.-smoothstep(.35,1.,length(vec2(a.x-.21,a.y+.27)/vec2(.15,.1))))*${k.clair ? '.0' : '.42'});
   if(ty<.5){vec2 r=vec2(.14,.225*max(oeil.w,.07));float g=length(vec2(a.x,max(abs(a.y)-max(r.y-r.x,0.),0.))/vec2(r.x,min(r.x,r.y)))-1.;enc=1.-smoothstep(-s*7.,s*3.,g);
    c=mix(c,noir,enc);float cx=(u.x>0.?u.x-${nb(k.vis[1])}:u.x+${nb(k.vis[1])})/T;${k.clair ? 'float pu=(1.-smoothstep(.066-s,.066+s,length(vec2(cx-oeil.x*.35,a.y+.02))));c=mix(c,vec3(.03,.02,.07),pu*enc);' : 'c=mix(c,vec3(1.),(1.-smoothstep(.047-s,.047+s,length(vec2(cx+.035,a.y-.075))))*enc);'}}
   else if(ty<1.5){float g=abs(length(a-vec2(0.,-.07))-.165)-.05;c=mix(c,noir,(1.-smoothstep(-s,s,g))*smoothstep(-.06-s,-.06+s,a.y));}
   else if(ty<2.5){vec2 z=vec2(a.x,abs(a.y));float g=max(abs((z.x+.1)-z.y*1.3)*.61-.052,z.y-.15);c=mix(c,noir,1.-smoothstep(-s,s,g));}
   else{float g=abs(length(a-vec2(0.,.11))-.18)-.045;c=mix(c,noir,(1.-smoothstep(-s,s,g))*(1.-smoothstep(-s,s,a.y)));}
   vec2 b=vec2(u.x,u.y+${nb(k.bouche || .34)});
   if(bou.y<.08){float sg=bou.z>.5?-1.:1.;vec2 g=vec2(b.x,b.y*sg);float w=abs(length(g-vec2(0.,.07))-.11*bou.x)-.032;c=mix(c,noir,(1.-smoothstep(-s,s,w))*(1.-smoothstep(.05-s,.05+s,g.y)));}
   else{vec2 g=b+vec2(0.,bou.y*.07);float ov=length(g/vec2(.16*bou.x,.17*bou.y)),pl=bou.z>.5?0.:smoothstep(-s,s,g.y-.07*bou.y);vec3 in1=mix(vec3(.16,.0,.04),vec3(.95,.16,.2),1.-smoothstep(.0,.04,length(g+vec2(0.,.15*bou.y))-.09*bou.x));c=mix(c,in1,(1.-smoothstep(1.-s*6.,1.+s*4.,ov))*(1.-pl));}
  }}
 /* lumière de vitrine : aplat franc, ombre douce, petit reflet mat */
 vec3 L=normalize(vec3(-.42,.78,.62));float w=clamp(dot(n,L)*.5+.5,0.,1.),occ=clamp(.4+.6*carte(p+n*.2)/.2,0.,1.);
 vec3 om=c*vec3(.7,.56,.68)+vec3(.006,.0,.012);c=mix(om,c*1.06,smoothstep(.2,.68,w)*mix(.55,1.,occ));
 c+=vec3(1.,.96,.9)*(pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),26.)*.13+pow(1.-clamp(n.z,0.,1.),3.)*max(n.y,0.)*.3);
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
  const REPOS = { cx: 50, cy: 59, r: 0, yaw: 0, pit: 0, sx: 1, sy: 1, hlx: 13, hly: 79, hlz: 6, hrx: 87, hry: 79, hrz: 6, flx: 38, fly: 97, flz: 3, frx: 62, fry: 97, frz: 3, lx: 0, ly: 0, px: 0, pz: 0 };
  const TY = { '': 0, oh: 0, joie: 1, effort: 2, dodo: 3, mal: 2, triste: 0 };
  /* bouche : largeur, ouverture (0 = trait), 1 si elle tombe */
  const BO = { '': [1.3, 0, 0], oh: [.62, .8, 1], joie: [1.25, 1.05, 0], effort: [.9, 0, 1], dodo: [.45, .35, 1], mal: [1, .55, 1], triste: [1, 0, 1] };
  const BRAS = .95, JAMBE = .8;
  /* les autres couleurs : a → c = dégradé principal, b = accents */
  const TEINTES = [{}, { a: [.3, .95, .5], c: [.0, .4, .42], b: [1, .7, .02] }, { a: [1, .2, .1], c: [.62, .0, .09], b: [1, .6, .02] }, { a: [.72, .3, 1], c: [.12, .09, .82], b: [.08, .72, 1] }];
  /* un atelier = un canvas + un programme par peau */
  function atelier(cv, garde) {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!garde, powerPreference: 'low-power' }); if (!gl) return null;
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const progs = {}; let A = null, teinte = 0, derniers = null;
    const fait = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h }, par = gl.getExtension('KHR_parallel_shader_compile');
    const lance = id => { if (progs[id]) return progs[id]; const p = gl.createProgram(), f = fait(gl.FRAGMENT_SHADER, FS(PEAUX[id] || PEAUX.braise)); gl.attachShader(p, fait(gl.VERTEX_SHADER, VS)); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return progs[id] = { p, f, u: null } };
    return {
      gl,
      /* compile sans bloquer la page, puis appelle « ok » */
      prepare(id, ok) { const g = lance(id), t0 = performance.now(), voit = () => { if (!par || g.u || gl.getProgramParameter(g.p, par.COMPLETION_STATUS_KHR) || performance.now() - t0 > 15000) ok(id); else setTimeout(voit, 60) }; setTimeout(voit, 0) },
      peau(id) { const g = lance(id); if (!g.u) { if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) { console.error('mascotte ' + id, gl.getShaderInfoLog(g.f)); return false } g.u = {}; for (const n of ['cadre', 'C', 'R', 'E', 'M', 'oeil', 'plie', 'bou', 'px', 't1', 't2', 't3', 'teinte']) g.u[n] = gl.getUniformLocation(g.p, n) }
        A = g; gl.useProgram(g.p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return true },
      /* cadre : [x gauche, y haut, côté] en unités de boîte */
      dessine(q, humeur, cil, cadre, bou) { if (!A) return; const u = A.u, U = 1 / 30, W = (x, y, z) => [(x - 50) * U, (104 - y) * U, z * U], rd = Math.PI / 180;
        const a = -q.r * rd, y = q.yaw * rd, x = q.pit * rd, ca = Math.cos(a), sa = Math.sin(a), cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x);
        /* R = Rz(a)·Ry(y)·Rx(x), rangée par colonnes */
        const m = [ca * cy, sa * cy, -sy, ca * sy * sx - sa * cx, sa * sy * sx + ca * cx, cy * sx, ca * sy * cx + sa * sx, sa * sy * cx - ca * sx, cy * cx];
        const c = W(q.cx, q.cy, 0), e = [q.sx, q.sy, q.sx], pt = (i, j, k) => { i *= e[0]; j *= e[1]; k *= e[2]; return [c[0] + m[0] * i + m[3] * j + m[6] * k, c[1] + m[1] * i + m[4] * j + m[7] * k, m[2] * i + m[5] * j + m[8] * k] };
        /* membres de longueur fixe : l'épaule et la hanche glissent sur le corps, la main ou le pied ne s'éloigne jamais plus que la longueur du bras ou de la jambe */
        const loc = p => { const d = [p[0] - c[0], p[1] - c[1], p[2]]; return [0, 1, 2].map(n => (m[n * 3] * d[0] + m[n * 3 + 1] * d[1] + m[n * 3 + 2] * d[2]) / e[n]) }, bor = (v, i, j) => Math.max(i, Math.min(j, v));
        const membre = (cote, p, bras) => { const l = loc(p); let o; if (bras) { const h = bor((l[1] + .3) / 1.1, 0, 1); o = pt(cote * (.82 - .1 * h), -.2 + .5 * h, .4 * bor(l[2], -1, 1)) } else o = pt(cote * .4, -.66, .5 * bor(l[2] / .9, -1, 1));
          const d = p.map((v, n) => v - o[n]), t = Math.hypot(...d), max = bras ? BRAS : JAMBE; return t > max ? [...o, ...d.map((v, n) => o[n] + v * max / t)] : [...o, ...p] };
        const M = [...membre(-1, W(q.hlx, q.hly, q.hlz), 1), ...membre(1, W(q.hrx, q.hry, q.hrz), 1), ...membre(-1, W(q.flx, q.fly, q.flz)), ...membre(1, W(q.frx, q.fry, q.frz))]; derniers = M;
        gl.viewport(0, 0, cv.width, cv.height); const d = cadre[2] / 2 * U, o = W(cadre[0] + cadre[2] / 2, cadre[1] + cadre[2] / 2, 0);
        gl.uniform4f(u.cadre, o[0], o[1], d, d); gl.uniform1f(u.px, 2 * d / cv.width); gl.uniform3fv(u.C, c); gl.uniformMatrix3fv(u.R, false, m); gl.uniform3fv(u.E, e); gl.uniform3fv(u.M, M);
        gl.uniform4f(u.oeil, q.lx, q.ly, TY[humeur] || 0, humeur === 'oh' ? 1.15 : cil); gl.uniform3f(u.plie, q.px, q.pz, q.pz); gl.uniform3fv(u.bou, bou || BO[humeur] || BO['']); const T = TEINTES[teinte] || TEINTES[0]; gl.uniform1f(u.teinte, T.a ? 1 : 0); gl.uniform3fv(u.t1, T.a || [0, 0, 0]); gl.uniform3fv(u.t2, T.b || [0, 0, 0]); gl.uniform3fv(u.t3, T.c || [0, 0, 0]); gl.drawArrays(gl.TRIANGLES, 0, 3) },
      colore(t) { teinte = t || 0 },
      membres: () => derniers && [0, 6, 12, 18].map(i => Math.hypot(derniers[i] - derniers[i + 3], derniers[i + 1] - derniers[i + 4], derniers[i + 2] - derniers[i + 5]))
    };
  }
  window.M3D = { PEAUX, REPOS, BRAS, JAMBE, atelier };
})();
