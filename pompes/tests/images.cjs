/* Dessine les images fixes des huit mascottes (dossier persos/) avec le même code que la mascotte 3D du site.
   node images.cjs [perso…] [icones] : sans rien, tout ; on peut en lancer plusieurs en même temps. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const Q=process.argv.slice(2),TOUS=['braise','pepin','bloc','patate','nuage','bulle','glacon','roi'],L=Q.length?TOUS.filter(x=>Q.includes(x)):TOUS;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
await p.addScriptTag({path:R+'/mascotte3d.js'});fs.mkdirSync(R+'/persos',{recursive:true});let o=0;
for(const id of L)for(const h of ['','joie','effort','dos'])for(const t of [0,1,2,3]){
 const u=await p.evaluate(([id,h,t])=>{const POSE={bulle:{hlx:12,hly:25,hrx:89,hry:21},nuage:{cy:58}};const g=document.createElement('canvas');g.width=g.height=840;const a=M3D.atelier(g,1);a.peau(id);a.colore(t);const q=h==='dos'?Object.assign({},M3D.REPOS,{yaw:188,cy:58,hlx:9,hly:40,hlz:-22,hrx:91,hry:40,hrz:-22}):Object.assign({},M3D.REPOS,h==='joie'?{yaw:12,r:-4,cy:55,hlx:4,hly:32,hrx:97,hry:28,...POSE[id]}:h==='effort'?{yaw:16,cy:63,sx:1.04,sy:.96,hlx:20,hly:62,hlz:26,hrx:84,hry:62,hrz:20}:{yaw:16});
  a.dessine(q,h==='dos'?'':h,1,[-5,0,110]);const c=document.createElement('canvas');c.width=c.height=280;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(g,0,0,280,280);return c.toDataURL('image/webp',.88)},[id,h,t]);
 const d=Buffer.from(u.split(',')[1],'base64');o+=d.length;fs.writeFileSync(R+'/persos/'+id+(h?'-'+h:'')+(t?'-c'+t:'')+'.webp',d)}
/* icônes de l'appli : Braise dans la cour (mur bleu, rond peint, sol corail) */
if(!Q.length||Q.includes('icones'))for(const [n,t,m] of [['icone-180',180,.84],['icone-192',192,.84],['icone-512',512,.84],['icone-512-masque',512,.66]]){
 const u=await p.evaluate(([t,m])=>{const g=document.createElement('canvas');g.width=g.height=1100;const a=M3D.atelier(g,1);a.peau('braise');a.dessine(Object.assign({},M3D.REPOS,{yaw:12,r:-4,cy:55,hlx:4,hly:32,hrx:97,hry:28}),'joie',1,[-5,0,110]);const c=document.createElement('canvas');c.width=c.height=t;const x=c.getContext('2d'),h=t*.7;
  x.fillStyle='#3E7BF2';x.fillRect(0,0,t,t);x.fillStyle='#6CA0FF';x.beginPath();x.arc(t/2,h*.86,t*.42,0,7);x.fill();x.fillStyle='#FF7A59';x.fillRect(0,h,t,t);x.fillStyle='#2B1660';x.fillRect(0,h-t*.012,t,t*.024);
  x.fillStyle='rgba(43,22,96,.32)';x.beginPath();x.ellipse(t/2,t/2+t*m*.415,t*m*.25,t*m*.045,0,0,7);x.fill();x.imageSmoothingQuality='high';x.drawImage(g,t*(1-m)/2,t*(1-m)/2,t*m,t*m);return c.toDataURL('image/png')},[t,m]);
 fs.writeFileSync(R+'/'+n+'.png',Buffer.from(u.split(',')[1],'base64'))}
/* l'image des liens partagés (WhatsApp, Messages…) : la cour, 1200 × 630. Il faut le serveur des tests sur 8131. */
if(!Q.length||Q.includes('partage')){const q=await b.newPage({viewport:{width:1200,height:630}});await q.goto('http://localhost:8131/pompes/?lumiere=jour');await q.waitForTimeout(900);
 await q.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:99;background:#3E7BF2;overflow:hidden;font-family:Rubik';
  const craie=(n,x,y,l,r,o=.75)=>'<img src="decor/'+n+'.webp" style="position:absolute;left:'+x+'px;top:'+y+'px;width:'+l+'px;transform:rotate('+r+'deg);opacity:'+o+'">',perso=(id,h,t,x,y,l,s='')=>'<img src="'+persoImg(id,h,t)+'" style="position:absolute;left:'+x+'px;top:'+y+'px;width:'+l+'px;'+s+'">';
  v.innerHTML='<div style="position:absolute;left:500px;top:20px;width:720px;height:720px;background:#5C95FF;-webkit-mask:url(decor/rond.webp) center/contain no-repeat;mask:url(decor/rond.webp) center/contain no-repeat"></div>'+craie('soleil',30,20,120,-8)+craie('etoile',470,40,62,12)+craie('coeur',1112,60,60,8)+craie('fusee',1060,190,84,14)
   +'<div style="position:absolute;left:0;right:0;bottom:0;height:132px;background:#FF7A59;border-top:6px solid #2B1660"></div>'
   +'<div style="position:absolute;left:52px;top:138px;font:400 152px/.86 Bagel;color:#FFF9EA;text-shadow:5px 8px 0 #2B1660;transform:rotate(-3deg)">Défi<br>Pompes</div>'
   +'<div style="position:absolute;left:54px;top:442px;font:700 33px/1.25 Rubik;color:#2B1660;background:#FFF9EA;border:5px solid #2B1660;border-radius:26px 30px 25px 31px;padding:18px 28px 20px;box-shadow:4px 9px 0 #2B1660">Une pompe, une bille.<br>On remplit le bocal ensemble ?</div>'
   +'<canvas id="pB" width="776" height="960" style="position:absolute;left:676px;top:112px;width:388px;height:480px"></canvas>'+perso('nuage','joie',0,782,2,178)+perso('braise','joie',0,560,352,250)+perso('glacon','joie',0,948,348,250);
  document.body.appendChild(v);const g=document.getElementById('pB').getContext('2d');g.scale(2,2);peintBocal(g,388/236,2,{o:250,n:190,gens:[{bille:'coccinelle',n:60},{bille:'lagon',n:54},{bille:'abeille',n:42},{bille:'grenouille',n:34}]})});
 await q.waitForTimeout(700);await q.screenshot({path:R+'/partage.jpg',type:'jpeg',quality:86});console.log('partage.jpg',Math.round(fs.statSync(R+'/partage.jpg').size/1024),'Ko')}
console.log(L.length*16,'images,',Math.round(o/1024),'Ko');await b.close()})();
