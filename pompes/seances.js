'use strict';
/* Les séances de sport : celle qu'on propose, celle qu'on a déjà, le rendez-vous annoncé à la bande et la promesse de la semaine.
   Une minute de sport = une bille. Exercices au poids du corps, une consigne courte, et toujours une version plus facile.
   La silhouette de gestes.js montre chaque mouvement au rythme à suivre ; le perso, à côté, encourage. */
const SPORT = (() => {
  /* [id, nom, zone, geste de la créature, répétitions visées en 40 s (0 = on tient), comment faire, plus facile] */
  const L = [
    ['pompes', 'Pompes', 'bras', 'pompes', 12, 'Mains sous les épaules, corps bien droit. Descends bras pliés, remonte bras tendus.', 'Pose les genoux, ou mets les mains sur une table solide.'],
    ['serrees', 'Pompes serrées', 'bras', 'pompes', 8, 'Mains sous la poitrine, coudes près du corps.', 'Pose les genoux.'],
    ['dips', 'Dips sur une chaise', 'bras', 'squat', 10, 'Chaise calée contre un mur, mains au bord, fesses devant. Plie les coudes vers l’arrière, puis remonte.', 'Garde les genoux pliés et les pieds près de la chaise.'],
    ['pic', 'Pompes en V', 'bras', 'pompes', 8, 'Fesses en l’air, le corps fait un V à l’envers. Approche la tête du sol, puis repousse.', 'Descends moins bas.'],
    ['epaules', 'Touche tes épaules', 'bras', 'grimpeur', 20, 'En planche, bras tendus : une main touche l’épaule d’en face, puis l’autre. Le bassin ne bouge pas.', 'Écarte les pieds, ou pose les genoux.'],
    ['nageur', 'Le nageur', 'bras', 'grimpeur', 0, 'À plat ventre, décolle un peu les bras et les jambes, et bats comme si tu nageais.', 'Les bras d’abord, les jambes ensuite.'],
    ['boxe', 'Boxe dans le vide', 'bras', 'boxe', 0, 'Les poings devant le visage, enchaîne les directs. Ventre rentré, genoux souples.', 'Plus lentement, sans sautiller.'],
    ['squats', 'Squats', 'jambes', 'squat', 15, 'Pieds à la largeur des épaules. Descends comme pour t’asseoir, dos droit, talons au sol.', 'Assieds-toi sur une vraie chaise, et relève-toi.'],
    ['fentes', 'Fentes', 'jambes', 'fente', 12, 'Un grand pas devant, plie les deux genoux, repousse le sol, change de jambe. Buste droit.', 'Tiens-toi à un mur.'],
    ['chaise', 'La chaise', 'jambes', 'chaise', 0, 'Dos contre le mur, cuisses à l’horizontale, comme sur une chaise invisible.', 'Descends moins bas.'],
    ['pont', 'Le pont', 'jambes', 'dos', 15, 'Sur le dos, pieds à plat. Monte les hanches, serre les fesses, redescends doucement.', 'Monte moins haut.'],
    ['mollets', 'Sur la pointe des pieds', 'jambes', 'mollets', 20, 'Monte sur la pointe des pieds, tiens une seconde, redescends doucement.', 'Tiens-toi à un mur.'],
    ['sautes', 'Squats sautés', 'jambes', 'saute', 10, 'Descends en squat, saute, et amortis en pliant les genoux.', 'Sans sauter : finis sur la pointe des pieds.'],
    ['marche', 'Monter la marche', 'jambes', 'marche', 16, 'Monte sur une marche solide, redescends, et change de pied.', 'Prends une marche plus basse.'],
    ['planche', 'La planche', 'abdos', 'planche', 0, 'Sur les avant-bras, corps droit, ventre rentré. Ne creuse pas le dos.', 'Pose les genoux.'],
    ['cote', 'La planche de côté', 'abdos', 'planche', 0, 'Sur un avant-bras, hanches décollées. Change de côté à la moitié.', 'Pose le genou du dessous.'],
    ['crunch', 'Relevés de buste', 'abdos', 'dos', 15, 'Sur le dos, genoux pliés. Décolle les épaules en soufflant, sans tirer sur la nuque.', 'Monte moins haut.'],
    ['scarabee', 'Le scarabée', 'abdos', 'dos', 12, 'Sur le dos, bras en l’air, genoux pliés. Tends un bras et la jambe opposée, sans décoller le bas du dos.', 'Seulement les jambes.'],
    ['opposes', 'Bras et jambe opposés', 'abdos', 'planche', 12, 'À quatre pattes, tends un bras devant et la jambe opposée derrière. Tiens, puis change.', 'Seulement la jambe.'],
    ['jambes', 'Relevés de jambes', 'abdos', 'dos', 10, 'Sur le dos, mains sous les fesses. Monte les jambes, redescends lentement.', 'Une jambe à la fois.'],
    ['ascenseur', 'L’ascenseur', 'abdos', 'pompes', 8, 'De la planche sur les avant-bras, monte sur les mains, un bras après l’autre, et redescends.', 'Pose les genoux.'],
    ['jacks', 'Jumping-jacks', 'cardio', 'jacks', 25, 'Saute en écartant les bras et les jambes, puis reviens.', 'Un pas de côté à la place du saut.'],
    ['genoux', 'Montées de genoux', 'cardio', 'course', 0, 'Cours sur place, les genoux à la hauteur des hanches.', 'En marchant.'],
    ['grimpeur', 'Le grimpeur', 'cardio', 'grimpeur', 0, 'En planche, bras tendus : ramène un genou, puis l’autre, de plus en plus vite.', 'Lentement, ou les mains sur une chaise calée.'],
    ['burpees', 'Burpees', 'cardio', 'burpee', 7, 'Accroupi, mains au sol, pieds en arrière. Tu reviens, et tu sautes.', 'Sans le saut.'],
    ['corde', 'Corde à sauter invisible', 'cardio', 'sautille', 0, 'Petits sauts sur la pointe des pieds, les poignets qui tournent.', 'Un pied après l’autre.'],
    ['chasses', 'Pas chassés', 'cardio', 'chasses', 0, 'Genoux pliés, trois pas d’un côté, trois pas de l’autre.', 'Sans sauter.'],
    ['talons', 'Talons-fesses', 'cardio', 'course', 0, 'Cours sur place, les talons vers les fesses.', 'En marchant.'],
    ['danse', 'Danse comme tu veux', 'cardio', 'danse', 0, 'Une musique, et tu ne t’arrêtes pas. Personne ne met de note.', 'Bouge juste les épaules.'],
    ['chat', 'Le chat', 'souplesse', 'planche', 0, 'À quatre pattes, arrondis le dos en soufflant, creuse-le en inspirant. Doucement.', 'Plus petit, plus lent.'],
    ['boule', 'La boule', 'souplesse', 'assis', 0, 'À genoux, fesses sur les talons, bras loin devant, front vers le sol. Respire.', 'Écarte les genoux.'],
    ['cuisse', 'Devant des cuisses', 'souplesse', 'etire', 0, 'Debout, attrape ta cheville derrière toi, les genoux côte à côte. Change à la moitié.', 'Tiens-toi à un mur.'],
    ['arriere', 'Derrière des cuisses', 'souplesse', 'assis', 0, 'Assis, jambes tendues, penche-toi vers tes pieds, le dos long. Sans forcer.', 'Plie un peu les genoux.'],
    ['basse', 'La fente basse', 'souplesse', 'fente', 0, 'Un genou au sol, l’autre pied devant. Avance le bassin. Change à la moitié.', 'Mets un coussin sous le genou.'],
    ['bras', 'Les épaules', 'souplesse', 'etire', 0, 'Ramène un bras tendu contre ta poitrine avec l’autre bras. Change à la moitié.', 'Moins fort.'],
    ['papillon', 'Le papillon', 'souplesse', 'assis', 0, 'Assis, plantes de pieds collées, dos droit. Laisse descendre les genoux.', 'Assieds-toi sur un coussin.'],
    ['torsion', 'La torsion', 'souplesse', 'dos', 0, 'Sur le dos, laisse tomber les genoux d’un côté et regarde de l’autre. Change à la moitié.', 'Un coussin sous les genoux.'],
    ['mur', 'Les mollets', 'souplesse', 'etire', 0, 'Mains au mur, une jambe tendue derrière, talon au sol. Change à la moitié.', 'Rapproche-toi du mur.'],
    ['cercles', 'Grands cercles de bras', 'chauffe', 'moulin', 0, 'De petits cercles, puis des grands. Dans un sens, puis dans l’autre.', ''],
    ['place', 'Marche sur place', 'chauffe', 'marche', 0, 'Monte les genoux, balance les bras.', ''],
    ['hanches', 'Cercles de hanches', 'chauffe', 'danse', 0, 'Mains sur les hanches, dessine de grands ronds.', ''],
    ['demi', 'Demi-squats', 'chauffe', 'squat', 0, 'Descends à moitié, doucement, pour réveiller les genoux.', ''],
    ['flexions', 'Petits sauts', 'chauffe', 'sautille', 0, 'Sur place, tout en souplesse.', '']
  ].map(([id, n, z, g, r, c, f]) => ({ id, n, z, g, r, c, f }));
  const EXO = Object.fromEntries(L.map(x => [x.id, x]));
  const ZONES = [['tout', 'Tout le corps', 'Un peu de tout'], ['bras', 'Les bras', 'Bras, épaules, dos'], ['jambes', 'Les jambes', 'Cuisses, fesses, mollets'], ['abdos', 'Les abdos', 'Ventre et dos'], ['cardio', 'Le souffle', 'Ça transpire'], ['souplesse', 'La souplesse', 'On s’étire']];
  /* à chaque zone son coach : [humeur, couleur]. La tienne garde la première porte */
  const COACHS = { bras: ['', 1], jambes: ['joie', 2], abdos: ['effort', 3], cardio: ['joie', 1], souplesse: ['compte', 3] };
  const nomZone = z => (ZONES.find(x => x[0] === z) || ZONES[0])[1], NIV = [['Tranquille', 30, 30, .7], ['Normal', 40, 20, 1], ['Costaud', 45, 15, 1.35]];
  const melange = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[l[i], l[j]] = [l[j], l[i]] } return l };
  const de1 = z => melange(L.filter(x => x.z === z));

  /* ---- fabriquer une séance : échauffement, tours, retour au calme. Une case = une minute (effort + repos). ---- */
  let choix = { z: 'tout', min: 20, niv: 1 };
  /* « C'était comment ? » après chaque séance : on ajoute ou on enlève des répétitions, puis on change de difficulté */
  const dose = () => Math.max(-2, Math.min(2, objet(E.sport).dose | 0)), vise = (x, niv) => x.r ? Math.max(3, Math.round(x.r * NIV[niv][3] * (1 + dose() * .12))) : 0;
  function fabrique({ z, min, niv }) {
    const calmeN = min < 15 ? 1 : 2, chauffe = z === 'souplesse' ? 1 : min < 15 ? 1 : min < 25 ? 3 : 4, reste = min - chauffe - calmeN;
    let exos, tours;
    if (z === 'souplesse') { exos = de1('souplesse').slice(0, 9); tours = 1; const n = min - chauffe; while (exos.length < n) exos = exos.concat(exos); exos = exos.slice(0, n) }
    else { tours = min < 15 ? 2 : min < 25 ? 3 : 4; const n = Math.round(reste / tours);
      if (z === 'tout') { const p = { bras: de1('bras'), jambes: de1('jambes'), abdos: de1('abdos'), cardio: de1('cardio') }; exos = []; for (const k of ['jambes', 'bras', 'abdos', 'cardio', 'jambes', 'bras', 'abdos'].slice(0, n)) exos.push(p[k].pop()) }
      else { exos = de1(z).slice(0, n); if (z === 'cardio' && niv < 1) exos = exos.filter(x => x.id !== 'burpees').concat(EXO.boxe).slice(0, n) } }
    const c = z === 'souplesse' ? [EXO.place] : melange(L.filter(x => x.z === 'chauffe')).slice(0, chauffe), fin = z === 'souplesse' ? [] : de1('souplesse').filter(x => z === 'bras' ? ['bras', 'chat', 'boule', 'torsion'].includes(x.id) : z === 'jambes' ? ['cuisse', 'arriere', 'basse', 'papillon', 'mur'].includes(x.id) : 1).slice(0, calmeN);
    return { z, min, niv, chauffe: c, exos, tours, calme: fin, n: z === 'tout' ? 'Tout le corps' : nomZone(z) };
  }
  /* la suite des cases : {x exercice, d secondes d'effort, r répétitions visées, p repos, t titre du moment} */
  function pas(s) { const [, eff, rep] = NIV[s.niv], l = [];
    for (const x of s.chauffe) l.push({ x, d: 50, p: 10, t: 'On se réveille' });
    for (let i = 0; i < s.tours; i++) s.exos.forEach((x, j) => l.push(s.z === 'souplesse' ? { x, d: 50, p: 10, t: 'On s’étire' } : { x, d: eff, p: rep, r: vise(x, s.niv), t: s.tours > 1 ? 'Tour ' + (i + 1) + ' sur ' + s.tours : 'On y est' }));
    for (const x of s.calme) l.push({ x, d: 50, p: 10, t: 'On redescend' });
    if (l.length) l[l.length - 1].p = 0; return l }

  /* ---- la créature fait la séance avec toi : le même dessin que la mascotte, en grand, avec un geste par exercice ---- */
  const cos = Math.cos, sin = Math.sin, va = (v, a, b) => Math.max(a, Math.min(b, v)), vague = (t, v) => .5 - .5 * cos(t * v);
  const GESTES = {
    repos(c, T, m) { const b = sin(T * 2.4); c.cy += b * .9; c.sy = 1 + b * .02; c.yaw = 20 + sin(T * .8) * 14; m.mains(1.22, .52 + b * .05, .2); return '' },
    souffle(c, T, m) { const b = vague(T, 1.9); c.sy = .97 + b * .08; c.sx = 1.03 - b * .04; c.cy += 2 - b * 3; c.yaw = 14; m.mains(1.15, .4 + b * .3, .3); return b > .6 ? 'joie' : '' },
    squat(c, T, m) { const k = vague(T, 3.1); c.yaw = 26; c.cy += k * 15; c.sy = 1 - k * .1; c.sx = 1 + k * .08; c.pit = k * 9; m.mains(.85, .8 + k * .5, .5 + k * .7); m.pieds(.5, .24, .1); return k > .5 ? 'effort' : '' },
    chaise(c, T, m) { c.yaw = 26; c.cy += 13 + sin(T * 34) * .35; c.sy = .92; c.sx = 1.06; m.mains(.9, .95, 1); m.pieds(.5, .24, .5); return 'effort' },
    fente(c, T, m) { const a = T * 1.75, g = Math.floor(a / Math.PI) % 2, k = Math.abs(sin(a)); c.yaw = 40; c.cy += k * 11; c.sy = 1 - k * .06; m.met(g ? 'fr' : 'fl', g ? .4 : -.4, .25 + k * (1 - k) * .9, k * 1.1); m.met(g ? 'fl' : 'fr', g ? -.4 : .4, .24, -k * .9); m.mains(1.1, .7, .2); return k > .7 ? 'effort' : '' },
    mollets(c, T, m) { const k = va(vague(T, 2.6) * 1.5, 0, 1); c.yaw = 22; c.cy -= k * 8; c.sy = 1 + k * .05; m.mains(1.1, .7 + k * .5, .3); return k > .8 ? 'joie' : '' },
    saute(c, T, m) { const p = (T * .72) % 1, bas = p < .42 ? sin(p / .42 * Math.PI / 2) : p < .52 ? 1 - (p - .42) / .1 : 0, u = p > .5 ? sin((p - .5) / .5 * Math.PI) : 0; c.yaw = 24; c.cy += bas * 15; c.h = u * 30; c.sy = 1 - bas * .12 + u * .1; c.sx = 1 + bas * .09 - u * .05; m.mains(1, .6 + u * 1.5, bas * .6); m.pieds(.46, .24 - u * .1, .1); return u > .2 ? 'joie' : 'effort' },
    sautille(c, T, m) { const u = Math.abs(sin(T * 7)); c.yaw = 20; c.h = u * 12; c.sy = 1 + (u - .4) * .09; m.met('hl', -1.25 + sin(T * 14) * .08, .75 + cos(T * 14) * .1, .2); m.met('hr', 1.25 - sin(T * 14) * .08, .75 + cos(T * 14) * .1, .2); return 'joie' },
    jacks(c, T, m) { const k = vague(T, 9), o = Math.abs(sin(T * 4.5)); c.yaw = 8; c.h = o * 9; m.mains(1.25 - k * .35, .5 + k * 1.75, .1); m.pieds(.32 + k * .38, .27, .05); return 'joie' },
    boxe(c, T, m) { const a = T * 9, g = Math.max(0, sin(a)), d = Math.max(0, -sin(a)); c.yaw = 34 + (g - d) * 16; c.cy -= Math.abs(cos(a)) * 3; m.met('hl', -.7, 1.05, .8 + g * .9); m.met('hr', .7, 1.05, .8 + d * .9); m.met('fl', -.45, .27, .3); m.met('fr', .45, .27, -.2); return 'effort' },
    course(c, T, m) { const a = sin(T * 13), k = cos(T * 13); c.yaw = 44; c.pit = 8; m.met('fl', -.38, .3 + Math.max(0, k) * .75, a * .5); m.met('fr', .38, .3 + Math.max(0, -k) * .75, -a * .5); m.met('hl', -.98, .95 + a * .1, -a * .7); m.met('hr', .98, .95 - a * .1, a * .7); c.h = Math.abs(k) * 5; c.r = a * 3; return 'joie' },
    marche(c, T, m) { const a = sin(T * 6.4), k = cos(T * 6.4); c.yaw = 40; m.met('fl', -.4, .27 + Math.max(0, k) * .55, a * .4); m.met('fr', .4, .27 + Math.max(0, -k) * .55, -a * .4); m.met('hl', -1.02, .8 + Math.abs(a) * .12, -a * .62); m.met('hr', 1.02, .8 + Math.abs(a) * .12, a * .62); c.cy -= Math.abs(k) * 3; c.r = a * 4; return '' },
    chasses(c, T, m) { const p = T * .55 % 2, s = p < 1 ? 1 : -1, x = p < 1 ? p : 2 - p, o = Math.abs(sin(T * 10)); c.yaw = s * 34; c.dx = (x - .5) * 46; c.h = o * 8; c.cy += 4; m.mains(1.1, .85, .5); m.pieds(.32 + o * .34, .25, .1); return 'joie' },
    danse(c, T, m) { const a = T * 6, b = sin(a), o = Math.abs(cos(a)); c.yaw = b * 34; c.cy -= o * 6; c.cx += b * 4; c.r = b * 9; c.sy = 1 + (o - .5) * .1; m.met('hl', -1.1, b > 0 ? 2 : .7, .35); m.met('hr', 1.1, b > 0 ? .7 : 2, .35); m.met('fl', -.45, .27 + Math.max(0, b) * .35, .1); m.met('fr', .45, .27 + Math.max(0, -b) * .35, .1); return 'joie' },
    moulin(c, T, m) { const a = T * 4.4; c.yaw = 12; m.met('hl', -1.1 + cos(a) * .3, 1.35 + sin(a) * .85, .2); m.met('hr', 1.1 - cos(a) * .3, 1.35 + sin(a) * .85, .2); c.cy -= Math.max(0, sin(a)) * 2; return '' },
    etire(c, T, m) { const b = sin(T * .9); c.yaw = 10 + b * 14; c.r = b * 11; c.sy = 1.05; m.mains(.8, 2.15, .2); return 'joie' },
    assis(c, T, m) { const b = vague(T, 1.5); c.cy += 17; c.yaw = 30; c.pit = b * 20; m.met('fl', -.56, .14, 1.25); m.met('fr', .56, .14, 1.25); m.mains(.8, .4 + b * .3, .6 + b * .8); return b > .7 ? 'dodo' : '' },
    pompes(c, T, m) { const k = vague(T, 3.6); return m.sol(k, 0) },
    planche(c, T, m) { return m.sol(.12 + sin(T * 21) * .02, 0) },
    grimpeur(c, T, m) { return m.sol(.1, sin(T * 9)) },
    dos(c, T, m) { const k = vague(T, 2.4); c.yaw = 26; c.r = -66 + k * 13; c.cx = 58; c.cy = 82 - k * 2; m.brut('fl', 92 - k * 5, 84 - k * 8); m.brut('fr', 100 - k * 5, 90 - k * 8); m.brut('hl', 52 + k * 10, 58); m.brut('hr', 66 + k * 10, 56); return k > .4 ? 'effort' : '' },
    burpee(c, T, m) { const p = (T * .38) % 1; if (p < .22) { const k = p / .22; c.cy += k * 16; c.sy = 1 - k * .12; m.mains(.9, .7 - k * .4, .7); return 'effort' } if (p < .62) return m.sol(p < .3 || p > .54 ? .1 : vague(p - .3, 26), 0); const u = sin(va((p - .66) / .3, 0, 1) * Math.PI); c.h = u * 30; c.yaw = 20; m.mains(1, .6 + u * 1.5, .1); return 'joie' }
  };
  /* une créature dessinée assise ne peut pas montrer les gestes : elle encourage, et la consigne écrite explique le mouvement */
  function entraineur(cv) {
    if (calme) return null; const cote = cv.clientWidth || 260; cv.width = cv.height = Math.round(cote * Math.min(devicePixelRatio || 1, 2) * (FAIBLE ? .7 : 1)); const at = PANTIN.atelier(cv); if (!at) return null;
    const id = monPerso(), assise = PANTIN.assis(id) || PANTIN.pattes(id), seule = (window.PEINTS[id + '-1'] || {}).debout, f = formeVue(id), nom = id + '-' + f, R = PANTIN.REPOS, P = Object.assign({}, R, { h: 0, dx: 0 }); let geste = 'repos', t0 = performance.now(), av = t0, raf = 0, pret = false, cil = 2, un = 0, auSol = false;
    /* assise : elle rebondit en rythme pendant l'effort, lève le bambou de temps en temps, et croque pendant la pause */
    let croque = 0; const encourage = (c, T, m) => { const calme = geste === 'souffle' || geste === 'repos', p = T % 9, hop = p > 6.6 && p < 8.2; croque += ((calme && p > 2 && p < 6 ? 1 : 0) - croque) * .1; if (calme) { c.cy += sin(T * 2.2) * .8; return croque > .5 ? 'mange' : '' }
      const b = Math.abs(sin(T * 4.2)); c.cy -= b * 3; c.sy = 1 + (b - .5) * .07; c.sx = 1 - (b - .5) * .05; c.r = sin(T * 4.2) * 3; if (hop) { c.h = Math.abs(sin((p - 6.6) * 3.93)) * 12; m.met('hr', 1, 1.9, .1); return 'joie' } return p < 3.2 ? 'effort' : p < 5 ? '' : 'joie' };
    at.prepare(nom, i => { pret = at.peau(i); at.colore(teintDe(id, couleur())); cv.classList.add('pret') });
    const image = t => { raf = requestAnimationFrame(image); if (!pret || document.hidden || (FAIBLE && ++un % 2)) return; const dt = va((t - av) / 1000, .001, .05); av = t; const T = (t - t0) / 1000, c = Object.assign({}, R, { h: 0, dx: 0 }); auSol = false;
      const l = P.yaw * Math.PI / 180, cl = cos(l), sl = sin(l), brut = (n, x, y) => { c[n + 'x'] = x; c[n + 'y'] = y }, met = (n, i, j, k) => { if (n[0] === 'h') j += .32; brut(n, 50 + (i * cl + k * sl) * 30, 104 - j * 30) };
      const m = { met, brut, mains: (i, j, k) => { met('hl', -i, j, k); met('hr', i, j, k) }, pieds: (i, j, k) => { met('fl', -i, j, k); met('fr', i, j, k) },
        sol: (k, g) => { auSol = true; c.yaw = 46; c.r = 52 + k * 9; c.cx = 44; c.cy = 79 + k * 8; c.sx = .86; brut('fl', 2 + Math.max(0, g) * 22, 97 - Math.max(0, g) * 8); brut('fr', 20 + Math.max(0, -g) * 22, 97 - Math.max(0, -g) * 8); return k > .25 || g ? 'effort' : '' } };
      m.mains(1.22, .52, .2); m.pieds(.4, .24, .1); const h = assise ? encourage(c, T, m) : GESTES[geste](c, T, m), q = 1 - Math.exp(-dt * 19); for (const k in c) P[k] += (c[k] - P[k]) * (k === 'yaw' ? 1 - Math.exp(-dt * 12) : q);
      cil -= dt; if (cil < -.12) cil = 1.6 + Math.random() * 3; at.dessine(P, h, cil < 0 ? .1 : 1, [-45 - P.dx, -76 + P.h, 190], { sol: auSol, pose: !auSol && P.h < 2, mange: assise ? croque : 0, h: P.h, T, etat: !assise || seule ? '' : P.h > 1 ? 'joie' : geste === 'souffle' || geste === 'repos' ? 'repos' : 'pompes' }) };
    raf = requestAnimationFrame(image);
    return { fait(g) { if (GESTES[g] && g !== geste) { geste = g; t0 = performance.now() } }, stop() { cancelAnimationFrame(raf); const x = at.gl.getExtension('WEBGL_lose_context'); x && x.loseContext() } };
  }

  /* ---- une petite image du mouvement, au moment où on le reconnaît le mieux ---- */
  const VIGN = { pompes: 1.6, serrees: 2, dips: 1.1, pic: 0, boxe: .15, squats: 1.25, fentes: .95, pont: 1, mollets: .7, sautes: .35, marche: .4, crunch: .95, scarabee: 1, opposes: .9, jambes: .8, ascenseur: .55, jacks: .4, genoux: 0, burpees: 1.1, chat: 0, arriere: 2.3, papillon: 0, torsion: 0, cercles: 0, place: 0, demi: 1.05, flexions: .1 };
  function vignettes(box) { box.querySelectorAll('canvas[data-g]').forEach(c => { c.width = c.height = 128; GESTE.dessine(c, c.dataset.g, VIGN[c.dataset.g] || 0, { marge: .05 }) }) }
  const vign = id => '<canvas class="vign" data-g="' + id + '" aria-hidden="true"></canvas>';
  /* ce qu'il faut avoir sous la main */
  const BESOIN = { dips: 'une chaise solide', chaise: 'un mur', marche: 'une marche', cuisse: 'un mur', mur: 'un mur' };
  function besoin(s) { const l = [...new Set([...s.chauffe, ...s.exos, ...s.calme].map(x => BESOIN[x.id]).filter(Boolean))]; return l.length ? 'Il te faut ' + liste(l) + '.' : 'Rien à préparer : juste un peu de place.' }

  /* ---- la séance qu'on propose, écrite au tableau ---- */
  let S1 = null;
  function peintPropose() {
    const s = S1, t = $('prTab'), [, eff, rep] = NIV[s.niv]; $('prT').textContent = s.z === 'tout' ? 'Tout le corps' : nomZone(s.z);
    $('prX').textContent = (s.z === 'souplesse' ? '50\u00a0secondes par étirement, 10\u00a0pour changer.' : eff + '\u00a0secondes d’effort, ' + rep + '\u00a0de pause.') + ' Je te montre chaque mouvement, tu n’as qu’à suivre. ' + besoin(s);
    const li = x => { const r = vise(x, s.niv); return '<li><button type="button" data-x="' + x.id + '">' + vign(x.id) + '<span>' + esc(x.n) + '</span>' + (r && s.z !== 'souplesse' && x.z !== 'chauffe' ? '<i>' + r + '\u00a0fois</i>' : '') + '</button></li>' };
    t.innerHTML = '<p class="moment">Pour se réveiller</p><ul>' + s.chauffe.map(li).join('') + '</ul><p class="moment">' + (s.tours > 1 ? 'Puis ' + s.tours + ' tours' : 'Puis') + '</p><ul>' + s.exos.filter((x, i) => s.exos.indexOf(x) === i).map(li).join('') + '</ul>' + (s.calme.length ? '<p class="moment">Et on redescend</p><ul>' + s.calme.map(li).join('') + '</ul>' : '');
    vignettes(t); t.querySelectorAll('[data-x]').forEach(b => b.onclick = () => fiche(EXO[b.dataset.x]));
    for (const [box, v] of [['prMin', s.min], ['prNiv', s.niv]]) $(box).querySelectorAll('button').forEach(b => { const on = +b.dataset.k === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) });
    $('prGo').textContent = 'C’est parti, ' + s.min + '\u00a0min';
  }
  function propose(z, toute) { const sp = objet(E.sport); for (const k of ['min', 'niv']) if (sp[k] !== undefined) choix[k] = sp[k]; if (z) choix.z = z; if (![10, 20, 30].includes(choix.min)) choix.min = 20; if (!NIV[choix.niv]) choix.niv = 1; S1 = toute || fabrique(choix); if (toute) choix = { z: toute.z, min: toute.min, niv: toute.niv }; peintPropose(); if (!$('dPropose').open) $('dPropose').showModal(); $('prTab').scrollTop = 0 }
  /* comment on fait ce mouvement ? */
  const etapes = t => (t.match(/[^.!?]+[.!?]+/g) || [t]).map(x => x.trim());
  function fiche(x) { $('exT').textContent = x.n; $('exC').innerHTML = etapes(x.c).map(t => '<li>' + esc(t) + '</li>').join(''); $('exF').textContent = x.f ? 'Plus facile : ' + minuscule(x.f) : ''; $('exF').hidden = !x.f; $('exV').innerHTML = '<canvas class="modele"></canvas>'; if (!$('dExo').open) $('dExo').showModal(); if (fiche.a) fiche.a.stop(); fiche.a = GESTE.modele($('exV').firstChild, x.id, { tourne: 1, vite: .8 }) }
  const minuscule = t => /^[A-ZÀ-Ý][a-zà-ÿ’]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;

  /* ---- le déroulé ---- */
  let R = null;
  /* une voix du téléphone, en français, annonce la suite : on n'a pas besoin de regarder l'écran */
  let VX = null; const voixOn = () => objet(E.sport).voix !== 0; const synth = window.speechSynthesis;
  const cherche = () => { try { VX = synth.getVoices().filter(v => /^fr/i.test(v.lang) && v.localService)[0] || null } catch (e) { } }; if (synth) { cherche(); synth.addEventListener && synth.addEventListener('voiceschanged', cherche) }
  function dis(t) { if (!synth || !VX || !voixOn()) return; try { synth.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = VX; u.lang = VX.lang; u.volume = .9; synth.speak(u) } catch (e) { } }
  const tais = () => { try { synth && synth.cancel() } catch (e) { } };
  /* deux côtés : à la moitié, on change, et la silhouette aussi */
  const DEUX = ['cote', 'cuisse', 'basse', 'bras', 'torsion', 'mur'], geste = c => c.x.id + (R.mou.has(c.x.id) && GESTE.G[c.x.id + '_f'] ? '_f' : ''), but = c => c.r ? R.mou.has(c.x.id) ? Math.max(3, Math.round(c.r * .7)) : c.r : 0;
  /* la vitesse de la silhouette : elle finit pile le nombre de fois demandé */
  const cadence = c => but(c) ? GESTE.parRep(geste(c)) * but(c) / c.d : 1;
  function lance(s, reprise) { /* s = {k:'guide', …séance} ou {k:'libre', n, x} */
    document.querySelectorAll('dialog[open]').forEach(d => d.close()); const guide = s.k !== 'libre', b = pleinEcran('jp-seance' + (guide ? ' guide' : '')), l = guide ? pas(s) : null;
    R = { s, l, i: 0, ph: 'pret', rest: 8, deb: Date.now(), cumul: 0, pause: false, sec: -1, mou: new Set(objet(E.sport).mou || []), faits: new Set(reprise ? reprise.f || [] : []) }; if (reprise) R.cumul = Math.max(0, (Date.now() - reprise.t) / 1000);
    JP.fin = () => { if (R && R.a) R.a.stop(); if (R && R.m) R.m.stop(); clearInterval(R && R.t); R = null; tais(); envoieTous({ t: 'live', n: fait(E.moi), c: cible(), on: false }) };
    b.innerHTML = '<button type="button" class="quitte" id="seX" aria-label="Arrêter la séance">' + ic('croix') + '</button>' + (guide ? '<div class="fil-s" aria-hidden="true">' + l.map(() => '<i></i>').join('') + '</div>' : '') + '<p class="quand" id="seQ"></p>'
      + (guide ? '<div class="scene-s"><canvas class="modele" id="seM" aria-hidden="true"></canvas><div class="gym" aria-hidden="true"><canvas id="seV"></canvas></div><p class="compte" id="seN" hidden></p><p class="cote2" id="seK" hidden></p></div>' : '<div class="gym' + (s.x && s.x.length ? ' petite' : '') + '"><canvas id="seV"></canvas><span class="tapis" aria-hidden="true"></span></div>') + '<h2 id="jpT" tabindex="-1"></h2><p class="chrono" id="seC" role="timer"></p><p class="regle" id="seR"></p>'
      + (guide ? '<div class="touches3"><button type="button" class="btn craie" id="seAv" aria-label="Revenir au précédent">' + ic('gauche') + '</button><button type="button" class="btn soleil" id="sePa">Pause</button><button type="button" class="btn craie" id="seAp" aria-label="Passer au suivant">' + ic('droite') + '</button></div><div class="rangee centree aides-s"><button type="button" class="lien" id="seDur" aria-pressed="false">Trop dur ?</button>' + (synth ? '<button type="button" class="lien" id="seVo"></button>' : '') + '</div>' : (s.x && s.x.length ? '<ol class="exos-l">' + s.x.map((x, i) => '<li><label><input type="checkbox" data-i="' + i + '"' + (R.faits.has(i) ? ' checked' : '') + '><span>' + esc(x) + '</span></label></li>').join('') + '</ol>' : '') + '<button type="button" class="btn soleil grand" id="seFin">J’ai fini</button>');
    $('seX').onclick = arrete; R.a = entraineur($('seV')); if (!R.a) $('seV').outerHTML = '<div id="seV" class="fixe">' + persoSVG(monPerso(), 'effort', teinte()) + '</div>';
    if (guide) { R.m = GESTE.modele($('seM'), l[0].x.id, { tourne: 1 });
      $('sePa').onclick = () => { if (R.ph === 'pret') return entre('effort'); R.pause = !R.pause; $('sePa').textContent = R.pause ? 'Reprendre' : 'Pause'; tais(); R.m.pause(R.pause); if (R.a) R.a.fait(R.pause ? 'souffle' : l[R.i].x.g) }; $('seAp').onclick = () => suivant(true); $('seAv').onclick = () => { R.i = Math.max(0, R.i - (R.ph === 'effort' && l[R.i].d - R.rest < 3 ? 1 : 0)); entre('effort') };
      $('seDur').onclick = () => { const x = (R.ph === 'pause' ? l[R.i + 1] : l[R.i]).x; R.mou.has(x.id) ? R.mou.delete(x.id) : R.mou.add(x.id); E.sport = Object.assign(objet(E.sport), { mou: [...R.mou] }); ecrit(); tinte(.7, 10); montre(); if (R.mou.has(x.id) && x.f) dis(x.f) };
      const vo = () => { $('seVo').textContent = voixOn() ? 'Couper la voix' : 'Remettre la voix' }; if ($('seVo')) { vo(); $('seVo').hidden = !VX; $('seVo').onclick = () => { E.sport = Object.assign(objet(E.sport), { voix: voixOn() ? 0 : 1 }); ecrit(); tais(); vo() } } entre('pret') }
    else { $('jpT').textContent = s.n; $('seQ').textContent = 'Ta séance'; $('seR').textContent = s.x && s.x.length ? 'Coche au fur et à mesure. Tu peux poser ton téléphone, le chrono tient tout seul.' : 'Pose ton téléphone, le chrono tient tout seul.'; if (R.a) R.a.fait(hasard(['boxe', 'jacks', 'squat'])); $('seFin').onclick = () => termine(); b.querySelectorAll('[data-i]').forEach(c => c.onchange = () => { c.checked ? R.faits.add(+c.dataset.i) : R.faits.delete(+c.dataset.i); tinte(.7, 10); garde(); if (R.a) R.a.fait(hasard(['boxe', 'jacks', 'squat', 'danse', 'saute'])) }) }
    $('jpT').focus({ preventScroll: true }); R.av = performance.now(); R.t = setInterval(tic, 100); garde(); envoieTous({ t: 'live', n: fait(E.moi), c: cible(), on: true, s: s.n }) }
  /* l'appli se ferme en pleine séance ? On retrouve son chrono */
  const garde = () => { if (R && R.s.k === 'libre') { E.enCours = { n: R.s.n, x: R.s.x || [], t: Date.now() - R.cumul * 1000, f: [...R.faits] }; ecrit() } };
  /* ce qu'on voit : pendant l'effort, le mouvement au bon rythme ; pendant la pause, déjà le suivant, pour l'apprendre */
  /* la place du perso, à côté du mouvement et jamais devant : allongé, le mouvement monte et le perso s'assoit devant ; debout et large, il se serre à droite */
  const HAUTS = new Set('pompes serrees epaules nageur pont planche cote crunch scarabee opposes jambes ascenseur grimpeur chat boule torsion dips'.split(' ')), SERRES = new Set('pic fentes chaise burpees chasses arriere basse papillon mur squats sautes'.split(' '));
  function montre() { const l = R.l, c = R.ph === 'pause' ? l[R.i + 1] : l[R.i], mou = R.mou.has(c.x.id); R.m.fait(geste(c), R.ph === 'effort' ? cadence(c) : .85); R.moitie = false; $('seK').hidden = true; { const q = geste(c).replace(/_f$/, ''), b = $('seM').parentElement; b.classList.toggle('haut', HAUTS.has(q)); b.classList.toggle('serre', SERRES.has(q)) }
    $('seR').innerHTML = (mou && c.x.f ? '<b>Version plus facile.</b> ' + esc(c.x.f) : esc(c.x.c)); $('seDur').hidden = !c.x.f; $('seDur').textContent = mou ? 'Revenir à la version normale' : 'Trop dur ?'; $('seDur').setAttribute('aria-pressed', mou); compte(true) }
  function compte(neuf) { const c = R.l[R.i], n = $('seN'), b = R.ph === 'effort' ? but(c) : 0; if (neuf) { n.hidden = !b; R.n = -1 } if (!b) return; const k = Math.min(b, Math.floor(R.m.fraction() + .02)); if (k !== R.n) { R.n = k; n.innerHTML = '<b>' + k + '</b> sur ' + b } }
  function entre(ph) { const l = R.l, c = l[R.i]; R.ph = ph; R.sec = -1; R.rest = ph === 'pret' ? 8 : ph === 'effort' ? c.d : c.p; const n = ph === 'pause' ? l[R.i + 1].x : c.x; if (R.pause) { R.pause = false; R.m.pause(false) }
    $('jpT').textContent = n.n; $('seQ').textContent = ph === 'pret' ? 'Regarde bien, ça va commencer' : ph === 'pause' ? 'Souffle. Après, ce sera ça :' : c.t; $('sePa').textContent = ph === 'pret' ? 'Je commence' : 'Pause';
    $('jeuPlein').dataset.ph = ph; montre(); if (R.a) R.a.fait(ph === 'pause' ? 'souffle' : c.x.g); $('jeuPlein').querySelectorAll('.fil-s i').forEach((x, i) => x.className = i < R.i || (i === R.i && ph === 'pause') ? 'on' : i === R.i ? 'encours' : '');
    if (ph === 'effort') { bip(880, .22, .09); saute($('jpT')); if (R.dit !== c) dis(c.x.n + (but(c) ? '. ' + but(c) + ' fois.' : '.')) } else if (ph === 'pause') { bip(440, .22, .07); R.dit = l[R.i + 1]; dis('Souffle. Ensuite, ' + n.n + '. ' + etapes(R.mou.has(n.id) && n.f ? n.f : n.c)[0]) } else { R.dit = c; dis('On commence par : ' + n.n + '. ' + etapes(n.c)[0]) } }
  function suivant(saut) { const c = R.l[R.i]; if (R.ph === 'effort' && c.p && !saut) return entre('pause'); if (R.ph === 'pret') return entre('effort'); if (R.i >= R.l.length - 1) return termine(); R.i++; entre('effort') }
  function tic() { if (!R) return; const t = performance.now(), dt = (t - R.av) / 1000; R.av = t; if (R.pause) return; if (R.ph !== 'pret' || !R.l) R.cumul += dt;
    if (!R.l) { const s = Math.floor(R.cumul); if (s !== R.sec) { R.sec = s; $('seC').textContent = s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : mmss(s); if (R.a && s && s % 14 === 0) R.a.fait(hasard(['boxe', 'jacks', 'squat', 'danse', 'saute', 'course'])) } return }
    R.rest -= Math.min(dt, 3); const s = Math.max(0, Math.ceil(R.rest)); if (s !== R.sec) { R.sec = s; const c = R.l[R.i]; $('seC').textContent = R.ph === 'pret' ? s : mmss(s); if (s <= 3 && s > 0) bip(R.ph === 'effort' ? 620 : 520, .07, .06); if (R.ph === 'effort' && s === 10 && c.d > 25) dis('Encore dix secondes.') }
    if (R.ph === 'effort') { const c = R.l[R.i]; compte(); if (!R.moitie && c.d - R.rest >= c.d / 2) { R.moitie = true; if (DEUX.includes(c.x.id)) { R.m.cote(true); $('seK').textContent = 'Change de côté !'; $('seK').hidden = false; saute($('seK')); bip(700, .18, .08); dis('Change de côté.') } } } if (R.rest <= 0) suivant() }
  const minutesFaites = () => Math.max(0, Math.round(R.cumul / 60));
  function arrete() { if (!R) return; const m = minutesFaites(); R.pause = true; if (m < 1) { delete E.enCours; ecrit(); return quitteJeu() } $('arT').textContent = 'On s’arrête là ?'; $('arX').textContent = pl(m, 'minute') + ' de faite' + (m > 1 ? 's' : '') + ' : ça compte quand même.'; $('arGo').textContent = 'Garder ' + (m > 1 ? 'mes ' + m + '\u00a0billes' : 'ma bille'); $('dArret').showModal() }
  function termine() { const s = R.s, m = Math.max(1, minutesFaites()), x = s.k === 'libre' ? (s.x || []).filter((_, i) => !R.faits.size || R.faits.has(i)) : s.exos.filter((e, i) => s.exos.indexOf(e) === i).map(e => e.n); quitteJeu(); enregistre({ n: s.n, m, x, k: s.k === 'libre' ? 'mienne' : s.z }, s.k !== 'libre' && m > 1) }
  function enregistre(o, guidee) { delete E.enCours; const av = semaineBocal().n; SUITE.libre = performance.now() + (calme ? 2600 : 4400); const s = ajouteSeance(o), l = semaineBocal().n - av; SUITE.sport = { s, guidee, avec: amisActifs().map(amiP).filter(P => minutes(P)).map(P => P.nom) }; vaVers('accueil'); fete(l, { c: 0 }, av); rendre(); protege(); diffuse(); envoieTous({ t: 'live', n: fait(E.moi), c: cible(), on: false }); return s }
  /* juste après les billes qui tombent : bravo, et la photo */
  function bravo() { const { s, avec, guidee } = SUITE.sport; SUITE.sport = null; $('fsAvis').hidden = !guidee; $('fsAvis').querySelectorAll('button').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', false) }); $('fsD').textContent = ''; const suite = apres(); $('fsApres').textContent = suite; $('fsApres').hidden = !suite; $('fsP').innerHTML = persoSVG(monPerso(), 'joie', teinte()); $('fsT').textContent = hasard(['Séance pliée !', 'Et voilà le travail !', 'Tu l’as fait !']); $('fsN').textContent = '+' + s.m; const r = (E.moi.but || 0) - seancesSem(moiP());
    $('fsX').textContent = (avec.length ? liste(avec) + (avec.length > 1 ? ' ont bougé' : ' a bougé') + ' aussi aujourd’hui : 10\u00a0billes de plus chacun. ' : amisActifs().length ? 'Si quelqu’un de la bande fait sa séance avant minuit, c’est 10\u00a0billes de plus chacun. ' : '') + (E.moi.but ? r > 0 ? 'Encore ' + r + ' cette semaine, et ta promesse est tenue.' : 'Ta promesse de la semaine est tenue.' : '');
    $('dFinS').dataset.x = s.n; $('dFinS').showModal() }

  /* ---- la sienne ---- */
  const IDEES_S = ['Muscu', 'Foot', 'Course', 'Vélo', 'Basket', 'Natation', 'Danse', 'Yoga'];
  function anciennes() { const vu = new Set(), l = []; for (const s of Object.values(E.moi.seances).sort((a, b) => b.t - a.t)) if (s.k === 'mienne' && !vu.has(s.n)) { vu.add(s.n); l.push(s) } return l.slice(0, 5) }
  function ouvreMienne() { const l = anciennes(); $('miN').value = ''; $('miX').value = ''; $('miFait').hidden = true; $('miActs').hidden = false; $('miDeja').hidden = !l.length; $('miDeja').innerHTML = l.length ? '<p class="f">Refaire</p><div class="idees">' + l.map((s, i) => '<button type="button" data-i="' + i + '">' + esc(s.n) + (s.x.length ? ', ' + pl(s.x.length, 'exo') : '') + '</button>').join('') + '</div>' : ''; $('miDeja').querySelectorAll('button').forEach(b => b.onclick = () => { const s = l[+b.dataset.i]; $('miN').value = s.n; $('miX').value = s.x.join('\n') }); idees($('miIdees'), IDEES_S, $('miN')); $('miMin').value = 45; peintMin(); $('dMienne').showModal() }
  const lisMienne = () => ({ n: texte($('miN').value, 40) || 'Ma séance', x: $('miX').value.split('\n').map(x => texte(x, 60)).filter(Boolean).slice(0, 14) });
  const peintMin = () => { const m = +$('miMin').value; $('miMinT').textContent = m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min' };

  /* ---- le rendez-vous et la promesse ---- */
  function ouvreRdv() { const r = E.moi.rdv, n = new Date(); $('rvH').value = r && r.j >= auj() ? r.h : (n.getHours() < 21 ? String(n.getHours() + 1).padStart(2, '0') + ':00' : '18:30'); const dem = r ? r.j > auj() : n.getHours() >= 21; $('rvAuj').checked = !dem; $('rvDem').checked = dem; $('rvNon').hidden = !(r && r.j >= auj()); $('rvTxt').textContent = amisActifs().length ? 'Ta bande le saura. Difficile de se défiler après.' : 'Quand ta bande sera là, elle le saura.'; $('dRdv').showModal() }
  const demain = () => { const d = new Date(auj() + 'T12:00'); d.setDate(d.getDate() + 1); return jourISO(d) };
  function poseRdv() { const h = $('rvH').value; if (!/^\d\d:\d\d$/.test(h)) return; const j = $('rvDem').checked ? demain() : auj(); E.moi.rdv = { j, h, x: '', t: Date.now() }; note('rdv', { x: (j === auj() ? '' : 'demain ') + 'à ' + heureTxt(h) }); sauve(); rendre(); if ($('v-jeux').classList.contains('on')) peintSport(); diffuse(); $('dRdv').close(); toast('C’est dit : ' + (j === auj() ? '' : 'demain, ') + heureTxt(h) + '.', 'Agenda', () => agenda('Ma séance', j, h)) }
  function agenda(titre, j, h) { const d = j.replace(/-/g, '') + 'T' + (h || '18:00').replace(':', '') + '00', u = adresse(); telecharge(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Defis entre amis//FR', 'BEGIN:VEVENT', 'UID:' + d + '-' + Math.random().toString(36).slice(2) + '@defis', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + d, 'DURATION:PT1H', 'SUMMARY:' + titre.replace(/[,;\\]/g, ' '), 'URL:' + u, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + titre.replace(/[,;\\]/g, ' '), 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' }), 'defis-entre-amis.ics') }
  const rdvAuj = r => r && r.j === auj() ? r : null, passe = r => { const [h, m] = r.h.split(':').map(Number), n = new Date(); return n.getHours() * 60 + n.getMinutes() - h * 60 - m };
  function promet(n) { E.moi.but = Math.max(0, Math.min(7, n)); sauve(); peintSport(); BO.sig = ''; diffuse() }

  /* ---- le programme : quatre petites questions, et chaque jour la bonne séance est prête ---- */
  const OBJ = { forme: ['Être en forme', 'Un peu de tout', ['tout', 'cardio', 'tout', 'jambes', 'tout', 'abdos']], force: ['Me muscler', 'Bras, jambes, ventre', ['bras', 'jambes', 'abdos', 'tout']], souffle: ['Avoir du souffle', 'Tenir plus longtemps', ['cardio', 'tout', 'cardio', 'jambes']], souple: ['Être plus souple', 'S’étirer, bouger sans se raidir', ['souplesse', 'tout', 'souplesse', 'abdos']] };
  const JL = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], jS = () => (new Date().getDay() + 6) % 7;
  const plan = () => { const p = E.plan; return p && OBJ[p.o] && Array.isArray(p.j) && p.j.length ? p : null }, faitesSem = () => { const S = joursSem(0), r = S.map(() => 0); for (const s of Object.values(E.moi.seances)) { const i = S.indexOf(s.j); if (i >= 0) r[i]++ } return r };
  /* la zone du jour : la rotation de l'objectif, sans refaire celle d'hier */
  function zoneDe(rang) { const p = plan(), rot = p ? OBJ[p.o][2] : ['tout', 'jambes', 'bras', 'abdos', 'cardio'], n = Object.values(E.moi.seances).filter(s => (!p || s.t >= p.t) && OBJ_Z.has(s.k)).length; return rot[(n + rang) % rot.length] }
  const OBJ_Z = new Set(ZONES.map(z => z[0]));
  const derniere = () => Object.values(E.moi.seances).sort((a, b) => b.t - a.t)[0];
  function duJour() { const sp = objet(E.sport), p = plan(), der = derniere(), n = Object.values(E.moi.seances).filter(s => s.j === auj()).length, cle = auj() + '|' + n + '|' + (p ? p.t : 0) + '|' + (sp.niv ?? '') + '|' + (sp.min ?? '') + '|' + dose(); if (duJour.cle === cle) return duJour.s;
    let z = zoneDe(0); if (der && der.k === z && z !== 'tout' && Date.now() - der.t < 1.3 * 864e5) z = zoneDe(1); const debut = !der && !p, min = debut ? 10 : [10, 20, 30].includes(sp.min) ? sp.min : 20, niv = debut ? 0 : NIV[sp.niv] ? sp.niv : 1; let s;
    /* la même toute la journée, même si on ferme l'appli */
    if (sp.jour && sp.jour.cle === cle) { const l = a => a.map(i => EXO[i]).filter(Boolean); s = { z: sp.jour.z, min, niv, chauffe: l(sp.jour.a), exos: l(sp.jour.b), tours: sp.jour.o, calme: l(sp.jour.c), n: nomZone(sp.jour.z) } } else { s = fabrique({ z, min, niv }); const i = a => a.map(x => x.id); E.sport = Object.assign(sp, { jour: { cle, z, o: s.tours, a: i(s.chauffe), b: i(s.exos), c: i(s.calme) } }); ecrit() }
    s.debut = debut; duJour.cle = cle; duJour.s = s; return s }
  function pourquoi(s) { const der = derniere(), p = plan(); if (s.debut) return 'Dix minutes, tout doux, pour voir. Je te montre chaque mouvement.'; const hier = der && Date.now() - der.t < 1.6 * 864e5 && der.j !== auj() && OBJ_Z.has(der.k) && der.k !== s.z ? 'La dernière fois, c’était ' + (der.k === 'tout' ? 'tout le corps' : minuscule(nomZone(der.k))) + '. On change. ' : ''; return hier + (p ? 'Elle est dans ton programme : ' + minuscule(OBJ[p.o][0]) + '.' : 'Choisie pour toi. Rien ne te va ? Prends-en une autre en dessous.') }
  /* la prochaine fois : { i jour de la semaine, d dans combien de jours } */
  function prochaine() { const p = plan(); if (!p) return null; for (let d = 1; d <= 7; d++) { const i = (jS() + d) % 7; if (p.j.includes(i)) return { i, d } } return null }
  const apres = () => { const q = prochaine(); return q ? 'La prochaine : ' + (q.d === 1 ? 'demain' : minuscule(JL[q.i])) + ', ' + minuscule(nomZone(zoneDe(0))) + '.' : '' };
  let MJ = null;
  function peintJour() { const s = duJour(), p = plan(), fini1 = faitesSem()[jS()] > 0, repos = p && !p.j.includes(jS()) && !fini1, l = [...new Set(s.exos)], q = prochaine();
    const h = fini1 ? '<div class="sj-t"><b>C’est fait pour aujourd’hui</b><p>' + (q ? esc(apres()) : 'Repose-toi, ou refais-en une petite si tu en as envie.') + '</p></div>' : repos ? '<div class="sj-t"><b>Aujourd’hui, tu souffles</b><p>Le repos compte autant que l’effort. ' + (q ? esc(apres()) : '') + '</p></div>' : '';
    const neuf = pose($('sdj'), h || '<div class="sj-t"><b>' + esc(s.z === 'tout' ? 'Tout le corps' : nomZone(s.z)) + '</b><span class="sj-m">' + s.min + '\u00a0min, ' + minuscule(NIV[s.niv][0]) + '</span><p>' + esc(pourquoi(s)) + '</p></div><div class="sj-v"><canvas class="modele" aria-hidden="true"></canvas><p id="sjN" aria-hidden="true"></p></div>');
    $('sdjT').textContent = fini1 || repos ? 'Aujourd’hui' : s.debut ? 'Ta première séance' : 'Ta séance du jour'; $('sdjGo').textContent = fini1 || repos ? 'M’étirer 10\u00a0minutes' : 'Commencer'; $('sdjGo').className = 'btn ' + (fini1 || repos ? 'craie' : 'soleil grand'); $('sdjVoir').hidden = !!(fini1 || repos);
    $('sdjGo').onclick = () => lance(Object.assign({ k: 'guide' }, fini1 || repos ? fabrique({ z: 'souplesse', min: 10, niv: 0 }) : s)); $('sdjVoir').onclick = () => propose(s.z, s);
    if (neuf) { if (MJ) { MJ.stop(); clearInterval(MJ.t); MJ = null } const cv = $('sdj').querySelector('canvas'); if (cv) { let i = 0; const m = MJ = GESTE.modele(cv, l[0].id, { vite: .9 }), nom = () => { $('sjN').textContent = l[i].n }; nom(); m.t = setInterval(() => { if (document.hidden || !$('v-jeux').classList.contains('on') || calme) return; i = (i + 1) % l.length; m.fait(l[i].id, .9); nom() }, 4200) } }
    if (MJ) MJ.pause(!$('v-jeux').classList.contains('on')) }
  const PQ = [['Tu veux quoi ?', 'o'], ['Tu pars d’où ?', 'niv'], ['Quels jours ?', 'j'], ['Combien de temps ?', 'min']]; let PL = null;
  function ouvrePlan() { const p = plan(), sp = objet(E.sport); PL = { i: 0, o: p ? p.o : '', niv: p ? NIV[sp.niv] ? sp.niv : 1 : null, j: p ? p.j.slice() : [], min: p ? sp.min || 20 : null }; peintPlan(); $('dPlan').showModal() }
  function peintPlan() { const i = PL.i, [q, k] = PQ[i], cx = $('plC'), bt = (v, t, x, on) => '<button type="button" class="ch-p' + (on ? ' on' : '') + '" data-v="' + v + '" aria-pressed="' + !!on + '"><b>' + t + '</b>' + (x ? '<span>' + x + '</span>' : '') + '</button>'; $('plT').textContent = q; $('plE').textContent = (i + 1) + ' sur 4';
    $('plX').textContent = i === 2 ? 'Laisse au moins un jour de repos. Deux ou trois séances par semaine, c’est déjà très bien.' : i === 1 ? 'Sois honnête : on ajustera après chaque séance.' : ''; $('plX').hidden = !$('plX').textContent;
    cx.className = 'ch-plan' + (i === 2 ? ' jrs' : ''); cx.innerHTML = i === 0 ? Object.entries(OBJ).map(([o, x]) => bt(o, x[0], x[1], PL.o === o)).join('') : i === 1 ? [['Je débute', 'Ou ça fait longtemps'], ['Ça va', 'Je bouge de temps en temps'], ['Je suis à l’aise', 'J’ai l’habitude du sport']].map((x, n) => bt(n, x[0], x[1], PL.niv === n)).join('') : i === 2 ? JL.map((x, n) => bt(n, x, '', PL.j.includes(n))).join('') : [[10, 'Court, mais régulier'], [20, 'Le bon équilibre'], [30, 'Pour bien transpirer']].map(([m, x]) => bt(m, m + '\u00a0minutes', x, PL.min === m)).join('');
    cx.querySelectorAll('button').forEach(b => b.onclick = () => { const v = b.dataset.v; tinte(.7, 10); if (k === 'j') { PL.j = PL.j.includes(+v) ? PL.j.filter(x => x !== +v) : PL.j.concat(+v).sort(); peintPlan(); const r = cx.querySelector('[data-v="' + v + '"]'); r && r.focus(); return } PL[k] = k === 'o' ? v : +v; if (i < 3) { PL.i++; peintPlan(); $('plT').focus() } else posePlan() });
    $('plGo').hidden = i !== 2; $('plGo').disabled = !PL.j.length || PL.j.length > 6; $('plAv').hidden = !i; $('plNon').hidden = !plan() || i > 0 }
  function posePlan() { E.plan = { o: PL.o, j: PL.j, t: Date.now() }; E.sport = Object.assign(objet(E.sport), { niv: PL.niv, min: PL.min, dose: 0 }); promet(PL.j.length); $('dPlan').close(); peintSport(); const q = prochaine(); toast('Ton programme est prêt. ' + (PL.j.includes(jS()) ? 'On commence aujourd’hui.' : q ? 'On commence ' + (q.d === 1 ? 'demain' : minuscule(JL[q.i])) + '.' : '')); $('sdjBox').scrollIntoView({ block: 'start', behavior: calme ? 'auto' : 'smooth' }) }
  /* la semaine d'un coup d'œil */
  function peintSemaine() { const p = plan(), f = faitesSem(), a = jS(); pose($('semS'), '<ol class="sem7">' + JL.map((n, i) => { const fait7 = f[i] > 0, prevu = p && p.j.includes(i), et = fait7 ? 'fait' : prevu ? i < a ? 'pas fait' : 'prévu' : 'repos'; return '<li class="' + (fait7 ? 'ok' : prevu ? i < a ? 'rate' : 'prevu' : '') + (i === a ? ' auj' : '') + '"><span aria-hidden="true">' + n.charAt(0) + '</span><i aria-hidden="true">' + (fait7 ? ic('check') : '') + '</i><span class="sr">' + n + ' : ' + (p || fait7 ? et : 'rien de prévu') + '</span></li>' }).join('') + '</ol><p class="sem-x">' + (p ? '<b>' + OBJ[p.o][0] + '</b>, ' + pl(p.j.length, 'séance') + ' de ' + (objet(E.sport).min || 20) + '\u00a0min' : 'Réponds à quatre petites questions, et chaque jour ta séance est prête.') + '</p><button type="button" class="' + (p ? 'lien' : 'btn encre petit') + '" id="goPlan">' + (p ? 'Changer mon programme' : 'Fais-moi un programme') + '</button>'); $('goPlan').onclick = ouvrePlan }
  function avis(v) { const sp = objet(E.sport); let d = dose() + v, niv = NIV[sp.niv] ? sp.niv : 1, t = v ? 'Noté : la prochaine sera un peu plus ' + (v > 0 ? 'costaude.' : 'facile.') : 'Parfait, on garde ce rythme.'; if (Math.abs(d) > 2 && NIV[niv + v]) { niv += v; d = 0; t = 'On passe en « ' + NIV[niv][0] + ' » la prochaine fois.' } E.sport = Object.assign(sp, { dose: Math.max(-2, Math.min(2, d)), niv }); ecrit(); $('fsD').textContent = t; $('fsAvis').querySelectorAll('button').forEach(b => { const on = +b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }) }

  /* ---- la page « Bouger » ---- */
  function peintSport() {
    peintJour(); peintSemaine(); const P7 = !!plan(), b = E.moi.but || 0, f = seancesSem(moiP()), r = E.moi.rdv && E.moi.rdv.j >= auj() ? E.moi.rdv : null, amis = amisActifs().map(amiP).filter(P => P.but || seancesSem(P));
    if (pose($('promesse'), '<p class="pr-t">' + (b ? (f >= b ? 'Promesse tenue : ' + pl(f, 'séance') + ' cette semaine.' : f ? 'Encore ' + pl(b - f, 'séance') + ' cette semaine.' : 'Tu as promis ' + pl(b, 'séance') + ' cette semaine.') : 'Combien de séances par semaine ? Promets, la bande regarde.') + '</p><div class="pr-l' + (P7 ? ' sans' : '') + '"><button type="button" class="cran" data-d="-1" aria-label="Une de moins"' + (b ? '' : ' disabled') + '>−</button><span class="jetons" role="img" aria-label="' + f + ' sur ' + b + '">' + Array.from({ length: Math.max(b, f, 1) }, (_, i) => '<i class="' + (i < f ? 'on' : '') + (i >= b ? ' rab' : '') + '">' + (i < f ? ic('check') : '') + '</i>').join('') + '</span><button type="button" class="cran" data-d="1" aria-label="Une de plus"' + (b < 7 ? '' : ' disabled') + '>+</button></div>'
      + (amis.length ? '<ul class="pr-a">' + amis.map(P => '<li>' + persoSVG(persoSur(((E.amis[P.id] || {}).e || {}).compagnon), P.but && seancesSem(P) >= P.but ? 'joie' : '', teinteDe(E.amis[P.id])) + '<span><b>' + esc(P.nom) + '</b> ' + (P.but ? seancesSem(P) + ' sur ' + P.but : pl(seancesSem(P), 'séance')) + '</span></li>').join('') + '</ul>' : '')
      + '<button type="button" class="lien" id="goRdv">' + ic('cloche') + (r ? 'La prochaine : ' + (r.j === auj() ? '' : 'demain, ') + heureTxt(r.h) : 'Dire à quelle heure je la fais') + '</button>')) { $('promesse').querySelectorAll('[data-d]').forEach(x => x.onclick = () => { tinte(.7, 10); promet((E.moi.but || 0) + +x.dataset.d) }); $('goRdv').onclick = ouvreRdv }
    if (pose($('zones'), ZONES.map(([k, n, q]) => { const c = COACHS[k]; return '<button type="button" class="zone z-' + k + '" data-z="' + k + '"><b>' + n + '</b><span>' + q + '</span>' + (c ? persoSVG(monPerso(), c[0], c[1]) : persoSVG(monPerso(), 'joie', teinte())) + '</button>' }).join(''))) $('zones').querySelectorAll('button').forEach(x => x.onclick = () => propose(x.dataset.z));
    $('reprise').hidden = !E.enCours; if (E.enCours) $('repriseT').textContent = '« ' + E.enCours.n + ' » est encore en cours.';
    const sp = !!E.moi.sp; pose($('pompesBox'), '<div class="d-t"><b>Le défi pompes</b><span>' + (sp ? 'Une pompe le premier jour, une de plus chaque jour. Le premier qui rate a perdu.' : cible() ? 'Jour ' + numJour() + ' : ' + pl(cible(), 'pompe') + (fini(moiP()) ? ', c’est fait.' : '.') : 'Il commence bientôt.') + '</span></div><button type="button" class="btn ' + (sp ? 'soleil' : 'craie') + ' petit" id="goPompes">' + (sp ? 'Je relève le défi' : fini(moiP()) ? 'En faire encore' : 'Les faire') + '</button>'); $('goPompes').onclick = () => { if (!E.moi.sp) return vaVers('accueil'); E.moi.sp = 0; E.debut = auj(); sauve(); diffuse(); peintSport(); toast('C’est parti : une pompe aujourd’hui, deux demain.', 'La faire', () => $('goCam').click()) };
  }
  /* l'heure dite est arrivée : la créature le rappelle, une fois */
  function heure() { const r = rdvAuj(E.moi.rdv); if (!r || minutes(moiP()) || R) return; const p = passe(r); if (p < 0 || p > 240 || r.dit) return; r.dit = 1; ecrit(); bulle(p < 5 ? 'C’est l’heure de ta séance !' : 'Tu avais dit ' + heureTxt(r.h) + '. On y va ?', true) }
  return { EXO, L, ZONES, heure, NIV, propose, fiche, lance, ouvreMienne, ouvreRdv, poseRdv, peintSport, bravo, duJour, plan, ouvrePlan, vise, avis, rdvAuj, passe, agenda, enregistre, fabrique, pas, enCours: () => !!R, duree: () => R && R.cumul,
    init() {
      $('prMin').onclick = $('prNiv').onclick = e => { const b = e.target.closest('button'); if (!b) return; choix[b.parentElement.id === 'prMin' ? 'min' : 'niv'] = +b.dataset.k; E.sport = Object.assign(objet(E.sport), { min: choix.min, niv: choix.niv }); ecrit(); S1 = fabrique(choix); peintPropose() };
      $('fsAvis').querySelectorAll('button').forEach(b => b.onclick = () => avis(+b.dataset.v)); $('plAv').onclick = () => { PL.i--; peintPlan() }; $('plGo').onclick = () => { PL.i++; peintPlan(); $('plT').focus() }; $('plNon').onclick = () => { delete E.plan; ecrit(); $('dPlan').close(); peintSport(); toast('Programme effacé. Tes séances faites restent.') };
      $('prAutre').onclick = () => { S1 = fabrique(choix); peintPropose(); tinte(.8, 9); if (!calme) $('prTab').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-1.6deg) scale(.985)' }, { transform: 'rotate(1deg)' }, { transform: 'none' }], { duration: 320 }) };
      $('prGo').onclick = () => lance(Object.assign({ k: 'guide' }, S1)); $('dExo').addEventListener('close', () => { if (fiche.a) { fiche.a.stop(); fiche.a = null } });
      $('goMienne').onclick = ouvreMienne; $('goSeance').onclick = () => E.enCours ? $('repriseGo').click() : vaVers('jeux', 'sdjBox'); $('miGo').onclick = () => { const s = lisMienne(); lance({ k: 'libre', n: s.n, x: s.x }) }; $('miDejaFaite').onclick = () => { $('miFait').hidden = false; $('miActs').hidden = true; $('miMin').focus() }; $('miMin').oninput = peintMin; $('miOk').onclick = () => { const s = lisMienne(); $('dMienne').close(); enregistre({ n: s.n, m: +$('miMin').value, x: s.x, k: 'mienne' }) };
      $('rvGo').onclick = poseRdv; $('rvNon').onclick = () => { E.moi.rdv = null; sauve(); $('dRdv').close(); rendre(); peintSport(); diffuse() };
      $('arGo').onclick = () => { $('dArret').close(); if (R) termine() }; $('arNon').onclick = () => $('dArret').close(); $('dArret').addEventListener('close', () => { if (R) { R.pause = false; if (R.l && $('sePa')) $('sePa').textContent = 'Pause' } });
      $('fsPhoto').onclick = () => { $('dFinS').close(); PHOTOS.prend({ x: $('dFinS').dataset.x }) };
      $('repriseGo').onclick = () => { const x = E.enCours; if (x) lance({ k: 'libre', n: x.n, x: x.x }, x) }; if (E.enCours && Date.now() - E.enCours.t > 144e5) { delete E.enCours; ecrit() }
    } };
})();
