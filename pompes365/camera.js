/* La caméra : l'image, le compteur qui voit les coudes, la vidéo avec le chiffre dedans. Rien ne part d'ici. */
const CAM = (() => {
  const $ = s => document.querySelector(s), v = $('#flux'), vue = $('#vue'), traits = $('#traits'), g = vue.getContext('2d'), h = traits.getContext('2d');
  const OS = [[11, 13], [13, 15], [12, 14], [14, 16], [11, 12], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  let flux = null, rec = null, bouts = [], S = C.compteur(), o = {}, tourne = 0, pose = null, etat = '', der = 0, derP = 0, veille = null, vus = 0, AC = null;
  const FORMATS = ['video/mp4;codecs=avc1.42E01F', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const format = () => window.MediaRecorder && FORMATS.find(t => MediaRecorder.isTypeSupported(t));
  const possible = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && format() && vue.captureStream);
  const dis = t => { const c = $('#conseil'); if (c.textContent !== t) c.textContent = t };
  /* un petit coup sec à chaque pompe, deux notes quand le compte du jour est atteint */
  function son(f, quand = 0, d = .09) { if (!AC) return; const t = AC.currentTime + quand, s = AC.createOscillator(), k = AC.createGain(); s.type = 'triangle'; s.frequency.value = f; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.16, t + .008); k.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(k).connect(AC.destination); s.start(t); s.stop(t + d + .02) }
  let charge = null;
  function modele() {
    return charge || (charge = (async () => {
      const V = await import('./lib/vision_bundle.mjs'), f = await V.FilesetResolver.forVisionTasks(new URL('lib/wasm', location.href).href), x = d => ({ baseOptions: { modelAssetPath: new URL('lib/pose_landmarker_lite.task', location.href).href, delegate: d }, runningMode: 'VIDEO', numPoses: 1 });
      try { return await V.PoseLandmarker.createFromOptions(f, x('GPU')) } catch { return V.PoseLandmarker.createFromOptions(f, x('CPU')) }
    })().catch(e => { charge = null; throw e }));
  }
  function taille() { if (!v.videoWidth || (rec && vue.width)) return; const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)), W = Math.round(v.videoWidth * k / 2) * 2, H = Math.round(v.videoHeight * k / 2) * 2; if (vue.width !== W || vue.height !== H) { vue.width = traits.width = W; vue.height = traits.height = H } }
  function dessine() {
    taille(); const W = vue.width, H = vue.height, k = Math.max(W / v.videoWidth, H / v.videoHeight); g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(v, (W - v.videoWidth * k) / 2, (H - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k); g.restore();
    /* le chiffre dans la vidéo : c'est ce que l'ami verra */
    const u = Math.min(W, H) / 480, n = String(S.n); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = `900 ${76 * u}px Archivo, sans-serif`; const a = g.measureText(n).width; g.font = `700 ${21 * u}px Archivo, sans-serif`; const b = g.measureText(o.titre).width, w = Math.max(a, b) + 32 * u;
    const x = W - 16 * u - w, y = 16 * u; /* en haut à droite : le corps et les mains sont en bas */
    g.fillStyle = 'rgba(7,9,13,.8)'; g.beginPath(); g.roundRect(x, y, w, 118 * u, 18 * u); g.fill(); g.fillStyle = '#fff'; g.fillText(o.titre, x + 16 * u, y + 32 * u); g.font = `900 ${76 * u}px Archivo, sans-serif`; g.fillText(n, x + 16 * u, y + 100 * u);
  }
  function corps(L) { const W = traits.width, H = traits.height; h.clearRect(0, 0, W, H); if (!L) return; const ok = i => (L[i].visibility ?? 1) >= .5; h.lineWidth = 5; h.lineCap = 'round'; h.strokeStyle = 'rgba(255,255,255,.85)'; for (const [a, b] of OS) if (ok(a) && ok(b)) { h.beginPath(); h.moveTo(W - L[a].x * W, L[a].y * H); h.lineTo(W - L[b].x * W, L[b].y * H); h.stroke() } }
  function analyse(L, W) {
    if (L) vus++; corps(L); const T = rec ? S : { ...S, n: 0 }, avant = T.n, c = C.voit(T, L, vue.width / vue.height, W);
    if (!rec) return dis(/Descends|Remonte/.test(c) ? 'Tu es bien placé. Enregistre.' : L ? c : 'Pose ton téléphone par terre, à deux mètres, et mets-toi de profil.');
    dis(c); if (S.n > avant) compte();
  }
  function compte() { const n = S.n, p = $('#camN').parentElement; $('#camN').textContent = n; image(); p.classList.remove('top'); void p.offsetWidth; p.classList.add('top'); if (n === o.but) { son(660); son(880, .11, .2) } else son(n > o.but ? 520 : 440); o.compte && o.compte(n) }
  function boucle(t) {
    if (!tourne) return; requestAnimationFrame(boucle); if (v.readyState < 2 || !v.videoWidth) return;
    if (t - der > 30) { der = t; dessine() }
    if (pose && t - derP > 45) { derP = t; let r = null; try { r = pose.detectForVideo(v, performance.now()) } catch { pose = null; etat = 'non'; dis('Le compteur s’est arrêté. Continue, tu noteras ton nombre à la fin.'); return } analyse(r.landmarks && r.landmarks[0], r.worldLandmarks && r.worldLandmarks[0]) }
  }
  async function ouvre(x) {
    o = x; S = C.compteur(); vus = 0; etat = ''; $('#camN').textContent = 0; dis('Ouverture de la caméra…');
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume().catch(() => { }) } catch { }
    flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    if (o.fini) return ferme(); v.srcObject = flux; await v.play().catch(() => { }); tourne = 1; requestAnimationFrame(boucle);
    navigator.wakeLock && navigator.wakeLock.request('screen').then(w => veille = w).catch(() => { });
    dis('Préparation du compteur…'); const ici = o; try { const p = await modele(); if (ici === o && tourne) { pose = p; etat = 'oui' } } catch { if (ici === o && tourne) { etat = 'non'; dis('Le compteur ne marche pas ici. Filme-toi, tu noteras ton nombre à la fin.') } }
  }
  function demarre() { S = C.compteur(); $('#camN').textContent = 0; taille(); bouts = []; vig = ''; rec = new MediaRecorder(vue.captureStream(30), { mimeType: format(), videoBitsPerSecond: o.but > 60 ? 3e5 : 5e5 }); rec.ondataavailable = e => e.data.size && bouts.push(e.data); rec.start(1000); if (etat !== 'non') dis(etat ? 'Mets-toi en place.' : 'Préparation du compteur…') }
  /* la petite image : prise en pleine pompe, pas quand on revient arrêter la caméra */
  let vig = ''; function image() { try { const c = document.createElement('canvas'), W = 198, H = 264, k = Math.max(W / v.videoWidth, H / v.videoHeight), x = c.getContext('2d'); c.width = W; c.height = H; x.translate(W, 0); x.scale(-1, 1); x.drawImage(v, (W - v.videoWidth * k) / 2, (H - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k); vig = c.toDataURL('image/jpeg', .6) } catch { } }
  /* rend la vidéo, le nombre compté (null si le compteur n'a pas pu servir) et une petite image */
  async function arrete() { const r = rec; if (!r) return null; if (!vig) image();
    await new Promise(ok => { r.onstop = ok; r.state === 'inactive' ? ok() : r.stop() }); const n = etat === 'oui' ? S.n : null; rec = null; ferme(); return { blob: new Blob(bouts, { type: r.mimeType.split(';')[0] }), n, vig } }
  function ferme() { o.fini = true; tourne = 0; pose = null; if (rec) { rec.onstop = null; try { rec.stop() } catch { } rec = null } if (flux) flux.getTracks().forEach(t => t.stop()); flux = null; v.srcObject = null; h.clearRect(0, 0, traits.width, traits.height); veille && veille.release().catch(() => { }); veille = null }
  return { possible, ouvre, demarre, arrete, ferme, filme: () => !!rec, essai: { voit: analyse, n: () => S.n, vus: () => vus, etat: () => etat } };
})();
