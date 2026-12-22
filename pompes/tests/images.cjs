/* Dessine les images fixes des huit mascottes (dossier persos/) avec le même code que la mascotte 3D du site.
   node images.cjs [perso…] [icones] : sans rien, tout ; on peut en lancer plusieurs en même temps. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const Q=process.argv.slice(2),TOUS=['braise','pepin','bloc','patate','nuage','bulle','glacon','roi'],L=Q.length?TOUS.filter(x=>Q.includes(x)):TOUS;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
await p.addScriptTag({path:R+'/mascotte3d.js'});fs.mkdirSync(R+'/persos',{recursive:true});let o=0;
for(const id of L)for(const h of ['','joie','effort'])for(const t of [0,1,2,3]){
 const u=await p.evaluate(([id,h,t])=>{const g=document.createElement('canvas');g.width=g.height=840;const a=M3D.atelier(g,1);a.peau(id);a.colore(t);const q=Object.assign({},M3D.REPOS,h==='joie'?{yaw:12,r:-4,cy:55,hlx:4,hly:32,hrx:97,hry:28}:h==='effort'?{yaw:16,cy:63,sx:1.04,sy:.96,hlx:20,hly:62,hlz:26,hrx:84,hry:62,hrz:20}:{yaw:16});
  a.dessine(q,h,1,[-5,0,110]);const c=document.createElement('canvas');c.width=c.height=280;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(g,0,0,280,280);return c.toDataURL('image/webp',.88)},[id,h,t]);
 const d=Buffer.from(u.split(',')[1],'base64');o+=d.length;fs.writeFileSync(R+'/persos/'+id+(h?'-'+h:'')+(t?'-c'+t:'')+'.webp',d)}
/* icônes de l'appli : Braise dans la cour (mur bleu, rond peint, sol corail) */
if(!Q.length||Q.includes('icones'))for(const [n,t,m] of [['icone-180',180,.84],['icone-192',192,.84],['icone-512',512,.84],['icone-512-masque',512,.66]]){
 const u=await p.evaluate(([t,m])=>{const g=document.createElement('canvas');g.width=g.height=1100;const a=M3D.atelier(g,1);a.peau('braise');a.dessine(Object.assign({},M3D.REPOS,{yaw:12,r:-4,cy:55,hlx:4,hly:32,hrx:97,hry:28}),'joie',1,[-5,0,110]);const c=document.createElement('canvas');c.width=c.height=t;const x=c.getContext('2d'),h=t*.7;
  x.fillStyle='#3E7BF2';x.fillRect(0,0,t,t);x.fillStyle='#6CA0FF';x.beginPath();x.arc(t/2,h*.86,t*.42,0,7);x.fill();x.fillStyle='#FF7A59';x.fillRect(0,h,t,t);x.fillStyle='#2B1660';x.fillRect(0,h-t*.012,t,t*.024);
  x.fillStyle='rgba(43,22,96,.32)';x.beginPath();x.ellipse(t/2,t/2+t*m*.415,t*m*.25,t*m*.045,0,0,7);x.fill();x.imageSmoothingQuality='high';x.drawImage(g,t*(1-m)/2,t*(1-m)/2,t*m,t*m);return c.toDataURL('image/png')},[t,m]);
 fs.writeFileSync(R+'/'+n+'.png',Buffer.from(u.split(',')[1],'base64'))}
console.log(L.length*12,'images,',Math.round(o/1024),'Ko');await b.close()})();
