'use strict';
/* Le moteur : données, amis, liaison entre téléphones, caméra, vidéos, sauvegardes, réglages.
   La cour (accueil, bulletin, album) est dans cour.js, les jeux dans jeux.js, la lumière du jour dans ciel.js. */
/* ================= données ================= */
const $=id=>document.getElementById(id);
const K='pompes.etat';
const jourISO=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
const auj=()=>jourISO(new Date());
const nbJ=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const objet=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const texte=(x,n)=>String(x==null?'':x).replace(/\s+/g,' ').trim().slice(0,n);
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FAIBLE=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=2;
function charge(){try{return JSON.parse(localStorage.getItem(K))||null}catch(e){return null}}
let E=charge()||{moi:{nom:'',jours:{}},debut:auj(),gage:'',heure:'18:30',id:null};
E.moi=objet(E.moi);if(E.gage==='il paie le resto')E.gage='';
const CASES=['jours','persos','duels','pouces','avis','caps','reps','cocotte','seances','sorties','votes','faites','libre']; // ce qui se range par clé dans E.moi, et qui part chez les amis
for(const k of [...CASES,'surnoms'])E.moi[k]=objet(E.moi[k]);if(!Array.isArray(E.moi.fil))E.moi.fil=[];if(!BILLES.some(b=>b.id===E.moi.bille))E.moi.bille='coccinelle';
/* v3 : plusieurs amis (E.amis), chacun garde une copie complète de l'autre. Migration de l'ancien E.pote / E.relie sans rien perdre. */
(function migre(){if(E.v>=3){E.amis=E.amis||{};return}
  try{const brut=localStorage.getItem(K);if(brut&&!localStorage.getItem('pompes.etat.v2'))localStorage.setItem('pompes.etat.v2',brut)}catch(e){}
  E.amis=E.amis||{};
  if(E.relie){const P=E.pote||{},a=E.amis[E.relie]={id:E.relie,nom:P.nom||'',vu:P.vu||0,ajoute:Date.now(),archive:0,att:[],
      e:{nom:P.nom||'',jours:P.jours||{},mod:P.mod||0,debut:E.debut}};
    try{const att=JSON.parse(localStorage.getItem('pompes.attente')||'[]');if(Array.isArray(att))a.att=att}catch(e){}
    E.choix=E.relie;E.ancien=E.relie}
  delete E.pote;delete E.relie;E.v=3;
  if(E.moi.nom)E.guideVu=E.guideVu||1; // ancien joueur : pas de visite imposée (il peut la revoir dans Réglages)
})();
/* E.grille : mon lien d'invitation (identifiant à part, 30 jours). E.toc : les grilles devant lesquelles j'attends qu'on m'ouvre. */
const GRILLE=/^[a-z2-9]{12}$/,MOIS=2592e6;E.toc=(Array.isArray(E.toc)?E.toc:[]).filter(x=>x&&GRILLE.test(x.g)&&Date.now()-x.t<MOIS).slice(0,5);if(E.grille&&!(GRILLE.test(E.grille.id)&&Date.now()-E.grille.t<MOIS))delete E.grille;
/* la bande : un nom sur le mur et un pacte, les mêmes chez tout le monde (le plus récent gagne). L'ancien « gage » devient la ligne « Sinon ». */
E.bande=objet(E.bande);if(!E.bande.sinon&&E.gage)E.bande.sinon=E.gage;
function ecrit(){try{localStorage.setItem(K,JSON.stringify(E));return true}catch(e){toast('Plus de place ici : sauvegarde dans un fichier depuis les réglages');return false}}
function sauve(){E.moi.mod=Date.now();ecrit();pourSW()}
/* le défi pompes est un défi parmi d'autres : sans lui (E.moi.sp), son premier jour n'arrive jamais et rien n'est dû */
const JAMAIS='2999-01-01',debM=()=>E.moi.sp?JAMAIS:E.debut;
const debOf=j=>(j&&j.debut)||debM();
const numJour=(d=auj(),deb=debM())=>nbJ(deb,d)+1;
const cible=(d=auj(),deb=debM())=>Math.max(0,numJour(d,deb));
const fait=(j,d=auj())=>(j&&j.jours&&j.jours[d])||0;
const moiP=()=>({nom:E.moi.nom||'Moi',jours:E.moi.jours,debut:debM(),pouces:E.moi.pouces,seances:E.moi.seances,but:E.moi.but||0,moi:1});
const amiP=a=>a?{sp:a.e&&a.e.sp?1:0,nom:(a.e&&a.e.nom)||a.nom||'Ami',jours:(a.e&&a.e.jours)||{},debut:a.e&&a.e.sp?JAMAIS:(a.e&&a.e.debut)||E.debut,pouces:(a.e&&a.e.pouces)||{},seances:(a.e&&a.e.seances)||{},but:(a.e&&a.e.but)||0,id:a.id}:null;
const amisActifs=()=>Object.values(E.amis).filter(a=>!a.archive).sort((x,y)=>(x.ajoute||0)-(y.ajoute||0));
const amisRetires=()=>Object.values(E.amis).filter(a=>a.archive);
function amiChoisi(){const l=amisActifs();return l.find(a=>a.id===E.choix)||l[0]||null}
const fini=(j,d=auj())=>{const c=cible(d,debOf(j));return c>0&&fait(j,d)>=c};
/* « Pouce ! » : un mot d'excuse vaut pour la journée, sauf si la bande l'a refusé (v = 0). Ce jour-là ne casse pas la série, mais les billes manquent au bocal. */
const pouceDe=(j,d=auj())=>(j&&j.pouces&&j.pouces[d])||null;
const excuse=(j,d=auj())=>{const p=pouceDe(j,d);return !!p&&p.v!==0&&!fini(j,d)};
function serie(j){if(!j)return 0;const db=debOf(j);let n=0,d=new Date(auj()+'T12:00');if(!fini(j))d.setDate(d.getDate()-1);
  for(;;){const k=jourISO(d);if(nbJ(db,k)<0)break;if(fini(j,k))n++;else if(!excuse(j,k))break;d.setDate(d.getDate()-1)}return n}
function premierRate(j){if(!j)return null;const db=debOf(j);for(let k=new Date(db+'T12:00');jourISO(k)<auj();k.setDate(k.getDate()+1)){const s=jourISO(k);if(!fini(j,s)&&!excuse(j,s))return s}return null}
function total(j){return j?Object.values(j.jours||{}).reduce((a,b)=>a+(+b||0),0):0}
/* une minute de sport = une bille, comme une pompe (180 par jour au plus). Rangé par jour une fois pour toutes, tant que rien ne s'ajoute. */
const PARJ=new WeakMap();
function parJour(j){const o=j&&j.seances;if(!o)return {};const n=Object.keys(o).length;let c=PARJ.get(o);if(!c||c.n!==n){c={n,d:{}};for(const s of Object.values(o))c.d[s.j]=Math.min(180,(c.d[s.j]||0)+s.m);PARJ.set(o,c)}return c.d}
const minutes=(j,d=auj())=>parJour(j)[d]||0,billesJ=(j,d=auj())=>fait(j,d)+minutes(j,d);
const totalB=j=>total(j)+Object.values(parJour(j)).reduce((a,b)=>a+b,0);
/* une séance promise dans la semaine vaut 20 billes dans l'objectif du bocal */
const PARSEANCE=20;
const pl=(n,m)=>n+'\u00a0'+m+(n>1?'s':'');
const fr=n=>Math.round(n).toLocaleString('fr-FR');
const heure=t=>{const d=new Date(t);return d.getHours()+' h '+String(d.getMinutes()).padStart(2,'0')};
const esc=x=>String(x).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const liste=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' et '+l[l.length-1];
/* « de » devant un prénom : d'Emma, de Lucas */
const de=n=>(/^[aeiouyhàâäéèêëîïôöùûü]/i.test(n)?'d\u2019':'de ')+n;
/* un petit mot en bas de l'écran ; avec un bouton, il laisse huit secondes pour revenir en arrière */
function toast(t,nom,f){const e=$('toast');e.textContent=t;if(nom){const b=document.createElement('button');b.type='button';b.textContent=nom;b.onclick=()=>{e.classList.remove('on');f()};e.append(b)}e.classList.toggle('agit',!!nom);e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),nom?8000:Math.max(2600,t.length*62))}
const ic=n=>'<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
function saute(el){if(calme)return;el.classList.remove('saute');void el.offsetWidth;el.classList.add('saute')}
function depuis(t){if(!t)return 'jamais';const m=Math.round((Date.now()-t)/6e4);return m<2?"à l\u2019instant":m<60?'il y a '+m+'\u00a0min':m<1440?'il y a '+Math.round(m/60)+' h':'il y a '+pl(Math.round(m/1440),'jour')}
function joursEcoules(deb=E.debut){return Math.max(0,Math.min(365,numJour(auj(),deb)))}
function dateJ(i,deb=E.debut){const d=new Date(deb+'T12:00');d.setDate(d.getDate()+i);return jourISO(d)}
function parcours(j){const db=debOf(j),o={ok:0,exc:0,rate:0,best:0,dus:0,rab:0};let c=0;for(let i=0;i<joursEcoules(db);i++){const k=dateJ(i,db);if(fini(j,k)){o.ok++;c++;o.best=Math.max(o.best,c)}else if(excuse(j,k))o.exc++;else if(k<auj()){o.rate++;c=0}const c0=cible(k,db);if(k<=auj())o.dus+=c0;if(c0>0)o.rab+=Math.max(0,fait(j,k)-c0)}return o}
const reussis=j=>parcours(j).ok,meilleure=j=>parcours(j).best;
function semaine(j,dec){let t=0;for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i-7*dec);t+=fait(j,jourISO(d))}return t}
function stats(j){const p=parcours(j),n=p.ok+p.rate,tot=total(j);return {tot,auj:fait(j),serie:serie(j),best:p.best,rec:Math.max(0,...Object.values(j.jours||{})),reussis:p.ok,rates:p.rate,excuses:p.exc,taux:n?Math.round(p.ok*100/n):0,rab:p.rab,dus:p.dus,moy:joursEcoules(debOf(j))?Math.round(tot/joursEcoules(debOf(j))):0,sem:semaine(j,0),semP:semaine(j,1)}}
/* la semaine va du lundi au dimanche */
function lundi(dec=0){const d=new Date(auj()+'T12:00');d.setDate(d.getDate()-(d.getDay()+6)%7-7*dec);return d}
const joursSem=(dec=0)=>{const l=lundi(dec);return Array.from({length:7},(_,i)=>{const d=new Date(l);d.setDate(l.getDate()+i);return jourISO(d)})};
function totSemaine(j,dec=0){return joursSem(dec).reduce((t,k)=>t+(+fait(j,k)||0),0)}
const billesSem=(j,dec=0)=>joursSem(dec).reduce((t,k)=>t+billesJ(j,k),0),seancesSem=(j,dec=0)=>{const l=new Set(joursSem(dec));return Object.values((j&&j.seances)||{}).filter(s=>l.has(s.j)).length};
function classement(dec=0){const l=[{moi:1,nom:E.moi.nom||'Moi',n:billesSem(moiP(),dec)}];
  for(const a of amisActifs()){const P=amiP(a),L=SY.live[a.id];l.push({id:a.id,nom:P.nom,n:billesSem(P,dec)+(!dec&&L&&L.on?Math.max(0,L.n-fait(P)):0)})} // une séance en cours compte déjà
  l.sort((a,b)=>b.n-a.n||(b.moi||0)-(a.moi||0));l.forEach(x=>x.r=1+l.filter(y=>y.n>x.n).length);return l}

/* ================= le cafteur : ce qui s'est passé, daté, partagé avec la bande ================= */
const FAITS=['fait','part','plus','echauf','pouce','avis','serie','duel','cap','rep','capfait','cocotte','soleil','marelle','morpion','vignette','bande','pacte','signe','seance','rdv','photo','evol','sortie','signeS','allee'];
function note(k,x){const f=E.moi.fil,d=auj();if(['fait','part','plus','echauf'].includes(k))for(let i=f.length-1;i>=0;i--)if(jourISO(f[i].t)===d&&(f[i].k===k||(k==='fait'&&f[i].k==='part')))f.splice(i,1);
  f.push(Object.assign({t:Date.now(),k},x));if(f.length>40)f.splice(0,f.length-40)}
const PALIERS=[3,7,14,21,30,50,75,100,150,200,250,300,365];
/* des pompes de plus aujourd'hui : la seule porte d'entrée */
function ajoutePompes(n){const d=auj(),avant=fait(E.moi),c=cible(),ap=avant+n;E.moi.jours[d]=ap;
  if(c<1)note('echauf',{n:ap});else if(ap<c)note('part',{n:ap,c});else if(avant<c){note('fait',{n:ap,c});if(!avant){E.moi.unCoup=E.moi.unCoup||d;E.uneFois=d}const s=serie(E.moi);if(PALIERS.includes(s))note('serie',{n:s})}else note('plus',{n:ap-c});
  nourrit(n);sauve();return {avant,ap,c}}
/* chaque bille gagnée nourrit la créature qui t'accompagne */
function nourrit(n){const id=monPerso();E.moi.nourri[id]=Math.max(0,(E.moi.nourri[id]||0)+n)}
/* une séance de sport : son nom, sa durée, ses exercices */
function ajouteSeance({n,m,x=[],k='libre'}){const t=Date.now(),s={n:texte(n,40)||'Une séance',m:Math.max(1,Math.min(180,Math.round(m))),x:x.slice(0,14).map(e=>texte(e,60)).filter(Boolean),k,t,j:auj()};E.moi.seances[t]=s;E.moi.rdv=null;note('seance',{x:s.n,n:s.m,d:String(t)});nourrit(s.m);sauve();return s}
/* ---- ce qui vient d'un autre téléphone est vérifié avant d'être gardé ---- */
const JOUR=/^\d{4}-\d\d-\d\d$/,LETTRE=/^pompes-\d{1,40}$/;
function propre(o,cle,f,max=400){const r={};for(const [k,v] of Object.entries(objet(o)).slice(-max))if(cle.test(k)){const x=f(v);if(x!==undefined)r[k]=x}return r}
const PR={jours:o=>propre(o,JOUR,v=>typeof v==='number'&&v>0?Math.min(5000,Math.floor(v)):undefined,2000),
  pouces:o=>propre(o,JOUR,v=>v&&typeof v==='object'?{m:texte(v.m,60),t:+v.t||0,v:v.v===0?0:1}:undefined),
  avis:o=>propre(o,/^pompes-\d{1,40}\|\d{4}-\d\d-\d\d$/,v=>v&&(v.a===1||v.a===-1)?{a:v.a,t:+v.t||0}:undefined,200),
  caps:o=>propre(o,/^\d{1,20}$/,v=>v&&LETTRE.test(v.a)?{a:v.a,x:texte(v.x,80),t:+v.t||0}:undefined,40),
  reps:o=>propre(o,/^\d{1,20}$/,v=>v&&typeof v==='object'?{r:v.r?1:0,f:+v.f||0,t:+v.t||0}:undefined,40),
  cocotte:o=>propre(o,JOUR,v=>v&&typeof v==='object'?{i:Math.max(0,Math.floor(+v.i)||0),ok:v.ok?1:0}:undefined),
  seances:o=>propre(o,/^\d{1,20}$/,v=>v&&typeof v==='object'&&JOUR.test(v.j)&&+v.m>0?{n:texte(v.n,40),m:Math.min(180,Math.floor(+v.m)),x:(Array.isArray(v.x)?v.x:[]).slice(0,14).map(e=>texte(e,60)).filter(Boolean),k:texte(v.k,10),t:+v.t||0,j:v.j}:undefined,1500),
  sorties:o=>propre(o,/^\d{1,20}$/,v=>v&&typeof v==='object'&&texte(v.x,60)?{x:texte(v.x,60),j:JOUR.test(v.j)?v.j:'',h:/^\d\d:\d\d$/.test(v.h)?v.h:'',l:texte(v.l,60),t:+v.t||0,off:v.off?1:0}:undefined,60),
  votes:o=>propre(o,/^pompes-\d{1,40}\|\d{1,20}$/,v=>v&&(v.a===1||v.a===-1)?{a:v.a,t:+v.t||0}:undefined,200),
  libre:o=>propre(o,/^\d{4}-\d\d-\d\d[mas]$/,v=>v&&typeof v==='object'?{t:+v.t||0,o:v.o?1:0}:undefined,60),
  faites:o=>propre(o,/^pompes-\d{1,40}\|\d{1,20}$/,v=>v&&typeof v==='object'?{t:+v.t||0,x:texte(v.x,60)}:undefined,300),
  nourri:o=>propre(o,/^[a-z]{1,12}$/,v=>+v>0?Math.min(1e6,Math.floor(+v)):undefined,20),
  rdv:r=>r&&typeof r==='object'&&JOUR.test(r.j)&&/^\d\d:\d\d$/.test(r.h)?{j:r.j,h:r.h,x:texte(r.x,40),t:+r.t||0}:null,
  fil:l=>(Array.isArray(l)?l:[]).slice(-40).map(e=>{if(!e||!FAITS.includes(e.k)||!(+e.t>0))return null;const r={t:Math.min(+e.t,Date.now()+6e5),k:e.k};for(const c of ['n','c','m','l','a','s'])if(e[c]!==undefined&&typeof e[c]==='number'&&isFinite(e[c]))r[c]=e[c];for(const [c,x] of [['x',80],['nom',26],['id',50],['p',12],['d',24]])if(typeof e[c]==='string')r[c]=texte(e[c],x);return r}).filter(Boolean),
  bande:b=>{b=objet(b);return {nom:texte(b.nom,26),si:texte(b.si,60),sinon:texte(b.sinon,60),mod:+b.mod||0,par:texte(b.par,20)}}};
