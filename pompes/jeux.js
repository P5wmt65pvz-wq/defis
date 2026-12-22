'use strict';
/* Les jeux de la récré, la visite, et le démarrage (en dernier : tout le reste est chargé). */

/* ================= le panneau des jeux ================= */
const dernierDe=l=>l[l.length-1];
const autrePerso=()=>{const a=amiChoisi();return a&&a.e&&a.e.compagnon&&a.e.compagnon!==monPerso()?[a.e.compagnon,a.e.teinte||0]:[['glacon','bulle','braise'].find(x=>x!==monPerso()),0]};
const corde='<svg class="fil-c" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 18C30 26 60 14 100 20S170 14 200 22" fill="none" stroke="#2B1660" stroke-width="13"/><path d="M0 18C30 26 60 14 100 20S170 14 200 22" fill="none" stroke="#F6C67C" stroke-width="7"/><path d="M0 18C30 26 60 14 100 20S170 14 200 22" fill="none" stroke="#B9782F" stroke-width="7" stroke-dasharray="3 9"/><path d="M92 12h16v26l-8-7-8 7z" fill="#D8283F" stroke="#2B1660" stroke-width="3" stroke-linejoin="round"/></svg>';
const mur='<svg class="mur-b" viewBox="0 0 160 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 6h160v64H0z" fill="#E8604F"/><path d="M0 6h160M0 27h160M0 48h160M24 6v21M78 6v21M132 6v21M-3 27v21M51 27v21M105 27v21M157 27v21M24 48v22M78 48v22M132 48v22" stroke="#2B1660" stroke-width="3" fill="none"/></svg>';
/* la cocotte en papier, vue de dessus : quatre rabats de couleur, le secret dessous */
const VOLETS=[['rouge','#FF5A4F'],['jaune','#FFC928'],['vert','#3FC58A'],['bleu','#5AA9FF']];
const cocotteSVG=(b='span')=>'<div class="coc"><div class="dedans">'+[0,1,2,3].map(i=>'<'+b+' class="nb-c" data-i="'+i+'"></'+b+'>').join('')+'</div>'+VOLETS.map(([n,c],i)=>'<'+b+' class="volet v'+i+'"'+(b==='button'?' type="button" aria-label="'+n+'"':'')+' data-c="'+n+'" style="--c:'+c+'"><i></i></'+b+'>').join('')+'</div>';
const JEUX=[
  {id:'corde',n:[2],g:1,t:'Tir à la corde',q:'À deux, chacun son téléphone',d:'Vous partez en même temps, et chaque pompe tire la corde.',ill:()=>{const [p,t]=autrePerso();return persoSVG(monPerso(),'effort',teinte())+corde+persoSVG(p,'effort',t)},b:[['Tendre la corde',()=>choisitAmi('Qui tire contre toi ?',ouvreDuel)]]},
  {id:'soleil',n:[1],t:'1, 2, 3, soleil',q:'En solo',d:'Avance pendant le compte. À « Soleil ! », plus un geste, sinon retour au départ.',ill:()=>persoSVG(monPerso(),'joie',teinte())+mur,b:[['Caméra',()=>lanceJeu(creeSoleil(),'cam')],['Au doigt',()=>lanceJeu(creeSoleil(),'toucher')]]},
  {id:'marelle',n:[1],t:'La marelle',q:'En solo',d:()=>{const [k,n]=caseMarelle(),c=Math.max(0,cible()-fait(E.moi));return 'Jusqu\u2019au ciel et retour : '+echelle(k).join(', ')+'. '+(n===c?'Pile ce qu\u2019il te reste.':pl(n,'pompe')+'.')},ill:()=>'<img src="decor/marelle.webp" alt="" width="716" height="264">'+billeHTML(E.moi.bille,24)+'<span class="lapin">'+persoSVG('bulle','joie',0)+'</span>',b:[['Caméra',()=>lanceJeu(creeMarelle(),'cam')],['Au doigt',()=>lanceJeu(creeMarelle(),'toucher')]]},
  {id:'patate',n:[2,3],g:1,t:'La patate chaude',q:'De 2 à 8, un seul téléphone',d:'Tu trouves un mot, tu passes la patate. Quand elle explose, tant pis pour les mains qui la tiennent.',ill:()=>{const [p,t]=autrePerso();return persoSVG(monPerso(),'joie',teinte())+'<span class="jet"><span class="jet2"><span class="fum"><i></i><i></i><i></i></span>'+persoSVG('patate','effort',0)+'</span></span>'+persoSVG(p==='patate'?'bulle':p,'joie',p==='patate'?0:t)},b:[['Réchauffer la patate',ouvrePatate]]},
  {id:'morpion',n:[1,2],t:'Le morpion',q:'En solo ou à deux',d:'Chaque case se paie en pompes. Le milieu est le plus cher.',ill:()=>'<img src="decor/morpion.webp" alt="" width="320" height="320">',b:[['Contre '+'%',()=>ouvreMorpion(0)],['À deux',()=>ouvreMorpion(1)]]},
  {id:'cocotte',n:[1],t:'La cocotte',q:'En solo, une fois par jour',d:()=>{const c=E.moi.cocotte[auj()];return c?(c.ok?'Bon point gagné. Reviens demain.':'Ton défi : '+DEFIS[c.i].x+'.'):'Une couleur, un chiffre, un défi. Réussi, c\u2019est un bon point.'},ill:()=>cocotteSVG(),b:[['%coc',ouvreCocotte]]},
  {id:'cap',n:[2,3],g:1,t:'Cap ou pas cap ?',q:'À deux, à distance',d:'Tu lances un défi à quelqu\u2019un de la bande. Sa réponse s\u2019affiche devant tout le monde.',ill:()=>{const [p,t]=autrePerso();return persoSVG(monPerso(),'joie',teinte())+'<span class="dit1">Cap ?</span><span class="dit2">Pas cap !</span>'+persoSVG(p,'effort',t)},b:[['Lancer un cap',()=>choisitAmi('À qui le tour ?',ouvreCap)]]},
  {id:'bocal',n:[3],g:1,t:'Le bocal',q:'Toute la bande, toute la semaine',d:()=>{const W=semaineBocal();return W.o?fr(W.n)+' billes sur '+fr(W.o)+'. '+(W.n>=W.o?'Plein !':'Il se vide lundi matin.'):'Il attend le premier jour du défi.'},ill:()=>'<canvas width="2" height="2"></canvas>',b:[['Voir la cour',()=>vaVers('accueil')]]}];
