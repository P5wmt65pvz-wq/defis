/* Le petit mot qu'on se passe en classe : une feuille à carreaux, un stylo quatre couleurs, on plie et on passe.
   Il va droit d'un téléphone à l'autre. Si l'ami n'est pas là, il attend dans la poche (E.moi.mots) que vous soyez ouverts en même temps.
   Un mot = {i: numéro, t: heure, x: phrase, c: encre de la phrase, d: traits} ; un trait = [encre, x0, y0, x1, y1…] sur une feuille de 1000 × 750.
   On garde les traits et pas une image : à l'arrivée, le dessin se refait sous les yeux, dans l'ordre où l'ami l'a fait. */
const MOTS=(()=>{
const ENCRES=['#2343C6','#1D1B33','#12784C','#D42A44'],L=1000,H=750,PLEIN=4000,NUM=/^\d{6,20}$/;
const borne=(v,m)=>Math.max(0,Math.min(m,Math.round(+v)||0)),encre=c=>Math.max(0,Math.min(3,Math.floor(+c)||0));
/* ce qui arrive d'un autre téléphone est toujours relu, rogné et compté */
function relit(m){if(!m||typeof m!=='object'||!NUM.test(m.i))return null;let reste=PLEIN;
  const d=(Array.isArray(m.d)?m.d.slice(0,200):[]).map(t=>{if(!Array.isArray(t)||t.length<3)return null;const o=[encre(t[0])];for(let k=1;k+1<t.length&&reste>0;k+=2,reste-=2)o.push(borne(t[k],L),borne(t[k+1],H));return o.length>2?o:null}).filter(Boolean);
  const r={i:String(m.i),t:Math.min(+m.t||Date.now(),Date.now()),x:texte(m.x,60),c:encre(m.c),d};return r.x||d.length?r:null}
E.mots=(Array.isArray(E.mots)?E.mots:[]).map(m=>{const r=relit(m);if(!r||!LETTRE.test(m.de))return null;r.de=m.de;r.lu=+m.lu||0;r.dit=m.dit?1:0;return r}).filter(Boolean).slice(-24);
E.moi.mots=objet(E.moi.mots);
function range(){const l=E.mots.filter(m=>m.lu);while(E.mots.length>24&&l.length)E.mots.splice(E.mots.indexOf(l.shift()),1);E.mots=E.mots.slice(-40);
  const k=Object.keys(E.moi.mots);for(const i of k){const m=E.moi.mots[i];if(!m||Date.now()-m.t>2592e6||(m.r&&k.length>20))delete E.moi.mots[i];else if(m.r)delete m.d}
  for(const i of Object.keys(E.moi.mots).slice(0,-20))delete E.moi.mots[i]}
const la=id=>!!(E.amis[id]&&!E.amis[id].archive),nonLu=id=>E.mots.find(m=>!m.lu&&la(m.de)&&(!id||m.de===id));

/* ================= le passage de main en main ================= */
function envoie(id){for(const [i,m] of Object.entries(E.moi.mots))if(m.a===id&&!m.r)envoieA(id,{t:'mot',m:{i,t:m.t,x:m.x,c:m.c,d:m.d}});
  for(const m of E.mots)if(m.de===id&&m.lu&&!m.dit){m.dit=1;envoieA(id,{t:'motLu',i:m.i})}}
function recoit(id,m){if(!la(id))return;
  if(m.t==='mot'){const x=relit(m.m);if(!x)return;envoieA(id,{t:'motOk',i:x.i});if(E.mots.some(q=>q.i===x.i&&q.de===id))return;x.de=id;x.lu=0;E.mots.push(x);range();ecrit();rendre();attend=1;annonce();return}
  const q=E.moi.mots[m.i];if(!q||q.a!==id)return;
  if(m.t==='motOk'&&!q.r){q.r=1;range();ecrit();rendre();if(Date.now()-q.t>2e4)toast(nomDe(id)+' a reçu ton petit mot.')}
  if(m.t==='motLu'&&!q.l){q.r=1;q.l=Date.now();range();ecrit();rendre();toast(nomDe(id)+' a déplié ton petit mot.')}}
/* un mot arrivé se signale quand on a les mains libres : jamais pendant des pompes, un jeu ou une fenêtre ouverte */
let attend=0;
function annonce(){if(!attend)return;const m=nonLu();if(!m){attend=0;return}if(VI.on||$('seance').classList.contains('on')||!$('jeuPlein').hidden||document.querySelector('dialog[open]')||document.hidden)return;
  const reste=SUITE.libre-performance.now();if(reste>0){setTimeout(annonce,reste+60);return}attend=0;froisse(.5);toast(nomDe(m.de)+' t\u2019a passé un petit mot.','Le déplier',()=>lire(m));const b=[...document.querySelectorAll('.copain')].find(x=>x.dataset.id===m.de);if(b)saute(b)}

/* ================= l'encre et le papier ================= */
function trait(g,t,fin=1e9,gras=1){const n=Math.min((t.length-1)/2,Math.ceil(fin));if(n<1)return;const X=i=>t[1+2*i],Y=i=>t[2+2*i];g.strokeStyle=g.fillStyle=ENCRES[t[0]];
  if(n<2){g.beginPath();g.arc(X(0),Y(0),7*gras,0,7);g.fill();return}
  let px=X(0),py=Y(0);for(let i=1;i<n;i++){const der=i===n-1,mx=der?X(i):(X(i)+X(i+1))/2,my=der?Y(i):(Y(i)+Y(i+1))/2;g.lineWidth=(9.4+2.4*Math.sin(i*.61+X(0)))*gras;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(X(i),Y(i),mx,my);g.stroke();px=mx;py=my}}
function lignes(g,x){const o=[''];for(const mot of x.split(' ')){const t=(o[o.length-1]+' '+mot).trim();if(g.measureText(t).width>830&&o[o.length-1])o.push(mot);else o[o.length-1]=t}return o.slice(0,4)}
/* part : de 0 (feuille blanche) à 1 (tout) ; d'abord la phrase, lettre à lettre, puis les traits */
function peint(c,m,part=1,gras=1){const g=c.getContext('2d'),k=c.width/L;g.setTransform(k,0,0,k,0,0);g.fillStyle='#fff';g.fillRect(0,0,L,H);g.lineCap=g.lineJoin='round';
  g.lineWidth=3*Math.sqrt(gras);g.strokeStyle='#C6CEF5';g.beginPath();for(let y=100;y<H;y+=100){g.moveTo(0,y);g.lineTo(L,y)}g.stroke();g.strokeStyle='#F08CA0';g.beginPath();g.moveTo(112,0);g.lineTo(112,H);g.stroke();
  const pts=m.d.reduce((a,t)=>a+(t.length-1)/2,0),lettres=m.x.length*3;let reste=part>=1?1e9:part*(pts+lettres);
  if(m.x){g.font='400 '+54*Math.min(1.25,Math.sqrt(gras))+'px Ecole';g.fillStyle=ENCRES[m.c];g.textBaseline='alphabetic';let n=Math.floor(reste/3);lignes(g,m.x).forEach((l,i)=>{if(n>0)g.fillText(l.slice(0,n),146,196+i*100);n-=l.length+1})}
  reste-=lettres;for(const t of m.d){if(reste<=0)break;trait(g,t,reste,gras);reste-=(t.length-1)/2}}
const police=()=>document.fonts?document.fonts.load('54px Ecole').catch(()=>{}):Promise.resolve();
/* le papier qu'on froisse : un souffle de bruit, filtré, très court */
function froisse(v=1){if(E.sons===false||!AC||AC.state!=='running')return;const n=Math.floor(AC.sampleRate*.3),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++){const u=i/n;d[i]=(Math.random()*2-1)*Math.pow(1-u,1.6)*(.35+.65*Math.abs(Math.sin(u*19)*Math.sin(u*47)))}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=3100;f.Q.value=.7;g.gain.value=.05*v;s.connect(f).connect(g).connect(AC.destination);s.start()}
const clic=()=>{if(E.sons===false)return;bip(1900,.018,.05);setTimeout(()=>bip(1300,.026,.05),52)};

/* ================= écrire ================= */
let M={pour:'',mot:null,ferme:0},couleur=0;const brouillons={},C=$('moC'),F=$('moF');
const vide=()=>({i:'',t:0,x:'',c:0,d:[]});
/* trois phrases toutes prêtes, qui collent à ce qui se passe : la première est souvent la bonne */
function phrases(P){const A=moiP(),c=cible(auj(),P.debut),bouge=(Q,sp)=>minutes(Q)>0||(!sp&&cible(auj(),Q.debut)>0&&fini(Q)),lui=bouge(P,P.sp),moi=bouge(A,E.moi.sp);if(excuse(P))return ['Repose-toi bien.','On te garde ta place.','Demain, tu rattrapes tout ?'];if(!c&&!P.sp&&!E.moi.sp)return ['On s\u2019échauffe ?','Vivement le premier jour.','À toi la première bille.'];
  if(lui&&moi)return ['Même heure demain ?','On fait une sacrée paire.','Respect.'];if(moi)return ['On t\u2019attend dans la cour !',P.sp?'À ton tour !':'Tes pompes refroidissent.','Allez, je te regarde.'];if(lui)return ['Bien joué. J\u2019arrive !','Attends-moi !','Laisse-moi une bille.'];return P.sp||E.moi.sp?['Séance ce soir ?','On y va ensemble ?','Le dernier a perdu.']:['On s\u2019y met ensemble ?','Le dernier a perdu.','C\u2019est l\u2019heure !']}
function taille(){const r=C.getBoundingClientRect(),w=Math.min(1000,Math.round((r.width||320)*Math.min(3,devicePixelRatio||1)));if(C.width!==w){C.width=w;C.height=Math.round(w*.75)}}
function montre(ecrire){$('dMot').classList.toggle('lecture',!ecrire);if(!$('dMot').open)$('dMot').showModal();$('dMot').scrollTop=0;taille()}
function ecrire(id){if(!la(id))return;const P=amiP(E.amis[id]);M={pour:id,mot:brouillons[id]=brouillons[id]||vide()};couleur=M.mot.c;$('moT').textContent='Un petit mot pour '+P.nom;$('moX').value=M.mot.x;
  C.setAttribute('aria-label','La feuille : dessine avec le doigt');$('moStylo').querySelectorAll('input').forEach(r=>r.checked=+r.value===couleur);$('moStylo').style.setProperty('--e',ENCRES[couleur]);
  $('moIdees').innerHTML=phrases(P).map(x=>'<button type="button">'+esc(x)+'</button>').join('');$('moNote').textContent=connecte(id)?'':'Il attendra dans ta poche que vous soyez là en même temps.';
  montre(1);dessus();police().then(dessus)}
const dessus=()=>{if(M.mot){peint(C,M.mot);F.classList.toggle('sale',!!M.mot.d.length);$('moAide').hidden=!!(M.mot.d.length||M.mot.x)}};
$('moIdees').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.textContent;$('moX').value=M.mot.x=M.mot.x===x?'':x;M.mot.c=couleur;dessus()});
$('moX').addEventListener('input',()=>{M.mot.x=$('moX').value.replace(/\s+/g,' ').slice(0,60);M.mot.c=couleur;dessus()});
$('moStylo').addEventListener('change',e=>{couleur=+e.target.value;$('moStylo').style.setProperty('--e',ENCRES[couleur]);clic()});
$('moGomme').onclick=()=>{if(!M.mot)return;if(M.mot.d.length)M.mot.d.pop();froisse(.3);dessus()};
/* le doigt : on ne garde un point que s'il avance, et on dessine le bout de trait tout de suite */
let T=null;const point=e=>{const r=C.getBoundingClientRect();return [borne((e.clientX-r.left)/r.width*L,L),borne((e.clientY-r.top)/r.height*H,H)]},place=()=>PLEIN-M.mot.d.reduce((a,t)=>a+t.length,0);
C.addEventListener('pointerdown',e=>{if($('dMot').classList.contains('lecture')||!M.pour||T||e.button)return;if(place()<8){toast('La feuille est pleine.');return}e.preventDefault();try{C.setPointerCapture(e.pointerId)}catch(x){}T={id:e.pointerId,t:[couleur,...point(e)]};M.mot.d.push(T.t);dessus()});
C.addEventListener('pointermove',e=>{if(!T||e.pointerId!==T.id)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of l.length?l:[e]){const [x,y]=point(q),t=T.t,n=t.length;if(Math.hypot(x-t[n-2],y-t[n-1])<6||place()<4)continue;t.push(x,y);const g=C.getContext('2d'),i=(t.length-1)/2,p=[t[0],...t.slice(Math.max(1,t.length-6))];if(i>1)trait(g,p)}});
const leve=e=>{if(T&&e.pointerId===T.id){T=null;dessus()}};C.addEventListener('pointerup',leve);C.addEventListener('pointercancel',leve);

