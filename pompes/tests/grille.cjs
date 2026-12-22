/* L'invitation par lien : l'invité l'ouvre quand il veut, on est reliés dès que les deux applis sont ouvertes, et on rencontre toute la bande.
   Servir la racine du dépôt sur 8131, puis PEER_LOCAL=1 PEER_PORT=9134 node grille.cjs */
const {contexte}=require('./liaison.cjs');const {chromium}=require('playwright');const fs=require('fs');const OUT=__dirname+'/sorties/';fs.mkdirSync(OUT,{recursive:true});
const URL_='http://localhost:8131/pompes/';let ok=0,ko=0;const vrai=(c,t)=>{c?ok++:ko++;console.log((c?'OK  ':'ÉCHEC ')+t)};
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']}),errs=[];
 const ctx=async(w=390,h=844)=>contexte(b,{viewport:{width:w,height:h},locale:'fr-FR',timezoneId:'Europe/Paris'});
 const page=async(c,nom,url=URL_)=>{const p=await c.newPage();p.on('pageerror',e=>errs.push(nom+' '+e.message));p.on('dialog',d=>d.accept());await p.goto(url);await p.waitForTimeout(700);return p};
 const entre=async(p,nom)=>{await p.fill('#bNom',nom);await p.click('#bGo');await p.click('#gPasser')},toast=p=>p.textContent('#toast');
 const relies=(p,n)=>p.waitForFunction(n=>amisActifs().length===n&&amisActifs().every(a=>connecte(a.id)&&a.e),n,{timeout:30000}).then(()=>true).catch(()=>false);
 const ca=await ctx(),cb=await ctx(),cc=await ctx(360,640);
 /* A prépare son lien, puis FERME son appli */
 let A=await page(ca,'A');await entre(A,'Adrien');await A.click('#etatPote');await A.waitForFunction(()=>!$('carre').hidden);
 const lien=await A.evaluate(()=>lienGrille());vrai(/\?g=[a-z2-9]{12}&de=Adrien$/.test(lien),'le lien porte un identifiant à part et le prénom');vrai(await A.evaluate(()=>!lienGrille().includes(monId().replace('pompes-',''))),'le lien ne contient pas la clé');
 vrai(await A.evaluate(()=>{const c=$('qr'),x=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=i=>x[i*4]<128,L=c.width;let s='';for(let i=2;i<9;i++)s+=n(2*L+i)?1:0;return s==='1111111'&&L>25}),'le carré à viser est dessiné');
 await A.waitForTimeout(300);await A.screenshot({path:OUT+'gr-lien.png'});const memeLien=await A.evaluate(()=>{lienGrille();return lienGrille()});vrai(memeLien===lien,'le lien ne change pas d’une fois sur l’autre');
 await A.goto(lien);await A.waitForTimeout(500);vrai(/ton propre lien/.test(await toast(A))&&await A.evaluate(()=>!E.toc.length),'mon propre lien : rien ne se passe, on le dit');
 await A.close();
 /* B ouvre le lien alors que personne n'est là */
 let B=await page(cb,'B',lien);vrai(/Adrien t’attend dans la cour/.test(await B.textContent('#bDit')),'l’accueil dit qui invite');vrai(!/[?&]g=/.test(B.url()),'l’adresse est nettoyée');await B.screenshot({path:OUT+'gr-bienvenue.png'});
 await entre(B,'Lucas');await B.waitForTimeout(600);vrai(/Adrien arrive/.test(await B.textContent('#copains')),'sa place est gardée dans la cour');await B.screenshot({path:OUT+'gr-attend.png'});
 await B.click('#copains .attend');vrai(await B.isVisible('#dToc')&&/n’a pas encore ouvert/.test(await B.textContent('#tocTxt')),'on explique ce qu’on attend');await B.waitForTimeout(400);await B.screenshot({path:OUT+'gr-toc.png'});await B.click('#dToc [data-close]');
 await B.reload();await B.waitForTimeout(700);vrai(await B.evaluate(()=>E.toc.length===1),'l’attente survit à une fermeture');
 /* A rouvre son appli : ils se trouvent sans rien taper */
 A=await page(ca,'A');const t0=Date.now();vrai(await relies(A,1)&&await relies(B,1),'A rouvre : reliés tout seuls en '+((Date.now()-t0)/1000).toFixed(1)+' s');
 vrai(await B.evaluate(()=>!E.toc.length&&!document.querySelector('.attend')),'plus rien à attendre');vrai(/entre dans la cour/.test(await toast(A)),'A l’apprend : '+await toast(A));vrai(/t’ouvre la grille/.test(await toast(B)),'B aussi : '+await toast(B));await A.waitForTimeout(500);await A.screenshot({path:OUT+'gr-reunis.png'});
 /* C prend le même lien : il rencontre toute la bande */
 const C=await page(cc,'C',lien);await entre(C,'Inès');const r=await Promise.all([relies(A,2),relies(B,2),relies(C,2)]);vrai(r.every(Boolean),'le même lien sert à un troisième, et tout le monde est relié à tout le monde');
 const boc=await Promise.all([A,B,C].map(p=>p.evaluate(()=>semaineBocal().gens.map(g=>g.nom).sort().join(', ')+' '+semaineBocal().o)));vrai(boc.every(x=>x===boc[0]),'le même bocal chez les trois : '+boc[0]);
 /* déjà reliés : rien en double */
 await C.goto(lien);await C.waitForFunction(()=>/déjà reliés/.test($('toast').textContent),null,{timeout:25000}).then(()=>vrai(true,'lien rouvert : « déjà reliés »')).catch(()=>vrai(false,'lien rouvert : « déjà reliés »'));vrai(await C.evaluate(()=>amisActifs().length===2),'pas de doublon');
 /* retirer quelqu'un tient bon : il ne revient pas par les amis des autres */
 await B.evaluate(()=>retireAmi(amisActifs().find(a=>amiP(a).nom==='Inès').id));await B.waitForTimeout(1500);await A.evaluate(()=>diffuse());await B.waitForTimeout(1200);vrai(await B.evaluate(()=>amisActifs().length===1),'retiré, il ne revient pas tout seul');
 /* couper l'attente, lien périmé, lien abîmé */
 const cd=await ctx(),D=await page(cd,'D',URL_+'?g=abcdefghjkmn&de=%3Cb%3ETom%3C%2Fb%3E');await entre(D,'Zoé');vrai(await D.evaluate(()=>!$('copains').querySelector('.craie-t b')&&$('copains').textContent.includes('<b>Tom</b>')),'un prénom piégé reste du texte');await D.click('#copains .attend');await D.click('#tocStop');vrai(await D.evaluate(()=>!E.toc.length&&!document.querySelector('.attend')),'« Ne plus attendre » rend la place');
 await D.goto(URL_+'?g=PASBON&de=Tom');await D.waitForTimeout(500);vrai(await D.evaluate(()=>!E.toc.length&&!location.search),'lien abîmé : ignoré');
 await D.evaluate(()=>{const e=JSON.parse(localStorage.getItem('pompes.etat'));e.toc=[{g:'abcdefghjkmn',nom:'Vieux',t:Date.now()-31*864e5},'x',null];e.grille={id:'abcdefghjkmn',t:1};localStorage.setItem('pompes.etat',JSON.stringify(e))});await D.reload();await D.waitForTimeout(500);vrai(await D.evaluate(()=>!E.toc.length&&!E.grille),'au bout de 30 jours, tout s’éteint');
 console.log('ERREURS',errs.length?[...new Set(errs)].join(' | '):'aucune');console.log(ok+' réussis, '+(ko+errs.length)+' échecs');await b.close();process.exit(ko+errs.length?1:0)})().catch(e=>{console.log('ARRÊT',e.message.slice(0,400));process.exit(1)});
