/* Classement de la semaine et duel en direct. Servir la racine du dépôt sur 8131, puis PEER_LOCAL=1 node duel.cjs [1|2]
   1 : le classement et le duel gagné, perdu, abandonné · 2 : invitations croisées, coupure, copie, tailles d'écran · sans argument : tout. */
const entrer=require('./entrer.cjs');const {contexte}=require('./liaison.cjs');const {chromium}=require('playwright');const fs=require('fs');const OUT=__dirname+'/sorties/';fs.mkdirSync(OUT,{recursive:true});
const URL_='http://localhost:8131/pompes/';const partie=process.argv[2]||'';let ok=0,ko=0;const vrai=(c,t)=>{c?ok++:ko++;console.log((c?'OK  ':'ÉCHEC ')+t)};
(async()=>{
 const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
 const mk=async(nom,w=390,h=844)=>{const c=await contexte(b,{viewport:{width:w,height:h},permissions:['camera']});const p=await c.newPage();p.on('pageerror',e=>errs.push(nom+' '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(nom+' '+m.text()));p.on('dialog',d=>d.accept());await p.goto(URL_);await entrer(p,nom);return p};
 const relie=async(X,Y)=>{await X.click('#etatPote');await X.click('#voirCode');await X.click('#creerCode');await X.waitForFunction(()=>/Donne ce code/.test(document.getElementById('relierNote').textContent),null,{timeout:30000});const code=await X.textContent('#codeAff');await Y.click('#goRelier');await Y.click('#voirCode');await Y.fill('#codeIn',code);await Y.click('#rejoindre');for(const Z of [X,Y])await Z.waitForFunction(()=>!document.getElementById('dRelier').open&&Object.values(SY.co).some(c=>c.open),null,{timeout:30000})};
 const ferme=p=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 const go=p=>p.waitForFunction(()=>DU&&DU.ph==='go',null,{timeout:30000}).catch(async e=>{for(const [n,q] of [['A',A],['B',B]])console.log('bloqué',n,await q.evaluate(()=>JSON.stringify([DU&&{...DU,t:0,exp:0},S.run,S.mode,$('seance').className,$('conseil').textContent,$('toast').textContent,[...document.querySelectorAll('dialog[open]')].map(d=>d.id)])).catch(x=>x.message));throw e});
 const nez=async(p,n)=>{for(let i=0;i<n;i++){await p.click('#zone',{position:{x:100,y:600}});await p.waitForTimeout(60)}};
 const A=await mk('Adrien'),B=await mk('Lucas');vrai(await A.isHidden('#semaineBox')&&await A.locator('#copains .copain:not(.libre)').count()===0,'sans ami : ni classement ni duel');
 const corde=async p=>{await ferme(p);await p.click('#copains .copain:not(.libre)');await p.click('#goDuel')};
 await relie(A,B);await ferme(A);await ferme(B);
 const st=p=>p.evaluate(()=>({t:$('reTitre').textContent,j:E.moi.jours[auj()]||0,d:Object.values(E.moi.duels).map(x=>x.m+'-'+x.l).join(),on:$('seance').className}));let a,l;
 if(partie!=='2'){
 // classement : calcul
 const cl=await A.evaluate(()=>{const id=Object.keys(E.amis)[0],sv=JSON.stringify([E.moi.jours,E.amis[id].e]);const j=(dec,i)=>{const d=lundi(dec);d.setDate(d.getDate()+i);return jourISO(d)};
   E.moi.jours={[j(0,0)]:4,[j(1,6)]:50};E.amis[id].e.jours={[j(0,0)]:9,[j(1,0)]:7};rendre();const r1=[...document.querySelectorAll('#rang li')].map(l=>l.innerText.replace(/\s+/g,' ')).join('|'),v1=$('semVerdict').textContent,av=$('semAvant').textContent;
   E.moi.jours[j(0,0)]=9;rendre();const v2=$('semVerdict').textContent;E.moi.jours[j(0,0)]=12;rendre();const v3=$('semVerdict').textContent;const jour=lundi().getDay();
   [E.moi.jours,E.amis[id].e]=JSON.parse(sv);rendre();return {r1,v1,av,v2,v3,jour,v0:$('semVerdict').textContent}});console.log(cl);
 vrai(cl.jour===1,'la semaine commence un lundi');vrai(/Lucas .*en tout 9\|Adrien .*en tout 4/.test(cl.r1),'Lucas (9) devant Adrien (4), dimanche dernier non compté');vrai(/Encore 6\s+billes/.test(cl.v1),'retard : 6 billes pour passer devant');
 vrai(/toi, avec 50\s+billes/.test(cl.av),'gagnant de la semaine dernière');vrai(/Égalité avec Lucas/.test(cl.v2),'égalité');vrai(/en tête, avec 3\s+billes/.test(cl.v3),'en tête');vrai(/Personne/.test(cl.v0),'personne n’a marqué');
 // refus puis duel au toucher
 await corde(A);await A.waitForTimeout(500);await A.screenshot({path:OUT+'du-choix.png'});await A.click('#duGo');await B.waitForFunction(()=>document.getElementById('dDuel').open);await B.waitForTimeout(500);await A.screenshot({path:OUT+'du-attente.png'});await B.screenshot({path:OUT+'du-invite.png'});
 await B.click('#duNon');await A.waitForFunction(()=>!DU&&!document.getElementById('dDuel').open);vrai(/ne peut pas/.test(await A.textContent('#toast')),'refus annoncé');
 await corde(A);await A.click('#duDuree [data-s="30"]');await A.click('#duMode [data-m=toucher]');await A.click('#duGo');await B.waitForFunction(()=>DU&&DU.ph==='invite');await B.click('#duMode [data-m=toucher]');await B.click('#duGo');
 await A.waitForFunction(()=>DU&&DU.ph==='cpt');await nez(A,2);await A.waitForTimeout(700);await A.screenshot({path:OUT+'du-compte.png'});vrai(await A.evaluate(()=>S.n)===0,'rien ne compte avant le départ');
 await Promise.all([go(A),go(B)]);await nez(A,7);await nez(B,5);await A.waitForFunction(()=>DU.lui===5);await B.waitForFunction(()=>DU.lui===7);await A.waitForTimeout(500);vrai(true,'scores de l’autre en direct');await A.screenshot({path:OUT+'du-toucher.png'});
 for(const p of [A,B])await p.waitForFunction(()=>document.getElementById('dResultat').open,null,{timeout:45000});await A.waitForTimeout(900);await A.screenshot({path:OUT+'du-gagne.png'});await B.screenshot({path:OUT+'du-perd.png'});
 a=await st(A);l=await st(B);console.log(a,l);
 vrai(/La corde est à toi/.test(a.t)&&a.j===7&&a.d==='7-5'&&!a.on,'A gagne 7 à 5, pompes ajoutées');vrai(/Adrien t’a fait lâcher/.test(l.t)&&l.j===5&&l.d==='5-7','B perd, même score des deux côtés');
 vrai(await A.waitForFunction(()=>Object.values(Object.values(E.amis)[0].e.duels||{}).length===1,null,{timeout:8000}).then(()=>true),'copie du score chez l’ami');
 // revanche filmée par A, B au toucher ; B quitte
 await ferme(B);await A.evaluate(()=>{E.duelM='cam'});await A.click('#reRevanche');await B.waitForFunction(()=>DU&&DU.ph==='invite');await B.click('#duGo');await go(A);vrai(await A.evaluate(()=>[...document.querySelectorAll('#corde .perso')].every(i=>/-effort/.test(i.src))),'revanche : les deux persos se remettent à tirer');for(let i=0;i<3;i++)await A.evaluate(()=>__pompes.plus());await nez(B,1);await A.waitForTimeout(700);await A.screenshot({path:OUT+'du-cam.png'});
 await B.click('#stop');await A.waitForFunction(()=>!DU&&!$('seance').classList.contains('on'),null,{timeout:10000});await A.waitForTimeout(600);a=await st(A);l=await st(B);vrai(a.j===10&&l.j===6&&a.d==='7-5','abandon : pompes gardées, pas de duel compté');
 }
 if(partie!=='1'){
 // une partie de la moitié 1 suffit à la moitié 2 : un duel déjà joué
 if(partie==='2')await A.evaluate(()=>{const id=Object.keys(E.amis)[0];E.moi.duels={'1766000000000':{t:Date.now()-6e4,id,m:7,l:5,s:30}};ecrit()});const avant=(await st(A)).j;
 // invitations croisées
 await ferme(A);await ferme(B);await Promise.all([A,B].map(p=>p.evaluate(()=>{const id=Object.keys(E.amis)[0];$('dDuel').dataset.ami=id;E.duelM='toucher';lanceDuel(id)})));await A.waitForTimeout(1200);
 const ph=await Promise.all([A,B].map(p=>p.evaluate(()=>DU&&DU.ph)));vrai(ph.slice().sort().join()==='attend,invite','invitations croisées : une seule reste ('+ph+')');
 const I=ph[0]==='invite'?A:B;await I.click('#duGo');await Promise.all([go(A),go(B)]);
 // coupure pendant le duel
 await nez(A,1);await B.context().close();await A.waitForFunction(()=>!DU,null,{timeout:45000});await A.waitForTimeout(800);vrai((await st(A)).j===avant+1,'connexion perdue : duel arrêté, pompes gardées');
 await A.waitForFunction(()=>!Object.values(SY.co).some(c=>c.open));await ferme(A);await corde(A);vrai(/pas en ligne/.test(await A.textContent('#duTxt')),'ami hors ligne : proposé de le prévenir');await A.click('#duNon');
 // récupération des duels depuis la copie d’un ami
 vrai(await A.evaluate(()=>{const c=JSON.parse(JSON.stringify({duels:E.moi.duels}));E.moi.duels={};fusionMoi(c);return Object.keys(E.moi.duels).length})>=1,'les scores de duel reviennent d’une copie');
 await A.evaluate(()=>{const id=Object.keys(E.amis)[0];E.amis['pompes-7']={id:'pompes-7',nom:'Emma',ajoute:9,archive:0,att:[],e:{nom:'Emma',jours:{[auj()]:18},debut:auj()}};E.amis[id].e.jours[auj()]=6;rendre();$('semaineBox').scrollIntoView({block:'center'})});await A.waitForTimeout(3000);await A.screenshot({path:OUT+'du-semaine.png'});
 // tailles : paysage et petit téléphone
 for(const [w,h,m] of [[1366,768,'cam'],[844,390,'cam'],[320,568,'toucher'],[390,844,'cam']]){await A.setViewportSize({width:w,height:h});await A.evaluate(m=>{const id=Object.keys(E.amis)[0];DU={id,d:'1',s:60,ph:'prep',lui:14};ouvrir(m)},m);await A.waitForTimeout(2500);await A.evaluate(()=>{DU.ph='go';DU.sec=42;S.n=12;majCompte()});await A.waitForTimeout(500);await A.screenshot({path:OUT+'du-t'+w+'.png'});
   const mele=await A.evaluate(()=>{const l=['stop','duelH','coachB','conseil','moins',...($('seance').classList.contains('toucher')?['tire']:[])].map(i=>[i,$(i).getBoundingClientRect()]).filter(x=>x[1].width),o=[];for(let i=0;i<l.length;i++)for(let k=i+1;k<l.length;k++){const a=l[i][1],b=l[k][1];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)o.push(l[i][0]+'/'+l[k][0])}for(const [n,r] of l)if(r.top<-1||r.bottom>innerHeight+1)o.push(n+' sort de l’écran');if(document.documentElement.scrollWidth>innerWidth)o.push('débordement');return o.join()});vrai(!mele,w+'×'+h+' : rien ne se chevauche '+mele);await A.evaluate(()=>{finiDU();return fermer(false)});}
 }
 console.log('ERREURS',errs.length?errs:'aucune');console.log(ok+' réussis, '+ko+' échecs');await b.close();process.exit(ko||errs.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