function prendBande(b){const n=PR.bande(b);if(!(n.mod>(E.bande.mod||0))||n.mod>Date.now()+864e5)return false;const av=E.bande.nom;E.bande=n;E.gage=n.sinon;if(n.nom&&n.nom!==av&&av)toast('La bande s\u2019appelle maintenant '+n.nom);return true}
function changeBande(x){Object.assign(E.bande,x,{mod:Date.now(),par:E.moi.nom||''});E.gage=E.bande.sinon||'';sauve();rendre();diffuse()}

/* ================= navigation ================= */
let dejaRendu=0,PRET={stats:0,persos:''};
const inactif=window.requestIdleCallback||(f=>setTimeout(f,200));
function vaVers(v,cible){if(!$('v-'+v))return;const avant=document.body.dataset.vue;document.body.dataset.vue=v;
  document.querySelectorAll('nav button').forEach(x=>{const on=x.dataset.v===v;x.classList.toggle('on',on);if(on)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
  document.querySelectorAll('.vue').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  if(v==='progres'){rendreProgres();montrePreuves()}if(v==='persos')rendrePersos();if(v==='reglages'){remplirReglages();rendreAmis();etatStockage()}if(v==='jeux')rendreJeux();if(v==='sorties')SORTIES.rendre();if(v==='accueil')rendre();
  if(avant!==v&&!calme)$('v-'+v).animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.3,1)'});
  if(cible)setTimeout(()=>$(cible).scrollIntoView({behavior:calme?'auto':'smooth',block:'start'}),60);else scrollTo(0,0);if(typeof guideSuit==='function')guideSuit(v)}
document.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>vaVers(b.dataset.v)));

/* ================= sons : du verre, très discret ================= */
let AC=null;function bip(f=660,d=.09,v=.08){try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
let dernierTinte=0,vaisselle=null;function tinte(force=.5,r=12){if(E.sons===false||document.hidden||!AC||AC.state!=='running')return;const t=AC.currentTime;if(t-dernierTinte<.028)return;dernierTinte=t;
  if(!vaisselle){vaisselle=AC.createGain();vaisselle.gain.value=.5;const c=AC.createDynamicsCompressor();vaisselle.connect(c).connect(AC.destination)}
  const f=(2300+Math.random()*900)*Math.pow(12/Math.max(5,r),.45),v=.012+.05*force*force;
  for(const [k,a,d] of [[1,1,.075],[2.76,.45,.045],[5.4,.2,.025]]){if(f*k>18000)continue;const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.0015);g.gain.exponentialRampToValueAtTime(.00005,t+d*(1+force));o.connect(g).connect(vaisselle);o.start(t);o.stop(t+d*2.2)}}
addEventListener('pointerdown',()=>{try{AC=AC||new AudioContext();if(AC.state==='suspended')AC.resume()}catch(e){}},{passive:true});

/* ================= séance ================= */
let S={n:0,mode:'cam',stream:null,rec:null,morceaux:[],lm:null,run:false,etat:'haut',ang:null,base:null,jeu:null};
function majCompte(){const c=cible(),tot=fait(E.moi)+S.n;$('sN').textContent=S.n;
  $('sReste').textContent=tot>=c?(c?'Objectif atteint, '+tot+' sur '+c:''):'Reste '+(c-tot);envoieTous({t:'live',n:tot,c,on:true});if(DU&&DU.ph==='go')dMsg('n',{n:S.n});majDuel();coach()}
function plus(){if(DU&&DU.ph!=='go')return;if(S.jeu&&S.jeu.pompe&&S.jeu.pompe()===false)return;S.n++;S.flash=1;const tot=S.n+fait(E.moi),c=cible();versePompe();if(c&&tot===c){SC.tampon=performance.now();SC.b&&SC.b.secoue(.55)}
  majCompte();bip(c&&tot>=c?990:660,.09,.06);if(navigator.vibrate)navigator.vibrate(30)}
$('moins').onclick=()=>{if(S.n>0&&!(DU&&DU.ph!=='go')){S.n--;SC.b&&SC.b.retire(()=>1,1);majCompte()}};
$('goTouch').onclick=()=>ouvrir('toucher');$('goCam').onclick=()=>$('goCam').dataset.inv?ouvreRelier():choixMusique();$('goEncore').onclick=choixMusique;
/* musique de fond : on la choisit juste avant de se filmer, le dernier choix est retenu */
const MUC={aucune:['#B9B0D8','#8A7FB4'],energie:['#FFC928','#FF7A2E'],rap:['#B583FF','#6E35E0'],epique:['#FF7E9C','#D8283F'],chill:['#5BE0B4','#1B9CC4'],mienne:['#7CC7FF','#3E7BF2']};
let muNom='',muPart=false;
function muRang(){const joue=MU.active?E.musique:'';$('muListe').innerHTML='';
  for(const m of [{id:'aucune',nom:'Aucune',mot:'Vidéo muette'},...MU.STYLES,{id:'mienne',nom:muNom||'Ma musique',mot:muNom?'Ma musique':'Un fichier à toi'}]){
    const b=document.createElement('button'),on=E.musique===m.id;b.className='mu'+(on?' on':'')+(joue===m.id?' joue':'');b.style.cssText='--a:'+MUC[m.id][0]+';--b:'+MUC[m.id][1];
    b.type='button';b.dataset.m=m.id;b.setAttribute('aria-pressed',on);b.innerHTML='<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="q"><b></b><small></small></span>';b.querySelector('b').textContent=m.nom;b.querySelector('small').textContent=m.mot;$('muListe').appendChild(b)}
  $('muChange').hidden=!(muNom&&E.musique==='mienne');$('muVolBox').hidden=E.musique==='aucune'}
async function muChoisit(id){E.musique=id;ecrit();$('muNote').textContent='';MU.stop();muRang();$('muListe').querySelector('[data-m="'+id+'"]').focus();
  try{AC=AC||new AudioContext();AC.resume();if(id!=='aucune'){await MU.joue(id,AC);if(!calme&&MA.perchee()&&['assis','repos','cherche','coucou'].includes(MA.etat()))MA.force('danse',3)}}catch(e){$('muNote').textContent='Cette musique ne se lance pas sur cet appareil.'}
  if($('dMusique').open&&E.musique===id)$('muListe').querySelectorAll('.mu').forEach(d=>d.classList.toggle('joue',MU.active&&d.classList.contains('on')))}
async function choixMusique(){try{AC=AC||new AudioContext();AC.resume()}catch(e){}const m=await MU.mienne();muNom=m?m.nom:'';if(!MUC[E.musique]||(E.musique==='mienne'&&!m))E.musique='aucune';if(typeof E.musVol!=='number')E.musVol=.6;
  MU.volume(E.musVol);$('muVol').value=Math.round(E.musVol*100);$('muNote').textContent='';muPart=false;muRang();if(!$('dMusique').open)$('dMusique').showModal();$('muGo').focus();if(AC)MU.prepare(E.musique,AC)}
$('muListe').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m==='mienne'&&!muNom)$('muFich').click();else muChoisit(b.dataset.m)};
$('muChange').onclick=()=>$('muFich').click();
$('muFich').onchange=async()=>{const f=$('muFich').files[0];$('muFich').value='';if(!f)return;MU.stop();$('muNote').textContent='Un instant…';
  try{muNom=await MU.garde(f);if($('dMusique').open)muChoisit('mienne')}catch(e){const m=await MU.mienne();muNom=m?m.nom:'';if(!m&&E.musique==='mienne')E.musique='aucune';muRang();$('muNote').textContent=e.message==='trop gros'?'Ce fichier est trop lourd (60 Mo au maximum).':'Ce fichier ne se lit pas ici. Essaie un MP3 ou un M4A.'}};
$('muVol').oninput=()=>{E.musVol=$('muVol').value/100;MU.volume(E.musVol)};$('muVol').onchange=()=>ecrit();
$('muGo').onclick=()=>{MU.stop();if(E.musique==='mienne')MU.arme();muPart=true;$('dMusique').close();ouvrir('cam')};
$('dMusique').addEventListener('close',()=>{if(!muPart)MU.stop()});
function muLance(){const m=E.musique;if(!MUC[m]||m==='aucune'||!AC)return;MU.volume(typeof E.musVol==='number'?E.musVol:.6);MU.muet(false);$('muCoupe').hidden=false;$('muCoupe').setAttribute('aria-pressed','false');
  MU.joue(m,AC).then(ok=>{if(!ok&&S.run)$('muCoupe').hidden=true}).catch(()=>{$('muCoupe').hidden=true})}
$('muCoupe').onclick=()=>{const m=$('muCoupe').getAttribute('aria-pressed')!=='true';$('muCoupe').setAttribute('aria-pressed',m);MU.muet(m)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.run&&AC&&AC.state!=='running')AC.resume().catch(()=>{})});
$('zone').addEventListener('pointerdown',e=>{e.preventDefault();plus()});
let WL=null;async function ouvrir(mode){try{WL=await navigator.wakeLock?.request('screen')}catch(e){}S.n=0;S.mode=mode;SUITE.video=false;$('toast').classList.remove('on');S.etat='haut';S.ang=null;S.base=null;S.morceaux=[];S.flash=0;SC.sig='';SC.base=0;SC.tampon=0;SC.fond=null;S.run=true;
  $('seance').className='on '+(mode==='toucher'?'toucher':'cam')+(DU?' duel':'')+(S.jeu?' jeu':'');$('conseil').className='conseil';$('fin').textContent=S.jeu?'J\u2019arrête là':'J\u2019ai fini';$('moins').hidden=!!S.jeu;$('stop').setAttribute('aria-label',S.jeu?'Arrêter le jeu':DU?'Lâcher la corde':'Annuler cette série');majCompte();
  $('conseil').textContent=mode==='toucher'?'Une touche, une pompe : le nez marche très bien.':'Ouverture de la caméra…';
  try{AC=AC||new AudioContext();AC.resume()}catch(e){}
  if(mode==='cam')demarreCam();else{requestAnimationFrame(boucleCam);duelPret();if(S.jeu)S.jeu.pret()}}
/* les billes de la séance : elles tombent en bas de l'image, et donc aussi dans la vidéo enregistrée */
const SC={b:null,sig:'',base:0,r:20,tampon:0,t:0,fond:null};
function billesSeance(W,H){const c=cible(),tot=fait(E.moi)+S.n;if(!SC.base||tot>SC.base*2)SC.base=Math.max(10,c,Math.ceil(tot*1.2));const sig=W+'x'+H+'|'+SC.base+E.moi.bille;if(SC.sig===sig)return;SC.sig=sig;
  const u=Math.min(W,H)/360;SC.r=Math.max(5*u,Math.min(30*u,Math.sqrt(W*H*.19/(Math.PI*SC.base))));SC.b=creeBocal(null,{x:0,y:-300,w:W,h:H+300,rc:34*u,col:W,colH:0});if(FAIBLE)SC.b.leger();SC.b.quandChoc(tinte);
  SC.b.remplis(Array.from({length:Math.min(tot,400)},()=>({id:E.moi.bille,r:SC.r})))}
function versePompe(){if(SC.b)SC.b.verse([{id:E.moi.bille,r:SC.r}],0)}
const TAMPONS={};function tampImg(nom,c){const k=nom+c;if(TAMPONS[k])return TAMPONS[k].cv;const o=TAMPONS[k]={cv:null},i=new Image();i.onload=()=>{const v=document.createElement('canvas');v.width=i.width;v.height=i.height;const g=v.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,v.width,v.height);o.cv=v};i.src='decor/'+nom+'.webp';return null}
/* image composée : la vidéo enregistrée = caméra (effet miroir) + billes + compteur. Au doigt, le sol de la cour remplace la caméra. */
function taille(){const r=innerWidth/innerHeight,d=Math.min(2,devicePixelRatio||1),L=720,cam=S.mode==='cam';const W=!cam?Math.round(innerWidth*d):r<1?Math.round(L*r):L,H=!cam?Math.round(innerHeight*d):r<1?L:Math.round(L/r);
  for(const c of [$('vue'),$('squel')])if(c.width!==W||c.height!==H){c.width=W;c.height=H;SC.fond=null}return [W,H]}
function cadre(v,W,H){const vw=v.videoWidth||640,vh=v.videoHeight||480,k=Math.max(W/vw,H/vh);return {k,ox:(W-vw*k)/2,oy:(H-vh*k)/2,vw,vh}}
const coul=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
/* téléphone couché : le compteur passe à droite, les boutons restent à gauche */
const milieu=H=>H*(COUCHE.matches?.48:S.jeu?.52:.42),axe=W=>COUCHE.matches&&S.mode!=='cam'?W*.74:W/2;
function fondDoigt(W,H){if(SC.fond)return SC.fond;const c=SC.fond=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),u=Math.min(W,H)/360;g.fillStyle=coul('--sol');g.fillRect(0,0,W,H);
  const t0=tampImg('cercle','#FFF9EA');if(DU){const r=$('tire').getBoundingClientRect(),d=W/innerWidth,x=(r.left+r.width/2)*d,y=(r.bottom-r.height*.09)*d,z=Math.min(r.width*1.02,innerWidth*.99)*d;g.fillStyle=coul('--sol2');g.beginPath();g.ellipse(x,y,z*.47,z*.145,0,0,7);g.fill();if(t0)g.drawImage(t0,x-z/2,y-z*.16,z,z*.32);else SC.fond=null;return c}
  g.fillStyle=coul('--sol2');g.beginPath();g.arc(axe(W),milieu(H),Math.min(W,H)*(S.jeu?.38:.43),0,7);g.fill();const t=t0,z=Math.min(W,H)*(S.jeu?.81:.92);if(t)g.drawImage(t,axe(W)-z/2,milieu(H)-z/2,z,z);else SC.fond=null;return c}
function compose(t=performance.now()){const v=$('cam'),[W,H]=taille(),g=$('vue').getContext('2d'),u=Math.min(W,H)/360,cam=S.mode==='cam',J=S.jeu&&S.jeu.affiche&&S.jeu.affiche(),c=J?1:cible(),tot=J?J[0]:fait(E.moi)+S.n,sous=J?J[1]:'sur '+c;if(cam&&v.readyState<2)return;if(!cam&&S.jeu&&S.jeu.scene){if(!SC.fond){SC.fond=1;g.fillStyle=coul('--sol');g.fillRect(0,0,W,H)}return}
  if(cam){const f=cadre(v,W,H);g.save();g.translate(W,0);g.scale(-1,1);g.drawImage(v,f.ox,f.oy,f.vw*f.k,f.vh*f.k);g.restore()}else g.drawImage(fondDoigt(W,H),0,0);
  billesSeance(W,H);SC.b.avance(Math.min(.04,Math.max(.001,(t-SC.t)/1000)));SC.t=t;
  if(!cam&&!DU){const k=1+S.flash*.09;g.save();g.translate(axe(W),milieu(H));g.scale(k,k);g.textAlign='center';g.fillStyle='#FFF9EA';g.strokeStyle='#2B1660';g.lineJoin='round';const z=(tot>99?132:J?150:180)*u;g.font=z+'px Bagel,sans-serif';g.lineWidth=11*u;g.strokeText(String(tot),0,z*.33);g.translate(0,-5*u);g.fillText(String(tot),0,z*.33);g.restore();
    g.textAlign='center';g.fillStyle='#2B1660';if(c){g.font='700 '+20*u+'px Rubik,sans-serif';g.fillStyle=coul('--dessus');g.fillText(sous,axe(W),milieu(H)+(J?80:92)*u)}}
  SC.b.peins(g,0,0,1);S.flash=Math.max(0,S.flash-(cam?.06:.05));
  if(cam&&DU)peinsCorde(g,W);else if(cam){const n=String(tot);g.font=54*u+'px Bagel,sans-serif';const lt=g.measureText(n).width;g.font='700 '+14*u+'px Rubik,sans-serif';const s=J?sous:c?'sur '+c+' · jour '+numJour():'échauffement',bw=Math.max(lt,g.measureText(s).width)+30*u,bh=88*u,x=W-bw-14*u,y=14*u;
    g.save();g.translate(x+bw/2,y+bh/2);g.rotate(.03);g.scale(1+S.flash*.08,1+S.flash*.08);g.fillStyle='#2B1660';g.beginPath();g.roundRect(-bw/2-3*u,-bh/2-3*u,bw+6*u,bh+10*u,[20*u,17*u,21*u,16*u]);g.fill();g.fillStyle='#FFF9EA';g.beginPath();g.roundRect(-bw/2,-bh/2,bw,bh,[17*u,14*u,18*u,13*u]);g.fill();
    g.textAlign='center';g.fillStyle='#2B1660';g.font=54*u+'px Bagel,sans-serif';g.fillText(n,0,12*u);g.font='700 '+14*u+'px Rubik,sans-serif';g.fillText(s,0,33*u);g.restore()}
  const te=t-SC.tampon,im=tampImg('t-fait','#D8283F');if(SC.tampon&&te<2600&&im&&!DU){const k=te<160?2.1-1.1*te/160:1,z=230*u;g.save();g.globalAlpha=te>2200?(2600-te)/400:Math.min(1,te/90);g.translate(axe(W),H*(cam?.36:.2));g.rotate(-.2);g.scale(k,k);g.fillStyle='rgba(255,249,234,.94)';g.beginPath();g.roundRect(-z*.52,-z*im.height/im.width*.53,z*1.04,z*im.height/im.width*1.06,14*u);g.fill();g.drawImage(im,-z/2,-z*im.height/im.width/2,z,z*im.height/im.width);g.restore()}}
