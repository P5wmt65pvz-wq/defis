/* IMAGE=1 : teste la version de secours (image fixe déplacée), sinon la vraie 3D. La mascotte vivante : chaque geste, le saut et l'accroche au bord d'une carte, la prise au doigt, les zones touchables. SORTIE=dossier pour garder les images. */
const {chromium}=require('playwright');const O=process.env.SORTIE,TROIS=process.env.IMAGE!=='1',U=(process.env.URL_POMPES||'http://localhost:8131/pompes/')+(TROIS?'?perso3d=1':'');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:O?2:1,hasTouch:true,serviceWorkers:'block',...(process.env.VIDEO?{recordVideo:{dir:O,size:{width:390,height:844}}}:{})}),p=await c.newPage(),err=[];
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|WebSocket|peerjs/i.test(m.text())&&err.push(m.text()));
let ko=0;const ok=(n,v)=>{console.log((v?'ok   ':'RATÉ ')+n);if(!v)ko++};
await p.addInitScript(()=>{const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),D=new Date();D.setDate(D.getDate()-11);const J={};for(let i=0;i<11;i++){const d=new Date(D);d.setDate(d.getDate()+i);J[iso(d)]=i+1}
 if(!localStorage.getItem('pompes.etat'))localStorage.setItem('pompes.etat',JSON.stringify({v:3,moi:{nom:'Adrien',jours:J,persos:{braise:1,pepin:'x',bloc:'x'}},amis:{},debut:iso(D),guideVu:1,conseilVu:Date.now(),id:'pompes-1'}))});
