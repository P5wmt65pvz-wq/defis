'use strict';
/* La cour : l'accueil (scène, bocal, marelle, cafteur, cahier d'appel, pacte), le bulletin et l'album.
   Une seule idée : une pompe = une bille, et toute la bande remplit le même bocal avant dimanche soir. */
const pose=(el,h,cle)=>{if(el._h===(cle||h))return false;el._h=cle||h;el.innerHTML=h;return true};
const hasard=l=>l[Math.floor(Math.random()*l.length)];
const majuscule=t=>t.charAt(0).toUpperCase()+t.slice(1);
const JOURS=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];

/* ================= le bocal de la semaine ================= */
const FORME={x:18,y:36,w:200,h:244,rc:48,col:124,colH:34,L:236,haut:120};
const PEAU={corps:'M52 44C52 62 14 66 14 104V236C14 268 34 284 66 284H170C202 284 222 268 222 236V104C222 66 184 62 184 44Z',contour:'M52 44C52 62 14 66 14 104V236C14 268 34 284 66 284H170C202 284 222 268 222 236V104C222 66 184 62 184 44',reflets:'M29 112C29 98 36 90 44 84M27 134V196'};
/* ce que chacun a mis dans le bocal d'une semaine, et ce qu'il faudrait pour le remplir : la somme des pompes que chacun doit */
/* + les séances promises. Deux personnes de la bande font du sport le même jour : dix billes de plus chacune (bouger ensemble, c'est ce qui fait tenir). */
const DUO=10;
function semaineBocal(dec=0){const js=joursSem(dec),qui=[['moi',E.moi.nom||'Moi',E.moi.bille,moiP()],...amisActifs().map(a=>[a.id,amiP(a).nom,(a.e&&a.e.bille)||billeAttribuee(a.id),amiP(a)])],un=([id,nom,bille,j])=>{const L=!dec&&SY.live[id],n=billesSem(j,dec)+(L&&L.on?Math.max(0,L.n-fait(j)):0)+js.filter(k=>minutes(j,k)&&qui.some(q=>q[0]!==id&&minutes(q[3],k))).length*DUO;return {id,nom,bille,n,o:js.reduce((t,k)=>t+cible(k,debOf(j)),0)+(j.but||0)*PARSEANCE}};
  const gens=qui.map(un);
  return {gens,n:gens.reduce((t,g)=>t+g.n,0),o:gens.reduce((t,g)=>t+g.o,0),s:js[0]}}
function rayons(F,o,n){const but=Math.max(o,n,1),ech=echelleBilles(but),r1=Math.min(38,rayonBille(F,but));return {ech,r:v=>Math.round(Math.max(4.6,r1*Math.sqrt(v))*10)/10}}
const BO={b:null,sig:'',n:{},s:''};
function majBocal(){const c=$('cvBocal');if(!c.clientWidth)return;const W=semaineBocal(),R=rayons(FORME,W.o,W.n),sig=W.s+R.ech+'|'+R.r(1)+'|'+W.gens.map(g=>g.id+g.bille).join();
  const vu=E.vuB&&E.vuB.s===W.s?objet(E.vuB.n):{},but=Object.fromEntries(W.gens.map(g=>[g.id,g.n]));
  if(!BO.b){BO.b=creeBocal(c,FORME);BO.b.taille();if(FAIBLE)BO.b.leger();BO.b.quandChoc((f,r)=>tinte(f,r))}
  const lot=(g,n)=>jetons(n,R.ech).map(v=>({id:g.bille,o:g.id,v,r:R.r(v)}));
  if(BO.sig!==sig){BO.sig=sig;BO.n={};let l=[];const max=calme?1e9:FAIBLE?14:60;let neuf=W.gens.reduce((t,g)=>t+Math.max(0,g.n-(vu[g.id]||0)),0);
    for(const g of W.gens){let d=Math.min(g.n,vu[g.id]||0);if(calme)d=g.n;else if(neuf>max&&R.ech===1){const x=Math.max(0,g.n-d-Math.ceil(max*(g.n-d)/neuf));d+=x}BO.n[g.id]=d;l=l.concat(lot(g,d))}
    BO.b.remplis(l)}
  /* ce qui a changé depuis la dernière fois tombe sous tes yeux */
  const plus=[];for(const g of W.gens){const av=BO.n[g.id]||0;if(av===g.n)continue;const a=jetons(av,R.ech),b=jetons(g.n,R.ech);for(const v of [100,10,1]){const x=b.filter(y=>y===v).length-a.filter(y=>y===v).length;if(x<0)BO.b.retire(z=>z.o===g.id&&z.v===v,-x);for(let i=0;i<x;i++)plus.push({id:g.bille,o:g.id,v,r:R.r(v)})}BO.n[g.id]=g.n}
  if(plus.length){plus.sort(()=>Math.random()-.5);const v=()=>BO.b.verse(plus,Math.min(110,2400/plus.length));BO.retard?setTimeout(v,BO.retard):v();BO.retard=0}
  if(JSON.stringify(vu)!==JSON.stringify(but)){E.vuB={s:W.s,n:but};ecrit()}
  const plein=W.o>0&&W.n>=W.o;if(plein&&$('bocalPlein').hidden&&dejaRendu)setTimeout(()=>BO.b.secoue(.5),900);$('bocalPlein').hidden=!plein;
  $('bocal').setAttribute('aria-label','Le bocal de la semaine : '+pl(W.n,'bille')+(W.o?' sur '+W.o:'')+'. '+W.gens.map(g=>g.nom+' '+g.n).join(', ')+'.');return W}
/* ================= le grand moment : la série est finie, toute la cour réagit ================= */
function compteur(el,a,b,ms){if(!el)return;const t0=performance.now(),f=t=>{if(!el.isConnected)return;const k=Math.max(0,Math.min(1,(t-t0)/ms));el.textContent=fr(Math.round(a+(b-a)*(1-(1-k)**2)));if(k<1)requestAnimationFrame(f);else{saute($('billesN'));[660,880].forEach((x,i)=>setTimeout(()=>bip(x,.12,.045),i*90))}};el.textContent=fr(a);requestAnimationFrame(f)}
function fete(n,r,avant){scrollTo(0,0);SUITE.libre=performance.now()+(calme?2600:4400);const v=persoDe(monPerso()).voix,t=r.c<1?'':(r.ap<r.c?v.part:r.avant<r.c?v.fete:v.rab).replace('{r}',r.c-r.ap).replace('{n}',n),g=$('gain'),c=$('cour');
  g.textContent='+'+n;g.classList.toggle('grand',n>99);if(calme){g.hidden=true}else{BO.retard=420;g.hidden=false;c.classList.remove('fete');void c.offsetWidth;c.classList.add('fete');if(navigator.vibrate)navigator.vibrate([18,60,18]);clearTimeout(fete.t);fete.t=setTimeout(()=>{c.classList.remove('fete');g.hidden=true},2600);
    requestAnimationFrame(()=>{const W=semaineBocal();if(W.n!==avant)compteur($('billesN').querySelector('b'),avant,W.n,1900);
      document.querySelectorAll('#copains .copain:not(.libre) .perso').forEach((im,i)=>{const s=im.getAttribute('src');im.src=persoHumeur(s,'joie');setTimeout(()=>{if(im.isConnected)im.src=s},2500);
        im.animate([{transform:'none'},{transform:'scale(1.12,.82)',offset:.14},{transform:'translateY(-52px) scale(.95,1.07)',offset:.44},{transform:'scale(1.12,.84)',offset:.78},{transform:'none'}],{duration:640,delay:260+i*140,iterations:3,easing:'ease-in-out'})})})}
  if(t)setTimeout(()=>{if(!S.run&&!document.querySelector('dialog[open]'))bulle(t)},calme?0:2350)}
/* on peut secouer le bocal, plonger le doigt dedans, et pencher le téléphone */
(()=>{const b=$('bocal');let bas=null,penche=0;const p=e=>{const r=$('cvBocal').getBoundingClientRect(),k=236/r.width;return {x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k-FORME.haut}};
  const incline=e=>{if(!BO.b||performance.now()>penche)return removeEventListener('deviceorientation',incline);const g=Math.max(-50,Math.min(50,+e.gamma||0));BO.b.gravite(Math.sin(g*Math.PI/180),Math.max(.25,Math.cos(g*Math.PI/180)))};
  b.addEventListener('pointerdown',e=>{if(!BO.b||calme)return;bas={x:e.clientX,y:e.clientY};if(BO.b.B.length)BO.b.secoue(.42);if(!performance.now||performance.now()>penche)addEventListener('deviceorientation',incline);penche=performance.now()+9000;setTimeout(()=>BO.b&&BO.b.gravite(0,1),9100);
    if(!calme)b.animate([{transform:'rotate(0)'},{transform:'rotate(-2.2deg)'},{transform:'rotate(1.8deg)'},{transform:'rotate(-1deg)'},{transform:'rotate(0)'}],{duration:420,easing:'ease-out'})});
  b.addEventListener('pointermove',e=>{if(bas&&BO.b&&Math.hypot(e.clientX-bas.x,e.clientY-bas.y)>8)BO.b.doigt(p(e))});for(const f of ['pointerup','pointercancel','pointerleave'])b.addEventListener(f,()=>{bas=null;BO.b&&BO.b.doigt(null)})})();
/* un bocal dessiné une fois pour toutes (étagère, carte à partager) */
function peintBocal(g,k,d,W){const F=FORME,R=rayons(F,W.o,W.n),b=creeBocal(null,F),l=[];for(const p of W.gens)for(const v of jetons(p.n,R.ech))l.push({id:p.bille,v,r:R.r(v)});b.remplis(l.sort(()=>Math.random()-.5));
  g.save();g.scale(k,k);g.fillStyle='rgba(227,239,255,.6)';g.fill(new Path2D(PEAU.corps));b.peins(g,0,0,Math.max(.5,k*d));g.lineJoin='round';g.lineCap='round';g.strokeStyle='#2B1660';g.lineWidth=k<.5?8:5;g.stroke(new Path2D(PEAU.contour));g.strokeStyle='#fff';g.lineWidth=8;g.stroke(new Path2D(PEAU.reflets));
  g.fillStyle='#FF6A2B';g.strokeStyle='#2B1660';g.lineWidth=k<.5?7:4;g.beginPath();g.roundRect(44,30,148,17,8);g.fill();g.stroke();g.restore()}