let combien=0;
function rendreJeux(){$('combien').querySelectorAll('button').forEach(b=>{const on=+b.dataset.n===combien;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  /* les grandes tuiles prennent deux places ; s'il reste une petite toute seule, elle s'étire */
  const l=JEUX.filter(j=>!combien||j.n.includes(combien)),petits=l.filter(j=>!j.g),seul=petits.length%2?petits[petits.length-1]:null;
  if(pose($('jeux'),l.map(j=>'<li class="jeu j-'+j.id+(j.g||j===seul?' large':'')+'"><div class="ill" aria-hidden="true">'+j.ill()+'</div><button type="button" data-j="'+j.id+'"><b>'+j.t+'</b><span>'+j.q+'</span></button></li>').join(''))){
    $('jeux').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>ouvreJeu(b.dataset.j));peintBilles($('jeux'));peintBocalJeu($('jeux'))}
  rendreCaps()}
function peintBocalJeu(b){const c=b.querySelector('.j-bocal canvas');if(!c)return;const D=Math.min(2,devicePixelRatio||1);c.width=130*D;c.height=161*D;const g=c.getContext('2d');g.scale(D,D);peintBocal(g,130/236,D,semaineBocal())}
/* la fiche d'un jeu : le dessin en grand, la règle en deux phrases, et on joue */
function ouvreJeu(id){const j=JEUX.find(x=>x.id===id),v=x=>typeof x==='function'?x():x,nom=x=>x==='%coc'?(E.moi.cocotte[auj()]?'Revoir mon défi':'L\u2019ouvrir'):x.replace('%',persoDe(monPerso()).nom);
  $('jeIll').className='jeu j-'+id;$('jeIll').innerHTML='<div class="ill" aria-hidden="true">'+j.ill()+'</div>';$('jeT').textContent=j.t;$('jeQ').textContent=j.q;$('jeD').textContent=v(j.d);
  $('jeB').innerHTML=j.b.map((b,i)=>'<button type="button" class="btn '+(i?'craie':'soleil')+'" data-i="'+i+'">'+esc(nom(b[0]))+'</button>').join('');$('jeB').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('dJeu').close();j.b[+b.dataset.i][1]()});
  peintBilles($('jeIll'));$('dJeu').showModal();peintBocalJeu($('jeIll'))}
$('combien').onclick=e=>{const b=e.target.closest('button');if(b){combien=+b.dataset.n;rendreJeux()}};
/* à qui ? sans ami on en invite un, avec un seul on ne pose pas la question */
function choisitAmi(titre,f){const l=amisActifs();if(!l.length)return ouvreRelier();if(l.length===1)return f(l[0].id);$('chT').textContent=titre;$('chListe').innerHTML=l.map(a=>'<button type="button" data-id="'+esc(a.id)+'">'+billeHTML((a.e||{}).bille||billeAttribuee(a.id),30)+'<span>'+esc(amiP(a).nom)+(connecte(a.id)?'<small class="vert">en ligne</small>':'')+'</span></button>').join('');peintBilles($('chListe'));
  $('chListe').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('dChoix').close();E.choix=b.dataset.id;ecrit();f(b.dataset.id)});$('dChoix').showModal()}
/* la fin d'une partie */
function finPartie({h,t,n,txt,encore}){$('scPerso').innerHTML=persoSVG(monPerso(),h,teinte());$('scT').textContent=t;$('scN').textContent=n||'';$('scN').hidden=!n;$('scTxt').textContent=txt||'';$('scEncore').onclick=()=>{$('dScore').close();encore()};$('dScore').showModal();if(h==='joie')[660,880,1100].forEach((f,i)=>setTimeout(()=>bip(f,.14,.05),i*110))}
$('scVideo').onclick=()=>{$('dScore').close();$('dVideo').showModal()};
function lanceJeu(j,mode){if(DU)return;$('scVideo').hidden=true;S.jeu=j;j.mode=mode;ouvrir(mode)}
const hud=(mot,part)=>{$('soMot').textContent=mot;$('soPion').style.transform='translateX('+Math.round(Math.max(0,Math.min(1,part))*1000)/10+'%)'};

