/* Dessine les images fixes des créatures (dossier persos/) avec le même moteur que la créature vivante (pantin.js).
   node images.cjs [perso…] [icones] [partage] : sans rien, tout ; on peut en lancer plusieurs en même temps. Il faut le serveur des tests sur 8131.
   Un fichier par créature, par forme (1 à 3) et par humeur ; les couleurs sont un simple filtre (persos.js), sans fichier de plus. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const Q=process.argv.slice(2),TOUS=['braise','pepin','bloc','patate','nuage','bulle','glacon','roi'],L=Q.length?TOUS.filter(x=>Q.includes(x)):TOUS;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:8131/pompes/mentions-legales.html');await p.addScriptTag({url:'pantins.js'});await p.addScriptTag({url:'pantin.js'});let o=0,n=0;
await p.evaluate(()=>{const R=PANTIN.REPOS;window.POSE={'':{},joie:{r:-4,cy:57,hlx:4,hly:32,hrx:97,hry:28},effort:{r:5,cy:62,sx:1.04,sy:.96,hlx:20,hly:62,hrx:84,hry:62},compte:{r:3,cy:60,hlx:34,hly:26,hrx:68,hry:26}};
 window.peint=(nom,h)=>{const g=document.createElement('canvas');g.width=g.height=1600;const a=PANTIN.atelier(g,1);return new Promise(ok=>a.prepare(nom,()=>{a.peau(nom);a.dessine(Object.assign({},R,POSE[h]),h,1,[-50,-50,200],{pose:1});const c=document.createElement('canvas');c.width=c.height=1600;c.getContext('2d').drawImage(g,0,0);a.gl.getExtension('WEBGL_lose_context')?.loseContext();ok(c)}))};
 window.boite=c=>{const d=c.getContext('2d').getImageData(0,0,1600,1600).data;let x0=1600,y0=1600,x1=0,y1=0;for(let y=0;y<1600;y+=2)for(let x=0;x<1600;x+=2)if(d[(y*1600+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return [x0,y0,x1,y1]}});
for(const id of L)for(const st of [1,2,3]){
 const u=await p.evaluate(async([id,st])=>{const T=320,nom=id+'-'+st,H=['','joie','effort','compte'],c={};for(const h of H)c[h]=await peint(nom,h);const A=boite(c['']),B=boite(c.joie),h=Math.max(A[3]-A[1],B[3]-B[1]),l=Math.max(A[2]-A[0],B[2]-B[0]),k=Math.min((T-6)/h,(T-4)/l),r={};
  for(const q of H){const b=boite(c[q]),x=(b[0]+b[2])/2,v=document.createElement('canvas');v.width=v.height=T;const g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c[q],T/2-x*k,T-3-b[3]*k,1600*k,1600*k);r[q]=v.toDataURL('image/webp',.86)}return r},[id,st]);
 for(const h in u){const d=Buffer.from(u[h].split(',')[1],'base64');o+=d.length;n++;fs.writeFileSync(R+'/persos/'+id+(st>1?'-'+st:'')+(h?'-'+h:'')+'.webp',d)}}
/* icônes de l'appli : Braise dans la cour (mur bleu, rond peint, sol corail) */
if(!Q.length||Q.includes('icones'))for(const [n,t,m] of [['icone-180',180,.9],['icone-192',192,.9],['icone-512',512,.9],['icone-512-masque',512,.68]]){
 const u=await p.evaluate(async([t,m])=>{const g=await peint('braise-1','joie'),B=boite(g),c=document.createElement('canvas');c.width=c.height=t;const x=c.getContext('2d'),h=t*.72,k=t*m/(B[3]-B[1]);
  x.fillStyle='#3E7BF2';x.fillRect(0,0,t,t);x.fillStyle='#6CA0FF';x.beginPath();x.arc(t/2,h*.86,t*.42,0,7);x.fill();x.fillStyle='#FF7A59';x.fillRect(0,h,t,t);x.fillStyle='#2B1660';x.fillRect(0,h-t*.012,t,t*.024);
  const bas=t/2+t*m/2;x.fillStyle='rgba(43,22,96,.32)';x.beginPath();x.ellipse(t/2,bas-t*.012,t*m*.36,t*m*.05,0,0,7);x.fill();x.imageSmoothingQuality='high';x.drawImage(g,t/2-(B[0]+B[2])/2*k,bas-B[3]*k,1600*k,1600*k);return c.toDataURL('image/png')},[t,m]);
 fs.writeFileSync(R+'/'+n+'.png',Buffer.from(u.split(',')[1],'base64'))}
/* l'image des liens partagés (WhatsApp, Messages…) : la cour, 1200 × 630 */
if(!Q.length||Q.includes('partage')){const q=await b.newPage({viewport:{width:1200,height:630}});await q.goto('http://localhost:8131/pompes/?lumiere=jour');await q.waitForTimeout(900);
 await q.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:99;background:#3E7BF2;overflow:hidden;font-family:Rubik';
  const craie=(n,x,y,l,r,o=.75)=>'<img src="decor/'+n+'.webp" style="position:absolute;left:'+x+'px;top:'+y+'px;width:'+l+'px;transform:rotate('+r+'deg);opacity:'+o+'">',perso=(id,h,t,x,y,l,s='')=>'<img src="'+persoImg(id,h,t)+'" style="position:absolute;left:'+x+'px;top:'+y+'px;width:'+l+'px;'+s+'">';
  v.innerHTML='<div style="position:absolute;left:500px;top:20px;width:720px;height:720px;background:#5C95FF;-webkit-mask:url(decor/rond.webp) center/contain no-repeat;mask:url(decor/rond.webp) center/contain no-repeat"></div>'+craie('soleil',30,14,104,-8)+craie('etoile',470,30,62,12)+craie('coeur',1112,60,60,8)
   +'<div style="position:absolute;left:0;right:0;bottom:0;height:132px;background:#FF7A59;border-top:6px solid #2B1660"></div>'
   +'<div style="position:absolute;left:52px;top:112px;font:400 118px/.9 Bagel;color:#FFF9EA;text-shadow:5px 8px 0 #2B1660;transform:rotate(-3deg)">Défis<br>entre amis</div>'
   +'<div style="position:absolute;left:54px;top:398px;font:700 32px/1.25 Rubik;color:#2B1660;background:#FFF9EA;border:5px solid #2B1660;border-radius:26px 30px 25px 31px;padding:18px 28px 20px;box-shadow:4px 9px 0 #2B1660">On bouge ensemble,<br>et on sort ensemble.</div>'
   +'<canvas id="pB" width="776" height="960" style="position:absolute;left:706px;top:128px;width:372px;height:460px"></canvas>'+perso('nuage','joie',20,770,-2,206)+perso('braise','joie',0,560,342,262)+perso('bulle','joie',0,940,336,270);
  document.body.appendChild(v);const g=document.getElementById('pB').getContext('2d');g.scale(2,2);peintBocal(g,388/236,2,{o:250,n:190,gens:[{bille:'coccinelle',n:60},{bille:'lagon',n:54},{bille:'abeille',n:42},{bille:'grenouille',n:34}]})});
 await q.waitForTimeout(700);await q.screenshot({path:R+'/partage.jpg',type:'jpeg',quality:86});console.log('partage.jpg',Math.round(fs.statSync(R+'/partage.jpg').size/1024),'Ko')}
console.log(n,'images,',Math.round(o/1024),'Ko');await b.close()})();