/* chaque bocal fini est gardé sur l'étagère, plein ou pas */
function archiveBocaux(){E.bocaux=objet(E.bocaux);let ch=0;const deb=[E.debut,...amisActifs().map(a=>amiP(a).debut)].sort()[0];for(let dec=1;dec<=53;dec++){const s=joursSem(dec);if(s[6]<deb)break;if(E.bocaux[s[0]]&&dec>1)continue;const W=semaineBocal(dec);if(!W.o)continue;const v={n:W.n,o:W.o,g:W.gens.filter(g=>g.o||g.n).map(g=>[texte(g.nom,20),g.bille||'coccinelle',g.n])};if(JSON.stringify(E.bocaux[s[0]])!==JSON.stringify(v)){E.bocaux[s[0]]=v;ch=1}}if(ch)ecrit()}
const bocauxPleins=()=>Object.values(objet(E.bocaux)).filter(b=>b.n>=b.o&&b.o>0).length;

/* ================= le décor : lumière, saison, craies qu'on peut toucher ================= */
function rendreDecor(){const s=CIEL.saison(),g=$('guirlande'),L=$('cour').clientWidth||innerWidth;document.documentElement.dataset.fete=s.fete?1:0;document.documentElement.dataset.tombe=s.tombe;g.hidden=!s.fete;
  if(s.fete&&g.dataset.l!==String(L)){g.dataset.l=L;const n=Math.max(3,Math.round(L/128)),w=L/n,C=['#FF4B4B','#FFC928','#3FD07A','#7CC7FF','#FF7DB6'];let p='M0 6',b='',k=0;
    for(let i=0;i<n;i++){const x=i*w,f=9+(i%2)*3;p+='Q'+(x+w/2)+' '+(6+f*2)+' '+(x+w)+' 6';for(const t of [.14,.38,.62,.86]){const y=6+f*4*t*(1-t);b+='<button type="button" tabindex="-1" style="left:'+(x+w*t).toFixed(1)+'px;top:'+y.toFixed(1)+'px;--c:'+C[k%5]+';--d:'+(k*37%23/10)+'s"></button>';k++}}
    g.innerHTML='<svg width="'+L+'" height="40"><path d="'+p+'" fill="none" stroke="currentColor" stroke-width="3"/></svg>'+b}
  const c=$('chutes');const n=calme||FAIBLE||!s.tombe?0:s.tombe==='neige'?22:9;if(c.dataset.n!==n+s.tombe){c.dataset.n=n+s.tombe;c.innerHTML=Array.from({length:n},(_,i)=>'<i style="left:'+(i*37%100)+'%;--t:'+(7+i*13%7)+'s;--d:-'+(i*29%13)+'s;--x:'+(i%2?1:-1)*(10+i*7%30)+'px;--z:'+(.5+i*11%7/10)+'"></i>').join('')}}
$('guirlande').addEventListener('click',e=>{const b=e.target.closest('button');if(b){b.classList.toggle('off');tinte(.35,6)}});
const CRAIES={'g-chat':['Miaou.','Ne le réveille pas.'],'g-coeur':['C’est pour qui, ce cœur ?','Je n’ai rien vu.'],'g-fusee':['Trois, deux, un…','On attend tes pompes pour décoller.'],'g-batons':['Quatre barres et une en travers : cinq. Je sais compter.'],'g-but':['Et c’est le but !'],'g-morpion':['La croix commence !'],'g-fleur':['Je l’arrose tous les lundis.'],'g-etoile':['Celle-là, elle est pour toi.']};
$('craies').addEventListener('click',e=>{const i=e.target.closest('img');if(!i)return;if(!calme)i.animate([{transform:'rotate(var(--r,0deg)) scale(1)'},{transform:'rotate(calc(var(--r,0deg) - 9deg)) scale(1.16)'},{transform:'rotate(calc(var(--r,0deg) + 6deg)) scale(1.05)'},{transform:'rotate(var(--r,0deg)) scale(1)'}],{duration:460,easing:'ease-out'});const k=i.classList[1];
  if(k==='g-soleil'||k==='g-lune'){const h=document.documentElement;h.dataset.ciel=k==='g-soleil'?'nuit':'jour';bulle(k==='g-soleil'?'Qui a éteint ?':'Déjà debout ?');return}
  if(k==='g-morpion'&&typeof ouvreMorpion==='function')return ouvreMorpion();if(CRAIES[k])bulle(hasard(CRAIES[k]))});

/* ================= la scène ================= */
function nomBande(){return E.bande.nom||(amisActifs().length?'La bande sans nom':'La cour est à toi')}
function ajusteBande(){const b=$('goBande'),p=b.parentElement,L=p.clientWidth,H=p.clientHeight;if(!L)return;const cle=b.textContent+L+'x'+H;if(b.dataset.k===cle)return;b.dataset.k=cle;for(let z=innerWidth>=900?124:62;z>26;z-=2){b.style.fontSize=z+'px';if(b.scrollWidth<=L&&b.offsetHeight<=H)break}}
function rendreCopains(){const l=amisActifs(),max=innerWidth>=900?5:4,box=$('copains');
  let h=l.slice(0,max).map((a,i)=>{const P=amiP(a),L=SY.live[a.id],dir=!!(L&&L.on),enS=dir&&!!L.s,mn=minutes(P),ok=fini(P)||(mn>0&&!cible(auj(),P.debut)),x=excuse(P),n=dir?L.n:fait(P),e=a.e||{},c=cible(auj(),P.debut);
    const etat=enS?'est en pleine séance':dir?'fait ses pompes en ce moment, '+n:ok?fini(P)?'a fini, '+pl(n,'pompe'):'a fait sa séance':x?'a dit pouce':c?n+' sur '+c+' aujourd\u2019hui':P.but?seancesSem(P)+' sur '+pl(P.but,'séance')+' cette semaine':'commence bientôt';
    return '<button type="button" class="copain c'+i+(dir?' direct':'')+(ok?' ok':'')+'" data-id="'+esc(a.id)+'" aria-label="'+esc(P.nom+' '+etat+(MOTS.nonLu(a.id)?', et te passe un petit mot':''))+'">'+(MOTS.nonLu(a.id)?'<i class="pli" aria-hidden="true"></i>':'')+persoSVG(persoSur(e.compagnon),dir?'effort':ok?'joie':'',teinteDe(a))+'<span class="nom'+(connecte(a.id)?' la':'')+'">'+billeHTML(e.bille||billeAttribuee(a.id),20)+esc(P.nom)+' <b>'+(enS?'en séance':ok&&!dir?ic('check'):x?'exc.':c||n?n:'')+'</b></span></button>'}).join('');
  if(l.length>max)h+='<span class="encore">et '+(l.length-max)+' de plus</span>';
  /* devant la grille de quelqu'un : sa place est gardée, on attend qu'il ouvre */
  const toc=E.toc.slice(0,Math.max(0,max-l.length));h+=toc.map((x,i)=>'<button type="button" class="copain libre attend c'+(l.length+i)+'" data-g="'+x.g+'" aria-label="'+esc(x.nom)+' n\u2019a pas encore ouvert la grille"><span class="vide-p"><i></i><i></i><i></i></span><span class="craie-t">'+esc(x.nom)+' arrive</span></button>').join('');
  if(!l.length&&!toc.length)h='<button type="button" class="copain libre c0" data-id="" aria-label="Place libre : inviter quelqu\u2019un"><span class="vide-p"></span><span class="craie-t">Place libre</span></button><button type="button" class="copain libre c1" data-id="" aria-label="Place libre : inviter quelqu\u2019un"><span class="vide-p"></span><span class="craie-t">Et là aussi</span></button>';
  box.dataset.n=Math.min(l.length,max);if(pose(box,h)){peintBilles(box);box.querySelectorAll('.copain').forEach(b=>b.onclick=()=>{const x=E.toc.find(q=>q.g===b.dataset.g);x?ouvreToc(x):!b.dataset.id?ouvreRelier():MOTS.nonLu(b.dataset.id)?MOTS.lire(MOTS.nonLu(b.dataset.id)):ouvreAmi(b.dataset.id)})}}
function rendreMarelle(){const js=joursSem(),P=moiP(),d=auj();let t=[];const h='<img src="decor/marelle.webp" alt="" width="716" height="264">'+js.map((k,i)=>{const c=cible(k),ok=fini(P,k),x=excuse(P,k),passe=k<d,e=ok?'fait':x?'exc':passe&&c?'rate':k===d?'':'';t.push(JOURS[i]+' '+(ok?'fait':x?'excusé':passe&&c?'raté':c?c+' à faire':'libre'));
    return '<span class="k'+(i+1)+' '+e+(k===d?' auj':'')+'"><b>'+(c||'')+'</b>'+(k===d?'<i class="palet">'+billeHTML(E.moi.bille,22)+'</i>':'')+'<small>'+'LMMJVSD'[i]+'</small></span>'}).join('')+'<em>Ciel</em>';
  $('marelle').setAttribute('aria-label','Ta semaine : '+t.join(', '));if(pose($('marelle'),h))peintBilles($('marelle'));
  const s=serie(P),m=stats(P);$('streak').innerHTML=s?'<b>'+pl(s,'jour')+' d\u2019affilée.</b> '+(m.best>s?'Ton record : '+m.best+'.':s>1?'C\u2019est ton record.':'Il en faut un premier.'):cible()?'Pas de série en cours. Elle repart avec les pompes d\u2019aujourd\u2019hui.':'Une case par jour. On lance le palet quand le défi commence.'}

