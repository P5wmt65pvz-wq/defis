/* La mascotte vivante : chaque geste, le saut et l'accroche au bord d'une carte, la prise au doigt, les zones touchables. SORTIE=dossier pour garder les images. */
const {chromium}=require('playwright');const O=process.env.SORTIE,U=process.env.URL_POMPES||'http://localhost:8131/pompes/';
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:O?2:1,hasTouch:true,serviceWorkers:'block',...(process.env.VIDEO?{recordVideo:{dir:O,size:{width:390,height:844}}}:{})}),p=await c.newPage(),err=[];
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|WebSocket|peerjs/i.test(m.text())&&err.push(m.text()));
let ko=0;const ok=(n,v)=>{console.log((v?'ok   ':'RATÉ ')+n);if(!v)ko++};
await p.addInitScript(()=>{const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),D=new Date();D.setDate(D.getDate()-11);const J={};for(let i=0;i<11;i++){const d=new Date(D);d.setDate(d.getDate()+i);J[iso(d)]=i+1}
 if(!localStorage.getItem('pompes.etat'))localStorage.setItem('pompes.etat',JSON.stringify({v:3,moi:{nom:'Adrien',jours:J,persos:{braise:1,pepin:'x',bloc:'x'}},amis:{},debut:iso(D),guideVu:1,conseilVu:Date.now(),id:'pompes-1'}))});
await p.goto(U);await p.waitForTimeout(1800);
const etat=()=>p.evaluate(()=>MA.etat()),r=()=>p.evaluate(()=>{const r=document.getElementById('coBtn').getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}});
let n=0;const photo=async()=>{if(!O)return;const q=await r();await p.screenshot({path:O+'/m'+String(n++).padStart(2,'0')+'.png',clip:{x:Math.max(0,Math.min(390-170,q.x-47)),y:Math.max(0,Math.min(844-170,q.y-50)),width:170,height:170}})};
ok('elle arrive et se pose',['recu','repos','marche','elan','sonne','coucou','pompes','dodo','saut'].includes(await etat()));
for(const [s,d,t] of [['repos',3,500],['marche',3,350],['pompes',3,700],['pompes',3,1250],['dodo',3,900],['coucou',3,500],['joie',2,150]]){await p.evaluate(([s,d])=>s==='joie'?MA.joie():MA.force(s,d),[s,d]);await p.waitForTimeout(t);await photo()}
await p.waitForTimeout(1500);await p.evaluate(()=>MA.force('repos',9));const nb=await p.evaluate(()=>MA.vise());ok('au moins une carte où grimper',nb>0);
let vus=new Set;for(let i=0;i<26;i++){const s=await etat();vus.add(s);if(i%3===1||s==='grimpe')await photo();await p.waitForTimeout(90)}
ok('elle saute puis s\u2019accroche',vus.has('saut')&&vus.has('pend'));
for(let i=0;i<40&&await etat()!=='repos';i++)await p.waitForTimeout(100);
let q=await r();await p.mouse.move(q.x+38,q.y+45);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(q.x+38+i*8,q.y+45-i*14);await p.waitForTimeout(16);if(i===8)await photo()}
ok('on l\u2019attrape',await etat()==='tenu');await p.waitForTimeout(250);await photo();for(let i=1;i<6;i++){await p.mouse.move(q.x+130-i*14,q.y-120-i*8);await p.waitForTimeout(14)}await p.mouse.up();ok('lâchée, elle tombe',await etat()==='chute');await p.waitForTimeout(80);await photo();
await p.waitForTimeout(1500);q=await r();ok('elle reste à l\u2019écran',q.x>-10&&q.x+q.w<400&&q.y+q.h<=844);
await p.evaluate(()=>MA.force('repos',9));await p.waitForTimeout(100);await p.click('#coBtn');await p.waitForTimeout(250);ok('touchée, elle parle',await p.evaluate(()=>document.getElementById('coBulle').classList.contains('on')));await photo();
ok('pas de débordement',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
if(O)await p.screenshot({path:O+'/ecran.png'});
/* vie libre pendant 20 s avec changements d'onglet et défilement */
const libre=new Set;for(let i=0;i<80;i++){libre.add(await etat());if(i%16===5)await p.click('nav button[data-v='+['persos','progres','reglages','accueil','persos'][i/16|0]+']');if(i%9===0)await p.mouse.wheel(0,i%2?260:-200);await p.waitForTimeout(240)}
console.log('gestes vus seule :',[...libre].join(', '));q=await r();ok('toujours à l\u2019écran après 20 s',q.x>-10&&q.x+q.w<400&&q.y+q.h<=850&&q.y>-90);
ok('0 erreur '+err.join(' | '),!err.length);await c.close();await b.close();process.exit(ko?1:0)})();
