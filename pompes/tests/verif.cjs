/* Accessibilité (axe-core) de tous les écrans, caméra, hors connexion, liens, manifeste, versions.
   node verif.cjs [ecrans|fenetres|jeux|reseau] [jour|nuit] : on peut lancer les parties en même temps ; sans rien, tout à la suite. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const O=__dirname+'/sorties/',R=path.join(__dirname,'..');fs.mkdirSync(O,{recursive:true});const {etat}=require('./etat.cjs');
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const BASE='http://localhost:8131/pompes/',Q=process.argv.slice(2),PART=Q.find(x=>/ecrans|fenetres|jeux|reseau/.test(x)),LUM=Q.find(x=>/jour|nuit/.test(x));
let ko=0;const dit=(c,...t)=>{if(!c)ko++;console.log(c?'OK   ':'ÉCHEC',...t)};
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});const errs=[],ext=new Set(),bad=[];
const page=async(lum,vierge,plus={})=>{const c=await b.newContext({viewport:{width:390,height:844},permissions:['camera','notifications'],reducedMotion:'reduce',...plus});const p=await c.newPage();
  p.on('console',m=>m.type()==='error'&&!/0\.peerjs\.com|ERR_INTERNET_DISCONNECTED/.test(m.text())&&errs.push(m.text()));p.on('pageerror',e=>errs.push('PAGE '+e.message));
  c.on('request',r=>{const u=new URL(r.url());if(!['localhost','127.0.0.1'].includes(u.hostname)&&!/^(data|blob)/.test(u.protocol))ext.add(u.host)});c.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
  if(!vierge)await p.addInitScript(etat,{amis:2});await p.goto(BASE+'?lumiere='+lum);await p.waitForTimeout(700);
  const A=async(nom)=>{if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({content:axe});await p.waitForTimeout(250);const r=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}));
    dit(!r.violations.length,lum+' · '+nom,r.violations.map(v=>'\n   '+v.impact+' '+v.id+' ('+v.nodes.length+') '+v.nodes.slice(0,4).map(n=>n.target.join(' ')+(v.id==='color-contrast'?' '+((n.any[0]||{}).data||{}).contrastRatio+' '+((n.any[0]||{}).data||{}).fgColor+'/'+((n.any[0]||{}).data||{}).bgColor:'')).join(' | ')).join(''));
    const d=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(d>0)dit(false,lum+' · '+nom+' dépasse de '+d+' px')};
  const ferme=()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));return {c,p,A,ferme}};
const LUMS=LUM?[LUM]:['jour','nuit'];
/* ---- les écrans ---- */
if(!PART||PART==='ecrans')for(const lum of LUMS){
  {const {c,p,A}=await page(lum,1);await A('bienvenue');await p.click('#goRecup');await A('récupération');await p.click('#dRecup [data-close]');await p.fill('#bNom','Adrien');await p.click('#bGo');await p.waitForTimeout(900);await A('visite');await p.click('#gPasser');await p.waitForTimeout(300);await A('cour, premier jour');await c.close()}
  {const {c,p,A}=await page(lum);await A('cour');for(const v of ['jeux','progres','persos','reglages']){await p.evaluate(v=>vaVers(v),v);await p.waitForTimeout(500);await A(v)}await c.close()}}
/* ---- toutes les fenêtres ---- */
if(!PART||PART==='fenetres')for(const lum of LUMS){const {c,p,A,ferme}=await page(lum);
  for(const [nom,js] of [['ajouter un ami','ouvreRelier()'],['fiche d’ami',"ouvreAmi('lucas01')"],['corde',"ouvreDuel('lucas01')"],['cap',"ouvreCap('lucas01')"],['pouce',"$('goPouce').click()"],['pacte','ouvrePacte()'],['nom de la bande',"$('goBande').click()"],['musique',"$('goCam').click()"],['à qui ?',"choisitAmi('À qui le tour ?',()=>{})"],
    ['bilan de la semaine','ouvreSemaine()'],['nouveau perso',"FILE.push('roi');montreNouveau()"],['installer',"$('goInstall').click()"],['fin de partie',"finPartie({h:'joie',t:'Tu as touché le mur',n:'0:41',txt:'Sans jamais bouger.',encore(){}})"],['résultat de la corde',"$('reTitre').textContent='La corde est à toi !';$('dResultat').showModal()"],['petit mot',"toast('Série annulée.','Garder mes 5 pompes',()=>{})"]]){
    await p.evaluate(js).catch(e=>dit(false,nom,e.message.split('\n')[0]));await p.waitForTimeout(350);const ouvert=await p.evaluate(()=>!!document.querySelector('dialog[open]')||$('toast').classList.contains('on'));if(!ouvert)dit(false,lum+' · '+nom+' : rien ne s’ouvre');else await A(nom);await ferme();await p.waitForTimeout(120)}
  await c.close()}