/* ================= le cafteur ================= */
function raconte(e,q,f){const N=f(q.nom),x=e.x?'« '+f(e.x)+' »':'',a=e.nom?(e.id===monId()?'toi':f(e.nom)):'',v=e.t%3,m=q.moi,n=e.n||0;
  if((e.k==='vignette'||e.k==='evol')&&persoSur(e.p)!==e.p)return '';/* une créature rangée : on n'en parle plus */
  switch(e.k){
    case 'fait':return m?['Tu as fini tes '+n+'\u00a0pompes.',pl(n,'bille')+' de plus, signées toi.','Tes '+n+'\u00a0pompes, c\u2019est plié.'][n<2?0:v].replace(/tes 1 pompes/,'ta pompe'):n<2?N+' a fait sa première pompe.':[N+' a fini ses '+n+'\u00a0pompes.',N+' : '+n+'\u00a0pompes, c\u2019est plié.',n+'\u00a0billes de plus, signées '+N+'.'][v];
    case 'part':return m?'Tu en es à '+n+' sur '+(e.c||'?')+'.':N+' a fait '+pl(n,'pompe')+' sur '+(e.c||'?')+', et depuis, plus rien.';
    case 'plus':return m?'Tu en as rajouté '+n+'. Personne ne t\u2019avait rien demandé.':N+' en a rajouté '+n+'. Personne n\u2019avait rien demandé.';
    case 'echauf':return m?'Échauffement : '+pl(n,'pompe')+'. Pour du beurre.':N+' s\u2019échauffe : '+pl(n,'pompe')+'. Pour du beurre.';
    case 'pouce':return m?'Tu as dit pouce. '+x:N+' dit pouce : '+x;
    case 'avis':return (m?'Tu as tamponné ':N+' a tamponné ')+(n>0?'« Accepté »':'« Refusé »')+(a==='toi'?' sur ton mot d\u2019excuse.':' sur le mot '+de(a)+'.');
    case 'serie':return m?'Tu enchaînes '+n+'\u00a0jours d\u2019affilée.':N+' enchaîne '+n+'\u00a0jours d\u2019affilée.';
    case 'seance':return m?['Séance faite : '+x+', '+n+'\u00a0minutes.',pl(n,'bille')+' de plus : '+x+'.','Tu as tenu ta séance. '+x+', '+n+'\u00a0minutes.'][v]:[N+' a fait sa séance : '+x+', '+n+'\u00a0minutes.',N+' sort de séance. '+x+', '+pl(n,'bille')+' de plus.',N+' a tenu parole : '+x+', '+n+'\u00a0minutes.'][v];
    case 'rdv':return m?'C\u2019est dit : ta séance est '+e.x+'.':N+' fait sa séance '+f(e.x||'')+'. On vérifiera.';
    case 'rdvrate':return m?'Ta séance de '+e.x+' t\u2019attend toujours.':N+' avait dit '+e.x+' pour sa séance. On attend toujours.';
    case 'photo':return m?'Tu as accroché une photo. '+x:N+' a accroché une photo. '+x;
    case 'evol':{const s=persoDe(e.p).noms[Math.min(2,Math.max(0,n-1))];return m?'Ta créature évolue : voilà '+s+' !':'La créature '+de(N)+' évolue : voilà '+s+' !'}
    case 'sortie':return m?'Tu proposes une sortie : '+x:N+' propose une sortie : '+x;
    case 'signeS':return m?'Tu en es : '+x:N+' en est : '+x;
    case 'allee':return m?'Tu y étais : '+x:N+' y était : '+x;
    case 'duel':if(!a||e.m===undefined||e.l===undefined)return '';return e.m===e.l?'Corde : égalité entre '+(m?'toi':N)+' et '+a+', '+e.m+' partout.':e.m>e.l?(m?'Tu as gagné à la corde contre '+a:N+' a gagné à la corde contre '+a)+', '+e.m+' à '+e.l+'.':(a==='toi'?'Tu as gagné à la corde contre '+N:majuscule(a)+' a gagné à la corde contre '+(m?'toi':N))+', '+e.l+' à '+e.m+'.';
    case 'cap':return (m?'Tu as lancé un cap à ':N+(a==='toi'?' te lance un cap':' a lancé un cap à '))+(a==='toi'?'':a)+' : '+x;
    case 'rep':return m?(n?'Tu as dit cap. '+x:'Tu as dit pas cap. '+x):N+(n?' a dit cap. '+x:' n\u2019est pas cap. '+x);
    case 'capfait':return m?'Cap tenu : '+x:N+' était cap, et c\u2019est fait : '+x;
    case 'cocotte':return m?'La cocotte t\u2019a donné un bon point. '+x:N+' a un bon point de la cocotte. '+x;
    case 'soleil':return m?'Tu as touché le mur à 1, 2, 3, soleil en '+dureeH(n)+'.':N+' a touché le mur à 1, 2, 3, soleil en '+dureeH(n)+'.';
    case 'marelle':return m?'Aller-retour au ciel, à la marelle : '+pl(n,'pompe')+'.':N+' a fait l\u2019aller-retour au ciel, à la marelle : '+pl(n,'pompe')+'.';
    case 'morpion':return m?'Tu as battu '+persoDe(e.p).nom+' au morpion.':N+' a battu '+persoDe(e.p).nom+' au morpion.';
    case 'vignette':return m?'Tu as décroché la vignette '+persoDe(e.p).nom+'.':N+' a décroché la vignette '+persoDe(e.p).nom+'.';
    case 'bande':return m?'Tu as repeint le mur : '+x:N+' a repeint le mur : '+x;
    case 'rang':return 'Toi et '+N+', '+n+'\u00a0jours en rang par deux.';
    case 'pacte':return m?'Tu as réécrit le pacte.':N+' a réécrit le pacte.';
    case 'signe':return m?'Tu as signé le pacte.':N+' a signé le pacte.';
    case 'rienhier':return m?'Hier, il a manqué '+pl(n,'bille')+' à toi.':'Hier, il a manqué '+pl(n,'bille')+' '+de(N)+'.';
    case 'mot':return N+' t\u2019a passé un petit mot.';
    case 'monmot':return n>1?N+' a déplié ton petit mot.':n?'Ton petit mot est chez '+N+', encore plié.':'Ton petit mot pour '+N+' attend dans ta poche.';
    case 'attend':if(m&&cible()===1)return 'Premier jour : une seule pompe, avant minuit.';return 'Il est '+heure(Date.now())+', et '+(m?'tu n\u2019as toujours rien fait.':N+' n\u2019a toujours rien fait.')}return ''}
function potins(){const l=[],d=auj(),lim=Date.now()-2592e5,hier=(()=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-1);return jourISO(x)})(),duels={},brut=x=>x,gras=x=>'<b>'+esc(x)+'</b>',h=new Date().getHours();
  const voir=(fil,q,P,vieux)=>{for(const e of fil){if(e.t<lim)continue;if(e.k==='duel'&&e.d){if(duels[e.d])continue;duels[e.d]=1}if(e.k==='rep'&&!q.moi&&E.moi.caps&&!e.id)continue;l.push({t:e.t,k:e.k,q,e})}
    if(vieux&&fini(P)&&!l.some(x=>x.q===q&&x.k==='fait'&&jourISO(x.t)===d))l.push({t:new Date(d+'T00:01').getTime(),k:'fait',q,sans:1,e:{k:'fait',n:fait(P),t:3}});
    const c=cible(hier,P.debut);if(c&&!fini(P,hier)&&!excuse(P,hier))l.push({t:new Date(hier+'T23:59').getTime(),k:'rienhier',q,e:{k:'rienhier',t:1,n:c-fait(P,hier)}});
    const rv=q.moi?E.moi.rdv:(E.amis[q.id].e||{}).rdv;if(rv&&rv.j===d&&!minutes(P)&&SPORT.passe(rv)>45)l.push({t:Date.now(),k:'rdvrate',q,sans:1,e:{k:'rdvrate',t:1,x:heureTxt(rv.h)}});
    if(h>=20&&cible(d,P.debut)&&!fait(P)&&!excuse(P))l.push({t:Date.now(),k:'attend',q,sans:1,e:{k:'attend',t:1}})};
  voir(E.moi.fil,{moi:1,nom:E.moi.nom||'Moi'},moiP());for(const a of amisActifs()){const P=amiP(a);voir((a.e&&a.e.fil)||[],{nom:P.nom,id:a.id},P,!((a.e||{}).v>=5));const r=enRang(P);if(fini(P)&&fini(moiP())&&(r===3||r===5||r&&r%7===0||r===30||r===100))l.push({t:Date.now(),k:'rang',q:{nom:P.nom,id:a.id},sans:1,e:{k:'rang',n:r,t:1}})}
  for(const m of MOTS.faits(lim))l.push({t:m.t,k:m.k,q:{nom:nomDe(m.id),id:m.id},e:{k:m.k,n:m.n,t:1,i:m.i}});
  return l.sort((a,b)=>b.t-a.t).map(x=>({t:x.t,k:x.k,moi:x.q.moi,id:x.q.id,sans:x.sans,e:x.e,txt:raconte(x.e,x.q,brut),h:raconte(x.e,x.q,gras)})).filter(x=>x.txt)}
let filTout=0;
function rendreFil(){const l=potins(),d=auj(),n=filTout?30:5,j=t=>{const k=jourISO(t);return k===d?'':['Dim.','Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.'][new Date(t).getDay()]};
  let h=l.slice(0,n).map(x=>{let act='';if(x.k==='mot')act='<span class="choix"><button type="button" data-mot="'+x.e.i+'">'+(x.e.n?'Relire':'Le déplier')+'</button></span>';if(x.k==='pouce'&&jourISO(x.t)===d){if(x.moi){const o=compteVotes(monId());if(o.oui.length||o.non.length)act='<span class="tamps">'+[...o.oui.map(q=>tampH('accepte',q)),...o.non.map(q=>tampH('refuse',q))].join('')+'</span>'}
      else{const v=E.moi.avis[x.id+'|'+d];act=v?'<span class="tamps">'+tampH(v.a>0?'accepte':'refuse')+'</span>':'<span class="choix"><button type="button" data-vote="1" data-id="'+esc(x.id)+'">J\u2019accepte</button><button type="button" data-vote="-1" data-id="'+esc(x.id)+'">Je refuse</button></span>'}}
    return '<li class="p-'+x.k+(x.moi?' moi':'')+'"><time>'+(x.sans?'auj.':x.k==='rienhier'?'hier':j(x.t)||heure(x.t))+'</time><div>'+x.h+act+'</div></li>'}).join('');
  if(!l.length)h='<li class="seul"><div>'+(amisActifs().length?'Rien à signaler. C\u2019est louche.':'Rien à cafter tant que personne d\u2019autre n\u2019est là.')+'</div></li>';
  if(l.length>n)h+='<li class="suite"><button type="button" id="filPlus">Et '+(l.length-n)+' de plus</button></li>';
  if(pose($('fil'),h)){$('fil').querySelectorAll('[data-mot]').forEach(b=>b.onclick=()=>MOTS.lire(MOTS.trouve(b.dataset.mot)));$('fil').querySelectorAll('[data-vote]').forEach(b=>b.onclick=()=>{vote(b.dataset.id,+b.dataset.vote);bip(+b.dataset.vote>0?330:160,.12,.09)});const p=$('filPlus');if(p)p.onclick=()=>{filTout=1;rendreFil()}}}
