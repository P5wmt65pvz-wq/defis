/* Le relief des cartes : une seule toile WebGL, posée sur la carte qu'on regarde. Elle lit l'image et sa hauteur (cartes/r-<n>.webp, fabriquées par outils/tiens-bon/cartes/relief.py)
   et refait la lumière, l'ombre et la profondeur selon l'inclinaison. Sans WebGL, l'image simple reste dessous. */
const RELIEF = (() => {
  const TYPE = { gravure: 0, affiche: 1, neon: 2, vitrail: 3, toile: 4, or: 5 };
  const FS = `precision highp float;varying vec2 v;uniform sampler2D C,R,G;uniform vec2 inc;uniform float t,ty,ani,dpx;
float ht(vec2 p){p=clamp(p,.004,.996);return texture2D(R,vec2(p.x*.5,p.y)).r;}
float mk(vec2 p){p=clamp(p,.004,.996);return texture2D(R,vec2(p.x*.5+.5,p.y)).r;}
float al(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(al(i),al(i+vec2(1,0)),f.x),mix(al(i+vec2(0,1)),al(i+vec2(1,1)),f.x),f.y);}
vec3 arc(float x){return .5+.5*cos(6.28318*(x+vec3(0.,.33,.67)));}
bool est(float k){return abs(ty-k)<.5;}
void main(){
  /* profondeur : on descend le long du regard jusqu'à la surface */
  float pr=est(0.)?.060:est(1.)?.085:est(2.)?.085:est(3.)?.040:est(4.)?.070:.050;vec2 vu=inc*vec2(-pr,pr*.714);
  vec2 p=v;float z=1.,h0=0.;const float N=22.;for(float i=0.;i<N;i++){vec2 q=v+vu*(z-.3);float h=ht(q);p=q;h0=h;if(h>=z)break;z-=1./N;}
  {float z1=z+1./N;for(int i=0;i<4;i++){float m=(z+z1)*.5;vec2 q=v+vu*(m-.3);if(ht(q)>=m)z=m;else z1=m;p=q;}h0=ht(p);}
  vec3 c=texture2D(C,p).rgb;float m=mk(p),Y=dot(c,vec3(.3,.59,.11));
  /* la pente : la hauteur, plus un grain propre à chaque matière */
  vec2 e=vec2(1./300.,1./420.);vec2 g=vec2(ht(p+vec2(e.x,0.))-ht(p-vec2(e.x,0.)),ht(p+vec2(0.,e.y))-ht(p-vec2(0.,e.y)));
  vec2 f=vec2(1./600.,1./840.);vec3 l3=vec3(.3,.59,.11);vec2 d=vec2(dot(texture2D(C,p+vec2(f.x,0.)).rgb-texture2D(C,p-vec2(f.x,0.)).rgb,l3),dot(texture2D(C,p+vec2(0.,f.y)).rgb-texture2D(C,p-vec2(0.,f.y)).rgb,l3));
  vec2 u=p*vec2(300.,420.);float gr=est(0.)?.16:est(1.)?.07:est(2.)?.10:est(4.)?.05:.03;vec2 pg=vec2(br(u*.9+1.)-br(u*.9+vec2(1.6,0.)),br(u*.9+1.)-br(u*.9+vec2(0.,1.6)))*gr;
  float kd=est(0.)?.30:est(1.)?.05:est(2.)?.0:est(3.)?.0:est(4.)?.42:.30;vec3 n=normalize(vec3(-g*6.5-d*kd+pg,1.));
  if(est(3.)){float a=m*41.;n=normalize(n+vec3(sin(a),cos(a*1.31+.6),0.)*.24);}
  /* la lampe : en haut à gauche, elle glisse quand on penche la carte */
  vec3 L=normalize(vec3(-.42-inc.x*.95,-.62+inc.y*.95,.92)),V=normalize(vec3(-inc.x*.45,inc.y*.45,1.)),H=normalize(L+V);
  float dif=max(dot(n,L),0.),plat=max(L.z,.2),sp=max(dot(n,H),0.);
  /* l'ombre portée du relief */
  float om=0.;for(float i=1.;i<9.;i++){vec2 q=p+L.xy*i*.0062;float hh=ht(q)-h0-i*.045;om=max(om,hh*(1.-i/11.));}om=clamp(om*3.2,0.,1.);
  vec3 o;float bande=dot(v-.5,vec2(.8,.55))+inc.x*.55-inc.y*.35,ray=exp(-pow(bande*3.4,2.));
  if(est(0.)){o=c*(.46+.62*dif/plat)*(1.-.45*om)+vec3(.9,.92,1.)*pow(sp,34.)*(.05+Y*.42)+vec3(.55,.6,.75)*pow(sp,9.)*.035;}
  else if(est(1.)){float bd=smoothstep(.02,.12,length(g));o=c*(.42+.60*dif/plat)*(1.-.55*om)+pow(sp,46.)*.34*vec3(1.);float lis=smoothstep(.42,.52,h0);o+=arc(dot(n.xy,vec2(1.2,.8))+bande*1.3)*lis*bd*.20*ray+ray*lis*.09;}
  else if(est(2.)){ /* deux plans : les tubes devant, le mur derrière, et leur lueur dessus */
    vec2 av=v+vu*.42,ar=v-vu*.22;vec3 ct=texture2D(C,av).rgb;float tb=smoothstep(.26,.50,ht(av)),cl=1.-ani*.10*step(.93,br(vec2(t*9.,2.)))*step(.5,br(vec2(t*1.3,7.)));
    /* la lueur vient d'une copie floue de l'image : aucun trait fantôme, même très penché */
    vec3 gl2=texture2D(G,ar).rgb,hal=max(gl2-.04,0.)*.72,loin=vec3(.04,.04,.055)+gl2*.22;
    vec3 cm=texture2D(C,ar).rgb;float lu=max(cm.r,max(cm.g,cm.b)),vt=max(smoothstep(.08,.24,ht(ar)),smoothstep(.16,.34,lu));cm=mix(cm,loin,vt);vec2 gm=vec2(ht(ar+vec2(e.x,0.))-ht(ar-vec2(e.x,0.)),ht(ar+vec2(0.,e.y))-ht(ar-vec2(0.,e.y)))*(1.-vt);vec3 nm=normalize(vec3(-gm*7.+pg,1.));
    vec3 mur=cm*(.35+.85*max(dot(nm,L),0.)/plat)+hal*(.40+.7*max(dot(nm,L),0.));float od=smoothstep(.24,.46,ht(av+vec2(.010,.012)));mur*=1.-.42*od*(1.-tb);
    vec3 nt=normalize(vec3(-vec2(ht(av+vec2(e.x,0.))-ht(av-vec2(e.x,0.)),ht(av+vec2(0.,e.y))-ht(av-vec2(0.,e.y)))*3.,1.));float st=pow(max(dot(nt,H),0.),26.);
    o=mix(mur,ct*1.06+st*.55,tb)*cl;o+=arc(bande*1.6+p.y*.4)*ray*.10*(1.-tb)+pow(max(dot(nm,H),0.),40.)*.10*(1.-tb);}
  else if(est(3.)){float pb=1.-smoothstep(.07,.19,Y);float fac=pow(max(dot(n,normalize(vec3(L.xy*.9,1.))),0.),14.);o=c*(.50+1.05*fac)*(1.-.35*om);vec3 ir=arc(m*3.+dot(n.xy,vec2(2.2,1.6))+bande*1.1);o+=ir*fac*fac*(1.-pb)*(.10+.42*Y);o=mix(o,vec3(.09,.10,.12)*(.4+dif)+pow(sp,30.)*vec3(.16,.18,.21),pb*.8);
    /* le soleil passe au travers */float an=atan(p.x-.5-inc.x*.25,p.y+.12);o+=c*pow(.5+.5*sin(an*19.+inc.x*3.),4.)*.40*(1.-p.y*.7)*(1.-pb);
    vec2 s=p*vec2(26.,36.),si=floor(s);float a=al(si);vec2 sf=fract(s)-.5-(vec2(al(si+3.),al(si+9.))-.5)*.6;float ec=step(.86,a)*pow(max(0.,sin(a*60.+inc.x*9.+inc.y*7.+t*ani*1.2)),18.);o+=ec*(smoothstep(.30,0.,length(sf))*.55+smoothstep(.045,0.,min(abs(sf.x),abs(sf.y)))*smoothstep(.45,0.,length(sf))*.8)*(1.-pb);}
  else if(est(4.)){vec2 b=min(p,1.-p)*vec2(720.,1008.);float cad=step(min(b.x,b.y),46.);vec3 to=c*(.50+.58*dif/plat)*(1.-.60*om)+vec3(1.,.96,.88)*(pow(sp,30.)*.42+pow(sp,120.)*.35)+ray*.06;vec3 dor=c*(.35+.85*dif/plat)+vec3(1.,.80,.42)*(pow(sp,10.)*.38+pow(sp,60.)*.9);o=mix(to,dor,cad);}
  else{vec3 rf=reflect(-V,n);float en=.5+.5*sin(rf.y*3.6+rf.x*2.6-1.+inc.x*2.2-inc.y*1.6);vec3 dor=c*(.38+.55*dif/plat+.55*en)*(1.-.45*om)+vec3(1.,.86,.52)*(pow(sp,14.)*.45+pow(sp,90.)*1.1)+arc(dot(rf.xy,vec2(1.4,1.))+bande)*ray*.20;vec3 ve=c*(.7+.5*dif/plat)+arc(bande*1.4+p.y*.5)*ray*.05;o=mix(ve,dor,m);
    vec2 s=p*vec2(22.,31.),si=floor(s);float a=al(si+5.);vec2 sf=fract(s)-.5-(vec2(al(si+3.),al(si+9.))-.5)*.6;float ec=step(.80,a)*pow(max(0.,sin(a*80.+inc.x*10.+inc.y*8.+t*ani*1.1)),20.);o+=vec3(1.,.93,.7)*ec*(smoothstep(.05,0.,min(abs(sf.x),abs(sf.y)))*smoothstep(.48,0.,length(sf))+smoothstep(.16,0.,length(sf)));}
  /* le biseau : un filet de lumière sur la tranche */
  vec2 q=abs(v-.5)*vec2(300.,420.)-vec2(150.,210.)+17.;float bo=length(max(q,0.))+min(max(q.x,q.y),0.)-17.;vec2 sn=sign(v-.5)*(q.x>q.y?vec2(1.,0.):vec2(0.,1.));float bi=smoothstep(-3.2,-.6,bo);o+=bi*(.10+.55*max(0.,dot(sn,L.xy)));
  float a=smoothstep(.4,-.6,bo);gl_FragColor=vec4(min(o,1.)*a,a);}`;
  let gl = null, cv = null, pg, U = {}, mort = false, tour = 0, T = {}; const textes = (id, s) => { const o = gl.createShader(id); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
  function monte() {
    if (gl || mort) return !mort; try {
      cv = document.createElement('canvas'); cv.className = 'relief'; cv.setAttribute('aria-hidden', 'true'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw 0;
      pg = gl.createProgram(); gl.attachShader(pg, textes(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pg, textes(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pg)); gl.useProgram(pg);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const n of ['C', 'R', 'G', 'inc', 't', 'ty', 'ani']) U[n] = gl.getUniformLocation(pg, n); gl.uniform1i(U.C, 0); gl.uniform1i(U.R, 1); gl.uniform1i(U.G, 2);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.remove(); mort = true })
    } catch (e) { mort = true; if (e && e.message) console.warn('relief', e.message) } return !mort }
  const pret = u => new Promise((ok, non) => { const i = new Image; i.onload = () => ok(i); i.onerror = non; i.src = u });
  function charge(k, im) { gl.activeTexture(gl.TEXTURE0 + k); const x = T[k] = T[k] || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [p, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, p, v) }
  /* la copie floue d'un néon : réduite de moitié en moitié, puis étalée (les filtres de canvas manquent dans Safari) */
  const floue = im => { const f = (src, w, h, n) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; for (let i = 0; i < n * n; i++) { g.globalAlpha = 1 / (i + 1); g.drawImage(src, (i % n) - (n - 1) / 2, (i / n | 0) - (n - 1) / 2, w, h) } return c }; let c = f(im, 300, 420, 1); c = f(c, 150, 210, 1); c = f(c, 75, 105, 5); return f(c, 75, 105, 5) };
  /* pose le relief sur la carte c3 ; rend le « dessine(x, y, temps) » à appeler quand elle bouge */
  async function pose(c3, carte) {
    const moi = ++tour; if (!monte()) return null; let I; try { I = await Promise.all([pret('cartes/' + carte.n + '.webp'), pret('cartes/r-' + carte.n + '.webp')]) } catch (e) { return null } if (moi !== tour || mort || !c3.isConnected) return null;
    charge(0, I[0]); charge(1, I[1]); charge(2, carte.t === 'neon' ? floue(I[0]) : I[1]); gl.uniform1f(U.ty, TYPE[carte.t]); gl.uniform1f(U.ani, CALME ? 0 : 1); let k = Math.min(devicePixelRatio || 1, 2), lent = 0, der = 0; const taille = () => { const w = Math.round((c3.clientWidth || 300) * k), h = Math.round(w * 1.4); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } gl.viewport(0, 0, w, h) }; taille();
    const dessine = (x, y, t) => { if (moi !== tour || mort || !cv.isConnected) return false; taille(); gl.uniform2f(U.inc, x, y); gl.uniform1f(U.t, (t || 0) % 600); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); /* appareil lent : moins de pixels, jamais moins de cartes */ const n = performance.now(); if (der && n - der > 40 && n - der < 400) { if (++lent > 12 && k > .8) { k *= .72; lent = 0 } } der = n; return true };
    const hote = c3.querySelector('.avant') || c3; hote.append(cv); dessine(0, 0, 0); c3.classList.add('vif'); return dessine }
  return { pose, actif: () => !!gl && !mort };
})();