async function demarreCam(){
  try{S.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false})}
  catch(e){S.run=false;muLance();await ouvrir('toucher');$('conseil').textContent='Pas de caméra ici : touche l\u2019écran à chaque pompe.';return}
  const v=$('cam');v.srcObject=S.stream;await v.play().catch(()=>{});
  S.run=true;requestAnimationFrame(boucleCam);
  /* avec une musique, sa piste part dans la vidéo ; si l'appareil refuse, on filme sans le son */
  let piste=null;if(MUC[E.musique]&&E.musique!=='aucune'&&AC){try{piste=MU.sortie(AC)}catch(e){}}
  const film=son=>{try{const t=(son?['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/mp4','video/webm;codecs=vp9,opus','video/webm']:['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm']).find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
    if(!t||!$('vue').captureStream)return false;const fl=$('vue').captureStream(30);if(son)fl.addTrack(son);const rec=new MediaRecorder(fl,{mimeType:t,videoBitsPerSecond:1200000,...(son?{audioBitsPerSecond:128000}:{})});rec.ondataavailable=e=>e.data.size&&S.morceaux.push(e.data);rec.start(1000);S.rec=rec;$('recTag').hidden=false;return true}catch(e){return false}};
  if(!(piste&&film(piste)))film(null);muLance();
  $('conseil').textContent='Chargement…';
  try{await chargePose()}catch(e){$('conseil').textContent='Je n\u2019arrive pas à compter seul ici : touche l\u2019écran à chaque pompe.';$('zone').style.display='block';duelPret();if(S.jeu)S.jeu.pret();return}
  msg('De profil, tout entier dans l\u2019image',false);duelPret();if(S.jeu)S.jeu.pret()}
let PL=null;
async function chargePose(){if(PL)return;const V=await import('./lib/vision_bundle.mjs');
  const f=await V.FilesetResolver.forVisionTasks(new URL('lib/wasm',location.href).href);
  const opt=d=>({baseOptions:{modelAssetPath:new URL('lib/pose_landmarker_lite.task',location.href).href,delegate:d},runningMode:'VIDEO',numPoses:1});
  try{PL=await V.PoseLandmarker.createFromOptions(f,opt('GPU'))}catch(e){PL=await V.PoseLandmarker.createFromOptions(f,opt('CPU'))}}
let derT=0,derC=0;
function boucleCam(t){if(!S.run)return;const v=$('cam'),cam=S.mode==='cam';if(t-derC>(cam||FAIBLE?30:12)){derC=t;compose(t)}if(S.jeu&&S.jeu.tic)S.jeu.tic(t);
  if(cam&&PL&&v.readyState>=2&&t-derT>45){derT=t;const r=PL.detectForVideo(v,performance.now());const L=r.landmarks&&r.landmarks[0];dessine(L);if(S.jeu&&S.jeu.voit)S.jeu.voit(L);if(L)analyse(L);else msg('On ne te voit pas : recule un peu',false)}requestAnimationFrame(boucleCam)}
function msg(t,ok){const c=$('conseil');S.ok=ok;if(c.textContent!==t)c.textContent=t;c.className='conseil '+(ok?'ok':'ko')}
/* logique de comptage, exposée pour les tests */
function angle(a,b,c){const v1=[a.x-b.x,a.y-b.y],v2=[c.x-b.x,c.y-b.y];const d=Math.hypot(...v1)*Math.hypot(...v2)||1;return Math.acos(Math.max(-1,Math.min(1,(v1[0]*v2[0]+v1[1]*v2[1])/d)))*180/Math.PI}
function analyse(L){const vis=i=>L[i].visibility??1;const g=vis(11)+vis(13)+vis(15),d=vis(12)+vis(14)+vis(16);const [e,c,p,h]=g>=d?[11,13,15,23]:[12,14,16,24];
  if(vis(e)<.5||vis(c)<.5||vis(p)<.5){msg('Ton bras est caché : mets-toi de profil',false);return}
  const a=angle(L[e],L[c],L[p]);S.ang=S.ang==null?a:S.ang*.5+a*.5;
  const corps=Math.abs(L[e].y-L[h].y)<Math.abs(L[e].x-L[h].x)*1.2; // épaule et hanche à peu près à l'horizontale
  if(!corps){msg('Mets-toi en position de pompe',false);return}
  if(S.etat==='haut'&&S.ang<100){S.etat='bas';msg('Remonte',true)}
  else if(S.etat==='bas'&&S.ang>150){S.etat='haut';msg('Descends',true);plus()}
  else msg(S.etat==='haut'?'Descends':'Remonte',true)}
function dessine(L){const cv=$('squel'),v=$('cam'),W=cv.width,H=cv.height,g=cv.getContext('2d');g.clearRect(0,0,W,H);if(!L)return;const f=cadre(v,W,H),P=q=>[W-(f.ox+q.x*f.vw*f.k),f.oy+q.y*f.vh*f.k];
  g.lineWidth=6;g.lineCap='round';g.strokeStyle=S.ok?'rgba(255,249,234,.95)':'rgba(255,122,89,.95)';[[11,13],[13,15],[12,14],[14,16],[11,12],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]].forEach(([a,b])=>{if((L[a].visibility??1)<.4||(L[b].visibility??1)<.4)return;const A=P(L[a]),B=P(L[b]);g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()});g.fillStyle='#FFC928';[0,11,12,13,14,15,16,23,24,25,26,27,28].forEach(i=>{if((L[i].visibility??1)<.4)return;const A=P(L[i]);g.beginPath();g.arc(A[0],A[1],i?5:8,0,7);g.fill()})}
window.__pompes={duel:()=>DU,plus:()=>plus(),angle,analyse:L=>{analyse(L);return {n:S.n,etat:S.etat}},reset:()=>{S.n=0;S.etat='haut';S.ang=null}};
/* la croix : dans un jeu, les pompes faites comptent toujours ; dans une série, elle annule, et on peut se raviser */
$('stop').onclick=()=>{if(DU)return quitteDuel();const n=S.n;if(S.jeu)return fermer(n>0);fermer(false);if(n>0)toast('Série annulée.','Garder mes '+pl(n,'pompe'),()=>{ajoutePompes(n);protege();rendre();diffuse();MA.joie();toast(pl(n,'bille')+' de plus dans le bocal.')})};$('fin').onclick=()=>fermer(true);
async function fermer(garder,duel){S.run=false;const piste=MU.active?E.musique:'';try{WL&&WL.release();WL=null}catch(e){}const n=S.n,jeu=S.jeu;S.jeu=null;
  const vid=await new Promise(ok=>{if(S.rec&&S.rec.state!=='inactive'){S.rec.onstop=()=>ok(new Blob(S.morceaux,{type:S.rec.mimeType}));S.rec.stop()}else ok(null)});MU.stop();$('muCoupe').hidden=true;
  if(S.stream)S.stream.getTracks().forEach(t=>t.stop());S.stream=null;S.rec=null;SC.b=null;SC.sig='';$('recTag').hidden=true;$('zone').style.display='';$('seance').className='';$('soleilH').hidden=true;$('seance').classList.remove('gele');
  if(garder&&vid&&vid.size>2e4&&n>0){montreVideo(vid,n,duel||jeu);if(duel||jeu)$('reVideo').hidden=$('scVideo').hidden=false}
  if(garder&&n>0){const d=auj(),av=semaineBocal().n,r=ajoutePompes(n);protege();if(!duel&&!jeu){if(!$('v-accueil').classList.contains('on'))vaVers('accueil');fete(n,r,av)}rendre();
    if(vid&&vid.size>2e4){const ts=Date.now(),id='moi:'+d+':'+ts;await idbMet(id,{qui:'moi',jour:d,n,ts,blob:vid});nouvelleVideo(id);E.filme=d}if(piste&&piste!=='aucune')E.enMusique=d;ecrit();rendre()}
  envoieTous({t:'live',on:false});diffuse();compagnonReprend();if(garder&&n>0)MA.joie();
  if(garder&&!n&&S.mode==='cam'&&!duel&&!jeu)toast('Je n\u2019ai vu passer aucune pompe.','Compter au doigt',()=>ouvrir('toucher'))}
function nomVideo(b,n){return 'pompes-jour'+numJour()+'-'+n+(b.type.includes('mp4')?'.mp4':'.webm')}
let VID=null;function montreVideo(b,n,cache){VID={b,n};const v=$('vApercu');if(v.src)URL.revokeObjectURL(v.src);v.src=URL.createObjectURL(b);$('vTitre').textContent='Jour '+numJour()+' · '+pl(n,'pompe');
  const f=new File([b],nomVideo(b,n),{type:b.type});$('vEnvoyer').hidden=!(navigator.canShare&&navigator.canShare({files:[f]}));SUITE.video=!cache}
$('vEnvoyer').onclick=async()=>{if(!VID)return;const f=new File([VID.b],nomVideo(VID.b,VID.n),{type:VID.b.type});try{await navigator.share({files:[f],title:'Pompes · jour '+numJour()})}catch(e){}};
$('vEnreg').onclick=()=>{if(!VID)return;const a=document.createElement('a');a.href=URL.createObjectURL(VID.b);a.download=nomVideo(VID.b,VID.n);a.click()};
$('dVideo').addEventListener('close',()=>$('vApercu').pause());
/* ================= vidéos (IndexedDB) ================= */
let DB=null;function idb(){return DB||(DB=new Promise((ok,ko)=>{const r=indexedDB.open('pompes',1);r.onupgradeneeded=()=>r.result.createObjectStore('videos');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}))}
async function idbMet(k,v){const d=await idb();return new Promise(ok=>{const t=d.transaction('videos','readwrite');t.objectStore('videos').put(v,k);t.oncomplete=ok})}
async function idbTout(){const d=await idb();return new Promise(ok=>{const t=d.transaction('videos'),s=t.objectStore('videos'),out=[];s.openCursor().onsuccess=e=>{const c=e.target.result;if(c){out.push([c.key,c.value]);c.continue()}else ok(out)}})}
async function idbSuppr(k){const d=await idb();return new Promise(ok=>{const t=d.transaction('videos','readwrite');t.objectStore('videos').delete(k);t.oncomplete=ok})}
function auteurVideo(v){if(v.qui==='moi')return E.moi.nom||'Moi';const a=E.amis[v.de||E.ancien];return a?amiP(a).nom:'Un ami'}
async function montrePreuves(){const box=$('preuves');let l=[];try{l=await idbTout()}catch(e){}l=l.filter(([,v])=>v.blob&&!v.blob.type.startsWith('image/'));l.sort((a,b)=>(b[1].ts||+String(b[0]).split(':').pop()||0)-(a[1].ts||+String(a[0]).split(':').pop()||0));box.innerHTML=l.length?'':'<p class="vide">Rien à montrer pour l\u2019instant. Filme-toi, et la preuve se range ici toute seule.</p>';
  l.slice(0,24).forEach(([k,v])=>{const d=document.createElement('div'),vi=document.createElement('video');vi.src=URL.createObjectURL(v.blob);vi.controls=true;vi.playsInline=true;vi.preload='metadata';
    const p=document.createElement('p');p.textContent=auteurVideo(v)+' · '+new Date(v.jour+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' · '+pl(v.n,'pompe');d.append(vi,p);box.appendChild(d)})}


/* ================= liaison entre amis (PeerJS) =================
   Chaque appareil a un identifiant fixe (E.id) = sa clé de récupération. Une fois relié par code, on se reconnecte tout seul à chaque ami.
   Sauvegarde croisée : chaque ami garde une copie complète de tes données (E.amis[id].e chez lui) et te la renvoie à chaque connexion. */
const SY={lib:null,peer:null,co:{},tmp:null,live:{},envoi:{},pris:0,essai:{}};
function monId(){if(!E.id){E.id='pompes-'+crypto.getRandomValues(new Uint32Array(2)).join('');ecrit()}return E.id}
const cleAff=(id=monId())=>id.replace(/^pompes-/,'').replace(/(\d{4})(?=\d)/g,'$1 ');
function pub(){return {v:6,id:monId(),nom:E.moi.nom,mod:E.moi.mod||0,debut:E.debut,gage:E.bande.sinon||'',heure:E.heure,unCoup:E.moi.unCoup||0,compagnon:monPerso(),teinte:E.teinte||0,forme:formeDe(teinte()),surnom:surnomDe(monPerso()),nourri:E.moi.nourri,but:E.moi.but||0,rdv:E.moi.rdv||null,sp:E.moi.sp?1:0,bille:E.moi.bille||'coccinelle',signe:E.moi.signe||0,soleil:E.moi.soleil||0,fil:E.moi.fil,bande:E.bande,...Object.fromEntries(CASES.map(k=>[k,E.moi[k]])),
  amis:Object.values(E.amis).map(a=>({id:a.id,nom:a.nom||(a.e&&a.e.nom)||'',archive:a.archive||0,ajoute:a.ajoute||0,b:a.b||0}))}}
function lib(){if(!SY.lib)SY.lib=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=ok;s.onerror=()=>{SY.lib=null;ko()};document.head.appendChild(s)});return SY.lib}
const connecte=id=>!!(SY.co[id]&&SY.co[id].open);
function envoieA(id,m){const c=SY.co[id];try{if(c&&c.open)c.send(m)}catch(e){}}
function envoieTous(m){for(const a of amisActifs())envoieA(a.id,m)}
const etatPour=(t,id)=>({t,id:monId(),e:pub(),toi:(E.amis[id]&&E.amis[id].e)||null});
function diffuse(){for(const a of amisActifs())envoieA(a.id,etatPour('etat',a.id))}
function etatPill(){const l=amisActifs(),on=l.filter(a=>connecte(a.id)).length,b=$('etatPote');b.classList.toggle('on',on>0);b.classList.toggle('seul',!l.length);
  b.querySelector('span').textContent=l.length?l.length:'Inviter';b.title=on?pl(on,'ami')+' en ligne':'Hors ligne';
  b.setAttribute('aria-label',!l.length?'Inviter un ami':'Ta bande : '+pl(l.length,'ami')+', '+(on?on+' en ligne':'hors ligne'));ajusteSalut();if($('v-reglages').classList.contains('on'))rendreAmis()}
function brancher(c){const id=c.peer;
  c.on('open',()=>{const a=E.amis[id];if(a&&a.archive){c.close();return}SY.co[id]=c;delete SY.essai[id];try{c.send(etatPour('salut',id))}catch(e){}etatPill();rendre();envoieEnAttente(id);MOTS.envoie(id)});
  c.on('data',m=>recoit(id,m));
  c.on('close',()=>{if(SY.co[id]===c){delete SY.co[id];delete SY.live[id];duelCoupe(id,'Connexion perdue avec '+nomDe(id)+'.')}etatPill();rendre()});c.on('error',()=>{})}
async function enLigne(){if(SY.peer||(!amisActifs().length&&!E.restaure&&!E.toc.length))return;try{await lib()}catch(e){return}if(SY.peer)return;
  const p=new Peer(monId(),{debug:0});SY.peer=p;p.on('connection',brancher);
  p.on('open',()=>{SY.pris=0;majRecup();appelle();toque()});
  p.on('error',e=>{if(e.type==='peer-unavailable')return;if(e.type==='unavailable-id'){SY.pris=1;majRecup()}
    if(e.type==='unavailable-id'||p.destroyed){try{p.destroy()}catch(x){}if(SY.peer===p)SY.peer=null}});
  p.on('disconnected',()=>{try{if(!p.destroyed)p.reconnect()}catch(e){}})}