/* ================= 1, 2, 3, soleil ================= */
function creeSoleil(){const BUT=10,H=$('soleilH');let ph='',fin=0,t0=0,n=0,ch=0,temps=[],ref=null,suite=[],retours=0,fige=0;
  const perd=()=>{if(ph!=='gele')return;n=0;retours++;ph='pris';fin=performance.now()+1700;hud('Retour au départ !',0);bip(196,.3,.09);if(navigator.vibrate)navigator.vibrate([60,50,60]);J.dit()};
  const J={type:'soleil',mode:'',affiche:()=>[n,'pas sur '+BUT],
    dit(){const s=$('seance');s.classList.toggle('gele',ph==='gele');H.dataset.ph=ph;coach()},
    pret(){H.hidden=false;H.dataset.jeu='soleil';$('soPerso').innerHTML=persoSVG(monPerso(),'joie',teinte());ph='place';fin=performance.now()+3200;hud('En place…',0);$('conseil').textContent=S.mode==='cam'?'De profil, tout entier dans l\u2019image':'Une touche, un pas de plus';J.dit()},
    pompe(){if(ph==='place'||ph==='gagne')return false;if(ph==='gele'||ph==='pris'){perd();return true}n++;hud(ch?String(ch):'…',n/BUT);if(n>=BUT)J.gagne();return true},
    /* à la caméra, bouger suffit pour perdre : on compare l'épaule et le coude à leur position au moment du « Soleil ! » */
    voit(L){if(ph!=='gele'||!L)return;const t=performance.now();if(t<fige)return;const v=i=>L[i].visibility??1,[e,c,p,h]=v(11)+v(13)>=v(12)+v(14)?[11,13,15,23]:[12,14,16,24],tr=Math.hypot(L[e].x-L[h].x,L[e].y-L[h].y)||.3;suite.push([L[e].y/tr,angle(L[e],L[c],L[p])]);if(suite.length<4)return;suite=suite.slice(-4);
      const m=[0,1].map(k=>suite.reduce((s,x)=>s+x[k],0)/4);if(!ref){ref=m;return}if(Math.abs(m[0]-ref[0])>.17||Math.abs(m[1]-ref[1])>24)perd()},
    compte(t){ph='compte';ch=0;const d=480+Math.random()*900;temps=[t+300,t+300+d*(.7+Math.random()*.6),t+300+d*(1.6+Math.random()*.9)];fin=temps[2]+380+Math.random()*700;hud('…',n/BUT);J.dit()},
    tic(t){if(!t0&&ph!=='place')t0=t;if(ph==='compte'&&ch<3&&t>=temps[ch]){ch++;hud(String(ch),n/BUT);bip([392,440,494][ch-1],.16,.09);if(!calme)saute($('soMot'))}
      if(t<fin)return;if(ph==='place'){t0=t;J.compte(t)}else if(ph==='compte'){ph='gele';ref=null;suite=[];fige=t+480;fin=t+1500+Math.random()*1500;hud('Soleil !',n/BUT);[784,988].forEach(f=>bip(f,.4,.08));J.dit()}else if(ph==='gele'||ph==='pris')J.compte(t)},
    async gagne(){ph='gagne';const d=Math.round(performance.now()-t0),av=E.moi.soleil||0,rec=!av||d<av;hud('Touché !',1);J.dit();SC.b&&SC.b.secoue(.7);await new Promise(f=>setTimeout(f,1200));if(!S.run||S.jeu!==J)return;if(rec)E.moi.soleil=d;note('soleil',{n:d});await fermer(true);
      finPartie({h:'joie',t:rec&&av?'Nouveau record !':'Tu as touché le mur',n:dureeH(d),txt:(retours?pl(retours,'retour')+' au départ. ':'Sans jamais bouger au mauvais moment. ')+(av?'Ton record : '+dureeH(Math.min(av,d))+'.':'Tu gagnes la bille Réglisse, elle t\u2019attend dans l\u2019album.'),encore:()=>lanceJeu(creeSoleil(),J.mode)})},
    mot(){const p=persoDe(monPerso()).nom;return ph==='place'?['Dix pompes, et tu touches le mur.','']:ph==='gele'?['Je te regarde. Tu as bougé, là ?','joie']:ph==='pris'?['Vu ! Tu repars de zéro.','joie']:ph==='gagne'?['Touché. Bien joué.','joie']:[n?'Encore '+pl(BUT-n,'pompe')+' avant le mur.':'J\u2019ai le dos tourné. Avance !','effort']}};return J}

/* ================= la marelle : 1, 2, 3… jusqu'au ciel, et retour ================= */
const echelle=k=>[...Array.from({length:k},(_,i)=>i+1),...Array.from({length:k-1},(_,i)=>k-1-i)];
function caseMarelle(){const r=Math.max(0,cible()-fait(E.moi)),k=Math.max(2,Math.min(12,r?Math.floor(Math.sqrt(r)):3));return [k,k*k]}
function creeMarelle(){const [k,tot]=caseMarelle(),l=echelle(k),H=$('soleilH');let i=0,r=l[0],f=0,ok=0;const J={type:'marelle',mode:'',affiche:()=>ok?[tot,'pompes']:[r,'sur la case '+l[i]],
    pret(){H.hidden=false;H.dataset.jeu='marelle';H.dataset.ph='';hud('Case 1',0);$('conseil').textContent=S.mode==='cam'?'De profil, tout entier dans l\u2019image':'Une touche, une pompe';coach()},
    pompe(){if(ok)return true;f++;r--;if(!r){i++;if(i>=l.length){ok=1;J.gagne()}else{r=l[i];bip(520+l[i]*40,.2,.06)}}hud(ok?'Terre !':i===k-1&&r===l[i]?'Le ciel !':'Case '+l[Math.min(i,l.length-1)],f/tot);if(!calme&&(ok||r===l[i]))saute($('soMot'));return true},
    async gagne(){SC.b&&SC.b.secoue(.6);await new Promise(f=>setTimeout(f,1100));if(!S.run||S.jeu!==J)return;note('marelle',{n:tot});await fermer(true);finPartie({h:'joie',t:'Aller-retour au ciel',n:pl(tot,'pompe'),txt:fini(moiP())?'Et ta journée est faite.':'Il en reste '+Math.max(0,cible()-fait(E.moi))+' pour ta journée.',encore:()=>lanceJeu(creeMarelle(),J.mode)})},
    mot(){return ok?['Les deux pieds sur terre.','joie']:!f?[pl(l[0],'pompe')+' sur la première case.','']:r===l[i]?['Souffle. '+(i>=k?'On redescend : ':'Case suivante : ')+l[i]+'.','joie']:['Encore '+r+' et tu sautes.','effort']}};return J}

