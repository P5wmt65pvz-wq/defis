/* Version d'essai, chargé après tout le reste : le petit bouton « Essai », les photos d'exemple, et une réponse honnête là où le cadre bloque. */
(() => {
  const L = 'pompes-2000000002', I = 'pompes-3000000003', B = 'pompes-4000000004', jourMoins = k => { const d = new Date(); d.setDate(d.getDate() - k); return jourISO(d) };
  /* enregistrer un fichier : la page le demande à Claude ; s'il refuse, on le dit */
  telecharge = async (b, nom) => { try { const d = window.claude && claude.use ? await claude.use('downloads') : null; if (d) { await d.save({ filename: nom, data: b }); return toast('Enregistré.') } } catch (e) { if (e && e.code === 'declined') return } toast('Dans l’essai, rien ne s’enregistre sur ton appareil. Sur le vrai site, si.') };
  partageTxt = t => { if (/^Viens dans ma bande/.test(t) && !amisActifs().length) { toast('Essai : on fait comme si Lucas venait de recevoir ton lien.'); return setTimeout(() => { if (!amisActifs().length) { tientGrille(); setTimeout(ESSAI.entre, 700) } }, 2600) } toast('Essai : sur le vrai site, ton téléphone ouvre ici WhatsApp, tes SMS ou autre.') };
  $('invCopie').onclick = () => { $('relierNote').textContent = 'Essai : ce lien ne marchera qu’une fois le site en ligne.' };

  /* après l'arrivée, on garde le défi pompes au douzième jour, comme le reste de la bande */
  $('dBienvenue').addEventListener('close', () => { if (ESSAI.neuf && !ESSAI.seul && E.moi.nom && !E.moi.sp && E.debut === auj()) { E.debut = ESSAI.debut; sauve(); remplirReglages(); rendre() } });

  /* la mémoire des photos : celle du navigateur, ou à défaut celle de la visite */
  (async () => {
    let bon = 1; try { await idb() } catch (e) { bon = 0 } if (!bon) { const m = new Map(); idbMet = async (k, v) => { m.set(k, v) }; idbTout = async () => [...m]; idbSuppr = async k => { m.delete(k) } }
    if (!ESSAI.neuf || ESSAI.seul) return; const l = (new Date().getDay() + 6) % 7;
    for (const [f, qui, de, k, h, x] of [['crepes', 'ami', I, l + 1, 21, 'Soirée crêpes'], ['muscu', 'ami', L, l + 3, 18, 'Jour 1. Ou 1000.'], ['velo', 'ami', B, l + 1, 16, 'Et il a plu']]) try { const j = jourMoins(k), ts = Date.parse(j + 'T' + h + ':00'), cle = (qui === 'moi' ? 'moi:' : 'ami:' + de + ':') + j + ':' + ts, blob = await (await fetch('essai/' + f + '.jpg')).blob(); await idbMet(cle, { qui, de, jour: j, n: 0, ts, blob: blob.type ? blob : new Blob([blob], { type: 'image/jpeg' }), x }) } catch (e) { }
    if ($('v-sorties').classList.contains('on')) PHOTOS.mur();
  })();

  /* pencher ou secouer le téléphone : ce cadre veut un accord de Claude, demandé une fois, quand on touche la créature */
  let accord = 0; $('coBtn').addEventListener('click', async () => { if (accord || !(window.claude && claude.use)) return; accord = 1; try { const q = await claude.use('permissions'); if (q && await q.state('motion') === 'prompt') await q.request(['motion']) } catch (e) { } });

  /* le petit bouton « Essai » et sa fenêtre */
  const b = document.createElement('button'); b.type = 'button'; b.className = 'outil essai'; b.innerHTML = '<span>Essai</span>'; b.setAttribute('aria-label', 'À propos de cette version d’essai'); document.querySelector('.outils').prepend(b);
  const s = document.createElement('style'); s.textContent = '.outil.essai{padding:0 2px;min-width:0}.outil.essai span{font:700 14px/1 Rubik,sans-serif;background:var(--soleil);color:var(--encre);border:3px solid var(--encre);border-radius:11px 9px 12px 8px;padding:5px 8px;rotate:-3deg}#dEssai .btn{width:100%}#dEssai .liste{display:grid;gap:12px;margin:16px 0 8px}@media(max-width:350px){.outil.essai span{padding:4px 5px;font-size:12px}}'; document.head.append(s);
  const d = document.createElement('dialog'); d.id = 'dEssai'; d.setAttribute('aria-labelledby', 'esT');
  d.innerHTML = '<h3 id="esT">Version d’essai</h3><p class="note">Lucas, Inès et Tom sont joués par l’ordinateur : ils font leurs pompes, votent, t’écrivent et tirent à la corde. Rien de ce que tu fais ici ne sort de cette page.</p><div class="liste"><button type="button" class="btn soleil petit" id="esPlein">Remplir le bocal</button><button type="button" class="btn craie petit" id="esTout">Débloquer tous les persos et leurs couleurs</button><button type="button" class="btn craie petit" id="esNuit"></button><button type="button" class="btn craie petit" id="esDebut">Revoir l’arrivée</button><button type="button" class="btn craie petit" id="esSeul">Arriver sans amis</button></div><button type="button" class="lien" id="esFerme">Fermer</button>';
  document.body.append(d); const ferme = () => d.close();
  const nuit = () => CIEL.moment() === 'nuit', titre = () => { $('esNuit').textContent = nuit() ? 'Voir l\u2019appli de jour' : 'Voir l\u2019appli de nuit'; $('esPlein').disabled = !amisActifs().length };
  b.onclick = () => { titre(); d.showModal() }; $('esFerme').onclick = ferme;
  $('esNuit').onclick = () => { try { localStorage.setItem('pompes.lumiere', nuit() ? 'jour' : 'nuit') } catch (e) { } reveilCour(); titre(); ferme(); vaVers('accueil') };
  $('esPlein').onclick = () => { ferme(); vaVers('accueil'); setTimeout(ESSAI.remplit, 700) };
  const couleurs = () => COULEURS.forEach(c => c.pts = 0); if (localStorage.getItem('essai.couleurs')) { couleurs(); dessineCompagnon() }
  $('esTout').onclick = () => { ferme(); localStorage.setItem('essai.couleurs', 1); couleurs(); for (const p of PERSOS) if (!E.moi.persos[p.id]) E.moi.persos[p.id] = auj(); sauve(); PRET.persos = ''; vaVers('persos'); rendrePersos(); setTimeout(() => $('collec').scrollIntoView({ block: 'start' }), 60) };
  const repart = v => { try { localStorage.removeItem(ESSAI.etat); localStorage.removeItem('essai.pas'); localStorage.setItem('essai.veut', v) } catch (e) { } ecrit = sauve = () => { }; location.reload() };
  $('esDebut').onclick = () => repart(''); $('esSeul').onclick = () => repart('seul');
})();