function appelle(){const p=SY.peer;if(!p||!p.open)return;const t=Date.now();for(const a of amisActifs())if(!connecte(a.id)&&!(SY.essai[a.id]>t-12000)){SY.essai[a.id]=t;brancher(p.connect(a.id,{serialization:'binary'}))}}
setInterval(()=>{if(document.hidden)return;tientGrille();if(!SY.peer||SY.peer.destroyed){SY.peer=null;enLigne();return}if(!SY.peer.disconnected)appelle()},15000);
/* ta copie gardée chez un ami revient : on fusionne sans jamais rien enlever */
function fusionMoi(c,src){if(!c||typeof c!=='object')return 0;let ch=0;const vide=!Object.keys(E.moi.jours).length&&+c.mod>(E.moi.mod||0),rest=!!E.restaure;
  for(const [d,n] of Object.entries(c.jours||{}))if(JOUR.test(d)&&typeof n==='number'&&n>(E.moi.jours[d]||0)){E.moi.jours[d]=Math.min(n,5000);ch++}
  if(!E.moi.nom&&c.nom){E.moi.nom=texte(c.nom,20);ch++}
  if((vide||rest)&&JOUR.test(c.debut)&&c.debut!==E.debut){E.debut=c.debut;ch++}
  if(rest){if(/^\d\d:\d\d$/.test(c.heure))E.heure=c.heure;if(PERSOS.some(p=>p.id===c.compagnon))E.compagnon=c.compagnon;if(c.teinte)E.teinte=+c.teinte||0;if(BILLES.some(b=>b.id===c.bille))E.moi.bille=c.bille;E.moi.sp=c.sp?1:0;if(+c.but)E.moi.but=Math.min(7,Math.max(0,Math.floor(+c.but)));if(c.surnom&&c.compagnon)E.moi.surnoms[c.compagnon]=E.moi.surnoms[c.compagnon]||texte(c.surnom,14);if(+c.signe)E.moi.signe=+c.signe;if(c.gage&&!E.bande.sinon){E.bande.sinon=texte(c.gage,60);E.gage=E.bande.sinon}}
  for(const [k,v] of Object.entries(objet(c.persos)))if(!E.moi.persos[k]&&PERSOS.some(p=>p.id===k)){E.moi.persos[k]=v;ch++}
  for(const [k,v] of Object.entries(objet(c.duels)))if(/^\d{1,20}$/.test(k)&&v&&typeof v==='object'&&!E.moi.duels[k]){E.moi.duels[k]={t:+v.t||0,id:String(v.id||''),m:+v.m||0,l:+v.l||0,s:+v.s||0};ch++}
  for(const k of ['pouces','avis','caps','reps','cocotte','seances','sorties','votes','faites','libre'])for(const [x,v] of Object.entries(PR[k](c[k])))if(!E.moi[k][x]){E.moi[k][x]=v;ch++}
  for(const [k,v] of Object.entries(PR.nourri(c.nourri)))if(v>(E.moi.nourri[k]||0)){E.moi.nourri[k]=v;ch++}
  if(!E.moi.fil.length){const f=PR.fil(c.fil);if(f.length){E.moi.fil=f;ch++}}
  if(+c.soleil>0&&(!E.moi.soleil||+c.soleil<E.moi.soleil)){E.moi.soleil=+c.soleil;ch++}
  if(c.unCoup&&!E.moi.unCoup){E.moi.unCoup=c.unCoup;ch++}
  for(const x of Array.isArray(c.amis)?c.amis.slice(0,200):[]){if(!x||!LETTRE.test(x.id)||x.id===monId()||E.amis[x.id])continue;E.amis[x.id]={id:x.id,nom:texte(x.nom,20),ajoute:+x.ajoute||Date.now(),archive:+x.archive||0,att:[],vu:0};ch++}
  if(ch)E.moi.mod=Date.now();return ch}
function recoitEtat(id,m){if(!m.e||typeof m.e!=='object')return;let a=E.amis[id];
  if(a&&a.archive)return;
  if(!a){a=E.amis[id]={id,ajoute:Date.now(),archive:0,att:[]};if(!E.choix)E.choix=id} // il connaît ton identifiant : c'est un ami (ou ta clé)
  const e=m.e,av=a.e;a.e={nom:texte(e.nom,20),jours:PR.jours(e.jours),mod:+e.mod||0,debut:JOUR.test(e.debut)?e.debut:E.debut,gage:texte(e.gage,60),heure:/^\d\d:\d\d$/.test(e.heure)?e.heure:'',persos:propre(e.persos,/^[a-z]{1,12}$/,v=>typeof v==='string'?v.slice(0,10):undefined),unCoup:e.unCoup?texte(e.unCoup,10):0,
    duels:propre(e.duels,/^\d{1,20}$/,v=>v&&typeof v==='object'?{t:+v.t||0,id:texte(v.id,50),m:+v.m||0,l:+v.l||0,s:+v.s||0}:undefined),compagnon:persoSur(e.compagnon),teinte:COULEURS[+e.teinte]?+e.teinte:0,forme:[1,2,3].includes(+e.forme)?+e.forme:1,surnom:texte(e.surnom,14),nourri:PR.nourri(e.nourri),but:Math.max(0,Math.min(7,Math.floor(+e.but)||0)),rdv:PR.rdv(e.rdv),sp:e.sp?1:0,bille:BILLES.some(b=>b.id===e.bille)?e.bille:billeAttribuee(id),signe:+e.signe||0,soleil:+e.soleil||0,fil:PR.fil(e.fil),
    pouces:PR.pouces(e.pouces),avis:PR.avis(e.avis),caps:PR.caps(e.caps),reps:PR.reps(e.reps),cocotte:PR.cocotte(e.cocotte),seances:PR.seances(e.seances),sorties:PR.sorties(e.sorties),votes:PR.votes(e.votes),faites:PR.faites(e.faites),libre:PR.libre(e.libre),amis:(Array.isArray(e.amis)?e.amis.slice(0,200):[]).filter(x=>x&&LETTRE.test(x.id)).map(x=>({id:x.id,nom:texte(x.nom,20),archive:+x.archive||0,ajoute:+x.ajoute||0,b:x.b?1:0})),v:+e.v||2};
  /* entrer par la grille, c'est entrer dans toute la bande : on se présente à chacun, et chacun apprend ton arrivée */
  const tous=a.tous;a.tous=0;for(const x of a.e.amis)if((tous||x.b)&&!x.archive&&x.id!==monId()&&!E.amis[x.id])ajouteAmi(x.id,x.nom,'bande');
  a.nom=a.e.nom||a.nom;a.vu=Date.now();if(e.bande)prendBande(e.bande);else if(a.e.gage&&!E.bande.sinon&&!E.bande.mod){E.bande.sinon=a.e.gage;E.gage=a.e.gage}
  const etaitRest=E.restaure,ch=fusionMoi(m.toi,a);
  if(etaitRest&&m.toi&&m.toi.jours){E.restaure=0;E.recupDe=a.nom;ecrit();toast('Tout est revenu, grâce à '+a.nom);envoieA(id,{t:'mesVideos'});recupOk();diffuse()}
  else if(ch&&m.t==='salut'){toast(a.nom+' avait gardé des choses à toi : c\u2019est remis')}
  else nouveautes(a,av||{});
  const vo=majPouces();ecrit();pourSW();rendre();etatPill();if(m.t==='salut')envoieA(id,etatPour('etat',id));else if(vo)diffuse()}
/* les anciennes versions n'ont pas de bille : on leur en donne une, toujours la même */
function billeAttribuee(id){const l=BILLES.filter(b=>b.id!==(E.moi.bille||'coccinelle')).slice(0,7);let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return l[h%l.length].id}
/* ce qui mérite qu'on te le dise tout de suite */
function nouveautes(a,av){const n=amiP(a).nom,m=monId(),d=auj(),e=a.e,neuf=(k,x)=>!(av[k]||{})[x];
  for(const [k,v] of Object.entries(e.caps))if(v.a===m&&neuf('caps',k)&&!E.moi.reps[k]&&Date.now()-v.t<2592e5){bip(660);toast(n+' te demande : cap ou pas cap ?');return}
  for(const [k,v] of Object.entries(e.reps))if(E.moi.caps[k]){const p=(av.reps||{})[k];if(!p){toast(n+(v.r?' : cap !':' : pas cap.'));return}if(!p.f&&v.f){toast(n+' l\u2019a fait : '+E.moi.caps[k].x);return}}
  for(const [k,v] of Object.entries(e.sorties))if(!v.off&&neuf('sorties',k)&&Date.now()-v.t<6048e5){bip(660);toast(n+' propose une sortie : '+v.x,'Voir',()=>vaVers('sorties'));return}
  for(const [k,v] of Object.entries(e.seances))if(neuf('seances',k)&&v.j===d){bip(740,.1,.05);toast(n+' vient de finir sa séance : '+v.n+', '+v.m+'\u00a0min.');return}
  if(e.rdv&&e.rdv.j===d&&(!av.rdv||av.rdv.t!==e.rdv.t)){toast(n+' fait sa séance à '+heureTxt(e.rdv.h)+'.');return}
  if(e.pouces[d]&&neuf('pouces',d))toast(n+' voudrait passer son tour. À toi d’accepter ou non.')}
const recu={};
function recoit(id,m){if(!m||typeof m!=='object')return;
  if(m.t==='salut'||m.t==='etat')recoitEtat(id,m);
  else if(m.t==='live'){SY.live[id]={n:Math.max(0,Math.min(5000,+m.n||0)),c:+m.c||0,on:!!m.on,s:m.on?texte(m.s,40):''};majLiveSeance();rendre()}
  else if(m.t==='duel')recoitDuel(id,m);
  else if(m.t==='mot'||m.t==='motOk'||m.t==='motLu')MOTS.recoit(id,m);
  else if(m.t==='mesVideos')rendVideos(id);
  else if(m.t==='vid'){recu[id+'|'+m.id]={meta:m,parts:[]}}
  else if(m.t==='vpart'){const r=recu[id+'|'+m.id];if(r)r.parts.push(m.b)}
  else if(m.t==='vfin'){const k=id+'|'+m.id,r=recu[k];if(!r)return;delete recu[k];const blob=new Blob(r.parts,{type:/^(video\/[\w.+-]+|image\/(jpeg|png|webp))/.test(r.meta.type)?r.meta.type:'video/mp4'}),M=r.meta,photo=blob.type.startsWith('image/'),ts=+M.ts||Date.now(),jour=/^\d{4}-\d\d-\d\d$/.test(M.jour)?M.jour:auj();
    if(M.toi)idbMet('moi:'+jour+':'+ts,{qui:'moi',jour,n:+M.n||0,ts,blob,x:texte(M.x,80)});
    else{const nm=amiP(E.amis[id]||{nom:'ton ami'}).nom;idbMet('ami:'+id+':'+jour+':'+ts,{qui:'ami',de:id,jour,n:+M.n||0,ts,blob,x:texte(M.x,80)}).then(()=>{if(photo)PHOTOS.neuve()});toast(photo?nm+' a envoyé une photo'+(M.x?' : '+texte(M.x,60):'')+'.':'Une nouvelle preuve, signée '+nm)}
    if($('v-progres').classList.contains('on'))montrePreuves()}}
async function envoieBlob(id,meta,blob){const buf=await blob.arrayBuffer();envoieA(id,Object.assign({t:'vid',type:blob.type},meta));for(let i=0;i<buf.byteLength;i+=65536){if(!connecte(id))return false;envoieA(id,{t:'vpart',id:meta.id,b:buf.slice(i,i+65536)});await new Promise(r=>setTimeout(r,15))}envoieA(id,{t:'vfin',id:meta.id});return true}
function nouvelleVideo(vid){for(const a of amisActifs()){a.att=a.att||[];if(!a.att.includes(vid))a.att.push(vid)}ecrit();for(const a of amisActifs())envoieEnAttente(a.id)}
async function envoieEnAttente(id){const a=E.amis[id];if(!a||!connecte(id)||!(a.att&&a.att.length)||SY.envoi[id])return;SY.envoi[id]=1;
  try{const tout=new Map(await idbTout());for(const vid of a.att.slice()){const v=tout.get(vid);if(v){const ts=v.ts||+vid.split(':')[2]||Date.now();if(!await envoieBlob(id,{id:vid,jour:v.jour,n:v.n,ts,x:v.x||''},v.blob))break}
    a.att.splice(a.att.indexOf(vid),1);ecrit()}}finally{SY.envoi[id]=0}}
/* un ami a perdu ses données : on lui renvoie ses propres vidéos que l'on garde */
async function rendVideos(id){let l=[];try{l=await idbTout()}catch(e){}for(const [k,v] of l)if(v.qui==='ami'&&v.de===id){const ts=v.ts||+k.split(':').pop()||Date.now();if(!await envoieBlob(id,{id:'r'+ts,jour:v.jour,n:v.n,ts,x:v.x||'',toi:1},v.blob))break}}
/* ================= faire entrer quelqu'un =================
   La grille : un lien (ou un carré à viser) qui porte un identifiant à part, jamais ta clé. Il reste valable 30 jours : on l'ouvre quand on veut,
   et vous êtes reliés dès que les deux applis sont ouvertes en même temps, sans rien taper. Qui entre par la grille rencontre toute la bande.
   Le code à six chiffres reste là pour ceux qui préfèrent le dicter. */
const adresse=()=>location.href.split('#')[0].split('?')[0];
const jeSuis=()=>({t:'je-suis',id:monId(),nom:E.moi.nom||''});
function maGrille(){if(E.grille)E.grille.t=Date.now();else{const l='abcdefghjkmnpqrstuvwxyz23456789';E.grille={id:Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>l[x%31]).join(''),t:Date.now()}}ecrit();return E.grille}
const lienGrille=()=>adresse()+'?'+new URLSearchParams({g:maGrille().id,de:E.moi.nom||'Un ami'});
async function tientGrille(){if(!E.grille||SY.grille||document.hidden)return;try{await lib()}catch(e){return}if(!E.grille||SY.grille)return;const p=new Peer('pompes-grille-'+E.grille.id,{debug:0});SY.grille=p;
  p.on('connection',c=>{c.on('error',()=>{});c.on('data',m=>{if(!m||m.t!=='je-suis'||!LETTRE.test(m.id)||m.id===monId())return;try{c.send(jeSuis())}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},1500);ajouteAmi(m.id,m.nom,'entre')})});
  p.on('error',e=>{if(e.type==='unavailable-id'||p.destroyed){try{p.destroy()}catch(x){}if(SY.grille===p)SY.grille=null}});p.on('disconnected',()=>{try{if(!p.destroyed)p.reconnect()}catch(e){}})}
/* devant la grille de quelqu'un : on toque jusqu'à ce qu'il ouvre son appli */
function attends(g,nom){if(E.grille&&E.grille.id===g){toast('C\u2019est ton propre lien. Il est pour les autres.');return}E.toc=E.toc.filter(x=>x.g!==g).concat({g,nom:texte(nom,20)||'Ton ami',t:Date.now()}).slice(-5);ecrit()}
function toque(){const p=SY.peer;if(!E.toc.length||!p||!p.open||!E.moi.nom)return;const t=Date.now();
  for(const x of E.toc)if(!(SY.essai[x.g]>t-8000)){SY.essai[x.g]=t;const c=p.connect('pompes-grille-'+x.g,{serialization:'binary'});if(!c)continue;c.on('error',()=>{});c.on('open',()=>c.send(jeSuis()));
    c.on('data',m=>{if(!m||m.t!=='je-suis'||!LETTRE.test(m.id)||!E.toc.some(y=>y.g===x.g))return;E.toc=E.toc.filter(y=>y.g!==x.g);setTimeout(()=>{try{c.close()}catch(e){}},500);if($('dToc').open)$('dToc').close();ajouteAmi(m.id,m.nom,'chez')})}}