/* ================= jeux sur un seul téléphone, en plein écran ================= */
let JP=null;
function pleinEcran(classe){const b=$('jeuPlein');b.className=classe;b.hidden=false;document.body.classList.add('fige');for(const x of [document.querySelector('main'),document.querySelector('nav'),document.querySelector('header')])x.inert=true;$('coBulle').classList.remove('on');try{navigator.wakeLock?.request('screen').then(w=>{JP?JP.wl=w:w.release()},()=>{})}catch(e){}JP=JP||{};return b}
function quitteJeu(){const b=$('jeuPlein');if(JP){clearTimeout(JP.t);clearInterval(JP.i);cancelAnimationFrame(JP.r);try{JP.wl&&JP.wl.release()}catch(e){}}JP=null;b.hidden=true;b.innerHTML='';document.body.classList.remove('fige');for(const x of [document.querySelector('main'),document.querySelector('nav'),document.querySelector('header')])x.inert=false;rendre();compagnonReprend()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&JP&&!document.querySelector('dialog[open]'))quitteJeu()});
const fermeJ='<button type="button" class="quitte" data-q aria-label="Quitter le jeu">'+ic('croix')+'</button>';
function monte(b,h){b.innerHTML=fermeJ+h;b.querySelector('[data-q]').onclick=quitteJeu;peintBilles(b);const t=b.querySelector('h2');if(t){t.id='jpT';t.tabIndex=-1;t.focus({preventScroll:true})}}
/* n pompes à faire tout de suite, téléphone au sol : chaque touche en enlève une */
function compteIci(b,qui,n,suite,moi){let r=n;monte(b,'<div class="ici"><h2>'+esc(qui)+'</h2><button type="button" class="gros-n" id="iciN" aria-label="Touche à chaque pompe"><b>'+n+'</b><span>'+(n>1?'pompes. ':'pompe. ')+'Touche avec le nez à chaque fois.</span></button><button type="button" class="lien" id="iciOk">C\u2019est fait, crois-moi</button></div>');
  const fin=()=>{if(moi)ajoutePompes(n);suite()};$('iciN').onclick=()=>{if(r<1)return;r--;bip(r?660:990,.09,.06);if(navigator.vibrate)navigator.vibrate(25);$('iciN').querySelector('b').textContent=r;if(!calme)saute($('iciN').querySelector('b'));if(!r)setTimeout(fin,450)};$('iciOk').onclick=()=>{if(r>0){r=0;fin()}}}