const tampH=(n,qui)=>'<i class="tamp" style="--m:url(decor/t-'+n+'.webp)" role="img" aria-label="'+({accepte:'Accepté',refuse:'Refusé'}[n]||n)+(qui?' par '+esc(qui):'')+'"></i>';
/* la règle d'origine tient toujours : le premier qui rate un jour a perdu */
function rendreAlerte(){const l=[[moiP(),1],...amisActifs().map(a=>[amiP(a),0])].map(([P,m])=>({P,m,r:premierRate(P)})).filter(x=>x.r).sort((a,b)=>a.r<b.r?-1:1),x=l[0],a=$('alerte');a.hidden=!x||!amisActifs().length;if(a.hidden)return;
  a.innerHTML='<b>'+(x.m?'Le premier à avoir raté un jour, c\u2019est toi':'Le premier jour raté est '+(/^[aeiouyhéèê]/i.test(x.P.nom)?'d\u2019':'de ')+esc(x.P.nom))+'</b>, le '+new Date(x.r+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'}).replace(' ','\u00a0')+' (jour '+numJour(x.r,x.P.debut)+').'}

/* ================= le cahier d'appel ================= */
function rendreSemaine(){const box=$('semaineBox');box.hidden=!amisActifs().length;if(box.hidden)return;const l=classement(),js=joursSem(),d=auj();
  const h=l.map(x=>{const P=x.moi?moiP():amiP(E.amis[x.id]),b=x.moi?E.moi.bille:((E.amis[x.id].e||{}).bille||billeAttribuee(x.id));let ok=0,abs=0;
    const c=js.map(k=>{const t=cible(k,P.debut);if(fini(P,k)||minutes(P,k)){ok++;return '<span>'+billeHTML(b,18)+'</span>'}if(excuse(P,k))return '<span class="exc">exc.</span>';if(k<d&&t){abs++;return '<span class="abs">abs.</span>'}return '<span>'+(k===d&&t?'<i></i>':'')+'</span>'}).join('');
    return '<li'+(x.moi?' class="moi"':'')+'>'+(x.moi?'<div class="appel">':'<button type="button" class="appel" data-id="'+esc(x.id)+'">')+'<span class="n">'+(x.r===1&&x.n?'<i class="roi" aria-hidden="true"></i>':'')+'<b>'+esc(x.nom)+'</b></span><span class="c" aria-hidden="true">'+c+'</span><span class="sr">'+pl(ok,'jour')+' sur 7'+(abs?', '+pl(abs,'absence'):'')+', en tout </span><span class="v">'+x.n+'</span>'+(x.moi?'</div>':'</button>')+'</li>'}).join('');
  if(pose($('rang'),h)){peintBilles($('rang'));$('rang').querySelectorAll('button').forEach(b=>b.onclick=()=>ouvreAmi(b.dataset.id))}
  const moi=l.find(x=>x.moi),tete=l.filter(x=>x.r===1&&!x.moi),dev=l.filter(x=>x.n>moi.n).pop(),suiv=l.find(x=>x.n<moi.n),j=6-(new Date().getDay()+6)%7;
  $('semVerdict').textContent=(!l[0].n?'Personne n\u2019a encore marqué. La première bille prend la tête.':dev?'Encore '+pl(dev.n-moi.n+1,'bille')+' et tu passes devant '+dev.nom+'.':tete.length?'Égalité avec '+liste(tete.map(x=>x.nom))+'. Une bille de plus et tu passes devant.':'Tu es en tête, avec '+pl(moi.n-suiv.n,'bille')+' d\u2019avance sur '+suiv.nom+'.')+' '+(j>1?'Il reste '+pl(j,'jour')+'.':j?'Ça finit demain soir.':'Ça se termine ce soir !');
  const av=classement(1),g=av.filter(x=>x.r===1);$('semAvant').hidden=!av[0].n;if(av[0].n)$('semAvant').textContent='La semaine dernière, '+liste(g.map(x=>x.moi?'toi':x.nom))+(g.length>1?' à égalité':'')+', avec '+pl(av[0].n,'bille')+'.'}

/* ================= le pacte, le nom, le mot d'excuse ================= */
function rendrePacte(){const b=E.bande,l=amisActifs(),a=b.si||b.sinon,s=[[E.moi.nom||'Moi',!!a&&E.moi.signe===b.mod],...l.map(x=>[amiP(x).nom,!!a&&(x.e||{}).signe===b.mod])];
  const h=a?'<p class="si">Si le bocal est plein dimanche soir</p><p class="main">'+esc(b.si||'on recommence lundi')+'</p><p class="si">Sinon</p><p class="main">'+esc(b.sinon||'on fait semblant de rien')+'</p><div class="signes">'+s.map(([n,o])=>'<span'+(o?' class="ok"':'')+'>'+(o?esc(n):'<small>'+esc(n)+' n\u2019a pas signé</small>')+'</span>').join('')+'</div><div class="rangee">'+(E.moi.signe===b.mod?'':'<button type="button" class="btn encre petit" id="paSigne">'+ic('crayon')+'Je signe</button>')+'<button type="button" class="lien" id="paChange">Le réécrire</button></div>':
    '<p class="si">Si le bocal est plein dimanche soir</p><p class="trou"></p><p class="si">Sinon</p><p class="trou"></p><div class="rangee"><button type="button" class="btn encre petit" id="paChange">'+ic('crayon')+'Écrire le pacte</button></div>';
  if(pose($('pacte'),h)){$('paChange').onclick=ouvrePacte;const g=$('paSigne');if(g)g.onclick=()=>{E.moi.signe=E.bande.mod;note('signe',{});sauve();rendre();diffuse();MA.joie()}}}
const IDEES={si:['Soirée crêpes','Le dernier du cahier invite','On choisit le film à tour de rôle'],sinon:['Le moins de billes fait la vaisselle','Chacun chante une chanson','20 pompes devant tout le monde'],nom:['Les Bras Cassés','Les Pompiers','Coup de Pompe','À Toute Pompe','Les Pompes Funèbres'],mot:['J\u2019ai piscine','Courbatures de championnat','Le chat dort sur mes mains','Trop de devoirs','J\u2019ai mal quelque part']};
function idees(box,l,champ){box.innerHTML=l.map(x=>'<button type="button">'+esc(x)+'</button>').join('');box.querySelectorAll('button').forEach(b=>b.onclick=()=>{champ.value=b.textContent;champ.focus({preventScroll:true})})}
function ouvrePacte(){$('paSi').value=E.bande.si||'';$('paSinon').value=E.bande.sinon||'';idees($('paIdeesSi'),IDEES.si,$('paSi'));idees($('paIdeesNon'),IDEES.sinon,$('paSinon'));$('dPacte').showModal()}
$('paGo').onclick=()=>{const si=texte($('paSi').value,60),non=texte($('paSinon').value,60);if(!si&&!non){$('paSi').focus();return}note('pacte',{});changeBande({si,sinon:non});E.moi.signe=E.bande.mod;sauve();rendre();diffuse();$('dPacte').close();toast('C\u2019est écrit, et tu as signé.')};
$('goBande').onclick=()=>{$('baNom').value=E.bande.nom||'';idees($('baIdees'),IDEES.nom,$('baNom'));$('dBande').showModal()};
$('baGo').onclick=()=>{const n=texte($('baNom').value,26);if(!n){$('baNom').focus();return}if(n!==E.bande.nom){note('bande',{x:n});changeBande({nom:n});toast('Le mur est repeint.')}$('dBande').close()};
for(const [i,b] of [['baNom','baGo'],['poMotif','poGo'],['codeIn','rejoindre'],['bNom','bGo'],['recupIn','recupGo']])$(i).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$(b).click()}});
$('goPouce').onclick=()=>{const p=poucePossible();if(!p.ok){toast(p.auj?'Ton mot est déjà sur la feuille.':'Un seul pouce par semaine. Le prochain '+(p.dans>1?'dans '+p.dans+'\u00a0jours.':'demain.'));return}
  const c=cible()-fait(E.moi),l=amisActifs().length;$('poNom').textContent=E.moi.nom||'Moi';$('poJour').textContent='le '+new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});$('poMotif').value='';idees($('poIdees'),IDEES.mot,$('poMotif'));
  $('poNote').textContent='Ta série continue, mais tes '+pl(c,'bille')+' manqueront au bocal. '+(l?'La bande a jusqu\u2019à minuit pour tamponner : si elle refuse, il faudra les faire.':persoDe(monPerso()).nom+' tamponnera pour toi.')+' Un seul pouce par semaine.';$('dPouce').showModal()};
$('poGo').onclick=()=>{const m=texte($('poMotif').value,60)||'Sans explication';E.moi.pouces[auj()]={m,t:Date.now(),v:1};note('pouce',{x:m});sauve();$('dPouce').close();rendre();diffuse();bip(330,.12,.09);toast(amisActifs().length?'Mot déposé. La bande a jusqu\u2019à minuit.':'Accepté. À demain.')};

/* ================= « En rang par deux » : la série qu'on tient à deux ================= */
/* les jours d'affilée où vous avez fini tous les deux ; comme pour la série, un mot d'excuse ne fait pas lâcher la main */
function enRang(P){const M=moiP(),db=[debOf(M),debOf(P)].sort()[1],d=new Date(auj()+'T12:00');let n=0;if(!(fini(M)&&fini(P)))d.setDate(d.getDate()-1);
  for(;;){const k=jourISO(d);if(nbJ(db,k)<0)break;const a=fini(M,k),b=fini(P,k);if(a&&b)n++;else if(!(a||excuse(M,k))||!(b||excuse(P,k)))break;d.setDate(d.getDate()-1)}return n}
function motRang(P){const n=enRang(P),a=fini(moiP()),b=fini(P),N=P.nom;return n?(a&&b?'Et aujourd\u2019hui, c\u2019est fait des deux côtés.':b?N+' a fini. À toi, ne lâche pas sa main.':a?'Il ne manque que '+N+' pour aujourd\u2019hui.':'Pour continuer, finissez tous les deux avant minuit.'):b&&!a?N+' a fini. Fais ta journée, et vous voilà en rang.':a&&!b?'Il ne manque que '+N+' pour vous mettre en rang.':'Finissez tous les deux le même jour, et c\u2019est parti.'}
/* à la craie : quatre barres et une en travers font cinq */
function batons(n){let o='',x=3;for(let i=0;i<n;i++){if(i%5===4){o+='M'+(x-33)+' 21L'+(x-1)+' 5';x+=8}else{o+='M'+x+' 3L'+(x+(i%2?1:-1))+' 24';x+=8}}return '<svg class="batons" width="'+(x+2)+'" height="27" viewBox="0 0 '+(x+2)+' 27" aria-hidden="true">'+defsCraie('bt')+'<path d="'+o+'" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" filter="url(#crbt)"/></svg>'}
function rangHTML(a){const P=amiP(a),e=a.e||{},n=enRang(P),les2=fini(moiP())&&fini(P),h=les2?'joie':'';return '<div class="rang2'+(les2?' tape':n?'':' loin')+'"><p>'+(n?pl(n,'jour')+' en rang par deux':'Pas encore en rang')+'</p>'+(n&&n<16?batons(n):'')+'<div class="paire2" aria-hidden="true">'+persoSVG(monPerso(),h,teinte())+persoSVG(persoSur(e.compagnon),h,teinteDe(a))+'</div></div>'}