setInterval(()=>{if(!document.hidden&&E.toc.length){if(SY.peer)toque();else enLigne()}},4000);
function ouvreToc(x){$('dToc').dataset.g=x.g;$('tocTxt').textContent=x.nom+' n\u2019a pas encore ouvert l\u2019appli. Dès que vous l\u2019aurez ouverte tous les deux, vous serez reliés tout seuls.';$('tocGo').querySelector('span').textContent='Le dire à '+x.nom;$('dToc').showModal()}
$('tocGo').onclick=()=>partageTxt('J’ai accepté ton invitation ! Ouvre l’appli, et on sera reliés : '+adresse());
$('tocStop').onclick=()=>{E.toc=E.toc.filter(x=>x.g!==$('dToc').dataset.g);ecrit();$('dToc').close();rendre()};
function ouvreRelier(code){const l=amisActifs().map(a=>amiP(a).nom),c=typeof code==='string'?code:'';$('relierNote').textContent='';$('codeAff').hidden=$('codeEnvoi').hidden=true;$('codeIn').value=c;$('reliCode').hidden=!c;$('voirCode').hidden=!!c;
  $('reliSous').textContent=l.length?'Avec ton lien, ton ami rejoint toute la bande : '+liste(['toi',...(l.length>4?[...l.slice(0,3),(l.length-3)+' autres']:l)])+'.':'Avec ton lien, ton ami entre dans ta bande, et vous remplissez le même bocal.';
  const u=lienGrille();tientGrille();import('./lib/lean-qr-nano.mjs').then(({generate})=>{generate(u).toCanvas($('qr'),{on:[43,22,96],off:[255,255,255],pad:2});$('carre').hidden=false}).catch(()=>{$('carre').hidden=true});
  if(!$('dRelier').open)$('dRelier').showModal();if(c)$('rejoindre').click()}
$('goRelier').onclick=$('goRelier2').onclick=()=>ouvreRelier();$('etatPote').onclick=()=>amisActifs().length?vaVers('reglages','amisCard'):ouvreRelier();
$('invEnvoi').onclick=()=>partageTxt('Viens dans ma bande'+(E.bande.nom?', '+E.bande.nom:'')+' ! On se promet nos séances de sport et on remplit un bocal ensemble avant dimanche soir. '+(E.moi.sp?'':'Et on se fait le défi pompes : une le premier jour, une de plus chaque jour. ')+(E.bande.si?'Si le bocal est plein : '+E.bande.si.replace(/[.!\s]+$/,'')+'. ':'')+lienGrille());
$('invCopie').onclick=async()=>{const u=lienGrille();try{await navigator.clipboard.writeText(u);$('relierNote').textContent='Lien copié. Il marche pendant 30 jours.'}catch(e){$('relierNote').textContent=u}};
$('voirCode').onclick=()=>{$('reliCode').hidden=false;$('voirCode').hidden=true;$('creerCode').focus()};
$('codeEnvoi').onclick=()=>partageTxt('Viens dans ma bande ! On tient nos séances ensemble, et on gagne des sorties. Ton code : '+$('codeAff').textContent+' '+adresse()+'?code='+$('codeAff').textContent);
$('creerCode').onclick=async()=>{const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);$('codeAff').textContent=code;$('codeAff').hidden=$('codeEnvoi').hidden=false;$('relierNote').textContent='Un instant…';
  try{await lib()}catch(e){$('relierNote').textContent='Pas de connexion Internet.';return}if(SY.tmp)SY.tmp.destroy();const t=new Peer('pompes-code-'+code,{debug:0});SY.tmp=t;
  t.on('open',()=>$('relierNote').textContent='Donne ce code à ton ami et garde cette fenêtre ouverte.');
  t.on('connection',c=>{c.on('data',m=>{if(m&&m.t==='je-suis'&&LETTRE.test(m.id)){c.send(jeSuis());setTimeout(()=>{t.destroy();if(SY.tmp===t)SY.tmp=null},800);ajouteAmi(m.id,m.nom,'entre')}})});t.on('error',e=>{if(e.type==='unavailable-id')$('relierNote').textContent='Ce code est déjà pris, redemandes-en un.'})};
$('rejoindre').onclick=async()=>{const code=$('codeIn').value.replace(/\D/g,'');if(code.length!==6){$('relierNote').textContent='Le code fait 6 chiffres.';return}$('relierNote').textContent='Un instant…';
  try{await lib()}catch(e){$('relierNote').textContent='Pas de connexion Internet.';return}const t=new Peer({debug:0});
  t.on('open',()=>{const c=t.connect('pompes-code-'+code);c.on('open',()=>c.send(jeSuis()));c.on('data',m=>{if(m&&m.t==='je-suis'&&LETTRE.test(m.id)){setTimeout(()=>t.destroy(),800);ajouteAmi(m.id,m.nom,'chez')}})});
  t.on('error',e=>$('relierNote').textContent=e.type==='peer-unavailable'?'Personne derrière ce code. Vérifie-le, et que ton ami a laissé sa fenêtre ouverte.':'La connexion a raté, réessaie.')};
/* q : « entre » = il est entré par ma grille, « chez » = on m'a ouvert, « bande » = présenté par un ami */
function ajouteAmi(id,nom,q){if(id===monId()||!LETTRE.test(id))return;let a=E.amis[id];const retour=a&&a.archive,deja=a&&!a.archive;
  if(!a)a=E.amis[id]={id,nom:texte(nom,20),ajoute:Date.now(),archive:0,att:[],vu:0};a.archive=0;if(nom)a.nom=texte(nom,20);if(q==='entre')a.b=1;if(q==='chez')a.tous=1;if(q!=='bande'||!E.choix)E.choix=id;ecrit();const n=amiP(a).nom;
  if($('dRelier').open&&q!=='bande')$('dRelier').close();if(q!=='bande'||!deja)toast(deja?n+' et toi, vous êtes déjà reliés.':retour?n+' est de retour, avec tout son historique':q==='chez'?n+' et toi, vous êtes reliés. Bienvenue dans la bande !':q==='bande'?n+' est aussi de la bande.':n+' entre dans la bande !');if(!deja)[523,659,784].forEach((x,i)=>setTimeout(()=>bip(x,.12,.05),i*90));protege();
  delete SY.essai[id];if(SY.peer&&SY.peer.open)appelle();else enLigne();rendre();etatPill();verifiePersos();if(q!=='bande')MA.joie()}
function retireAmi(id){const a=E.amis[id];if(!a)return;a.archive=Date.now();if(E.choix===id)E.choix=(amisActifs()[0]||{}).id||null;const c=SY.co[id];if(c){delete SY.co[id];try{c.close()}catch(e){}}ecrit();toast(amiP(a).nom+' quitte la bande. On garde son historique.','Annuler',()=>ajouteAmi(id,a.nom));rendre();etatPill();rendreAmis()}
function rendreAmis(){const l=amisActifs(),r=amisRetires(),box=$('amisL');
  const ligne=(a,t,b)=>{const P=amiP(a);return '<div class="ami-l">'+billeHTML(a.e&&a.e.bille||billeAttribuee(a.id),30)+'<div class="q"><b>'+esc(P.nom)+'</b><small>'+t+'</small></div>'+b+'</div>'};
  box.innerHTML=l.length?l.map(a=>ligne(a,(connecte(a.id)?'<span class="vert">en ligne</span>':a.vu?'vu '+depuis(a.vu):'jamais vu')+' · '+pl(totalB(amiP(a)),'bille'),'<button type="button" data-retire="'+esc(a.id)+'" aria-label="Retirer '+esc(amiP(a).nom)+'">Retirer</button>')).join(''):'<p class="note">Personne pour l\u2019instant. Envoie ton lien, et vous êtes reliés.</p>';
  $('retiresL').innerHTML=r.map(a=>ligne(a,pl(totalB(amiP(a)),'bille')+' gardées','<button type="button" data-rajoute="'+esc(a.id)+'">Rappeler</button>')).join('');
  $('retiresBox').hidden=!r.length;peintBilles($('amisCard'));
  box.querySelectorAll('[data-retire]').forEach(b=>b.onclick=()=>retireAmi(b.dataset.retire));
  $('retiresL').querySelectorAll('[data-rajoute]').forEach(b=>b.onclick=()=>{const a=E.amis[b.dataset.rajoute];ajouteAmi(a.id,a.nom)});
  majDonnees()}
async function partageTxt(t){if(navigator.share){try{await navigator.share({text:t});return}catch(e){if(e.name==='AbortError')return}}open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}

/* ================= les gestes de la bande : tamponner un mot, lancer un cap ================= */
function compteVotes(id,d=auj()){const k=id+'|'+d,o={oui:[],non:[]},voir=(v,n)=>{if(v&&v.a&&jourISO(v.t)<=d)(v.a>0?o.oui:o.non).push(n)};if(id!==monId())voir(E.moi.avis[k],'toi');for(const a of amisActifs())if(a.id!==id)voir(a.e&&a.e.avis&&a.e.avis[k],amiP(a).nom);return o}
/* mes mots d'excuse : refusés si, le jour même, la bande dit non plus souvent que oui */
function majPouces(){let ch=0;for(const [d,p] of Object.entries(E.moi.pouces)){if(nbJ(d,auj())>3)continue;const o=compteVotes(monId(),d),v=o.non.length>o.oui.length?0:1;if(v===(p.v===0?0:1))continue;p.v=v;ch=1;if(d===auj()&&!fini(moiP()))toast(v?'Finalement, ton mot d\u2019excuse passe.':'Mot refusé par '+liste(o.non)+'. Au boulot !')}if(ch)sauve();return ch}
function vote(id,a){const k=id+'|'+auj();for(const x of Object.keys(E.moi.avis))if(nbJ(x.split('|')[1],auj())>14)delete E.moi.avis[x];E.moi.avis[k]={a,t:Date.now()};note('avis',{id,nom:nomDe(id),n:a});sauve();rendre();diffuse()}
/* un seul « pouce » par période de 7 jours ; s'il n'a pas servi (pompes faites quand même), il est rendu */
function poucePossible(){for(let i=0;i<7;i++){const d=new Date(auj()+'T12:00');d.setDate(d.getDate()-i);const k=jourISO(d);if(E.moi.pouces[k]&&!fini(moiP(),k))return {ok:false,dans:7-i,auj:i===0}}return {ok:true}}
function elague(o,n){const k=Object.keys(o).sort((a,b)=>(o[a].t||0)-(o[b].t||0));while(k.length>n)delete o[k.shift()]}
function lanceCap(id,x){const k=String(Date.now())+Math.floor(Math.random()*1e3);E.moi.caps[k]={a:id,x:texte(x,80),t:Date.now()};elague(E.moi.caps,30);note('cap',{id,nom:nomDe(id),x:texte(x,80)});sauve();rendre();diffuse();return k}
function repondCap(k,id,r){const x=((E.amis[id]&&E.amis[id].e&&E.amis[id].e.caps)||{})[k];if(!x)return;E.moi.reps[k]={r:r?1:0,f:0,t:Date.now()};elague(E.moi.reps,30);note('rep',{id,nom:nomDe(id),x:x.x,n:r?1:0});sauve();rendre();diffuse()}
function capFait(k,id){const x=((E.amis[id]&&E.amis[id].e&&E.amis[id].e.caps)||{})[k];if(!x||!E.moi.reps[k])return;E.moi.reps[k].f=Date.now();note('capfait',{id,nom:nomDe(id),x:x.x});sauve();rendre();diffuse()}
/* tous les caps des 14 derniers jours : ceux qu'on m'a lancés, ceux que j'ai lancés */
function tousCaps(){const l=[],t=Date.now()-12096e5,m=monId();for(const a of amisActifs())for(const [k,v] of Object.entries((a.e&&a.e.caps)||{}))if(v.a===m&&v.t>t)l.push({k,id:a.id,recu:1,x:v.x,t:v.t,rep:E.moi.reps[k]||null});
  for(const [k,v] of Object.entries(E.moi.caps))if(v.t>t&&E.amis[v.a]&&!E.amis[v.a].archive)l.push({k,id:v.a,recu:0,x:v.x,t:v.t,rep:((E.amis[v.a].e||{}).reps||{})[k]||null});return l.sort((a,b)=>b.t-a.t)}

/* ================= ne jamais perdre ses données ================= */
const DON={persiste:null};
async function protege(){try{if(navigator.storage&&navigator.storage.persist){DON.persiste=await navigator.storage.persisted()||await navigator.storage.persist()}}catch(e){}majDonnees()}
async function etatStockage(){try{if(navigator.storage&&navigator.storage.persisted)DON.persiste=await navigator.storage.persisted()}catch(e){}majDonnees()}
const installee=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const estIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function majDonnees(){if(!$('statut'))return;const l=amisActifs(),sauv=l.filter(a=>a.vu).length;
  const L=[[DON.persiste,DON.persiste?'Le navigateur a promis de ne rien effacer pour faire de la place.':'Le navigateur n\u2019a pas encore promis de tout garder.'+(DON.persiste===null?'':' Installer l\u2019appli aide.')],
    [installee(),installee()?'L\u2019appli est sur ton écran d\u2019accueil.':estIOS()?'Pas encore sur l\u2019écran d\u2019accueil : Safari efface les données d\u2019un site pas ouvert depuis 7 jours.':'Pas encore installée sur l\u2019écran d\u2019accueil.'],
    [sauv>0,sauv?'Une copie de tout chez '+(sauv===1?amiP(l.find(a=>a.vu)).nom:pl(sauv,'ami'))+'.':'Pas encore de copie chez un ami.']];
  $('statut').innerHTML=L.map(([ok,t])=>'<div class="'+(ok?'v':'x')+'"><i aria-hidden="true"></i><span>'+esc(t)+'</span></div>').join('');
  $('cleTxt').textContent=cleAff();$('goInstall2').hidden=installee()}
const texteCle=()=>'Ma clé de récupération, pour nos défis entre amis : '+cleAff()+'\nSi je perds mon téléphone ou vide le navigateur : ouvrir l\u2019appli, « Récupérer mes données », taper cette clé, et un ami ouvre son appli.\n'+location.href.split('#')[0].split('?')[0];
$('cleCopier').onclick=async()=>{try{await navigator.clipboard.writeText(cleAff());toast('Clé copiée')}catch(e){toast('Sélectionne la clé pour la copier')}};
$('cleEnvoyer').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Ma clé, défis entre amis',text:texteCle()});return}catch(e){if(e.name==='AbortError')return}}location.href='mailto:?subject='+encodeURIComponent('Ma clé, défis entre amis')+'&body='+encodeURIComponent(texteCle())};
$('cleEnreg').onclick=()=>telecharge(new Blob([texteCle()],{type:'text/plain'}),'cle-defis-entre-amis.txt');
function telecharge(b,nom){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
/* récupération avec la clé : on reprend son identifiant, et le premier ami qui ouvre l'appli renvoie tout */
function ouvreRecup(){$('recupNote').textContent='';$('recupIn').value='';majRecup();$('dRecup').showModal()}
$('goRecup').onclick=$('goRecup2').onclick=ouvreRecup;
$('recupGo').onclick=()=>{const d=$('recupIn').value.replace(/\D/g,'');if(d.length<10){$('recupNote').textContent='La clé fait une vingtaine de chiffres : vérifie-la.';return}
  const id='pompes-'+d;if(id!==E.id){E.ancienId=E.id||E.ancienId;E.id=id;if(SY.peer){try{SY.peer.destroy()}catch(e){}SY.peer=null}for(const k in SY.co){try{SY.co[k].close()}catch(e){}}SY.co={}}
  E.restaure=Date.now();ecrit();majRecup();enLigne();protege()};
$('recupStop').onclick=()=>{E.restaure=0;ecrit();majRecup()};
function majRecup(){const att=!!E.restaure;$('recupForm').hidden=att;$('recupAtt').hidden=!att;
  $('recupEtat').textContent=SY.pris?'Cette clé est ouverte sur un autre appareil. Ferme l\u2019appli là-bas, je réessaie toutes les 15 secondes.':'Demande à quelqu\u2019un de ta bande d\u2019ouvrir l\u2019appli. Dès que vous êtes en ligne tous les deux, tout revient : tes pompes, tes vignettes, tes amis et tes vidéos.'}
function recupOk(){for(const p of PERSOS)if(aPerso(p.id))E.evol[p.id]=Math.max(E.evol[p.id]||1,formeGagnee(p.id));FILE.length=0;ecrit();majRecup();if($('dRecup').open)$('dRecup').close();if($('dBienvenue').open)$('dBienvenue').close();remplirReglages();rendre();appelle()}
/* sauvegarde dans un fichier (avec les vidéos) */
const enB64=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.readAsDataURL(b)});
$('fSauve').onclick=async()=>{toast('Préparation de la sauvegarde…');let l=[];try{l=await idbTout()}catch(e){}
  const parts=['{"app":"defi-pompes","v":3,"date":'+Date.now()+',"etat":'+JSON.stringify(E)+',"videos":['];
  for(let i=0;i<l.length;i++){const [k,v]=l[i];parts.push((i?',':'')+JSON.stringify({k,qui:v.qui,de:v.de||'',jour:v.jour,n:v.n,ts:v.ts||0,x:v.x||'',type:v.blob.type}).slice(0,-1)+',"b64":"',await enB64(v.blob),'"}')}
  parts.push(']}');telecharge(new Blob(parts,{type:'application/json'}),'sauvegarde-defis-'+auj()+'.json');E.fichier=Date.now();ecrit();toast('Sauvegarde enregistrée')};