/* ---- les jeux ---- */
if(!PART||PART==='jeux')for(const lum of LUMS){const {c,p,A,ferme}=await page(lum);
  for(const j of await p.evaluate(()=>JEUX.map(j=>j.id))){await p.evaluate(j=>ouvreJeu(j),j);await p.waitForTimeout(200);await A('fiche '+j);await ferme()}
  for(const [nom,js,fin] of [['patate','ouvrePatate()',"document.querySelector('#jeuPlein .quitte').click()"],['morpion','ouvreMorpion(0)',"document.querySelector('#jeuPlein .quitte').click()"],['cocotte','ouvreCocotte()',"document.querySelector('#jeuPlein .quitte').click()"],['1, 2, 3, soleil',"lanceJeu(creeSoleil(),'toucher')",'fermer(false)'],['marelle',"lanceJeu(creeMarelle(),'toucher')",'fermer(false)'],['série au doigt',"S.jeu=null;ouvrir('toucher')",'fermer(false)'],
    ['tir à la corde',"DU={id:'lucas01',d:'1',s:60,ph:'prep',lui:0,moi:'toucher',vu:Date.now()+1e7};ouvrir('toucher');DU.ph='go';DU.sec=42;DU.lui=7;S.n=12;majCompte();majDuel();coach()",'finiDU();fermer(false)']]){
    await p.evaluate(js);await p.waitForTimeout(700);await A(nom);await p.evaluate(fin);await p.waitForTimeout(400);await ferme()}
  await c.close()}
/* ---- caméra, mentions, liens, hors connexion, manifeste, versions ---- */
if(!PART||PART==='reseau'){const {c,p,A}=await page('jour');
  await p.click('#goCam');await p.waitForTimeout(300);await p.click('#muGo');let t0=Date.now(),cons='';while(Date.now()-t0<60000){cons=await p.textContent('#conseil');if(!/Chargement|Ouverture|Préparation/.test(cons))break;await p.waitForTimeout(400)}
  dit(/On ne te voit pas|profil/.test(cons),'caméra : « '+cons+' » en '+((Date.now()-t0)/1000).toFixed(1)+' s');await p.waitForTimeout(1500);await p.screenshot({path:O+'v-cam.png'});await p.click('#stop');await p.waitForTimeout(600);
  for(const l of ['jour','nuit']){await p.goto(BASE+'mentions-legales.html?lumiere='+l);await p.waitForTimeout(300);await A('mentions légales, '+l)}
  const liens=await p.$$eval('a',a=>a.map(x=>x.href));for(const l of liens)if(l.startsWith('http://localhost')){const r=await c.request.get(l);if(r.status()!==200)bad.push('LIEN '+r.status()+' '+l)}console.log('liens externes de la page légale :',liens.filter(l=>!l.includes('localhost')).join(' '));
  await p.goto(BASE);await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000}).catch(()=>{});await p.waitForTimeout(1500);await c.setOffline(true);await p.reload();await p.waitForTimeout(1200);
  const h=await p.evaluate(()=>({t:document.getElementById('salut').textContent,css:getComputedStyle(document.body).fontFamily,js:typeof vaVers,img:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src'))}));dit(h.t&&/Rubik/.test(h.css)&&h.js==='function'&&!h.img.length,'hors connexion : « '+h.t+' »',h.img.join());await p.screenshot({path:O+'v-hors-ligne.png'});
  for(const v of ['jeux','persos'])await p.evaluate(v=>vaVers(v),v),await p.waitForTimeout(600);const im=await p.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src')));dit(!im.length,'hors connexion : images des jeux et de l’album',im.join());await c.setOffline(false);
  const m=await (await c.request.get(BASE+'manifest.webmanifest')).json();for(const i of m.icons){const r=await c.request.get(new URL(i.src,BASE).href);if(r.status()!==200)bad.push('ICÔNE '+i.src)}console.log('manifeste :',m.name,m.start_url,m.display,m.icons.length+' icônes');
  /* tout ce que la page charge est dans la réserve hors connexion, avec le même numéro de version */
  const html=fs.readFileSync(R+'/index.html','utf8'),sw=fs.readFileSync(R+'/sw.js','utf8'),v=(sw.match(/pompes-v(\d+)/)||[])[1],l=[...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css))(?:\?v=(\d+))?"/g)];dit(l.length>8&&l.every(x=>x[2]===v),'versions : '+l.length+' fichiers en v'+v,l.filter(x=>x[2]!==v).map(x=>x[1]).join());
  const cles=await p.evaluate(async()=>{const k=(await caches.keys()).find(x=>/^pompes-v/.test(x));return (await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname.split('/pompes/')[1])});const manque=[...fs.readdirSync(R).filter(f=>/\.(js|css|html|png)$/.test(f)&&f!=='sw.js'&&!/masque/.test(f)),...fs.readdirSync(R+'/decor').map(f=>'decor/'+f),...fs.readdirSync(R+'/polices').filter(f=>/woff2/.test(f)).map(f=>'polices/'+f)].filter(f=>!cles.includes(f));dit(!manque.length,'réserve hors connexion : '+cles.length+' fichiers',manque.join());
  await c.close()}
dit(![...ext].filter(h=>h!=='0.peerjs.com').length,'hôtes extérieurs : '+([...ext].join(', ')||'aucun'));dit(!bad.length,'aucune erreur de chargement',bad.join('\n'));dit(!errs.length,'aucune erreur dans la console',[...new Set(errs)].join('\n'));console.log(ko?ko+' à corriger':'tout est bon');await b.close();process.exit(ko?1:0)})().catch(e=>{console.error('ARRÊT',e.message);process.exit(1)});