await p.goto(U);await p.waitForTimeout(1800);
const etat=()=>p.evaluate(()=>MA.etat()),r=()=>p.evaluate(()=>{const r=document.getElementById('coBtn').getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}});
let n=0;const photo=async()=>{if(!O)return;const q=await r();await p.screenshot({path:O+'/m'+String(n++).padStart(2,'0')+'.png',clip:{x:Math.max(0,Math.min(390-170,q.x-47)),y:Math.max(0,Math.min(844-170,q.y-50)),width:170,height:170}})};
ok('elle arrive et se pose',!['chute','tenu'].includes(await etat()));ok(TROIS?'rendue en 3D':'rendue en image (secours)',await p.evaluate(()=>MA.en3d())===TROIS);
for(const [s,d,t] of [['repos',3,500],['marche',3,350],['pompes',3,700],['pompes',3,1250],['dodo',3,900],['coucou',3,500],['joie',2,150]]){await p.evaluate(([s,d])=>s==='joie'?MA.joie():MA.force(s,d),[s,d]);await p.waitForTimeout(t);await photo()}
await p.waitForTimeout(1500);await p.evaluate(()=>MA.force('repos',9));const nb=await p.evaluate(()=>MA.vise());ok('au moins une carte où grimper',nb>0);
let vus=new Set;for(let i=0;i<26;i++){const s=await etat();vus.add(s);if(i%3===1||s==='grimpe')await photo();await p.waitForTimeout(90)}
ok('elle saute puis s\u2019accroche',vus.has('saut')&&vus.has('pend'));
for(let i=0;i<40&&await etat()!=='repos';i++)await p.waitForTimeout(100);
let q=await r();await p.mouse.move(q.x+38,q.y+45);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(q.x+38+i*8,q.y+45-i*14);await p.waitForTimeout(16);if(i===8)await photo()}
ok('on l\u2019attrape',await etat()==='tenu');const dit=()=>p.evaluate(()=>{const b=document.getElementById('coBulle');return b.classList.contains('on')?b.textContent:''});ok('attrapée, elle proteste : '+await dit(),await p.evaluate(t=>DIRE.tenu.includes(t),await dit()));await p.waitForTimeout(250);await photo();for(let i=1;i<6;i++){await p.mouse.move(q.x+130-i*14,q.y-120-i*8);await p.waitForTimeout(14)}await p.mouse.up();ok('lâchée, elle tombe',await etat()==='chute');await p.waitForTimeout(80);await photo();
await p.waitForTimeout(1500);
/* lâchée de haut : elle a mal et le dit */
q=await r();await p.evaluate(()=>MA.force('repos',9));q=await r();await p.mouse.move(q.x+30,q.y+40);await p.mouse.down();await p.mouse.move(385,60,{steps:12});await p.waitForTimeout(200);for(let i=0;i<4;i++){await p.mouse.move(385,60+i);await p.waitForTimeout(40)}await p.mouse.up();let mal=0,parole='';for(let i=0;i<30;i++){await p.waitForTimeout(70);if(await etat()==='sonne'){mal=1;parole=await dit();break}}ok('tombée de haut, elle est sonnée et se plaint : '+parole,mal&&await p.evaluate(t=>[...DIRE.mal,...DIRE.encore].includes(t),parole));await photo();await p.waitForTimeout(2600);
/* secouée */
await p.evaluate(()=>MA.force('repos',9));q=await r();await p.mouse.move(q.x+30,q.y+40);await p.mouse.down();for(let i=0;i<34;i++){await p.mouse.move(i%2?300:90,300);await p.waitForTimeout(45)}parole=await dit();ok('secouée, elle a la tête qui tourne : '+parole,await p.evaluate(t=>DIRE.secoue.includes(t),parole));await photo();await p.mouse.up();await p.waitForTimeout(3600);
/* touchée trop souvent */
await p.waitForTimeout(2700);await p.evaluate(()=>MA.force('repos',9));await p.waitForTimeout(500);q=await r();await p.mouse.click(q.x+q.w/2,q.y+q.h/2);await p.evaluate(()=>{for(let i=0;i<6;i++)document.getElementById('coBtn').click()});await p.waitForTimeout(80);ok('touchée 7 fois, elle s\u2019énerve : '+await dit(),await etat()==='colere');await p.waitForTimeout(1800);
q=await r();ok('elle reste à l\u2019écran',q.x>-10&&q.x+q.w<400&&q.y+q.h<=844);
await p.evaluate(()=>MA.force('repos',9));await p.waitForTimeout(100);await p.click('#coBtn');await p.waitForTimeout(250);ok('touchée, elle parle',await p.evaluate(()=>document.getElementById('coBulle').classList.contains('on')));await photo();
ok('pas de débordement',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
if(O)await p.screenshot({path:O+'/ecran.png'});
/* membres : jamais plus longs que prévu, dans tous les gestes */
if(TROIS){const tous=['repos','marche','course','sautille','equilibre','boxe','elan','pompes','jacks','danse','pirouette','roule','assis','cherche','montre','etire','dodo','coucou','joie','colere','sonne','flambe','flotte','glisse','rugit','karate'];let br=0,ja=0;for(const s of tous){await p.evaluate(s=>{MA.force(s,s==='roule'?.95:s==='pirouette'?.8:1.2)},s);for(let i=0;i<4;i++){await p.waitForTimeout(90);const m=await p.evaluate(()=>MA.membres());br=Math.max(br,m[0],m[1]);ja=Math.max(ja,m[2],m[3])}}
 for(const s of ['pend','grimpe']){await p.evaluate(()=>MA.force('repos',9));await p.waitForTimeout(80);await p.evaluate(()=>MA.vise());for(let i=0;i<30;i++){await p.waitForTimeout(70);const m=await p.evaluate(()=>MA.membres());br=Math.max(br,m[0],m[1]);ja=Math.max(ja,m[2],m[3])}}
 const l=await p.evaluate(()=>[M3D.BRAS,M3D.JAMBE]);ok('bras jamais plus longs que '+l[0]+' ('+br.toFixed(2)+'), jambes que '+l[1]+' ('+ja.toFixed(2)+')',br<=l[0]+.005&&ja<=l[1]+.005&&br>0)}
/* vie libre pendant 20 s avec changements d'onglet et défilement */
const libre=new Set;for(let i=0;i<80;i++){libre.add(await etat());if(i%16===5)await p.click('nav button[data-v='+['persos','progres','reglages','accueil','persos'][i/16|0]+']');if(i%9===0)await p.mouse.wheel(0,i%2?260:-200);await p.waitForTimeout(240)}
console.log('gestes vus seule :',[...libre].join(', '));q=await r();ok('toujours à l\u2019écran après 20 s',q.x>-10&&q.x+q.w<400&&q.y+q.h<=850&&q.y>-90);
/* visite guidée : chaque étape éclaire son élément, la mascotte s'y rend, clavier et sortie */
await p.click('nav button[data-v=reglages]');await p.click('#goGuide');await p.waitForTimeout(500);ok('la visite s\u2019ouvre',await p.evaluate(()=>!document.getElementById('visite').hidden&&document.querySelector('main').inert));
for(let i=0;i<8;i++){let arrive=0;for(let k=0;k<45;k++){await p.waitForTimeout(100);if(await p.evaluate(()=>['montre','repos'].includes(MA.etat())&&(()=>{const r=VI.el.getBoundingClientRect(),o=MA.ou();return o.x>r.left-20&&o.x<r.right+20&&Math.abs(o.y-r.top)<16})())){arrive=1;break}}
 const z=await p.evaluate(()=>{const a=document.getElementById('vTrou').getBoundingClientRect(),b=document.getElementById('vPan').getBoundingClientRect();return{t:document.getElementById('gTitre').textContent,libre:a.bottom<=b.top+4||a.top>=b.bottom-4,dedans:b.top>=0&&b.bottom<=innerHeight&&a.top>=0}});ok('visite '+(i+1)+' « '+z.t+' » : mascotte arrivée, élément visible, panneau à côté',arrive&&z.libre&&z.dedans);if(O)await p.screenshot({path:O+'/visite'+(i+1)+'.png'});await p.click('#gSuiv')}
await p.waitForTimeout(300);ok('la visite se ferme et rend la main',await p.evaluate(()=>document.getElementById('visite').hidden&&!document.querySelector('main').inert&&!document.querySelector('nav').inert));
await p.click('nav button[data-v=reglages]');await p.click('#goGuide');await p.keyboard.press('Escape');ok('Échap ferme la visite',await p.evaluate(()=>document.getElementById('visite').hidden));
ok('elle se balade surtout ('+[...libre].filter(s=>['marche','course','sautille','equilibre','saut','pend','grimpe'].includes(s)).length+' déplacements différents)',[...libre].some(s=>['marche','course','sautille','equilibre','saut'].includes(s)));
ok('0 erreur '+err.join(' | '),!err.length);await c.close();await b.close();process.exit(ko?1:0)})();
