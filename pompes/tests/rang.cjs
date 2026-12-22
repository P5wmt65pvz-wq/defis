/* « En rang par deux » (jours d'affilée finis tous les deux) et couleurs des persos identiques. Servir la racine du dépôt sur 8131, puis node rang.cjs */
const {chromium}=require('playwright');let ok=0,ko=0;const vrai=(c,t)=>{c?ok++:ko++;console.log((c?'OK  ':'ÉCHEC ')+t)};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},locale:'fr-FR',timezoneId:'Europe/Paris'}),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8131/pompes/');await p.waitForTimeout(500);
 /* jours : i = combien de jours en arrière ; m et l = jours finis par moi et par l'ami ; exM / exL = jours où « pouce » a été accepté */
 const n=async(o)=>p.evaluate(o=>{const j=i=>{const d=new Date(auj()+'T12:00');d.setDate(d.getDate()-i);return jourISO(d)},J=l=>Object.fromEntries((l||[]).map(i=>[j(i),400]));
   E.moi.nom='Adrien';E.moi.mod=0;E.moi.debut=j(o.debM??20);E.debut=j(o.debM??20);E.moi.jours=J(o.m);E.moi.pouces={};
   const e={id:'pompes-222',nom:'Lucas',mod:0,debut:j(o.debL??20),jours:J(o.l),compagnon:o.perso||'braise',teinte:o.t||0,pouces:{},avis:{},duels:{},persos:{},caps:{},reps:{},fil:[],amis:[]};
   E.amis={'pompes-222':{id:'pompes-222',nom:'Lucas',vu:Date.now(),ajoute:1,archive:0,att:[],e}};
   const P=amiP(E.amis['pompes-222']);return {n:enRang(P),t:motRang(P)}},o);
 const s=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 let r=await n({m:s(0,4),l:s(0,4)});vrai(r.n===5&&/fait des deux côtés/.test(r.t),'cinq jours finis tous les deux : 5');
 r=await n({m:s(1,4),l:s(0,4)});vrai(r.n===4&&/À toi/.test(r.t),'ma journée reste à faire : la série tient (4) et c’est à moi');
 r=await n({m:s(0,4),l:s(1,4)});vrai(r.n===4&&/ne manque que Lucas/.test(r.t),'il manque la sienne : 4, on n’attend que lui');
 r=await n({m:s(1,4),l:s(1,4)});vrai(r.n===4&&/avant minuit/.test(r.t),'personne n’a commencé aujourd’hui : 4');
 r=await n({m:[0,1,3,4],l:s(0,4)});vrai(r.n===2,'un jour raté par un seul casse la série : 2');
 r=await n({m:s(2,6),l:s(0,6)});vrai(r.n===0&&/Fais ta journée/.test(r.t),'raté hier : on repart de zéro');
 r=await n({m:s(0,9),l:s(0,2),debL:2});vrai(r.n===3,'on ne compte pas avant l’arrivée de l’ami : 3');
 r=await n({m:[],l:[]});vrai(r.n===0&&/le même jour/.test(r.t),'rien encore : on explique');
 r=await n({m:[0],l:[]});vrai(r.n===0&&/ne manque que Lucas/.test(r.t),'moi seul : il ne manque que lui');
 /* deux persos identiques : chacun sa couleur, sans toucher à ce que l'ami a choisi */
 const c=await p.evaluate(()=>{E.compagnon='braise';E.teinte=0;const k=(id,perso,t)=>({id,nom:id,ajoute:1,archive:0,att:[],vu:1,e:{...E.amis['pompes-222'].e,id,compagnon:perso,teinte:t}});
   E.amis={a:k('a','braise',0),b:k('b','braise',0),c:k('c','pepin',2),d:k('d','braise',0),e:k('e','braise',3)};const l=amisActifs().map(a=>(a.e.compagnon||'')+teinteDe(a));return {l,moi:monPerso()+teinte(),e:amisActifs().map(a=>a.e.teinte)}});
 vrai(!c.l.slice(0,4).includes(c.moi),'aucun ami n’a mon perso dans ma couleur : '+c.l.join(' '));vrai(new Set(c.l.slice(0,4)).size===4,'quatre persos, quatre allures');vrai(c.l[2]==='pepin2','un perso différent garde la couleur choisie');vrai(c.e.join()==='0,0,2,0,3','rien n’est changé dans leurs données');
 console.log('ERREURS',errs.length?errs.join(' | '):'aucune');console.log(ok+' réussis, '+(ko+errs.length)+' échecs');await b.close();process.exit(ko+errs.length?1:0)})().catch(e=>{console.log('ARRÊT',e.message.slice(0,300));process.exit(1)});