/* ================= la fiche d'un ami ================= */
function ouvreAmi(id){const a=E.amis[id];if(!a)return;E.choix=id;ecrit();const P=amiP(a),e=a.e||{},c=cible(auj(),P.debut),f=fait(P),b=bilan(id),n=P.nom,ok=fini(P),moiOk=fini(moiP()),s=serie(P);
  $('amP').innerHTML=rangHTML(a);$('amRang').textContent=motRang(P);$('amT').textContent=n;$('amEtat').textContent=connecte(id)?'Dans la cour en ce moment':'Vu '+depuis(a.vu);
  $('amBilan').textContent=(ok?'Journée faite, '+pl(f,'pompe')+'. ':excuse(P)?'A dit pouce aujourd\u2019hui. ':c?f+' sur '+c+' aujourd\u2019hui. ':'')+(s>1&&s!==enRang(P)?pl(s,'jour')+' d\u2019affilée. ':'')+(b.m||b.l?'À la corde : toi '+b.m+', '+n+' '+b.l+'.':'');
  $('goDuel').querySelector('span').innerHTML='Tirer la corde'+(connecte(id)?'':' <small>pas en ligne</small>');$('relance').querySelector('span').textContent=ok&&!moiOk?'Lui dire que je m\u2019y mets':moiOk&&!ok?'Lui rappeler ses pompes':'Lui envoyer un message';if(!$('dAmi').open)$('dAmi').showModal()}
$('relance').onclick=()=>{const a=amiChoisi();if(!a)return;const P=amiP(a),W=semaineBocal(),m=Math.max(0,W.o-W.n);partageTxt((fini(P)&&!fini(moiP())?'Bon, je m\u2019y mets.':fini(moiP())&&!fini(P)?'Mes '+pl(fait(E.moi),'pompe')+', c\u2019est fait. On t\u2019attend dans la cour.':'On fait nos pompes ?')+(!fini(P)&&enRang(P)>1?' Ça fait '+enRang(P)+'\u00a0jours qu\u2019on est en rang, ne lâche pas ma main !':m?' Il manque '+pl(m,'bille')+' au bocal avant dimanche soir.':'')+' '+adresse())};
$('goCompare').onclick=()=>{$('dAmi').close();vaVers('progres')};$('goCap').onclick=()=>{const a=amiChoisi();$('dAmi').close();if(a)ouvreCap(a.id)};

/* ================= tout l'accueil ================= */
function rendreHero(W){const f=fait(E.moi),c=cible(),n=numJour(),P=moiP(),A=amisActifs(),ok=fini(P),x=excuse(P),m=W.o-W.n,rg=A.map(a=>[enRang(amiP(a)),amiP(a)]).filter(q=>q[0]>1&&fini(q[1])).sort((a,b)=>b[0]-a[0])[0],j=6-(new Date().getDay()+6)%7,quand=j>1?'avant dimanche soir':j?'avant demain soir':'avant ce soir minuit';
  const tous=A.length&&A.every(a=>{const Q=amiP(a);return fini(Q)||excuse(Q)||!cible(auj(),Q.debut)}),att=A.filter(a=>{const Q=amiP(a);return cible(auj(),Q.debut)&&!fini(Q)&&!excuse(Q)}).map(a=>amiP(a).nom),finis=A.filter(a=>fini(amiP(a))).map(a=>amiP(a).nom);
  pose($('billesN'),!W.o?(W.n?pl(W.n,'bille')+' pour du beurre':'Le bocal attend'):m<=0?'<b>'+fr(W.n)+'</b> billes, bocal plein !':'<b>'+fr(W.n)+'</b> billes sur '+fr(W.o));
  $('billesT').textContent=c<1?'Le défi commence dans '+pl(1-n,'jour')+'. D\u2019ici là, tout compte pour du beurre.':ok?(tous?(A.length<2&&rg?'Avec '+rg[1].nom+', '+rg[0]+'\u00a0jours en rang par deux. À demain !':'Toute la bande a fini. À demain !'):att.length?'Ta journée est faite. On attend '+liste(att)+'.':m>0?'Ta journée est faite. Encore '+m+' '+quand+'.':'Ta journée est faite.'):x?'Pouce ! Pas de pompes aujourd\u2019hui, sauf si tu changes d\u2019avis.':f?'Plus que '+(c-f)+' et ta journée est faite.':finis.length?liste(finis)+(finis.length>1?' ont fini.':' a fini.')+(rg&&finis.length<2?' '+rg[0]+'\u00a0jours en rang par deux : ne lâche pas sa main.':' Toi, '+(c>1?'tes '+c+'\u00a0pompes attendent.':'ta pompe attend.')):'Jour '+n+' : '+pl(c,'pompe')+' aujourd\u2019hui.';
  const inv=ok&&!A.length;$('goCam').dataset.inv=inv?1:'';$('goEncore').hidden=!inv;$('goTouch').lastChild.textContent=inv?'Au doigt':'Compter au doigt';$('goTouch').setAttribute('aria-label','Compter au doigt');$('tampJour').hidden=!ok;
  $('goCamT').textContent=c<1?'M\u2019échauffer':inv?'Faire venir quelqu\u2019un':ok?'En faire encore':f?'Finir mes '+pl(c-f,'pompe'):c>1?'Faire mes '+c+'\u00a0pompes':'Faire ma pompe';$('hero').classList.toggle('ok',ok);
  const p=poucePossible(),b=$('goPouce');b.hidden=c<1||ok||(!p.ok&&p.auj);b.classList.toggle('usé',!p.ok);b.querySelector('span').textContent=p.ok?'Pouce !':'Pouce, dans '+p.dans+' j';
  /* la séance de sport : elle passe devant quand les pompes du jour sont faites, ou quand on n'a pas pris ce défi */
  const sp=!!E.moi.sp,but=E.moi.but||0,sf=seancesSem(moiP()),mn=minutes(moiP()),rv=SPORT.rdvAuj(E.moi.rdv),reste=but-sf,gs=$('goSeance'),devant=sp||(ok&&reste>0&&!mn),A2=A.filter(a=>minutes(amiP(a))).map(a=>amiP(a).nom);
  gs.hidden=!(sp||but||rv||sf);gs.classList.toggle('soleil',devant);gs.classList.toggle('craie',!devant);gs.classList.toggle('grand',devant);$('goSeanceT').textContent=E.enCours?'Reprendre ma séance':rv?'Ma séance de '+heureTxt(rv.h):mn?'Une séance de plus':'Faire ma séance';
  $('goCam').hidden=$('goTouch').hidden=sp;if(sp){$('goEncore').hidden=$('goPouce').hidden=true}$('goCam').classList.toggle('soleil',!devant);$('goCam').classList.toggle('craie',devant);$('goCam').classList.toggle('grand',!devant);$('hero').classList.toggle('seance',devant);
  if(sp){$('tampJour').hidden=!mn;$('hero').classList.toggle('ok',!!mn);$('billesT').textContent=mn?(A2.length?liste(A2)+(A2.length>1?' ont':' a')+' bougé aussi : dix billes de plus chacun.':'Ta séance est faite.')+(reste>0?' Encore '+reste+' cette semaine.':but?' Promesse tenue !':''):rv?SPORT.passe(rv)>0?'Tu avais dit '+heureTxt(rv.h)+'. Elle t\u2019attend.':'Ta séance est à '+heureTxt(rv.h)+'. '+(A.length?'La bande est au courant.':''):A2.length?liste(A2)+(A2.length>1?' ont':' a')+' déjà bougé. Fais ta séance aujourd\u2019hui, et c\u2019est dix billes de plus chacun.':reste>0?'Encore '+pl(reste,'séance')+' avant dimanche soir. Tu as promis.':but?'Promesse tenue cette semaine. Le reste, c\u2019est du bonus.':'Promets tes séances de la semaine, et tiens parole.'}
  else if(ok&&!inv&&A2.length&&!mn&&reste>0)$('billesT').textContent=liste(A2)+(A2.length>1?' ont':' a')+' fait sa séance'.replace(' sa',A2.length>1?' leur':' sa')+'. Fais la tienne aujourd\u2019hui : dix billes de plus chacun.';
  $('marelleBox').hidden=sp}
function rendreInvite(){const l=amisActifs(),connus=new Set([monId(),...Object.keys(E.amis)]),sug={};for(const a of l)for(const x of (a.e&&a.e.amis)||[])if(!x.archive&&!connus.has(x.id)&&x.nom)sug[x.id]={id:x.id,nom:x.nom,par:amiP(a).nom};
  $('inviteT').textContent=l.length?'Il reste de la place':'Une cour vide, c\u2019est long';$('inviteTxt').textContent=l.length?'Plus on est nombreux, plus le bocal est grand.':'À deux, on se surveille. À plusieurs, on remplit un bocal. Un lien suffit, une seule fois.';
  if(pose($('propose'),Object.values(sug).slice(0,3).map(x=>'<button type="button" data-id="'+esc(x.id)+'" data-nom="'+esc(x.nom)+'">'+ic('plus')+'<span><b>'+esc(x.nom)+'</b> joue déjà avec '+esc(x.par)+'</span></button>').join('')))$('propose').querySelectorAll('button').forEach(b=>b.onclick=()=>ajouteAmi(b.dataset.id,b.dataset.nom))}
/* pas la place pour « Bonsoir » ? On garde le prénom */
function ajusteSalut(){const s=$('salut');s.classList.remove('court');s.classList.toggle('court',s.scrollWidth>s.clientWidth+1)}
function rendre(){if(dejaRendu)verifieCocotte();const h=new Date().getHours(),nm=E.moi.nom;pose($('salut'),nm?'<span>'+(h<5||h>=18?'Bonsoir':'Salut')+' </span>'+esc(nm):'Défis entre amis');ajusteSalut();$('goBande').textContent=nomBande();
  if($('v-accueil').classList.contains('on')){ajusteBande();rendreCopains();MOTS.mur();const W=majBocal()||semaineBocal();rendreHero(W);rendreMarelle();rendreFil();rendreAlerte();rendreSemaine();rendrePacte();rendreInvite();conseilEcran()}
  archiveBocaux();const c=tousCaps().filter(x=>x.recu&&!x.rep).length;$('navJeux').hidden=!c;$('navJeux').textContent=c||'';
  if($('v-jeux').classList.contains('on'))rendreJeux();SORTIES.box();SORTIES.rendre();if($('v-progres').classList.contains('on'))rendreProgres();
  if(dejaRendu)verifiePersos();dejaRendu=1}