/* ---- la patate chaude : on dit un mot, on passe le téléphone ---- */
const MOTS=['Un truc qu\u2019on trouve dans une trousse','Un animal plus petit qu\u2019une main','Une excuse pour ne pas rendre ses devoirs','Un sport qui se joue avec un ballon','Un plat de la cantine','Un mot qui rime avec « patate »','Un prénom qui commence par M','Une chose ronde','Un métier qu\u2019on fait debout','Un super-héros ou une super-héroïne','Quelque chose qui fait du bruit','Un pays où il fait froid','Un parfum de glace','Une chose qu\u2019on perd tout le temps','Un personnage de dessin animé','Un légume que personne ne réclame','Un muscle du corps','Un mot anglais qu\u2019on dit tous les jours','Quelque chose de jaune','Un instrument de musique','Un bruit d\u2019animal','Une ville française','Un objet plus lourd que toi','Une chose interdite en classe','Un jeu de cour de récré','Un fromage','Un mot de quatre lettres','Quelque chose qui pique','Une série ou un film que tout le monde connaît','Un truc qu\u2019on met sur des crêpes','Un vêtement qu\u2019on porte l\u2019hiver','Un moyen de transport','Une chanson de Noël','Une chose qu\u2019on fait en cachette','Un animal qui vole','Un mot qui contient « ou »','Un cadeau raté','Un bonbon','Une bonne raison de faire une pause','Une chose qui tient dans la poche'];
function ouvrePatate(){const b=pleinEcran('jp-patate'),noms=[E.moi.nom||'Moi',...amisActifs().slice(0,5).map(a=>amiP(a).nom)].map(n=>({n,b:0}));let tour=0,paquet=MOTS.slice().sort(()=>Math.random()-.5);
  const accueil=()=>{monte(b,'<h2>La patate chaude</h2><p class="regle">Le téléphone est la patate. Un thème s\u2019affiche : tu trouves un mot, tu passes la patate, sans répéter. Quand elle explose, tu la gardes et tu fais les pompes.</p><p class="f">Qui joue ?</p><div class="joueurs" id="ptJ"></div><form class="rangee colle" id="ptF"><input type="text" id="ptN" maxlength="14" placeholder="Un prénom" aria-label="Ajouter un prénom" autocomplete="off"><button class="btn craie petit">Ajouter</button></form><button type="button" class="btn soleil grand" id="ptGo">Chauffe la patate</button>');
    const l=()=>{$('ptJ').innerHTML=noms.map((p,i)=>'<button type="button" class="chip" data-i="'+i+'" aria-label="Retirer '+esc(p.n)+'">'+esc(p.n)+ic('croix')+'</button>').join('');$('ptJ').querySelectorAll('button').forEach(x=>x.onclick=()=>{noms.splice(+x.dataset.i,1);l()});$('ptGo').disabled=noms.length<2;$('ptF').hidden=noms.length>7};l();
    $('ptF').onsubmit=e=>{e.preventDefault();const n=texte($('ptN').value,14);if(n&&noms.length<8){noms.push({n,b:0});$('ptN').value='';l()}$('ptN').focus()};$('ptGo').onclick=manche};
  const manche=()=>{if(!paquet.length)paquet=MOTS.slice().sort(()=>Math.random()-.5);const mot=paquet.pop(),dur=11e3+Math.random()*27e3,t0=performance.now();tour++;b.className='jp-patate';let tac=0;monte(b,'<div class="chaude"><p class="f">'+(tour===1?esc(noms[Math.floor(Math.random()*noms.length)].n)+' commence':'Manche '+tour)+'</p><h2>'+esc(mot)+'</h2><div class="pat">'+persoSVG('patate','effort',0)+'</div><p class="regle">Dis-en un, et passe-la !</p></div>');const p=b.querySelector('.pat');
    const image=t=>{if(!JP)return;const x=(t-t0)/38e3,s=(t-t0)/1000;if(t-t0>=dur)return boum();if(!calme)p.style.transform='rotate('+Math.sin(s*(14+x*30))*(1.5+x*9)+'deg) scale('+(1+x*.22)+')';b.style.setProperty('--chaud',Math.min(1,x*1.25));if(t>tac){tac=t+Math.max(150,720-x*640);bip(tour%2?300:280,.04,.07);if(navigator.vibrate)navigator.vibrate(12)}JP.r=requestAnimationFrame(image)};JP.r=requestAnimationFrame(image)};
  const boum=()=>{bip(90,.7,.2);bip(61,.9,.2);if(navigator.vibrate)navigator.vibrate([120,60,220]);const n=Math.min(12,2+tour);b.className='jp-patate brule';monte(b,'<div class="boum"><h2>Boum !</h2><p class="regle">Qui l\u2019a dans les mains ?</p><div class="joueurs gros">'+noms.map((p,i)=>'<button type="button" class="btn craie" data-i="'+i+'">'+esc(p.n)+'</button>').join('')+'</div></div>');
    b.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{const p=noms[+x.dataset.i];p.b++;compteIci(b,p.n+', c\u2019est pour toi',n,bilanP,p.n===E.moi.nom)})};
  const bilanP=()=>{const l=noms.slice().sort((x,y)=>x.b-y.b);monte(b,'<h2>'+(l[0].b===dernierDe(l).b?'Personne n\u2019est épargné':'Les mains les plus froides : '+esc(l[0].n))+'</h2><ol class="brules">'+l.map(p=>'<li><b>'+esc(p.n)+'</b><span>'+(p.b?Array.from({length:Math.min(8,p.b)},()=>'<i></i>').join('')+'<span class="sr">'+pl(p.b,'patate')+'</span>':'rien')+'</span></li>').join('')+'</ol><button type="button" class="btn soleil grand" id="ptRe">Encore une</button><button type="button" class="lien" id="ptFin">On arrête là</button>');$('ptRe').onclick=manche;$('ptFin').onclick=quitteJeu};accueil()}

/* ---- le morpion : chaque case se paie en pompes ---- */
const PRIX=[2,1,2,1,3,1,2,1,2],LIGNES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const gagnant=c=>{const l=LIGNES.find(([a,b,d])=>c[a]&&c[a]===c[b]&&c[a]===c[d]);return l?c[l[0]]:c.every(Boolean)?'=':''};
/* le perso joue bien, mais pas toujours */
function coupPerso(c){const v=c.map((x,i)=>x?-1:i).filter(i=>i>=0),essai=m=>v.find(i=>{const d=c.slice();d[i]=m;return gagnant(d)===m});const g=essai('o');if(g!==undefined&&Math.random()<.85)return g;const p=essai('x');if(p!==undefined&&Math.random()<.72)return p;return Math.random()<.5&&v.includes(4)?4:hasard(v)}
function ouvreMorpion(deux=0){const b=pleinEcran('jp-morpion'),moi=E.moi.nom||'Moi',id=monPerso(),A=amiChoisi(),autre=deux?(A?amiP(A).nom:'L\u2019autre'):persoDe(id).nom;let c=Array(9).fill(''),tour='x',pay=0;
  const dessine=(mot)=>{monte(b,'<h2>'+esc(mot||(tour==='x'?(deux?'À '+moi+' de jouer':'Choisis ta case'):deux?'À '+autre+' de jouer':autre+' réfléchit…'))+'</h2><div class="grille">'+c.map((x,i)=>'<button type="button" data-i="'+i+'"'+(x||(!deux&&tour==='o')||mot?' disabled':'')+' aria-label="Case '+(i+1)+(x?', '+(x==='x'?moi:autre):', '+pl(PRIX[i],'pompe'))+'">'+(x?'<i class="'+x+'"></i>':'<span>'+PRIX[i]+'</span>')+'</button>').join('')+'</div><p class="regle">'+(mot?'':'Le chiffre, c\u2019est le nombre de pompes pour prendre la case.')+'</p>'+(mot?'<button type="button" class="btn soleil grand" id="moRe">Encore une</button><button type="button" class="lien" id="moFin">Retour à la cour</button>':''));
    if(mot){$('moRe').onclick=()=>{c=Array(9).fill('');tour='x';pay=0;dessine()};$('moFin').onclick=quitteJeu}
    b.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{const i=+x.dataset.i,q=tour;compteIci(b,q==='x'?moi:autre,PRIX[i],()=>joue(i,q),q==='x')})};
  const joue=(i,q)=>{if(!JP)return;c[i]=q;if(q==='x')pay+=PRIX[i];bip(q==='x'?520:390,.1,.06);const g=gagnant(c);if(g){if(g==='x'&&!deux){note('morpion',{p:id});sauve();diffuse()}return dessine(g==='='?'Match nul':g==='x'?(deux?moi+' gagne':'Tu gagnes, pour '+pl(pay,'pompe')):autre+' gagne')}tour=q==='x'?'o':'x';dessine();if(!deux&&tour==='o')JP.t=setTimeout(()=>joue(coupPerso(c),'o'),850)};dessine()}