$('fCharge').onclick=$('fCharge2').onclick=()=>$('fIn').click();
$('fIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;try{d=JSON.parse(await f.text())}catch(x){toast('Ce fichier n\u2019est pas une sauvegarde de l\u2019appli');return}
  if(!d||d.app!=='defi-pompes'||!d.etat||!d.etat.moi){toast('Ce fichier n\u2019est pas une sauvegarde de l\u2019appli');return}
  const n=await restaureFichier(d);toast('Sauvegarde restaurée'+(n?' · '+pl(n,'souvenir'):''));recupOk()};
const neufIci=()=>!Object.keys(E.moi.jours).length&&!Object.keys(E.moi.seances).length;
async function restaureFichier(d){const x=d.etat;
  if(x.id&&x.id!==E.id&&(!amisActifs().length||neufIci())){E.ancienId=E.id||E.ancienId;E.id=x.id;if(SY.peer){try{SY.peer.destroy()}catch(e){}SY.peer=null}SY.co={}}
  E.restaure=neufIci()?Date.now():0;
  fusionMoi(Object.assign({},x.moi,{debut:x.debut,gage:x.gage,heure:x.heure,compagnon:x.compagnon,teinte:x.teinte,amis:[]}));E.restaure=0;if(x.bande)prendBande(x.bande);MOTS.reprend(x.mots);
  for(const a of Object.values(x.amis||{})){if(!a||!a.id||a.id===E.id)continue;const b=E.amis[a.id];if(!b)E.amis[a.id]=Object.assign({att:[]},a);else if(a.e&&(!b.e||(a.e.mod||0)>(b.e.mod||0)))b.e=a.e}
  if(!E.choix)E.choix=x.choix;if(!E.ancien&&x.ancien)E.ancien=x.ancien;E.guideVu=E.guideVu||x.guideVu;sauve();
  let n=0,deja=new Set();try{deja=new Set((await idbTout()).map(v=>v[0]))}catch(e){}
  for(const v of d.videos||[]){if(!v||!v.k||deja.has(v.k)||!v.b64)continue;const blob=await (await fetch('data:'+(v.type||'video/mp4')+';base64,'+v.b64)).blob();await idbMet(v.k,{qui:v.qui,de:v.de||undefined,jour:v.jour,n:v.n,ts:v.ts||0,blob,x:texte(v.x,80)});n++}
  enLigne();return n}
/* conseil : ajouter à l'écran d'accueil (Safari efface sinon après 7 jours sans visite) */
function conseilEcran(){const b=$('conseilEcran');const non=installee()||!E.moi.nom||(E.conseilVu&&Date.now()-E.conseilVu<7*864e5);b.hidden=non;
  if(!non)$('conseilTxt').textContent=estIOS()?'Sur iPhone, Safari oublie un site que tu n\u2019ouvres pas pendant 7 jours. Sur l\u2019écran d\u2019accueil, il garde tout.':'Elle s\u2019ouvre en un geste, même sans connexion, et le navigateur garde mieux tes billes.'}