/* ================= plier, déplier ================= */
function pliage(nom){const b=document.createElement('div'),moitie=y=>{const c=document.createElement('canvas');c.width=C.width;c.height=C.height/2;c.getContext('2d').drawImage(C,0,-y);return c};b.className='pliage';b.innerHTML='<div class="bas"></div><div class="haut"><i>Pour '+esc(nom)+'</i></div>';b.firstChild.append(moitie(C.height/2));b.lastChild.prepend(moitie(0));F.append(b);F.classList.add('plie');return b}
const ote=b=>{b.remove();F.classList.remove('plie')},delai=t=>new Promise(r=>setTimeout(r,t));
async function plier(){const id=M.pour,m=M.mot;m.x=texte(m.x,60);if(!m.x&&!m.d.length){saute(F);$('moAide').hidden=false;$('moX').focus();return}if(M.ferme)return;M.ferme=1;
  const i=String(Date.now())+Math.floor(Math.random()*90+10),ici=connecte(id);E.moi.mots[i]={a:id,t:Date.now(),x:m.x,c:m.c,d:m.d};delete brouillons[id];range();ecrit();envoie(id);froisse();let depart=F.getBoundingClientRect();
  if(!calme){dessus();const b=pliage(nomDe(id)),h=b.lastChild;h.animate([{transform:'rotateX(0deg)'},{transform:'rotateX(-180deg)'}],{duration:400,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});await delai(400);
    await b.animate([{transform:'none'},{transform:'translateY(-22%) rotate(-7deg) scale(.42)'}],{duration:240,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'}).finished.catch(()=>{});depart=b.getBoundingClientRect();$('dMot').close();ote(b)}
  else $('dMot').close();
  M.ferme=0;rendre();await passe(id,depart);const n=nomDe(id);toast(ici?'C\u2019est passé. Chut !':'C\u2019est plié. '+n+' le trouvera dès que vous serez là en même temps.')}
/* sur la cour, on voit le mot voler jusqu'à l'ami */
function passe(id,de){const b=[...document.querySelectorAll('.copain')].find(x=>x.dataset.id===id),r=b&&b.offsetParent&&b.getBoundingClientRect();if(calme||!r||r.bottom<60||r.top>innerHeight-120)return Promise.resolve();
  const p=document.createElement('i'),x0=de.left+de.width/2-20,y0=de.top+de.height/2-15,x1=r.left+r.width/2-20,y1=r.top+6;p.className='pli vole';document.body.append(p);
  return p.animate([{transform:'translate('+x0+'px,'+y0+'px) rotate(-7deg) scale(1.9)'},{transform:'translate('+(x0+x1)/2+'px,'+(Math.min(y0,y1)-54)+'px) rotate(190deg) scale(1.4)',easing:'ease-in'},{transform:'translate('+x1+'px,'+y1+'px) rotate(364deg) scale(1)'}],{duration:620,easing:'ease-out'}).finished.catch(()=>{}).then(()=>{p.remove();saute(b)})}

/* ================= lire ================= */
let film=0;
async function lire(m){if(!m)return;const neuf=!m.lu,n=nomDe(m.de),moi=++film;M={pour:'',mot:null,lu:m};$('moT').textContent='De la part '+de(n);C.setAttribute('aria-label','Petit mot '+de(n)+(m.x?' : '+m.x:' : un dessin'));$('moQuand').textContent=(jourISO(m.t)===auj()?'Aujourd\u2019hui, ':new Date(m.t).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/(\d) /,'$1\u00a0')+', ')+heure(m.t);
  if(neuf){m.lu=Date.now();if(connecte(m.de)){m.dit=1;envoieA(m.de,{t:'motLu',i:m.i})}ecrit()}
  montre(0);F.classList.remove('sale');$('moAide').hidden=true;$('moX').blur();await police();if(moi!==film)return;if(calme){peint(C,m);rendre();return}
  peint(C,m,0);froisse(.8);const b=pliage(E.moi.nom||'toi'),h=b.lastChild;h.animate([{transform:'rotateX(-180deg)'},{transform:'rotateX(0deg)'}],{duration:420,delay:240,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});await b.animate([{transform:'translateY(-22%) rotate(-7deg) scale(.42)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.3,1.3,.4,1)'}).finished.catch(()=>{});await delai(380);ote(b);
  if(moi===film)rejoue(m);rendre()}
/* le dessin se refait, dans l'ordre ; toucher la feuille le relance */
function rejoue(m){const moi=++film,pts=m.x.length*3+m.d.reduce((a,t)=>a+(t.length-1)/2,0),dur=Math.max(500,Math.min(3200,pts*13)),t0=performance.now(),image=t=>{if(moi!==film||!$('dMot').open)return;const u=Math.max(0,Math.min(1,(t-t0)/dur));peint(C,m,u);if(u<1)requestAnimationFrame(image)};requestAnimationFrame(image)}
$('moGo').onclick=plier;$('moRep').onclick=()=>{const id=M.lu&&M.lu.de;film++;if(id)ecrire(id)};
$('dMot').addEventListener('close',()=>{film++;T=null;F.querySelectorAll('.pliage').forEach(x=>x.remove());F.classList.remove('plie');M={pour:'',mot:null}});
C.addEventListener('click',()=>{if(M.lu&&!calme&&$('dMot').classList.contains('lecture')&&!F.classList.contains('plie'))rejoue(M.lu)});

/* ================= scotchés au mur : les deux derniers mots dépliés ================= */
function mur(){const l=E.mots.filter(m=>m.lu&&la(m.de)).slice(-2).reverse(),box=$('scotches'),cle=l.map(m=>m.i+nomDe(m.de)).join();$('cour').dataset.monde=Math.min(4,amisActifs().length+E.toc.length);if(box.dataset.k===cle)return;box.dataset.k=cle;$('cour').dataset.mots=l.length;
  box.innerHTML=l.map((m,i)=>'<button type="button" class="scotche s'+i+'" data-i="'+m.i+'" aria-label="Relire le petit mot '+esc(de(nomDe(m.de)))+'"><canvas width="264" height="198"></canvas></button>').join('');
  const fais=()=>box.querySelectorAll('.scotche').forEach(b=>{const m=E.mots.find(x=>x.i===b.dataset.i);if(m)peint(b.firstChild,m,1,2.1)});fais();police().then(fais);box.querySelectorAll('.scotche').forEach(b=>b.onclick=()=>lire(E.mots.find(x=>x.i===b.dataset.i)))}
/* ce que le cafteur en dit : les mots reçus, et ce que deviennent les tiens */
function faits(lim){const l=[];for(const m of E.mots)if(m.t>=lim&&la(m.de))l.push({t:m.t,k:'mot',id:m.de,n:m.lu?1:0,i:m.i});for(const m of Object.values(E.moi.mots))if(m.t>=lim&&la(m.a))l.push({t:m.l||m.t,k:'monmot',id:m.a,n:m.l?2:m.r?1:0});return l}
function reprend(x){for(const m of Array.isArray(x)?x.slice(-24):[]){const r=relit(m);if(r&&LETTRE.test(m.de)&&!E.mots.some(q=>q.i===r.i)){r.de=m.de;r.lu=+m.lu||0;r.dit=m.dit?1:0;E.mots.push(r)}}E.mots.sort((a,b)=>a.t-b.t);range()}
attend=nonLu()?1:0;$('goMot').onclick=()=>{const a=amiChoisi();$('dAmi').close();if(a)ecrire(a.id)};
return {ecrire,lire,envoie,recoit,annonce,nonLu,mur,faits,reprend,peint,trouve:i=>E.mots.find(m=>m.i===i)}})();