/* ---- la cocotte en papier : un défi vérifiable par jour. Ne jamais changer l'ordre (les anciens défis y renvoient). ---- */
const fil1=(k,f=()=>1)=>E.moi.fil.some(e=>e.k===k&&jourISO(e.t)===auj()&&f(e));
const DEFIS=[{x:'rajoute trois pompes de rab',si:()=>cible()>0,ok:()=>cible()>0&&fait(E.moi)>=cible()+3},
  {x:'fais toutes tes pompes d\u2019un coup',si:()=>cible()>0&&!fait(E.moi),ok:()=>E.uneFois===auj()},
  {x:'finis avant 20 h',si:()=>cible()>0&&!fini(moiP())&&new Date().getHours()<18,ok:()=>fil1('fait',e=>new Date(e.t).getHours()<20)},
  {x:'touche le mur à 1, 2, 3, soleil',ok:()=>fil1('soleil')},{x:'fais l\u2019aller-retour à la marelle',ok:()=>fil1('marelle')},
  {x:'lance un cap à quelqu\u2019un de la bande',si:()=>amisActifs().length,ok:()=>fil1('cap')},{x:'tire la corde contre quelqu\u2019un',si:()=>amisActifs().length,ok:()=>fil1('duel')},
  {x:'filme-toi, la bande veut voir',si:()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),ok:()=>E.filme===auj()},{x:'bats ton perso au morpion',ok:()=>fil1('morpion')},{x:'fais des pompes en musique, devant la caméra',si:()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),ok:()=>E.enMusique===auj()}];
function verifieCocotte(){const c=E.moi.cocotte[auj()];if(!c||c.ok||!DEFIS[c.i]||!DEFIS[c.i].ok())return;c.ok=1;note('cocotte',{x:majuscule(DEFIS[c.i].x)});sauve();diffuse();const n=bonsPoints();setTimeout(()=>toast(n%10?'Un bon point de la cocotte ! Ça t\u2019en fait '+n+'.':'Dix bons points : tu gagnes la bille Galaxie.'),900)}
function ouvreCocotte(){const b=pleinEcran('jp-cocotte'),d=auj(),deja=E.moi.cocotte[d];const revele=(i,neuf)=>{monte(b,'<div class="revele"><h2>'+(neuf?'La cocotte a parlé':'Ton défi du jour')+'</h2><p class="defi">'+esc(majuscule(DEFIS[i].x))+'.</p><p class="regle">'+(E.moi.cocotte[d].ok?'C\u2019est fait. Bon point gagné !':'Réussi avant minuit, c\u2019est un bon point. Dix bons points, une bille Galaxie.')+'</p><button type="button" class="btn soleil grand" id="coOk">'+(E.moi.cocotte[d].ok?'Fermer':'J\u2019y vais')+'</button></div>');$('coOk').onclick=quitteJeu};
  if(deja)return revele(deja.i);
  const l=DEFIS.map((x,i)=>i).filter(i=>!DEFIS[i].si||DEFIS[i].si()),g=Math.abs(nbJ('2026-01-01',d)),nb=n=>l[(n*3+g)%l.length];monte(b,'<h2 id="coQ">Choisis une couleur</h2>'+cocotteSVG('button')+'<p class="regle" id="coD" role="status">Un défi par jour, celui que la cocotte décide.</p>');const c=b.querySelector('.coc');let ouvert=0,occupe=0;
  const bouge=(n,dit,f)=>{occupe=1;let i=0;const un=()=>{if(!JP)return;if(i>=n){occupe=0;return f()}ouvert++;c.classList.toggle('h',ouvert%2===1);c.classList.toggle('v',ouvert%2===0);$('coD').textContent=dit(i);bip(380+(i%2)*60,.06,.06);i++;JP.t=setTimeout(un,calme?220:330)};un()};
  /* selon le sens où elle s'arrête, on ne voit que quatre chiffres sur huit */
  const chiffres=q=>{const s=ouvert%2?[1,2,5,6]:[3,4,7,8];$('coQ').textContent=q;b.querySelectorAll('.nb-c').forEach((x,i)=>{x.type='button';x.textContent=s[i];x.classList.add('on')})};
  let reste=2;b.querySelectorAll('.volet').forEach(v=>v.onclick=()=>{if(occupe||reste<2)return;const n=v.dataset.c;reste=1;b.querySelectorAll('.volet').forEach(x=>x.disabled=true);bouge(n.length,i=>n.toUpperCase().slice(0,i+1).split('').join(' '),()=>chiffres('Choisis un chiffre'))});
  b.querySelectorAll('.nb-c').forEach(x=>x.onclick=()=>{if(occupe||!x.textContent)return;const n=+x.textContent;if(reste===1){reste=0;bouge(n,i=>Array.from({length:i+1},(_,k)=>k+1).join(', '),()=>chiffres('Encore un, et je te dis tout'))}else{const i=nb(n);E.moi.cocotte[d]={i,ok:0};for(const k of Object.keys(E.moi.cocotte).sort().slice(0,-370))delete E.moi.cocotte[k];sauve();bip(880,.2,.06);revele(i,1)}})}