/* ================= lundi : le bilan de la semaine passée ================= */
function peintCarte(cv,dec=1){const d=1,L=540,H=675,g=cv.getContext('2d'),W=semaineBocal(dec),plein=W.n>=W.o&&W.o>0;cv.width=L*2;cv.height=H*2;g.setTransform(2,0,0,2,0,0);const T=(t,x,y,z,c,al='center',po='Bagel')=>{g.font=(po==='Bagel'?'':'700 ')+z+'px '+po+',sans-serif';g.textAlign=al;g.fillStyle=c;g.fillText(t,x,y)};
  g.fillStyle='#3E7BF2';g.fillRect(0,0,L,H);g.fillStyle='#5C95FF';g.beginPath();g.arc(L/2,330,238,0,7);g.fill();g.fillStyle=plein?'#FFC928':'#FF7A59';g.fillRect(0,528,L,H);g.fillStyle='#2B1660';g.fillRect(0,524,L,4);
  const nom=E.bande.nom||(amisActifs().length?'La bande':'Mon bocal');let z=66;do{g.font=z+'px Bagel';z-=2}while(g.measureText(nom).width>L-60&&z>28);g.save();g.translate(L/2,92);g.rotate(-.035);g.lineJoin='round';g.textAlign='center';g.fillStyle='#2B1660';g.fillText(nom,0,5);g.fillStyle='#FFF9EA';g.fillText(nom,0,0);g.restore();
  g.save();g.fillStyle='rgba(43,22,96,.3)';g.beginPath();g.ellipse(L/2,536,176,14,0,0,7);g.fill();g.translate(L/2-164,130);peintBocal(g,1.39,2,W);g.restore();
  T(fr(W.n)+(W.n>1?' billes':' bille')+' sur '+fr(W.o),L/2,588,40,'#2B1660');const l=W.gens.slice().sort((a,b)=>b.n-a.n).slice(0,4),w=(L-40)/l.length;l.forEach((p,i)=>{const x=20+w*(i+.5);g.font='700 19px Rubik';let n=p.nom;while(g.measureText(n+' '+p.n).width>w-44&&n.length>3)n=n.slice(0,-1);const t=n+' '+p.n,lt=g.measureText(t).width;const a=tampon(p.bille||'coccinelle',12,2,0),b=tampon(p.bille||'coccinelle',12,2,1),k=a.width/2;g.drawImage(a,x-lt/2-15-k/2,634-k/2,k,k);g.drawImage(b,x-lt/2-15-k/2,634-k/2,k,k);T(t,x+12,641,19,'#2B1660','center','Rubik')});
  const im=tampImg(plein?'t-plein':'t-rate','#D8283F');if(im){const k=236;g.save();g.translate(L/2+130,430);g.rotate(-.24);g.fillStyle='rgba(255,249,234,.93)';g.beginPath();g.roundRect(-k*.52,-k*im.height/im.width*.53,k*1.04,k*im.height/im.width*1.06,14);g.fill();g.drawImage(im,-k/2,-k*im.height/im.width/2,k,k*im.height/im.width);g.restore()}
  cv.setAttribute('aria-label',nom+' : '+W.n+'\u00a0billes sur '+W.o+'. '+W.gens.map(p=>p.nom+' '+p.n).join(', '));return {W,plein}}
function ouvreSemaine(){const {W,plein}=peintCarte($('seCarte'));if(!tampImg(plein?'t-plein':'t-rate','#D8283F'))setTimeout(()=>peintCarte($('seCarte')),400);$('seT').textContent=plein?'Bocal plein !':'Il manquait '+pl(W.o-W.n,'bille');const p=plein?E.bande.si:E.bande.sinon;$('seTxt').textContent=(p?'Le pacte dit : '+p+'.':plein?'Vous avez tout fait, jusqu\u2019à la dernière.':'On le garde quand même sur l\u2019étagère.')+' Le bocal est vidé, on repart de zéro.';$('dSemaine').showModal();if(plein)[880,1100,1320].forEach((f,i)=>setTimeout(()=>bip(f,.18,.05),i*130))}
function bilanLundi(){const s=joursSem(1)[0];if(!E.moi.nom||E.semVue===s)return;const W=semaineBocal(1);if(W.o<=0||(!E.semVue&&W.n===0)){E.semVue=s;ecrit();return}
  /* jamais par-dessus une série, un jeu ou une autre fenêtre : il attend le prochain passage dans la cour */
  const va=()=>{if(E.semVue===s||VI.on||JP||document.querySelector('dialog[open]')||$('seance').classList.contains('on'))return;E.semVue=s;ecrit();ouvreSemaine()};document.fonts.load('40px Bagel').then(va,va)}
