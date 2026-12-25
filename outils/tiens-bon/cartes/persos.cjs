/* Dessine les six persos en grand (960 px), toutes couleurs et humeurs, avec le moteur de pompes/ : ce sont les modèles des cartes et des paquets.
   ATELIER=/tmp/cartes node persos.cjs [perso…] : sans rien, tous. Il faut le site servi sur 8131 depuis la racine du dépôt (python3 -m http.server 8131).
   Un fichier par créature, par couleur et par humeur (PELAGES, dans persos.js). */
const {chromium}=require('/opt/node-tools/node_modules/playwright-core'),fs=require('fs'),path=require('path');const S=(process.env.ATELIER||'/tmp/cartes').replace(/\/$/,'')+'/persos/';fs.mkdirSync(S,{recursive:true});
const Q=process.argv.slice(2),TOUS=['panda','tortue','fennec','mouton','chat','cerbere'],L=Q.length?TOUS.filter(x=>Q.includes(x)):TOUS;
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:8131/pompes/mentions-legales.html');await p.addScriptTag({url:'persos.js'});await p.addScriptTag({url:'pantin.js'});await p.addScriptTag({url:'peints.js'});await p.addScriptTag({url:'betes.js'});await p.addScriptTag({url:'peint.js'});let o=0,n=0;
await p.evaluate(()=>{const R=PANTIN.REPOS;window.POSE={'':{},joie:{r:-4,cy:57,hlx:4,hly:32,hrx:97,hry:28},effort:{r:5,cy:62,sx:1.04,sy:.96,hlx:20,hly:62,hrx:84,hry:62},compte:{r:3,cy:60,hlx:34,hly:26,hrx:68,hry:26}};
 window.peint=(nom,h,co)=>{const g=document.createElement('canvas');g.width=g.height=1600;const a=PANTIN.atelier(g,1);return new Promise(ok=>a.prepare(nom,()=>{a.colore(teintDe(nom.replace(/-\d$/,''),co||0));a.peau(nom);a.dessine(Object.assign({},R,POSE[h]),h,1,[-50,-50,200],{pose:1});const c=document.createElement('canvas');c.width=c.height=1600;c.getContext('2d').drawImage(g,0,0);a.gl.getExtension('WEBGL_lose_context')?.loseContext();ok(c)}))};
 window.boite=c=>{const d=c.getContext('2d').getImageData(0,0,1600,1600).data;let x0=1600,y0=1600,x1=0,y1=0;for(let y=0;y<1600;y+=2)for(let x=0;x<1600;x+=2)if(d[(y*1600+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return [x0,y0,x1,y1]}});
for(const id of L)for(const co of [0,1,2,3]){
 const u=await p.evaluate(async([id,co])=>{const T=960,nom=id+'-1',H=['','joie','effort','compte'],c={};for(const h of H)c[h]=await peint(nom,h,co);const A=boite(c['']),B=boite(c.joie),h=Math.max(A[3]-A[1],B[3]-B[1]),l=Math.max(A[2]-A[0],B[2]-B[0]),k=Math.min((T-6)/h,(T-4)/l),r={};
  for(const q of H){const b=boite(c[q]),x=(b[0]+b[2])/2,v=document.createElement('canvas');v.width=v.height=T;const g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c[q],T/2-x*k,T-3-b[3]*k,1600*k,1600*k);r[q]=v.toDataURL('image/png')}return r},[id,co]);
 for(const h in u){const d=Buffer.from(u[h].split(',')[1],'base64');o+=d.length;n++;fs.writeFileSync(S+id+(co?'-c'+co:'')+(h?'-'+h:'')+'.png',d)}}
console.log(Q.join(' '),n,'images');await b.close()})();