/* ================= cap ou pas cap ? ================= */
const CAPS=['faire tes pompes avant 9 h demain','en faire 10 de plus que prévu','garder un livre sur le dos pendant toutes tes pompes','te filmer ce soir et nous le montrer','les faire en chantant une chanson de Noël','ne pas dire pouce de la semaine','finir avant moi demain','tenir 1, 2, 3, soleil sans un seul retour'];
function ouvreCap(id){$('capT').textContent=amiP(E.amis[id]).nom+', cap ou pas cap ?';$('capX').value='';idees($('capIdees'),CAPS.slice().sort(()=>Math.random()-.5).slice(0,4),$('capX'));$('capGo').onclick=()=>{const x=texte($('capX').value,80);if(!x){$('capX').focus();return}lanceCap(id,x);$('dCap').close();toast('C\u2019est lancé. '+nomDe(id)+(connecte(id)?' le voit tout de suite.':' le verra en ouvrant la cour.'))};$('dCap').showModal()}
$('capX').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('capGo').click()}});
function rendreCaps(){const l=tousCaps();$('capsBox').hidden=!l.length;const h=l.map(x=>{const n=esc(nomDe(x.id)),q='Cap de '+esc(x.x.replace(/^cap de /i,''))+' ?',r=x.rep;return '<li class="'+(x.recu?'recu':'')+'"><p><b>'+(x.recu?n+' à toi':'Toi à '+n)+'</b> '+q+'</p>'+(x.recu?(!r?'<div class="rangee"><button type="button" class="btn encre petit" data-k="'+x.k+'" data-id="'+esc(x.id)+'" data-r="1">Cap !</button><button type="button" class="btn craie petit" data-k="'+x.k+'" data-id="'+esc(x.id)+'" data-r="0">Pas cap</button></div>':!r.r?'<small>Pas cap. C\u2019est noté.</small>':r.f?tampH('fait'):'<div class="rangee"><button type="button" class="btn encre petit" data-k="'+x.k+'" data-id="'+esc(x.id)+'" data-r="2">C\u2019est fait</button></div>'):r&&r.f?tampH('fait'):'<small>'+(!r?'Pas encore de réponse':r.r?n+' est cap. On attend de voir.':n+' n\u2019est pas cap.')+'</small>')+'</li>'}).join('');
  if(pose($('caps'),h))$('caps').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const r=+b.dataset.r;if(r===2){capFait(b.dataset.k,b.dataset.id);MA.joie()}else repondCap(b.dataset.k,b.dataset.id,r);bip(r?880:300,.12,.06)})}

/* ================= la visite : la mascotte se pose sur chaque chose et l'explique ================= */
const VI={on:0,i:0,avant:null};
const VISITE=[['accueil','#bocal','Une pompe, une bille','Toute la bande remplit le même bocal. Il doit être plein dimanche soir, et lundi on le vide.'],
  ['accueil','#goCam','Filme-toi, je compte','Pose ton téléphone par terre, à 2 mètres, de profil. Pas de caméra ? Compte au doigt, juste en dessous.'],
  ['accueil','#marelle','Ta semaine','Une pompe le premier jour, une de plus chaque jour. Et si vraiment tu ne peux pas : Pouce ! Une fois par semaine.'],
  ['accueil','#goRelier','Fais venir les autres','Un code à six chiffres, une seule fois. Après, vous voyez les billes tomber en direct.'],
  ['jeux','nav [data-v=jeux]','Les jeux','Tir à la corde, 1, 2, 3, soleil, patate chaude… Les pompes y comptent aussi.'],
  ['accueil','#goCam','Et moi, je me balade','Attrape-moi, secoue-moi, lance-moi. Doucement, quand même. Allez, on commence ?']];
const HORS=()=>[document.querySelector('main'),document.querySelector('nav'),document.querySelector('header')];
function ouvreGuide(){if(VI.on)return;VI.on=1;VI.i=0;VI.avant=document.activeElement;document.body.classList.add('visite');HORS().forEach(x=>x.inert=true);$('coBulle').classList.remove('on');dessineCompagnon();$('compagnon').hidden=false;if(E.sansCompagnon)MA.habille('braise');$('visite').hidden=false;montreEtape()}
function montreEtape(){const [v,q,t,x]=VISITE[VI.i];if(!$('v-'+v).classList.contains('on'))vaVers(v);$('gTitre').textContent=t;$('gTxt').textContent=x;
  $('gPoints').innerHTML=VISITE.map((_,i)=>'<i class="'+(i<=VI.i?'on':'')+'"></i>').join('');$('gPoints').setAttribute('aria-label','Étape '+(VI.i+1)+' sur '+VISITE.length);
  const fin=VI.i===VISITE.length-1;$('gSuiv').textContent=fin?'On y va !':'Suivant';$('gPasser').hidden=fin;$('gPrec').hidden=VI.i===0;
  const el=document.querySelector(q),p=$('vPan');VI.el=el;VI.fixe=!!el.closest('nav');if(!VI.fixe){const r=el.getBoundingClientRect();scrollTo({top:Math.max(0,scrollY+r.top-120),behavior:'instant'})}
  VI.recale=performance.now()+700;cadreVisite();MA.guide(el);MA.parle(Math.min(4200,x.length*38));if(!calme){p.classList.remove('entre');void p.offsetWidth;p.classList.add('entre')}p.focus({preventScroll:true})}