$('sePartage').onclick=()=>$('seCarte').toBlob(async b=>{if(!b)return;const f=new File([b],'bocal-de-la-semaine.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}telecharge(b,f.name);toast('Image enregistrée')},'image/png');

/* ================= le bulletin ================= */
const note20=x=>Math.max(0,Math.min(20,Math.round(x*2)/2)),virg=n=>String(n).replace('.',','),dureeH=t=>{const s=Math.round(t/1000);return s<60?s+' s':Math.floor(s/60)+'\u00a0min '+String(s%60).padStart(2,'0')};
const bonsPoints=(c=E.moi.cocotte)=>Object.values(objet(c)).filter(x=>x.ok).length;
function puces(box,suite){const l=amisActifs(),c=amiChoisi();box.hidden=l.length<2;if(pose(box,l.map(a=>'<button type="button" class="chip" data-id="'+esc(a.id)+'" aria-pressed="'+(c&&a.id===c.id)+'">'+billeHTML((a.e||{}).bille||billeAttribuee(a.id),22)+esc(amiP(a).nom)+'</button>').join(''))){peintBilles(box);box.querySelectorAll('button').forEach(b=>b.onclick=()=>{E.choix=b.dataset.id;ecrit();suite()})}}
/* les matières : cinq notes calculées sur des faits, et un mot du professeur */
function matieres(P,duels,qui){const M=stats(P),A=amisActifs(),jugés=M.reussis+M.rates,tu=qui==='moi',d=Object.values(objet(duels)),g=d.filter(x=>x.m>x.l).length;let ens=0,jours=0;
  if(A.length)for(let i=0;i<joursEcoules();i++){const k=dateJ(i),l=[moiP(),...A.map(amiP)].filter(j=>cible(k,debOf(j)));if(l.length<2)continue;const ok=l.every(j=>fini(j,k));if(k===auj()&&!ok)continue;jours++;if(ok)ens++}
  const a=M.rates;return [
    ['Assiduité',jugés?note20(M.reussis*20/jugés):null,!jugés?'Les cours n\u2019ont pas commencé.':!a?'Là tous les jours. Même le dimanche.':M.taux>=85?(a>1?a+'\u00a0absences. On ferme les yeux.':'Une absence. On ferme les yeux.'):M.taux>=60?a+'\u00a0absences. Ça commence à se voir.':a+'\u00a0absences. On garde la chaise au chaud.'],
    ['Constance',M.best?note20(M.serie*20/M.best):null,!M.best?'Aucune série pour l\u2019instant.':!M.serie?'Série cassée. Le record reste à '+pl(M.best,'jour')+'.':M.serie===M.best?pl(M.serie,'jour')+' d\u2019affilée. C\u2019est le record.':pl(M.serie,'jour')+' d\u2019affilée, pour un record de '+M.best+'.'],
    ['Générosité',M.dus?note20(M.rab*200/M.dus):null,M.rab?pl(M.rab,'pompe')+' de rab. Personne n\u2019avait rien demandé.':M.taux>=60?'Fait le strict minimum, mais le fait.':'Commence par le minimum.'],
    ['Camaraderie',A.length&&jours?note20(ens*20/jours):null,!A.length?'Joue dans son coin.':!jours?'À voir dès demain.':ens?pl(ens,'jour')+' où toute la bande a fini.':'Jamais tous le même jour. Ça viendra.'],
    ['Tir à la corde',d.length?note20(g*20/d.length):null,d.length?pl(g,'corde')+' '+(g>1?'gagnées':'gagnée')+' sur '+d.length+'.':'N\u2019a pas encore touché la corde.']]}
const moyenne=l=>{const n=l.filter(x=>x[1]!==null);return n.length?n.reduce((t,x)=>t+x[1],0)/n.length:null};
function rendreBulletin(){const a=amiChoisi(),P=a?amiP(a):null,nm=E.moi.nom||'Moi',m=matieres(moiP(),E.moi.duels,'moi'),p=P?matieres(P,(a.e||{}).duels):null,mm=moyenne(m),mp=p&&moyenne(p),tm=total(moiP()),tp=P?total(P):0,n=x=>x===null?'<small>disp.</small>':virg(Math.round(x*10)/10);
  const e=tm-tp,mot=mm===null?'On attend de voir. Le premier cours a lieu '+(numJour()<1?'dans '+pl(1-numJour(),'jour'):'aujourd\u2019hui')+'.':P?(e>0?'A '+pl(e,'pompe')+' d\u2019avance sur '+P.nom+'. Ne pas s\u2019endormir.':e<0?P.nom+' a '+pl(-e,'pompe')+' d\u2019avance. On se réveille au fond.':'Exactement autant de pompes que '+P.nom+'. Suspect.'):tm+' '+(tm>1?'pompes':'pompe')+' au compteur. Il ne manque que des camarades.';
  const t=mm===null?'':mm>=15?'felicitations':mm>=10?'encouragements':'mieux',bp=bonsPoints();
  const h='<div class="b-id"><p><span>Élève</span> <b>'+esc(nm)+'</b></p><p><span>Classe</span> <b>'+esc(E.bande.nom||'sans nom')+'</b></p><p><span>Jour</span> <b>'+Math.max(0,numJour())+' sur 365</b></p></div>'+
    '<table><thead><tr><th scope="col"><span class="sr">Matière</span></th><th scope="col">'+billeHTML(E.moi.bille,20)+'<span>'+esc(nm)+'</span></th>'+(P?'<th scope="col">'+billeHTML((a.e||{}).bille||billeAttribuee(a.id),20)+'<span>'+esc(P.nom)+'</span></th>':'')+'</tr></thead><tbody>'+
    m.map((x,i)=>'<tr><th scope="row">'+x[0]+'<small>'+esc(x[2])+'</small></th><td>'+n(x[1])+'</td>'+(p?'<td>'+n(p[i][1])+'</td>':'')+'</tr>').join('')+
    '<tr class="tot"><th scope="row">Moyenne sur 20</th><td>'+n(mm)+'</td>'+(p?'<td>'+n(mp)+'</td>':'')+'</tr><tr class="tot2"><th scope="row">Pompes en tout</th><td>'+fr(tm)+'</td>'+(p?'<td>'+fr(tp)+'</td>':'')+'</tr></tbody></table>'+
    '<div class="b-mot"><p>'+esc(mot)+'</p><p class="sig">'+esc(persoDe(monPerso()).nom)+', professeur principal</p>'+(t?tampH(t):'')+'</div>'+(bp?'<p class="bp">'+Array.from({length:Math.min(10,bp)},()=>'<i></i>').join('')+pl(bp,'bon point').replace('bon points','bons points')+' de la cocotte</p>':'');
  if(pose($('bulletin'),h))peintBilles($('bulletin'))}

/* le tableau noir : jaune plein = moi, bleu hachuré = l'ami (lisible aussi sans distinguer les couleurs) */
const CR={m:'#FFC928',p:'#7CC7FF',t:'#FFF9EA'};let graphe='barres';
const defsCraie=id=>'<defs><filter id="cr'+id+'" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="b"/><feDisplacementMap in="SourceGraphic" in2="b" scale="2.4" result="d"/><feColorMatrix in="b" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.6" result="g"/><feComposite in="d" in2="g" operator="in"/></filter><pattern id="ha'+id+'" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="5" fill="'+CR.p+'"/></pattern></defs>';
const nomJour=k=>new Date(k+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
function rond(mx){const p=Math.pow(10,Math.floor(Math.log10(Math.max(1,mx))));for(const k of [1,2,5,10])if(mx<=k*p)return k*p;return mx}
function lisJour(k,P,cumul){const c=cible(k),m=cumul?cumul.a:fait(E.moi,k),p=P?(cumul?cumul.b:fait(P,k)):0;return majuscule(nomJour(k))+' : '+(E.moi.nom||'Moi')+' '+fr(m)+(P?', '+P.nom+' '+fr(p):'')+(cumul?'':c?'. À faire : '+c:'')+'.'}
function rendreTableau(){const a=amiChoisi(),P=a?amiP(a):null,MJ=moiP(),W=340,H=184,g=30,bas=H-24,T='font-family="Rubik,sans-serif" font-size="12" fill="'+CR.t+'"';
  const grille=(mx,Y)=>[0,.5,1].map(t=>{const v=mx*t;if(v%1)return '';const y=Y(v);return '<path d="M'+g+' '+y+'H'+W+'" stroke="'+CR.t+'" stroke-opacity="'+(t?.16:.5)+'"/><text x="'+(g-7)+'" y="'+(y+4)+'" text-anchor="end" '+T+'>'+fr(v)+'</text>'}).join('');
  {const nb=14,js=Array.from({length:nb},(_,i)=>{const d=new Date(auj()+'T12:00');d.setDate(d.getDate()-nb+1+i);return jourISO(d)}),v=js.map(k=>[fait(MJ,k),P?fait(P,k):0,cible(k)]),mx=rond(Math.max(2,...v.flat())),Y=x=>bas-x*(bas-12)/mx,cw=(W-g)/nb,bw=P?8:13;
    let o='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Pompes des 14 derniers jours. '+esc(js.slice(-7).map(k=>lisJour(k,P)).join(' '))+'">'+defsCraie('b')+grille(mx,Y)+'<g filter="url(#crb)">',ob='';
    v.forEach(([m,p,c],i)=>{const x=g+i*cw+(cw-(P?bw*2+2:bw))/2,b=(q,x,f)=>q?'<path class="b" d="M'+x+' '+bas+'V'+(Y(q)+3)+'q0-3 3-3h'+(bw-6)+'q3 0 3 3V'+bas+'z" fill="'+f+'"/>':'';o+=b(m,x,CR.m)+b(p,x+bw+2,'url(#hab)');if(c)ob+=(ob?'H'+(g+(i+1)*cw):'M'+(g+i*cw)+' '+Y(c)+'H'+(g+(i+1)*cw))+(i<nb-1&&v[i+1][2]?'V'+Y(v[i+1][2]):'')});
    o+='</g>'+(ob?'<path d="'+ob+'" fill="none" stroke="'+CR.t+'" stroke-width="1.5" stroke-dasharray="6 4" opacity=".8"/>':'');js.forEach((k,i)=>{if(i===nb-1||i%3===1&&i<nb-2)o+='<text x="'+(g+(i+.5)*cw)+'" y="'+(H-6)+'" text-anchor="'+(i===nb-1?'end':'middle')+'" '+(i===nb-1?'dx="10" font-weight="700" ':'')+T+'>'+(i===nb-1?'auj.':new Date(k+'T12:00').getDate())+'</text>'});
    $('barres').innerHTML=o+'<rect class="vise" y="4" width="'+cw+'" height="'+(bas-4)+'" rx="4" fill="'+CR.t+'" opacity="0"/></svg><p class="lit" role="status"></p>';survole($('barres'),nb,i=>[g+i*cw,lisJour(js[i],P)],(x)=>Math.floor((x-g)/cw))}
  {const deb=[E.debut,P?debOf(P):E.debut].sort()[0],n=Math.max(2,Math.min(365,nbJ(deb,auj())+1)),js=Array.from({length:n},(_,i)=>dateJ(i,deb)),cum=j=>{let s=0;return js.map(k=>s+=fait(j,k))},A=cum(MJ),B=P?cum(P):null,mx=rond(Math.max(2,A[n-1],B?B[n-1]:0)),X=i=>g+6+i*(W-g-46)/(n-1),Y=x=>bas-x*(bas-12)/mx;
    const tr=(l,c,ti)=>'<path d="M'+l.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L')+'" fill="none" stroke="'+c+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'+(ti?' stroke-dasharray="7 5"':'')+'/><circle cx="'+X(n-1)+'" cy="'+Y(l[n-1])+'" r="5" fill="'+c+'"/>';
    let ya=Y(A[n-1])+4,yb=B?Y(B[n-1])+4:0;if(B&&Math.abs(ya-yb)<14){const h=(ya+yb)/2;if(A[n-1]>=B[n-1]){ya=h-7;yb=h+7}else{ya=h+7;yb=h-7}}
    $('courbe').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Total depuis le début. '+esc(lisJour(auj(),P,{a:A[n-1],b:B?B[n-1]:0}))+'">'+defsCraie('c')+grille(mx,Y)+'<g filter="url(#crc)">'+(B?tr(B,CR.p,1):'')+tr(A,CR.m)+'</g><text x="'+(X(n-1)+10)+'" y="'+ya+'" font-weight="700" '+T+'>'+fr(A[n-1])+'</text>'+(B?'<text x="'+(X(n-1)+10)+'" y="'+yb+'" font-weight="700" '+T+'>'+fr(B[n-1])+'</text>':'')+'<text x="'+g+'" y="'+(H-6)+'" '+T+'>jour 1</text><text x="'+X(n-1)+'" y="'+(H-6)+'" text-anchor="end" '+T+'>jour '+n+'</text><path class="vise" d="M0 4V'+bas+'" stroke="'+CR.t+'" opacity="0"/></svg><p class="lit" role="status"></p>';
    survole($('courbe'),n,i=>[X(i),lisJour(js[i],P,{a:A[i],b:B?B[i]:0})],x=>Math.round((x-g-6)/(W-g-46)*(n-1)))}
  $('barres').hidden=graphe!=='barres';$('courbe').hidden=graphe!=='courbe';$('tabChoix').querySelectorAll('button').forEach(b=>{const on=b.dataset.g===graphe;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  pose($('leg1'),'<span><i class="k1"></i>'+esc(E.moi.nom||'Moi')+'</span>'+(P?'<span><i class="k2'+(graphe==='courbe'?' tirets':'')+'"></i>'+esc(P.nom)+'</span>':'')+(graphe==='barres'?'<span><i class="k3"></i>à faire</span>':''));
  const M=stats(MJ),ecart=totSemaine(MJ)-totSemaine(MJ,1),F=[];if(M.tot>9)F.push('À chaque pompe, tu soulèves environ 70 % de ton poids. En tout, tu t\u2019es donc soulevé '+fr(M.tot*.7)+' fois en entier.');if(totSemaine(MJ,1))F.push(ecart>=0?'Déjà '+pl(ecart,'pompe')+' de plus que toute la semaine dernière.':'Encore '+pl(-ecart,'pompe')+' pour rattraper la semaine dernière.');if(M.rec>1)F.push('Ta plus grosse journée : '+M.rec+'\u00a0pompes.');$('faits').textContent=F[new Date().getDate()%Math.max(1,F.length)]||'La craie attend tes premières pompes.'}
/* on lit une valeur en touchant le graphique, à la souris ou avec les flèches du clavier */
function survole(box,n,ou,trouve){const s=box.querySelector('svg'),v=box.querySelector('.vise'),t=box.querySelector('.lit');let i=n-1;const va=(j,montre)=>{i=Math.max(0,Math.min(n-1,j));const [x,m]=ou(i);v.setAttribute('transform','translate('+x+')');v.setAttribute('opacity',montre?.22:0);t.textContent=m};va(n-1);
  s.onpointermove=s.onpointerdown=e=>{const r=s.getBoundingClientRect();va(trouve((e.clientX-r.left)*340/r.width),1)};s.onpointerleave=()=>v.setAttribute('opacity',0);s.tabIndex=0;s.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();va(i+d,1)}};s.onblur=()=>v.setAttribute('opacity',0)}
$('tabChoix').onclick=e=>{const b=e.target.closest('button');if(b){graphe=b.dataset.g;rendreTableau()}};

/* l'étagère : un bocal par semaine, les pleins comme les ratés */
let etaTout=0,etaFile=0;
function rendreEtagere(){const B=Object.entries(objet(E.bocaux)).sort((a,b)=>a[0]<b[0]?1:-1),l=etaTout?B:B.slice(0,6),sig=JSON.stringify(l);const box=$('etagere');if(box.dataset.sig===sig)return;box.dataset.sig=sig;
  const d=k=>new Date(k+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
  box.innerHTML=(l.length?l.map(([k,b])=>'<div class="petit-b'+(b.n>=b.o?' plein':'')+'"><canvas width="1" height="1" role="img" aria-label="Semaine du '+d(k)+' : '+b.n+'\u00a0billes sur '+b.o+'"></canvas>'+(b.n>=b.o?tampH('plein'):'')+'<b>'+d(k)+'</b><small>'+fr(b.n)+' sur '+fr(b.o)+'</small></div>').join(''):'<div class="petit-b futur"><span></span><b>Lundi</b><small>le premier bocal</small></div>')+(B.length>l.length?'<button type="button" class="lien" id="etaPlus">Sortir les '+(B.length-l.length)+' autres</button>':'');
  const p=$('etaPlus');if(p)p.onclick=()=>{etaTout=1;rendreEtagere()};const cv=[...box.querySelectorAll('canvas')],f=++etaFile;const un=i=>{if(i>=cv.length||f!==etaFile)return;const b=l[i][1],c=cv[i],k=84/236,D=Math.min(2,devicePixelRatio||1);c.width=84*D;c.height=104*D;const g=c.getContext('2d');g.scale(D,D);peintBocal(g,k,D,{n:b.n,o:b.o,gens:b.g.map(([nom,bille,n])=>({nom,bille,n}))});inactif(()=>un(i+1),{timeout:600})};un(0)}

/* le calendrier : le vrai mois, et la bille quand c'est fait */
let calDec=0;
function rendreCal(){const a=amiChoisi(),P=a?amiP(a):null,M=moiP(),b=new Date(auj()+'T12:00');b.setDate(1);b.setMonth(b.getMonth()+calDec);const mois=b.getMonth(),t=b.toLocaleDateString('fr-FR',{month:'long',year:'numeric'}),d=new Date(b);d.setDate(1-(b.getDay()+6)%7);let h='<div class="mois"><button type="button" data-m="-1" aria-label="Mois précédent"'+(jourISO(b)<=E.debut?' disabled':'')+'>'+ic('gauche')+'</button><b>'+majuscule(t)+'</b><button type="button" data-m="1" aria-label="Mois suivant"'+(numJour(jourISO(b))>334?' disabled':'')+'>'+ic('droite')+'</button></div><div class="jours" aria-hidden="true">'+[...'LMMJVSD'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="cases">';
  for(let i=0;i<42;i++){const k=jourISO(d),m=d.getMonth()===mois,c=cible(k),passe=k<auj();if(i===35&&!m)break;const ok=fini(M,k),x=excuse(M,k),pk=P&&fini(P,k);h+=!m?'<span></span>':'<button type="button" data-k="'+k+'" class="'+(ok?'ok':x?'exc':c&&passe?'rate':c&&c<=365?'':'hors')+(k===auj()?' auj':'')+'" aria-label="'+esc(nomJour(k)+(ok?', fait':x?', excusé':c&&passe?', raté':''))+'">'+(ok?billeHTML(E.moi.bille,26):'')+'<b>'+d.getDate()+'</b>'+(pk?'<i>'+billeHTML((a.e||{}).bille||billeAttribuee(a.id),11)+'</i>':'')+'</button>';d.setDate(d.getDate()+1)}
  if(pose($('cal'),h+'</div><p class="lit" role="status">'+(P?'La petite bille, c\u2019est '+esc(P.nom)+'. Touche un jour pour le détail.':'Touche un jour pour le détail.')+'</p>')){peintBilles($('cal'));$('cal').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{calDec+=+b.dataset.m;rendreCal()});$('cal').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,c=cible(k),p=pouceDe(M,k);$('cal').querySelector('.lit').textContent=majuscule(nomJour(k))+(c&&c<=365?', jour '+c+'. '+(k>auj()?'Il en faudra '+c+'.':(E.moi.nom||'Moi')+' '+fait(M,k)+' sur '+c+(p&&!fini(M,k)?' (pouce : « '+p.m+' »'+(p.v===0?', refusé':'')+')':'')+(P&&cible(k,P.debut)?', '+P.nom+' '+fait(P,k)+' sur '+cible(k,P.debut):'')+'.'):'. Hors du défi.')})}
  const T=total(M);$('projection').textContent=numJour()<1?'Jour 1 le '+new Date(E.debut+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'}).replace(' ','\u00a0')+'.':fr(T)+' sur les 66 795 pompes de l\u2019année. Aujourd\u2019hui, c\u2019est le jour '+Math.min(365,numJour())+'.'}
function rendreProgres(){puces($('amisChipsS'),()=>{rendreProgres()});rendreBulletin();rendreTableau();rendreEtagere();rendreCal()}

/* ================= l'album ================= */
/* six billes au départ ; les quatre autres se gagnent à la récré */
const GAGNE={raisin:['Gagne une fois à la corde',()=>Object.values(E.moi.duels).some(d=>d.m>d.l)],reglisse:['Touche le mur à 1, 2, 3, soleil',()=>!!E.moi.soleil],porcelaine:['Remplis un bocal entier avec la bande',()=>bocauxPleins()>0],galaxie:['Dix bons points de la cocotte',()=>bonsPoints()>=10]};
const billeOK=id=>!GAGNE[id]||GAGNE[id][1]();
function sac(box,choix,quand){box.innerHTML=BILLES.map(b=>{const ok=billeOK(b.id),a=amisActifs().find(x=>(x.e||{}).bille===b.id);if(!ok&&box.classList.contains('mini'))return '';return '<button type="button" data-b="'+b.id+'" aria-pressed="'+(b.id===choix)+'"'+(ok?'':' disabled')+'>'+billeHTML(b.id,box.classList.contains('mini')?40:52)+'<b>'+b.nom+'</b>'+(ok?(a?'<small>comme '+esc(amiP(a).nom)+'</small>':''):'<small>'+GAGNE[b.id][0]+'</small>')+'</button>'}).join('');peintBilles(box);box.querySelectorAll('button').forEach(b=>b.onclick=()=>{box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));tinte(.8,10);quand(b.dataset.b)})}
function sigPersos(){return JSON.stringify([progresPersos(),E.moi.persos,E.moi.nourri,E.moi.surnoms,E.formes,E.compagnon,E.teinte||0,totalB(moiP()),E.moi.bille,BILLES.map(b=>billeOK(b.id)),amisActifs().map(a=>(a.e||{}).bille)])}
/* ce qui manque avant la forme suivante : des billes gagnées avec elle, et une sortie pour la dernière */
function versForme(id){const f=formeGagnee(id)+1,s=FORMES[f];if(!s||f>formeMax(id))return null;const n=Math.min(E.moi.nourri[id]||0,s.billes),so=Math.max(0,(s.sorties||0)-nbSorties()),r=s.billes-n;return {f,n,o:s.billes,so,txt:(r?'Encore '+pl(r,'bille'):'')+(r&&so?' et ':'')+(so?'une sortie avec la bande':'')+' avant sa '+(f===3?'dernière':'deuxième')+' forme.'}}
const UNITES={pepin:'jours',bloc:'jours',roi:'jours',patate:'billes',glacon:'jours',tortue:'jours',mouton:'billes',chat:'jours',cerbere:'jours'};
function rendrePersos(){const s=sigPersos();if(PRET.persos===s)return;PRET.persos=s;const v=progresPersos(),n=PERSOS.filter(p=>aPerso(p.id)).length,cp=monPerso(),co=couleur();$('collecN').textContent=PERSOS.length>1?n+' sur '+PERSOS.length:'';$('collec').classList.toggle('seule',PERSOS.length<2);
  $('collec').innerHTML=PERSOS.map((p,i)=>{const ok=aPerso(p.id),val=Math.min(v[p.id],OBJ[p.id]),t=PERSOS.length>1?'<span class="num">N° '+(i+1)+'</span>':'',f=formeVue(p.id),g=formeGagnee(p.id),ici=p.id===cp;
    return ok?'<button type="button" class="vig'+(ici?' moi':'')+'" data-c="'+p.id+'" aria-label="'+esc((surnomDe(p.id)||nomPerso(p.id))+', '+p.quoi.toLowerCase()+(p.max===1?'':', forme '+g+' sur '+formeMax(p.id))+(ici?', avec toi':''))+'">'+t+persoSVG(p.id,ici?'joie':'',tenue(co,f))+'<b>'+esc(surnomDe(p.id)||nomPerso(p.id))+'</b><small>'+(ici?'Il est avec toi':esc(p.quoi))+'</small><span class="evo" aria-hidden="true">'+[1,2,3].slice(0,p.max===1?0:formeMax(p.id)).map(x=>'<i'+(x<=g?' class="on"':'')+'></i>').join('')+'</span></button>'
      :'<div class="vig vide-v">'+t+persoSVG(p.id,'',0)+'<b>?</b><small>'+esc(p.cond)+(OBJ[p.id]>1?'<br>'+fr(val)+' sur '+fr(OBJ[p.id])+' '+UNITES[p.id]:'')+'</small></div>'}).join('');
  $('collec').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>ouvreFiche(b.dataset.c));
  $('billeTxt').textContent='Une pompe ou une minute de sport : une bille dans le bocal. C\u2019est à elle que la bande te reconnaît.';sac($('sac'),E.moi.bille,id=>{E.moi.bille=id;BO.sig='';sauve();diffuse();PRET.persos=sigPersos()});
  $('couleurs').innerHTML=COULEURS.map((c,i)=>{const ok=totalB(moiP())>=c.pts;return '<button type="button" data-t="'+i+'" aria-pressed="'+(i===co)+'"'+(ok?'':' disabled')+'>'+persoSVG(cp,'',tenue(i,formeVue(cp)))+'<b>'+c.nom+'</b><small>'+(ok?(i===co?'portée':'gagnée'):fr(c.pts)+'\u00a0billes')+'</small></button>'}).join('');$('couleurs').querySelectorAll('button').forEach(b=>b.onclick=()=>choisitCouleur(+b.dataset.t))}
/* la fiche d'une créature : ses trois formes, son petit nom, ce qui lui manque pour grandir */
function ouvreFiche(id){const p=persoDe(id),peint=()=>{const g=formeGagnee(id),f=formeVue(id),co=couleur(),r=versForme(id),ici=id===monPerso();
    $('fiScene').innerHTML=persoSVG(id,'joie',tenue(co,f));$('fiT').textContent=surnomDe(id)||nomPerso(id);$('fiD').textContent=p.quoi+'. '+p.desc;
    $('fiFormes').hidden=p.max===1;$('fiFormes').innerHTML=[1,2,3].slice(0,formeMax(id)).map(x=>'<button type="button" data-f="'+x+'"'+(x>g?' disabled':'')+' aria-pressed="'+(x===f)+'">'+persoSVG(id,'',tenue(x>g?0:co,x))+'<b>'+(x>g?'?':esc(p.noms[x-1]))+'</b></button>').join('');
    $('fiFormes').querySelectorAll('button').forEach(b=>b.onclick=()=>{E.formes[id]=+b.dataset.f;sauve();peint();if(ici)dessineCompagnon();rendrePersos();diffuse();saute($('fiScene').firstElementChild)});
    $('fiJ').textContent=r?r.txt:p.max?'Une seule forme pour l\u2019instant. Il grandira.':'Il a tout débloqué. Respect.';$('fiB').hidden=!r;if(r){$('fiB').firstElementChild.style.width=Math.round(100*r.n/r.o)+'%'}
    $('fiGo').textContent=ici?'Il est avec toi':'Il vient avec moi';$('fiGo').disabled=ici};
  peint();$('fiNom').value=surnomDe(id);$('fiNom').placeholder=nomPerso(id);
  $('fiNom').onchange=()=>{const n=texte($('fiNom').value,14);if(n)E.moi.surnoms[id]=n;else delete E.moi.surnoms[id];sauve();peint();dessineCompagnon();rendrePersos();diffuse();if(n)bulle(n+' ? J\u2019adore.')};
  $('fiGo').onclick=()=>{$('dFiche').close();choisitCompagnon(id)};$('dFiche').showModal()}
