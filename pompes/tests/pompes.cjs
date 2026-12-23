/* Le parcours principal à deux téléphones : arrivée, comptage, code à six chiffres, direct, caméra et vidéo, onglets, ordinateur.
   Servir la racine du dépôt sur 8131, puis PEER_LOCAL=1 node pompes.cjs */
const {contexte,aller}=require('./liaison.cjs');const {chromium}=require('playwright');const fs=require('fs');const OUT=__dirname+'/sorties/';fs.mkdirSync(OUT,{recursive:true});
let ok=0,ko=0;const vrai=(c,t)=>{c?ok++:ko++;console.log((c?'OK  ':'ÉCHEC ')+t)};
(async()=>{
 const b=await chromium.launch({proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}:undefined,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--disable-features=WebRtcHideLocalIpsWithMdns']});
 const mk=async(w,h)=>{const c=await contexte(b,{viewport:{width:w,height:h},permissions:['camera']});const p=await c.newPage();const errs=[];p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('pageerror',e=>errs.push('PAGE '+e.message));await p.goto('http://localhost:8131/pompes/');return {p,errs}};
 const ferme=p=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 const A=await mk(390,844),B=await mk(390,844);
 for(const [X,n] of [[A,'Adrien'],[B,'Lucas']]){vrai(await X.p.isVisible('#dBienvenue'),n+' : écran d’arrivée');await X.p.fill('#bNom',n);await X.p.click('#bGo');await X.p.click('#gPasser')}
 await A.p.waitForTimeout(300);await A.p.screenshot({path:OUT+'pp-accueil.png'});
 vrai(await A.p.textContent('#goCamT')==='Faire ma pompe','jour 1 : une seule pompe');
 // comptage synthétique : trois pompes, vues par les angles du coude
 const r=await A.p.evaluate(()=>{const P=window.__pompes;P.reset();const pt=(x,y)=>({x,y,visibility:.99});
   const pose=a=>{const L=Array.from({length:33},()=>pt(.5,.5));const sh=pt(.6,.5),hip=pt(.3,.55);const el=pt(.6+.12*Math.cos(Math.PI/2),.5+.12);
     // coude sous l'épaule, poignet placé pour former l'angle a
     const ang=a*Math.PI/180;const wr=pt(el.x+.12*Math.sin(ang),el.y-.12*Math.cos(ang));L[11]=sh;L[13]=el;L[15]=wr;L[23]=hip;L[12]=pt(.6,.5);L[12].visibility=.1;L[14]=pt(0,0);L[14].visibility=.1;L[16]=pt(0,0);L[16].visibility=.1;return L};
   const out=[];for(let k=0;k<3;k++){for(const a of [170,170,80,80,80,170,170,170])out.push(P.analyse(pose(a)).n)}return {fin:out.at(-1),ang:P.angle(pt(0,0),pt(1,0),pt(1,1))}});
 vrai(r.fin===3&&Math.round(r.ang)===90,'comptage : trois descentes, trois pompes');
 // un code à six chiffres, et les deux applis se retrouvent
 await A.p.click('#etatPote');await A.p.click('#voirCode');await A.p.click('#creerCode');await A.p.waitForFunction(()=>/Donne ce code/.test(document.getElementById('relierNote').textContent),null,{timeout:20000});
 const code=await A.p.textContent('#codeAff');vrai(/^\d{6}$/.test(code),'code à six chiffres');await B.p.click('#goRelier');await B.p.click('#voirCode');await B.p.fill('#codeIn',code);await B.p.click('#rejoindre');
 await B.p.waitForFunction(()=>document.getElementById('etatPote').classList.contains('on'),null,{timeout:30000});
 await A.p.waitForFunction(()=>/Lucas/.test((document.querySelector('#copains .copain:not(.libre)')||{}).textContent),null,{timeout:30000});vrai(true,'Lucas apparaît dans la cour d’Adrien');
 vrai(await A.p.locator('#rang li').count()===2,'cahier d’appel : deux élèves');
 // Lucas fait ses pompes au nez, Adrien le voit en direct
 await ferme(A.p);await ferme(B.p);await B.p.click('#goTouch');for(let i=0;i<3;i++)await B.p.click('#zone',{position:{x:100,y:300}});
 await A.p.waitForFunction(()=>{const c=document.querySelector('#copains .copain.direct');return c&&/3/.test(c.textContent)},null,{timeout:10000});vrai(true,'direct : Adrien voit Lucas pousser, 3');
 await A.p.screenshot({path:OUT+'pp-direct.png'});await B.p.screenshot({path:OUT+'pp-seance.png'});
 await B.p.click('#fin');await A.p.waitForFunction(()=>document.querySelector('#copains .copain.ok:not(.direct)')&&/^3 billes sur/.test($('billesN').textContent),null,{timeout:8000});await ferme(A.p);vrai(/Lucas a fait sa première pompe|Lucas a fini|Lucas : 3 pompes|Lucas en a rajouté|3 billes de plus, signées Lucas/.test((await A.p.textContent('#fil')).replace(/\u00a0/g,' ')),'les 3 billes tombent chez Adrien, et le cafteur le raconte');
 // la croix annule, et on peut se raviser
 await ferme(B.p);await B.p.click('#goTouch');for(let i=0;i<2;i++)await B.p.click('#zone',{position:{x:100,y:300}});await B.p.click('#stop');await B.p.waitForSelector('#toast.on button');vrai(await B.p.evaluate(()=>E.moi.jours[auj()])===3,'croix : la série est annulée');await B.p.click('#toast button');vrai(await B.p.evaluate(()=>E.moi.jours[auj()])===5,'« Garder » : elle revient');
 // caméra
 await ferme(A.p);await A.p.click('#goCam');await A.p.click('#muGo');await A.p.waitForFunction(()=>!/Chargement|Ouverture/.test(document.getElementById('conseil').textContent),null,{timeout:40000});await A.p.waitForTimeout(1200);for(let i=0;i<4;i++){await A.p.evaluate(()=>__pompes.plus());await A.p.waitForTimeout(450)}
 vrai(/On ne te voit pas|De profil|bras/.test(await A.p.textContent('#conseil')),'caméra : elle guide ('+(await A.p.textContent('#conseil'))+')');await A.p.screenshot({path:OUT+'pp-cam.png'});await A.p.click('#fin');await A.p.waitForTimeout(1500);vrai(await A.p.evaluate(()=>!document.querySelector('dialog[open]')&&!$('gain').hidden&&$('gain').textContent==='+4'),'le grand moment : +4 au-dessus du bocal, aucune fenêtre par-dessus');await A.p.waitForFunction(()=>document.querySelector('#dPerso[open],#dVideo[open]'),null,{timeout:15000});if(await A.p.evaluate(()=>$('dPerso').open)){vrai(true,'le perso gagné passe avant la vidéo ('+(await A.p.textContent('#pNom'))+')');await A.p.click('#dPerso [data-close]')}await A.p.waitForFunction(()=>document.getElementById('dVideo').open,null,{timeout:15000});await A.p.waitForTimeout(500);await A.p.screenshot({path:OUT+'pp-video.png'});
 const vb=await A.p.evaluate(async()=>{const r=await fetch(document.getElementById('vApercu').src);const b=await r.blob();const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return [b.type,btoa(s)]});
 fs.writeFileSync(OUT+'rec.'+(vb[0].includes('mp4')?'mp4':'webm'),Buffer.from(vb[1],'base64'));vrai(vb[1].length>3e4,'vidéo de la série : '+vb[0]+', '+Math.round(vb[1].length*.75/1024)+' Ko');await A.p.click('#dVideo [data-close]');
 vrai(await A.p.evaluate(()=>E.moi.jours[auj()])===4,'les 4 pompes filmées sont comptées');
 // les autres onglets, puis l'ordinateur
 await A.p.waitForTimeout(500);await ferme(A.p);await A.p.evaluate(()=>FILE.length=0);for(const v of ['jeux','progres','persos','reglages']){await aller(A.p,v);await A.p.waitForTimeout(500);await A.p.screenshot({path:OUT+'pp-'+v+'.png',fullPage:true});vrai(await A.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),v+' : rien ne dépasse')}
 await A.p.click('#goInstall');await A.p.waitForTimeout(300);vrai(await A.p.isVisible('#dInstall'),'installer l’appli : la marche à suivre');await A.p.screenshot({path:OUT+'pp-install.png'});
 const D=await mk(1280,800);await D.p.fill('#bNom','Test');await D.p.click('#bGo');await D.p.click('#gPasser');await D.p.waitForTimeout(600);await D.p.screenshot({path:OUT+'pp-bureau.png'});
 const errs=[...A.errs,...B.errs,...D.errs];console.log('ERREURS',errs.length?errs:'aucune');console.log(ok+' réussis, '+ko+' échecs');await b.close();process.exit(ko||errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