function cadreVisite(){if(!VI.on)return;clearTimeout(VI.t);const r0=VI.el.getBoundingClientRect(),dh=VI.el.id==='bocal'?r0.height*.09:0,r={left:r0.left,width:r0.width,top:r0.top+dh,height:r0.height-dh},t=$('vTrou'),p=$('vPan'),h=p.offsetHeight;
  if(performance.now()<VI.recale&&!VI.fixe){const d=r.top-120;if((scrollY>0||d>0)&&Math.abs(d)>6)scrollBy({top:d,behavior:'instant'})}
  const max=VI.fixe?r.height:Math.min(r.height,Math.max(120,innerHeight-h-r.top-34)),m=VI.fixe?2:8;t.style.width=r.width+2*m+'px';t.style.height=max+2*m+'px';t.style.transform='translate('+(r.left-m)+'px,'+(r.top-m)+'px)';
  const dessous=r.top+max+20+h<innerHeight-8;p.style.top=(dessous?Math.max(r.top+max+20,innerHeight-h-Math.max(16,innerHeight*.1)):Math.max(12,r.top-h-120))+'px';VI.t=setTimeout(cadreVisite,120)}
function fermeGuide(){if(!VI.on)return;VI.on=0;clearTimeout(VI.t);$('visite').hidden=true;document.body.classList.remove('visite');HORS().forEach(x=>x.inert=false);MA.guide(null);if(!$('v-accueil').classList.contains('on'))vaVers('accueil');scrollTo({top:0,behavior:'instant'});
  if(!E.guideVu){E.guideVu=Date.now();ecrit()}compagnonReprend();VI.avant&&VI.avant.isConnected&&VI.avant.offsetParent&&VI.avant.focus({preventScroll:true});setTimeout(()=>parle('Allez '+(E.moi.nom||'toi')+', la cour est à nous !'),600);montreNouveau()}
$('gSuiv').onclick=()=>{if(VI.i<VISITE.length-1){VI.i++;montreEtape()}else fermeGuide()};
$('gPrec').onclick=()=>{if(VI.i>0){VI.i--;montreEtape()}};
$('gPasser').onclick=fermeGuide;
$('visite').addEventListener('keydown',e=>{if(e.key==='Escape')fermeGuide();else if(e.key==='Tab'){const l=[...$('vPan').querySelectorAll('button:not([hidden])')],i=l.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();l[l.length-1].focus()}else if(!e.shiftKey&&i===l.length-1){e.preventDefault();l[0].focus()}}});
$('goGuide').onclick=ouvreGuide;

/* ================= démarrage ================= */
const Q=new URLSearchParams(location.search),lien=(Q.get('code')||'').replace(/\D/g,'').slice(0,6);
if(lien){Q.delete('code');history.replaceState(null,'',location.pathname+(Q.toString()?'?'+Q:''))}
/* en décembre (et le 1er), on peut partir avec tout le monde le 1er janvier ; sinon, lundi prochain */
const departPlusTard=(()=>{const d=new Date(auj()+'T12:00'),y=d.getFullYear();if(d.getMonth()>=10)return ['Le 1er janvier '+(y+1),(y+1)+'-01-01'];if(auj().endsWith('-01-01'))return null;const l=lundi(-1);return ['Lundi '+l.getDate()+' '+l.toLocaleDateString('fr-FR',{month:'long'}),jourISO(l)]})();
$('bJanL').hidden=!departPlusTard;if(departPlusTard)$('bJanL').lastElementChild.textContent=departPlusTard[0];
if(!E.moi.nom){$('bDebut').value=E.debut;sac($('bBille'),E.moi.bille,id=>{E.moi.bille=id});$('dBienvenue').showModal();if(E.restaure)ouvreRecup()}
$('bGo').onclick=()=>{const n=texte($('bNom').value,20);if(!n){$('bNom').focus();return}E.moi.nom=n;E.debut=$('bJan').checked&&departPlusTard?departPlusTard[1]:auj();E.neuf=1;
  sauve();protege();remplirReglages();$('dBienvenue').close();rendre();diffuse();if(!E.guideVu)ouvreGuide();else compagnonReprend();if(lien)ouvreRelier(lien)};
/* prépare les onglets cachés pendant un temps mort : le premier passage dessus ne fait plus d'à-coup */
function prechauffe(){const l=[['jeux',rendreJeux],['progres',rendreProgres],['persos',rendrePersos]];const un=()=>{const x=l.shift();if(!x||!E.moi.nom)return;const v=$('v-'+x[0]);if(!v.classList.contains('on')){x[1]();v.classList.add('chauffe');void v.offsetHeight;requestAnimationFrame(()=>v.classList.remove('chauffe'))}setTimeout(()=>inactif(un,{timeout:3000}),160)};setTimeout(()=>inactif(un,{timeout:3000}),1500)}
function reveilCour(){CIEL.applique();rendreDecor();rendre();verifieCocotte()}
remplirReglages();sauve();rendreDecor();rendre();etatPill();enLigne();etatStockage();dessineCompagnon();prechauffe();if(E.moi.nom&&!document.querySelector('dialog[open]'))MA.vit();
document.fonts&&document.fonts.ready.then(()=>{$('goBande').dataset.k='';ajusteBande()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){reveilCour();enLigne();appelle();rappelOuverture();setTimeout(bilanLundi,900)}});
let largeur=innerWidth;addEventListener('resize',()=>{if(innerWidth===largeur)return;largeur=innerWidth;$('goBande').dataset.k='';rendreDecor();if(BO.b){BO.b.taille();BO.b.dessine()}rendre()});
setInterval(()=>{if(!document.hidden&&!$('seance').classList.contains('on'))reveilCour()},60000);
setTimeout(rappelOuverture,1500);setTimeout(bilanLundi,1800);
/* ceux qui jouaient déjà : une seule bulle pour montrer la nouveauté */
if(E.moi.nom&&!E.neuf){E.neuf=1;ecrit();setTimeout(()=>bulle('On a tout repeint ! Choisis ta bille dans l\u2019album.'),2600)}
if(lien&&E.moi.nom)ouvreRelier(lien);