$('conseilPlus').onclick=()=>{E.conseilVu=Date.now();ecrit();conseilEcran()};$('conseilVoir').onclick=()=>$('goInstall').click();
/* ================= réglages ================= */
function remplirReglages(){$('rCompagnon').checked=!E.sansCompagnon;$('rSons').checked=E.sons!==false;$('rNom').value=E.moi.nom||'';$('rDebut').value=E.debut;$('rPompes').checked=!E.moi.sp;$('rDebutBox').hidden=!!E.moi.sp;$('rHeure').value=E.heure||'18:30';
  let l='auto';try{l=localStorage.getItem('pompes.lumiere')||'auto'}catch(e){}$('rLumiere').querySelectorAll('button').forEach(b=>{const on=b.dataset.l===l;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
$('rNom').onchange=e=>{E.moi.nom=texte(e.target.value,20)||E.moi.nom;e.target.value=E.moi.nom;sauve();rendre();diffuse()};
$('rDebut').onchange=e=>{if(e.target.value){E.debut=e.target.value;sauve();rendre();diffuse()}};
$('rPompes').onchange=e=>{E.moi.sp=e.target.checked?0:1;if(!E.moi.sp&&!Object.keys(E.moi.jours).length)E.debut=auj();sauve();remplirReglages();rendre();diffuse();toast(E.moi.sp?'Pompes en pause. Tes billes restent.':'C\u2019est reparti, jour '+numJour()+'.')};
$('rHeure').onchange=e=>{E.heure=e.target.value||'18:30';sauve()};
$('rCompagnon').onchange=e=>{E.sansCompagnon=!e.target.checked;ecrit();compagnonReprend()};
$('rSons').onchange=e=>{E.sons=e.target.checked;ecrit();if(E.sons)for(let i=0;i<5;i++)setTimeout(()=>tinte(.4+Math.random()*.5,8+Math.random()*10),i*70)};
$('rLumiere').onclick=e=>{const b=e.target.closest('button');if(!b)return;try{b.dataset.l==='auto'?localStorage.removeItem('pompes.lumiere'):localStorage.setItem('pompes.lumiere',b.dataset.l)}catch(x){}CIEL.applique();remplirReglages();rendreDecor()};
$('goInstall2').onclick=()=>$('goInstall').click();
$('goIcs').onclick=()=>{const [h,m]=(E.heure||'18:30').split(':'),d=auj().replace(/-/g,''),u=adresse(),cri=E.moi.sp?'Dring ! On bouge ?':'Dring ! C\'est l\'heure des pompes';
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Defis entre amis//FR','BEGIN:VEVENT','UID:defi-pompes-'+monId()+'@memoclass','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+d+'T'+h+m+'00','DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:'+cri,'DESCRIPTION:Ouvre l’appli : '+u,'URL:'+u,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+cri,'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  telecharge(new Blob([ics],{type:'text/calendar'}),'rappel.ics');toast('Ouvre le fichier pour l\u2019ajouter à ton agenda')};
$('goNotif').onclick=async()=>{if(!('Notification' in window)){$('notifNote').textContent='Ce navigateur ne sait pas envoyer de notifications. Sur iPhone, installe d\u2019abord l\u2019appli sur l\u2019écran d\u2019accueil. Le rappel dans l’agenda, lui, marche partout.';return}
  const r=await Notification.requestPermission();if(r!=='granted'){$('notifNote').textContent='Notifications refusées. Le rappel dans l’agenda marche quand même.';return}
  const reg=await navigator.serviceWorker?.ready;try{if(reg&&reg.periodicSync)await reg.periodicSync.register('rappel',{minInterval:6*3600e3})}catch(e){}
  reg&&reg.showNotification('Dring !',{body:E.moi.sp?'Le rappel marche. Je te préviens s’il te reste une séance promise.':'Le rappel marche. Je te préviens si tes pompes ne sont pas faites.',icon:'icone-192.png'});
  $('notifNote').textContent='C\u2019est activé. Ton téléphone décide quand il réveille l\u2019appli : pour une heure sûre, ajoute aussi le rappel à ton agenda.'};
/* la cloche à l'ouverture, si l'heure est passée */
function rappelOuverture(){const [h,m]=(E.heure||'18:30').split(':').map(Number),n=new Date(),P=moiP(),k=(E.moi.but||0)-seancesSem(P),quoi=E.moi.sp?k>0&&!minutes(P)&&(k>1?'Encore '+k+' séances promises cette semaine. On en fait une ?':'Encore une séance, et ta promesse est tenue.'):!fini(P)&&cible()>0&&'Il te reste '+pl(cible()-fait(E.moi),'pompe')+' à faire aujourd’hui.';
  if(quoi&&window.Notification?.permission==='granted'&&n.getHours()*60+n.getMinutes()>=h*60+m&&!excuse(P)&&localStorage.getItem('pompes.rappel')!==auj()){localStorage.setItem('pompes.rappel',auj());navigator.serviceWorker?.ready.then(x=>x.showNotification('Dring !',{body:quoi,icon:'icone-192.png'}))}}
/* état partagé avec le service worker (rappel en arrière-plan) */
function pourSW(){try{caches.open('pompes-etat').then(c=>c.put('etat.json',new Response(JSON.stringify({debut:E.debut,heure:E.heure,jours:E.moi.jours,sp:E.moi.sp?1:0,but:E.moi.but||0,seances:Object.values(E.moi.seances).map(s=>s.j).slice(-30),pouces:Object.keys(E.moi.pouces).filter(d=>E.moi.pouces[d].v!==0)}))))}catch(e){}}

/* ================= installation ================= */
let promptInstall=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e;$('installDirect').hidden=false});
$('installBtn').onclick=async()=>{if(!promptInstall)return;promptInstall.prompt();await promptInstall.userChoice;promptInstall=null;$('installDirect').hidden=true};
$('goInstall').onclick=()=>{const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),and=/android/i.test(navigator.userAgent);ongletInst(ios?'ios':and?'and':'pc');$('dInstall').showModal()};
function ongletInst(o){document.querySelectorAll('#dInstall .onglets button').forEach(b=>b.classList.toggle('on',b.dataset.o===o));document.querySelectorAll('#dInstall ol').forEach(l=>l.hidden=l.dataset.o!==o)}
document.querySelectorAll('#dInstall .onglets button').forEach(b=>b.onclick=()=>ongletInst(b.dataset.o));
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
/* ================= vignettes : les persos qu'on décroche ================= */
const OBJ={braise:1,pepin:3,bloc:7,patate:100,nuage:1,bulle:1,glacon:7,roi:30,panda:1,tortue:3,fennec:1,mouton:100,chat:7,cerbere:30};
/* un jour réussi : les pompes du jour, ou une séance de sport */
const bouge=(j,k)=>fini(j,k)||minutes(j,k)>0;
function progresPersos(){const M=stats(moiP()),moi=moiP(),l=amisActifs().map(amiP);let duo=0,suite=0;
  /* on part du plus ancien des deux : le premier jour du défi, ou la première séance */
  const db=[E.debut,...Object.values(moi.seances).map(s=>s.j)].sort()[0];
  for(let i=0;i<=Math.min(800,nbJ(db,auj()));i++){const k=dateJ(i,db),m=bouge(moi,k);if(m&&l.some(P=>bouge(P,k)))duo++;suite=m?suite+1:0;M.best=Math.max(M.best,suite)}
  const so=nbSorties();return {braise:1,pepin:M.best,bloc:M.best,patate:totalB(moiP()),nuage:E.moi.unCoup?1:0,bulle:so,glacon:duo,roi:so>2?30:M.best,panda:totalB(moiP()),tortue:M.best,fennec:so,mouton:totalB(moiP()),chat:duo,cerbere:so>2?30:M.best}}
/* les sorties où tu étais */
const nbSorties=()=>Object.keys(E.moi.faites).length;
/* les trois formes : ce qui est gagné, et ce qu'on a choisi de montrer */
if(!E.moi.nourri||typeof E.moi.nourri!=='object')E.moi.nourri={[persoSur(E.compagnon)]:totalB(moiP())};for(const a of Object.values(E.amis))if(a&&a.e)a.e.compagnon=persoSur(a.e.compagnon);E.formes=objet(E.formes);E.evol=objet(E.evol);
function formeGagnee(id){const n=E.moi.nourri[id]||0;let f=1;for(const i of [2,3])if(n>=FORMES[i].billes&&nbSorties()>=(FORMES[i].sorties||0))f=i;return Math.min(f,formeMax(id))}
const formeVue=id=>Math.min(formeGagnee(id),E.formes[id]||3);
const surnomDe=id=>E.moi.surnoms[id]||'',nomPerso=(id,f=formeVue(id))=>persoDe(id).noms[f-1];
const aPerso=id=>id===DEPART||!!E.moi.persos[id];
const monPerso=()=>{const id=persoSur(E.compagnon);return aPerso(id)?id:DEPART};
const persoDe=id=>PERSOS.find(p=>p.id===id)||PERSOS[0];
/* après une série, une chose à la fois : la fête dans la cour, puis le perso gagné, puis la vidéo */
const FILE=[],SUITE={libre:0,video:false,t:0};
document.addEventListener('close',()=>setTimeout(montreNouveau,400),true);
function verifiePersos(){if(!E.moi.nom)return;const v=progresPersos(),gagne=[];let neuf=0;
  for(const p of PERSOS){if(p.id===DEPART&&!E.moi.persos[DEPART]){E.moi.persos[DEPART]=auj();neuf=1;continue}if(!E.moi.persos[p.id]&&v[p.id]>=OBJ[p.id]){E.moi.persos[p.id]=auj();note('vignette',{p:p.id});gagne.push(p.id);neuf=1}}
  /* plusieurs d'un coup : une seule fenêtre, pour le plus rare ; les autres sont citées */
  if(gagne.length)FILE.push({id:gagne.pop(),aussi:gagne});
  for(const p of PERSOS){const f=formeGagnee(p.id);if(aPerso(p.id)&&f>(E.evol[p.id]||1)){E.evol[p.id]=f;delete E.formes[p.id];note('evol',{p:p.id,n:f});FILE.push({id:p.id,f});neuf=1}}
  if(neuf){ecrit();diffuse()}montreNouveau();if($('v-persos').classList.contains('on')&&neuf)rendrePersos()}
function montreNouveau(){if(!FILE.length&&!SUITE.video&&!SUITE.sport){MOTS.annonce();return}if(guideParle()||$('seance').classList.contains('on')||!$('jeuPlein').hidden||document.querySelector('dialog[open]'))return;
  const reste=SUITE.libre-performance.now();clearTimeout(SUITE.t);if(reste>0){SUITE.t=setTimeout(montreNouveau,reste+30);return}
  if(SUITE.sport)return SPORT.bravo();
  if(!FILE.length){SUITE.video=false;$('dVideo').showModal();return}const {id,f,aussi}=FILE.shift(),p=persoDe(id),c=couleurDe(teinte()),b=$('dPerso');b.classList.toggle('evolue',!!f);
  $('pNouv').innerHTML=(f?'<span class="avant">'+persoSVG(id,'compte',tenue(c,f-1))+'</span>':'')+persoSVG(id,'joie',tenue(c,f||1));$('pNom').textContent=f?nomPerso(id,f-1)+' devient '+nomPerso(id,f)+' !':p.nom+' te rejoint';
  $('pDesc').textContent=f?(f<3?'Tes billes le font grandir. Encore '+(FORMES[3].billes-FORMES[2].billes)+' et une sortie avec la bande, et tu verras sa dernière forme.':'Sa dernière forme. Voilà ce que ça donne, des billes et des amis.'):p.quoi+'. '+p.desc+' Gagné avec : '+p.cond.charAt(0).toLowerCase()+p.cond.slice(1)+'.'+(aussi&&aussi.length?' '+liste(aussi.map(i=>persoDe(i).nom))+(aussi.length>1?' t\u2019attendent':' t\u2019attend')+' aussi dans l\u2019album.':'');
  $('pChoisir').textContent=f&&id===monPerso()?'Trop fort':'Il vient avec moi';b.querySelector('[data-close]').hidden=!!f&&id===monPerso();$('pChoisir').dataset.id=id;b.showModal();if(f)dessineCompagnon();[660,880,1100,1320].slice(f?0:1,f?4:3).forEach((x,i)=>setTimeout(()=>bip(x,.16,.05),(f?700:0)+i*120))}
$('pChoisir').onclick=()=>{choisitCompagnon($('pChoisir').dataset.id);$('dPerso').close()};
function choisitCompagnon(id){const m=E.compagnon===id;E.compagnon=id;ecrit();dessineCompagnon();rendrePersos();diffuse();if(m)MA.joie();else parle((surnomDe(id)||nomPerso(id))+', à ton service !')}
function couleur(){const t=E.teinte||0;return COULEURS[t]&&totalB(moiP())>=COULEURS[t].pts?t:0}
/* sa tenue : la couleur et la forme, en un seul nombre (voir persos.js) */
function teinte(){return tenue(couleur(),formeVue(monPerso()))}
/* deux persos identiques dans la même cour ? Chez toi, l'autre prend une autre couleur, comme un contact dans un téléphone */
function teinteDe(a){const pris=new Set([monPerso()+couleur()]);for(const x of amisActifs()){const e=x.e||{},p=persoSur(e.compagnon),v=e.teinte||0,t=[v,1,3,2,0].find(t=>!pris.has(p+t))??v;pris.add(p+t);if(a&&x.id===a.id)return tenue(t,e.forme||1)}return a&&a.e?tenue(a.e.teinte||0,a.e.forme||1):0}
function choisitCouleur(t){E.teinte=t;ecrit();dessineCompagnon();rendrePersos();diffuse();MA.joie()}

/* ================= la mascotte vivante (moteur : mascotte.js) ================= */
const CO={parle:null,der:{},libre:0,taps:[]};
const PHRASES=['On s’y met ?','Je t’attends. Prends ton temps. Mais pas trop.','J’ai fait mes étirements. Dans ma tête.','J’ai compté les billes. Deux fois.','Une minute de sport, une bille. Je compte bien.','Dix minutes, c’est déjà une séance.','On prévoit une sortie ? Je viens.','Tu peux m’attraper et me lancer. Doucement.','Il y a toujours une bonne raison de ne pas y aller. On y va quand même ?'];
const DIRE={tenu:['Hé ! Pose-moi !','Waouh, je vole !','Doucement !','Oh non, pas le vide…','On va où ?'],
  secoue:['Arrêêête, j’ai la tête qui tourne !','Je vais être malaaade !','Stop ! Stop ! Stop !'],lance:['Aaaaaaah !','Youhouuu !','Je voooole !'],
  mal:['Aïe ! Ma tête…','Ouille, mes fesses !','Même pas mal. Bon, si.','Ça va laisser un bleu.','Qui a éteint la lumière ?'],encore:['T’as fini, oui ?!','Je vais le dire à toute la bande !','Encore ?! Va plutôt faire ta séance !','C’est pas un ballon, c’est moi !'],
  vertige:['Tout tourne…','Je vois trois écrans.','Attends, le sol bouge.'],ouf:['Atterrissage parfait !','Et hop !','Facile.','Dix sur dix.'],mur:['Boing !','Aïe, le bord !'],
  reveille:['Hein ? Quoi ? Je dormais pas !','J’étais en plein rêve…'],reveil:['Bien dormi !','J’ai raté quelque chose ?'],dodo:['Petite sieste…','Je ferme juste un œil.'],
  agrippe:['Je te tiens !','Ouf, rattrapé !','Je lâche rien !','Et maintenant, je monte.'],rate:['Oups, ça glisse !','Raté. J’y retourne.','Presque !'],
  pend:['Je tiens, je tiens…','La vue est belle, d’ici.'],danse:['C’est ma chanson !','Admire le style.'],pompes:['Et une… et deux…','Je m’échauffe !'],assis:['On est bien, là.','Petite pause.'],cherche:['J’ai perdu une bille par là.','Il y a quelqu’un ?'],flambe:['Attention, ça brûle !'],flotte:['Je plane…'],glisse:['Ça glisse !'],mange:['Crounch, crounch.','Une feuille, et j’arrive.','C’est mon goûter. Bon, un des goûters.'],rugit:['Rooooaar !'],karate:['Haïïï-ya !'],boxe:['Gauche, droite !','Personne ne m’arrête !'],jacks:['On s’échauffe !','Un, deux ! Un, deux !'],roule:['Attention, je passe !'],
  chatouille:['Hihi, ça chatouille !','Arrête, je vais tomber !'],enerve:['Bon, ça suffit !','Garde ton énergie pour ta séance !']};
function choisit(q){const t=DIRE[q]||DITF[q],l=t.length>1?t.filter(x=>x!==CO.der[q]):t;return CO.der[q]=l[Math.floor(Math.random()*l.length)]}
/* tout = réaction à un geste (toujours) ; sinon elle ne parle seule que de temps en temps */
function reagit(q,tout){if(!DIRE[q]||guideParle())return;const t=Date.now();if(!tout){if(t<CO.libre||$('coBulle').classList.contains('on'))return;CO.libre=t+60000+Math.random()*60000}bulle(choisit(q),!tout)}
const COUCHE=matchMedia('(min-width:560px) and (max-height:500px)');
/* ce que la mascotte ne doit jamais couvrir : les lignes de texte, les boutons, les champs, les images de la page ouverte. Relu au plus deux fois par seconde ; entre deux, on suit le défilement. */
const GENES=(()=>{let l=[],t=0,y0=0,v0=null;const lit=()=>{const v=document.querySelector('main .vue.on'),H=innerHeight,r=[],met=(q,m)=>{if(q.width>2&&q.height>2&&q.bottom>-60&&q.top<H+60)r.push([q.left-m,q.top-m,q.right+m,q.bottom+m])};
  for(const z of [v,document.querySelector('.tete')]){if(!z)continue;const pile=[z];while(pile.length){const e=pile.pop();for(const n of e.childNodes){if(n.nodeType===3){if(/\S/.test(n.data)){const g=document.createRange();g.selectNodeContents(n);for(const q of g.getClientRects())met(q,2)}continue}if(n.nodeType!==1||n.hidden)continue;if(n.matches('button,a,input,select,textarea,#caC,img,video')){met(n.getBoundingClientRect(),1);continue}if(n.matches('.sr,script,style'))continue;const q=n.getBoundingClientRect();if(n.children.length+n.childNodes.length&&(q.height===0||q.bottom>-60&&q.top<H+60))pile.push(n)}}}return r};
  return ()=>{const n=performance.now(),v=document.querySelector('main .vue.on'),d=scrollY-y0;if(n-t>500||v!==v0||Math.abs(d)>50){t=n;v0=v;y0=scrollY;l=lit();return l}if(d){y0=scrollY;for(const q of l){q[1]-=d;q[3]-=d}}return l}})();
const MA=vieMascotte($('compagnon'),$('coBtn'),$('coSvg'),{calme,dit:reagit,suit:(x,y,pend)=>placeBulle(x,y,pend),occupe:()=>$('seance').classList.contains('on')||!$('jeuPlein').hidden||!!document.querySelector('dialog[open]')&&!MA.perchee(),musique:()=>$('dMusique').open&&MU.active,lache:()=>descend(),arrive:()=>{const d=FENETRES[FENETRES.length-1];if(d&&DITF[d.id])grimpe.t=setTimeout(()=>{if(MA.perchee()&&d.open)bulle(choisit(d.id),true)},180)},depart:()=>{const b=$('v-accueil').classList.contains('on')&&$('bocal');return b?b.getBoundingClientRect().left+b.offsetWidth/2:innerWidth*.5},sol:()=>COUCHE.matches?innerHeight-14:guideParle()&&innerWidth<900&&!guideOccupe()?$('vPan').getBoundingClientRect().top+4:document.querySelector('nav').getBoundingClientRect().top,gauche:()=>COUCHE.matches?innerWidth*.54:0,bords:()=>document.querySelectorAll('main .vue.on :is([data-appui],.bloc>.page,.propo,.ca-c,.ca-l,.carte-j,.defi-p,.so-bocal,.billets>:first-child,.zones>*,.so-cartes>*,.collec>*,.bul>*,.feuille,.ardoise,.tableau)'),genes:()=>GENES(),abri:()=>{if(COUCHE.matches)return null;const r=document.querySelector('nav').getBoundingClientRect(),m=document.querySelector('nav .milieu span').getBoundingClientRect();return [[r.left+46,m.left-34],[m.right+34,r.right-46]].filter(q=>q[1]>=q[0])}});
/* une fenêtre s'ouvre ? elle saute dessus, s'assoit au bord et commente. Elle passe au-dessus grâce à la « couche du dessus » du navigateur (popover) ; sans ça, elle attend derrière. */
const FENETRES=[],DITF={dRelier:['Plus on est de fous, plus on bouge.','Appelle quelqu\u2019un qui ne sait pas dire non.'],dMusique:['Mets du son, je danse.','Moi, j\u2019aime quand ça tape.'],dAmi:['Chut, on regarde ses billes.','On lui écrit un mot ?'],dBande:['Il faut un nom qui claque.','Tout le monde le verra, réfléchis bien.'],dPacte:['Moi, je vote crêpes.','C\u2019est écrit, donc c\u2019est promis.'],dPouce:['Même les champions se reposent.','Une fois par semaine, ça va.'],dSemaine:['Regarde-moi ce bocal !'],dInstall:['Comme ça, j\u2019habite dans ton téléphone.'],dVideo:['Quel profil !','Celle-là, il faut l\u2019envoyer.'],dPerso:['Enfin de la compagnie !'],dCap:['Cap ou pas cap ? Moi, je regarde.'],dRecup:['On va tout retrouver, respire.'],dMot:['Je ne regarde pas. Enfin, un peu.','Tu me dessines, moi ?'],dToc:['Il ne manque plus que l\u2019autre.','Envoie-lui un message, ça ira plus vite.'],dSortie:['Je viens aussi, hein.','Dis oui avant de réfléchir.'],dMienne:['Écris ce que tu veux, je ne juge pas.','Tu la fais, je la note.'],dRdv:['C\u2019est noté dans ma tête.','Une heure précise, ça aide vraiment.'],dAide:['Demande, je t\u2019écoute.','Je sais presque tout. Presque.'],dChoix:['Pas moi, pas moi !']};
function descend(){const c=$('compagnon');if(!c.showPopover||!c.hasAttribute('popover'))return;if(c.matches(':popover-open'))c.hidePopover();c.removeAttribute('popover');$('coBulle').classList.remove('on','cote')}
function grimpe(){const c=$('compagnon'),d=FENETRES[FENETRES.length-1];clearTimeout(grimpe.t);descend();if(MA.perchee())MA.perche(null);if(!d||c.hidden||!c.showPopover||d.classList.contains('plein')||$('seance').classList.contains('on')||!$('jeuPlein').hidden)return;
  $('coBulle').classList.remove('on');grimpe.t=setTimeout(()=>{const r=d.getBoundingClientRect(),moi=persoImg(monPerso(),'',teinte());if(!d.open||d!==FENETRES[FENETRES.length-1]||c.hidden||r.top<92||r.width<200||[...d.querySelectorAll('img.perso')].some(i=>i.offsetParent&&persoHumeur(i.getAttribute('src')||'','')===moi))return;
    c.setAttribute('popover','manual');c.showPopover();MA.perche(d)},calme?40:300)}
new MutationObserver(l=>{let c=0;for(const x of l){const d=x.target,i=FENETRES.indexOf(d);if(d.tagName!=='DIALOG')continue;if(d.open&&i<0)c=FENETRES.push(d);else if(!d.open&&i>=0){FENETRES.splice(i,1);c=1}}if(c)grimpe()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
function dessineCompagnon(){const c=$('compagnon');if(E.sansCompagnon||!E.moi.nom){c.hidden=true;return}c.hidden=false;const id=monPerso();
  MA.habille(id,couleur(),formeVue(id));c.dataset.f=formeVue(id);$('coBtn').setAttribute('aria-label',(surnomDe(id)||nomPerso(id))+', ton perso : touche-le pour qu\u2019il te parle')}
/* une bulle à la taille de son texte : lignes équilibrées, pas de vide à droite */
function serre(b){b.style.width='';b.style.transition='none';b.style.transform='none';const r=document.createRange();r.selectNodeContents(b);const l=[...r.getClientRects()],s=getComputedStyle(b),px=k=>parseFloat(s[k])||0;
  if(l.length>1)b.style.width=Math.ceil(Math.max(...l.map(x=>x.right))-Math.min(...l.map(x=>x.left))+px('paddingLeft')+px('paddingRight')+px('borderLeftWidth')+px('borderRightWidth')+1)+'px';b.style.transform='';void b.offsetWidth;b.style.transition='';return b.offsetWidth}
/* elle s'ouvre du côté où il y a la place, et ne sort jamais de l'écran */
function placeBulle(x,y,pend){const b=$('coBulle');if(!b.classList.contains('on'))return;if(b.classList.contains('cote')){b.classList.remove('bas');b.classList.toggle('droite',x>innerWidth/2);b.style.translate='';return}const w=CO.large||200,d=x>innerWidth/2&&x-42+w>innerWidth-8,g=d?x+42-w:x-42;b.classList.toggle('droite',d);b.classList.toggle('bas',y<170||!!pend);b.style.translate=Math.round(Math.max(8-g,Math.min(0,innerWidth-8-g-w)))+'px 0'}
/* ses petites phrases à elle ne se posent jamais sur un texte ni un bouton ; quand on la touche ou qu'il se passe quelque chose, elle parle quand même */
const bulleGene=(o,w)=>{const h=w>230?66:46,b=o.y-94,g=o.x>innerWidth/2&&o.x-42+w>innerWidth-8?o.x+42-w:o.x-42,x=Math.max(8,Math.min(g,innerWidth-8-w));return b-h<4||GENES().some(q=>Math.min(q[2],x+w)-Math.max(q[0],x)>6&&Math.min(q[3],b)-Math.max(q[1],b-h)>5)};
function bulle(t,seule){if($('compagnon').hidden)return;if(seule&&!MA.perchee()&&(MA.etat()==='guette'||bulleGene(MA.ou(),Math.min(240,30+t.length*8))))return;const b=$('coBulle'),o=MA.ou();b.setAttribute('aria-live',seule?'off':'polite');const cote=MA.perchee();if(b.textContent!==t||cote!==b.classList.contains('cote')){b.classList.remove('on');b.classList.toggle('cote',cote);b.textContent=t;CO.large=serre(b)}b.classList.add('on');placeBulle(o.x,o.y);const ms=Math.max(1800,1000+t.length*58);MA.parle(Math.min(ms-300,t.length*62));
  clearTimeout(CO.parle);CO.parle=setTimeout(()=>b.classList.remove('on'),ms)}
function parle(t){bulle(t);MA.joie()}
$('coBtn').onclick=()=>{if(MA.glisse())return;const t=Date.now();CO.taps=CO.taps.filter(x=>t-x<2600);CO.taps.push(t);if(CO.taps.length>=7){CO.taps=[];bulle(choisit('enerve'));MA.fache();return}if(CO.taps.length>=4)return parle(choisit('chatouille'));
  const f=fait(E.moi),c=cible();parle(c>0&&f<c&&Math.random()<.35?'Il manque '+pl(c-f,'bille')+' à toi dans le bocal.':motDe())};
/* elle cafte, elle parle d'elle, ou elle dit n'importe quoi */
function motDe(){const p=potins().filter(x=>!x.moi).slice(0,4),r=Math.random();if(p.length&&r<.4){const x=p[Math.floor(Math.random()*p.length)];return x.txt.length<90?x.txt:'Il s\u2019est passé des choses. Regarde « Quoi de neuf ? », en bas.'}const l=r<.7?persoDe(monPerso()).mots:PHRASES;return l[Math.floor(Math.random()*l.length)]}
function compagnonReprend(){dessineCompagnon();MA.vit()}
/* pendant la séance : le perso compte à voix haute (il est dans l'interface, pas dans la vidéo) */
function coach(){const el=$('coach');if(!el)return;const c=cible(),tot=fait(E.moi)+S.n,r=c-tot,id=monPerso(),V=persoDe(id).voix;
  let t,h='effort';if(S.jeu&&S.jeu.mot){[t,h]=S.jeu.mot()}
  else if(DU){const e=S.n-DU.lui,nl=nomDe(DU.id);if(DU.ph!=='go'){t='En place…';h=''}else if(e>0){t='La corde vient vers toi !';h='joie'}else t=e<0?nl+' a '+pl(-e,'pompe')+' d\u2019avance.':S.n?'Personne ne lâche.':'Tire !'}
  else if(c<1){t=E.moi.sp?'Pour le plaisir. Chaque pompe, une bille.':'Avant le jour 1, c\u2019est de l\u2019échauffement.';h=''}
  else if(r<=0){t=r===0||S.n===0?V.fini:V.rab.replace('{n}',-r);h='joie'}
  else if(S.n===0){t=c===1?'Une seule, et c\u2019est fait.':V.debut;h=''}else if(r===1)t=V.derniere;else if(r<=3)t='Plus que '+r+'.';
  else if(tot===Math.ceil(c/2))t=V.moitie;else t=[...V.effort,'Encore '+r+'.','Le dos bien droit.'][S.n%6].replace('{r}',r);
  const k=id+h;if(el.dataset.k!==k){el.dataset.k=k;$('coachP').innerHTML=persoSVG(id,h,teinte())}
  if($('coachB').textContent!==t){$('coachB').textContent=t;serre($('coachB'));saute($('coachB'))}}
function majLiveSeance(){const l=amisActifs().filter(a=>SY.live[a.id]&&SY.live[a.id].on),e=$('poteLive');e.classList.toggle('on',l.length>0);e.textContent=l.map(a=>SY.live[a.id].s?amiP(a).nom+' en séance':amiP(a).nom+' : '+SY.live[a.id].n+(SY.live[a.id].c?' sur '+SY.live[a.id].c:'')).join(' · ')}

/* ================= le tir à la corde : un duel en direct =================
   DU = le duel en cours. ph : attend (j'ai invité) · invite (on m'invite) · prep (caméra, installation) · cpt (compte à rebours) · go · fin (on attend le score de l'autre).
   Messages {t:'duel', a, d} : defi, oui, non, occupe, annule, pret, go, n (score), fin, quitte. L'hôte (celui qui invite) donne le départ. */
let DU=null;
const nomDe=id=>amiP(E.amis[id]||{nom:'Ton ami'}).nom;
const dMsg=(a,x)=>{if(DU)envoieA(DU.id,Object.assign({t:'duel',a,d:DU.d},x))};
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const dureeTxt=s=>s===30?'30 secondes':s===120?'2 minutes':'1 minute';
function bilan(id){let m=0,l=0;for(const x of Object.values(E.moi.duels))if(x.id===id){if(x.m>x.l)m++;else if(x.l>x.m)l++}return {m,l}}
function finiDU(){if(DU){clearInterval(DU.t);clearTimeout(DU.exp)}DU=null}
function choixDuel(){E.duelS=[30,60,120].includes(E.duelS)?E.duelS:60;E.duelM=E.duelM==='toucher'?'toucher':'cam';
  const m=(box,k,v)=>$(box).querySelectorAll('button').forEach(b=>{const on=b.dataset[k]===String(v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});m('duDuree','s',E.duelS);m('duMode','m',E.duelM)}
$('duDuree').onclick=e=>{const b=e.target.closest('button');if(b){E.duelS=+b.dataset.s;ecrit();choixDuel()}};
$('duMode').onclick=e=>{const b=e.target.closest('button');if(b){E.duelM=b.dataset.m;ecrit();choixDuel()}};
function fenDuel(v,titre,txt,go,non){choixDuel();$('duTitre').textContent=titre;$('duTxt').textContent=txt;$('duChoix').hidden=v!=='choix'&&v!=='invite';$('duDureeBox').hidden=v==='invite';$('duAtt').hidden=v!=='attend';
  $('duGo').hidden=!go;$('duGo').textContent=go||'';$('duNon').textContent=non;$('dDuel').dataset.v=v;if(!$('dDuel').open)$('dDuel').showModal()}
function ouvreDuel(id){const n=nomDe(id),a=E.amis[id];$('dDuel').dataset.ami=id;
  if(!connecte(id))fenDuel('loin','La corde contre '+n,n+' n\u2019est pas en ligne. Pour tirer la corde, il faut l\u2019appli ouverte des deux côtés.','Prévenir '+n,'Fermer');
  else if(a.e&&a.e.v<4)fenDuel('vieux','La corde contre '+n,n+' a une ancienne version. Demande-lui de fermer l\u2019appli puis de la rouvrir.','','Fermer');
  else fenDuel('choix','La corde contre '+n,'Vous partez en même temps, chaque pompe tire la corde. Et tout compte dans ta journée.','Défier '+n,'Annuler')}
$('goDuel').onclick=()=>{const a=amiChoisi();$('dAmi').close();if(a)ouvreDuel(a.id)};
function lanceDuel(id){if(DU||!connecte(id)){ouvreDuel(id);return}
  DU={id,d:String(Date.now())+Math.floor(Math.random()*1e4),s:E.duelS,hote:1,ph:'attend',lui:0};dMsg('defi',{s:DU.s});
  fenDuel('attend','On attend '+nomDe(id),'Il faut que '+nomDe(id)+' dise oui. Prépare tes mains : '+dureeTxt(DU.s)+' de corde.','','Annuler');
  DU.exp=setTimeout(()=>{if(DU&&DU.ph==='attend'){const n=nomDe(DU.id);dMsg('annule');finiDU();$('dDuel').close();toast(n+' n\u2019a pas répondu')}},30000)}
$('duGo').onclick=()=>{const v=$('dDuel').dataset.v,id=$('dDuel').dataset.ami;try{AC=AC||new AudioContext();AC.resume()}catch(e){}
  if(v==='choix')lanceDuel(id);
  else if(v==='loin')partageTxt('Tir à la corde, toi contre moi, en pompes. Ouvre l’appli, je t’attends : '+adresse());
  else if(v==='invite'&&DU&&DU.ph==='invite'){dMsg('oui');entreDuel()}};
$('duNon').onclick=()=>$('dDuel').close();
$('dDuel').addEventListener('close',()=>{if(DU&&DU.ph==='attend'){dMsg('annule');finiDU()}else if(DU&&DU.ph==='invite'){dMsg('non');finiDU()}});
function entreDuel(){clearTimeout(DU.exp);DU.ph='prep';$('dDuel').close();S.jeu=null;document.querySelectorAll('dialog[open]').forEach(d=>d.close());DU.t=setInterval(ticDuel,100);ouvrir(E.duelM)}
function duelPret(){if(!DU||DU.ph!=='prep'||DU.moi)return;DU.moi=S.mode;dMsg('pret',{m:S.mode});departDuel();majDuel()}
function departDuel(){if(DU.hote&&DU.ph==='prep'&&DU.moi&&DU.pret){const c=DU.moi==='toucher'&&DU.pret==='toucher'?5:10;dMsg('go',{c});compteDuel(c)}}
function compteDuel(c){DU.ph='cpt';DU.vu=Date.now();DU.a=Date.now()+c*1000;DU.sec=null;majDuel()}
function ticDuel(){if(!DU)return;const nw=Date.now(),gel=nw-(DU.tic||nw);DU.tic=nw;if(gel>1000)DU.vu+=gel; // appareil figé (démarrage de la caméra) : ce temps-là ne compte pas comme un silence de l’ami
  if(DU.ph==='cpt'||DU.ph==='go'){if(nw-(DU.bat||0)>1000){DU.bat=nw;dMsg('n',{n:S.n})}if(nw-DU.vu>20000){const id=DU.id,c=SY.co[id];duelCoupe(id,'Connexion perdue avec '+nomDe(id)+'.');try{c&&c.close()}catch(e){}return}} // signe de vie chaque seconde
  const r=Math.ceil((DU.a-Date.now())/1000);
  if(DU.ph==='cpt'){if(r<=0){DU.ph='go';DU.a+=DU.s*1000;DU.sec=null;S.n=0;S.etat='haut';bip(990,.25);majCompte()}else if(r!==DU.sec){DU.sec=r;if(r<=3)bip(520);majDuel()}}
  else if(DU.ph==='go'){if(r<=0){DU.ph='fin';dMsg('fin',{n:S.n});DU.a=Date.now()+6000;bip(440,.35);majDuel();if(DU.fini)resultatDuel()}else if(r!==DU.sec){DU.sec=r;if(r<=3)bip(520);majDuel()}}
  else if(DU.ph==='fin'&&r<=0)resultatDuel()}
function majDuel(){if(!DU||!$('seance').classList.contains('duel'))return;const n=nomDe(DU.id),t=(e,x)=>{x=String(x);if($(e).textContent!==x){$(e).textContent=x;return 1}};
  t('duelNM',E.moi.nom||'Moi');t('duelNL',n);if(t('duelM',S.n)&&S.n){saute($('duelM'));aCoup(0)}if(t('duelL',DU.lui)&&DU.lui){saute($('duelL'));aCoup(1)}
  /* les deux persos tirent pour de vrai : chaque pompe fait glisser la corde d'un cran */
  const e=(E.amis[DU.id]||{}).e||{},tl=teinteDe(E.amis[DU.id]),k=[DU.d,monPerso(),teinte(),e.compagnon,tl].join();if($('corde').dataset.k!==k){$('corde').dataset.k=k;$('corde').innerHTML=persoSVG(monPerso(),'effort',teinte())+'<span class="brin"><svg viewBox="0 0 24 40"><path d="M3 3h18v33l-9-8-9 8z" fill="#E32A24" stroke="#2B1660" stroke-width="3.5" stroke-linejoin="round"/></svg></span>'+persoSVG(PERSOS.some(p=>p.id===e.compagnon)?e.compagnon:'braise','effort',tl)}
  const top=DU.ph==='go'&&(DU.sec==null||DU.sec>=DU.s),I=$('corde').querySelectorAll('.perso');$('corde').style.setProperty('--d',Math.max(-1,Math.min(1,(DU.lui-S.n)/8)));$('seance').dataset.ph=top?'top':DU.ph;$('tire').dataset.fin=DU.bas?(S.n>DU.lui?'m':S.n<DU.lui?'l':'e'):'';
  if(DU.bas)[S.n>=DU.lui,DU.lui>=S.n].forEach((g,i)=>{if(g)I[i].src=I[i].getAttribute('src').replace('-effort','-joie')});
  t('duelT',DU.ph==='go'?mmss(DU.sec||DU.s):DU.ph==='fin'?'0:00':mmss(DU.s));$('duelT').classList.toggle('fin',DU.ph==='fin'||DU.ph==='go'&&DU.sec!=null&&DU.sec<=10);
  $('duelC').hidden=DU.ph==='go'&&!top;$('duelC').classList.toggle('gros',top||DU.ph==='fin');t('duelCn',DU.ph==='cpt'?DU.sec||'':'');t('duelCt',top?'Tirez !':DU.ph==='cpt'?(DU.sec>3?'En place !':''):DU.ph==='fin'?'Lâchez tout !':DU.moi?'On attend '+n+'…':'On installe la corde…');}
const aCoup=i=>{const p=$('corde').querySelectorAll('.perso')[i];if(p&&!calme)p.animate([{rotate:'0deg'},{rotate:(i?11:-11)+'deg'},{rotate:'0deg'}],{duration:300,easing:'cubic-bezier(.3,1.4,.5,1)'})};
/* dans la vidéo enregistrée : le même tableau, dessiné juste derrière celui de l'écran */
const IMGS={},imgDe=(s,f)=>{const i=IMGS[s]||(IMGS[s]=Object.assign(new Image(),{src:s}));if(!i.complete||!i.naturalWidth)return null;if(!f)return i;
  /* sa couleur, comme à l'écran : le même calcul que le filtre, point par point (Safari ne sait pas filtrer un dessin) */
  const k=s+f;if(!IMGS[k]){const m=f.match(/[\d.-]+/g).map(Number),q=PANTIN.matrice(...m),v=document.createElement('canvas');v.width=v.height=160;const g=v.getContext('2d');g.drawImage(i,0,0,160,160);const d=g.getImageData(0,0,160,160),p=d.data;for(let n=0;n<p.length;n+=4){const [a,b,c]=[p[n],p[n+1],p[n+2]];p[n]=q[0]*a+q[3]*b+q[6]*c;p[n+1]=q[1]*a+q[4]*b+q[7]*c;p[n+2]=q[2]*a+q[5]*b+q[8]*c}g.putImageData(d,0,0);IMGS[k]=v}return IMGS[k]};
function peinsCorde(g,W){const k=W/innerWidth,r=e=>{const q=e.getBoundingClientRect();return {x:q.left*k,y:q.top*k,w:q.width*k,h:q.height*k}},R=r($('duelH')),T=r($('tire')),p=T.h,sol=R.y+R.h-p*.36,d=Math.max(-1,Math.min(1,(DU.lui-S.n)/8))*T.w*.12;
  const boite=(m,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(R.x+m*k,R.y+m*k,R.w-2*m*k,R.h-2*m*k,(20-m)*k);g.fill()};g.save();boite(2,'#2B1660');boite(5,'#FFF9EA');g.save();g.clip();g.fillStyle=SC.sol||(SC.sol=coul('--sol'));g.fillRect(R.x,sol,R.w,R.h);g.fillStyle='#2B1660';g.fillRect(R.x,sol,R.w,3*k);
  g.fillStyle='rgba(255,249,234,.9)';g.fillRect(T.x+T.w/2-2*k,sol+3*k,4*k,p*.36);const y=T.y+p*.565,x0=T.x+d-T.w*.02,x1=T.x+T.w*1.02+d;g.lineCap='round';for(const [c,l,t] of [['#2B1660',p*.1+5*k,[]],['#F6C67C',p*.1,[]],['#C98B4A',p*.1,[2*k,11*k]]]){g.strokeStyle=c;g.lineWidth=l;g.lineCap=t.length?'butt':'round';g.setLineDash(t);g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke()}g.setLineDash([]);
  g.fillStyle='#E32A24';g.fillRect(T.x+T.w/2+d-p*.06,y-p*.08,p*.12,p*.26);const I=[...$('corde').querySelectorAll('.perso')].map(i=>imgDe(i.getAttribute('src'),i.style.filter));I.forEach((im,i)=>{if(!im)return;g.save();g.translate(T.x+d+(i?T.w*.95-p/2:T.w*.05+p/2),T.y+p*.92);g.rotate((i?1:-1)*.19);if(i)g.scale(-1,1);g.drawImage(im,-p/2,-p*.92,p,p);g.restore()});g.restore();
  g.fillStyle='#2B1660';g.textAlign='center';for(const [e,f,m] of [['duelM','Bagel',.9],['duelL','Bagel',.9],['duelT','Bagel',.86],['duelNM','Rubik',.76],['duelNL','Rubik',.76]]){const q=r($(e)),z=parseFloat(getComputedStyle($(e)).fontSize)*k;g.font=(f==='Rubik'?'700 ':'')+z+'px '+f+',sans-serif';g.fillText($(e).textContent,q.x+q.w/2,q.y+q.h*m,q.w)}g.restore()}
function quitteDuel(){dMsg('quitte');finiDU();fermer(S.n>0,true)}
function duelCoupe(id,t){if(!DU||DU.id!==id||DU.ph==='fin')return;const av=DU.ph;finiDU();toast(t);if(av==='attend'||av==='invite'){if($('dDuel').open)$('dDuel').close()}
  else fermer(S.n>0,true).then(()=>toast(t+(S.n?' Tes pompes sont gardées.':'')))}
function recoitDuel(id,m){const a=E.amis[id];if(!a||a.archive||!/^\d{1,20}$/.test(m.d))return;const n=nomDe(id);
  if(m.a==='defi'){const croise=DU&&DU.ph==='attend'&&DU.id===id;
    if(croise&&monId()<id)return; // on s'invite en même temps : une seule invitation reste
    if((DU&&!croise)||$('seance').classList.contains('on')||!$('jeuPlein').hidden||!E.moi.nom){envoieA(id,{t:'duel',a:'occupe',d:m.d});return}
    finiDU();if($('dResultat').open)$('dResultat').close();DU={id,d:m.d,s:[30,60,120].includes(m.s)?m.s:60,hote:0,ph:'invite',lui:0};
    fenDuel('invite',n+' te tend la corde','Un tir à la corde de '+dureeTxt(DU.s)+' : qui fait le plus de pompes gagne.','Je tire','Pas maintenant');bip(660);setTimeout(()=>bip(880),130);
    if(document.hidden&&window.Notification&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.showNotification(n+' te tend la corde',{body:'Ouvre l’appli pour répondre.',icon:'icone-192.png',tag:'duel'})).catch(()=>{});
    return}
  if(!DU||DU.id!==id||DU.d!==m.d)return;DU.vu=Date.now();const sc=()=>Math.max(0,Math.min(999,Math.floor(+m.n)||0));
  if(m.a==='oui'){if(DU.ph==='attend')entreDuel()}
  else if(m.a==='non'||m.a==='occupe'||m.a==='annule'){if(DU.ph==='attend'||DU.ph==='invite'){finiDU();if($('dDuel').open)$('dDuel').close();toast(m.a==='occupe'?n+' est déjà en pleine série':m.a==='non'?n+' ne peut pas maintenant':n+' a lâché la corde')}}
  else if(m.a==='pret'){DU.pret=m.m==='toucher'?'toucher':'cam';departDuel()}
  else if(m.a==='go'){if(!DU.hote&&DU.ph==='prep')compteDuel(m.c===5?5:10)}
  else if(m.a==='n'){if(!DU.fini){DU.lui=sc();majDuel();coach()}}
  else if(m.a==='fin'){DU.lui=sc();DU.fini=1;majDuel();if(DU.ph==='fin')resultatDuel()}
  else if(m.a==='quitte')duelCoupe(id,n+' a lâché la corde.')}
function resultatDuel(){if(!DU.bas){DU.bas=1;DU.a=Date.now()+950;majDuel();return} // le temps de voir qui tombe
  const d=DU,n=S.n,l=d.lui,nl=nomDe(d.id);finiDU();E.moi.duels[d.d]={t:Date.now(),id:d.id,m:n,l,s:d.s};note('duel',{d:d.d,id:d.id,nom:nl,m:n,l});sauve();
  const b=bilan(d.id),id=monPerso();
  $('rePerso').innerHTML=persoSVG(id,n>=l?'joie':'effort',teinte());$('reTitre').textContent=n>l?'La corde est à toi !':n<l?nl+' t\u2019a fait lâcher':'Égalité !';
  $('reNM').textContent=E.moi.nom||'Moi';$('reNL').textContent=nl;$('reM').textContent=n;$('reL').textContent=l;
  $('reTxt').textContent=(n?(n>1?'Tes '+n+'\u00a0pompes tombent':'Ta pompe tombe')+' dans le bocal. ':'')+(b.m||b.l?'Cordes gagnées : toi '+b.m+', '+nl+' '+b.l+'.':'');
  $('reVideo').hidden=true;$('reRevanche').onclick=()=>{$('dResultat').close();if(connecte(d.id)){E.duelS=d.s;$('dDuel').dataset.ami=d.id;lanceDuel(d.id)}else ouvreDuel(d.id)};
  $('dResultat').showModal();if(n>l){bip(880,.14,.06);setTimeout(()=>bip(1320,.2,.06),140)}fermer(true,true)}
$('reVideo').onclick=()=>{$('dResultat').close();$('dVideo').showModal()};


