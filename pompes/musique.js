/* Musique de fond de l'enregistrement. Les quatre morceaux (`musiques/`) ont été composés et fabriqués pour ce site par
   `tests/musiques.cjs` : aucun droit d'auteur extérieur. « Ma musique » = un fichier choisi sur l'appareil, gardé sur l'appareil.
   MU.sortie(ac) donne la piste à mettre dans la vidéo ; le volume réglé ne change que le haut-parleur, pas la vidéo. */
(() => {
  const STYLES = [
    { id: 'energie', nom: 'Énergie', mot: 'Électro', bpm: 128, mes: 16 },
    { id: 'rap', nom: 'Rap', mot: 'Basses', bpm: 140, mes: 16 },
    { id: 'epique', nom: 'Épique', mot: 'Tambours', bpm: 116, mes: 16 },
    { id: 'chill', nom: 'Chill', mot: 'Tranquille', bpm: 84, mes: 8 }
  ];
  const faits = {};
  /* le fichier contient la boucle avec un petit bout d'avance de chaque côté : quel que soit le décalage ajouté par le MP3, une fenêtre d'exactement une boucle se répète sans trou */
  const duree = s => s.mes * 240 / s.bpm;
  function boucle(id, c) {
    if (faits[id]) return faits[id];
    for (const k in faits) delete faits[k]; // un seul morceau gardé en mémoire
    return faits[id] = fetch('musiques/' + id + '.mp3').then(r => { if (!r.ok) throw new Error('absent'); return r.arrayBuffer() })
      .then(b => new Promise((ok, ko) => c.decodeAudioData(b, ok, ko))).catch(e => { delete faits[id]; throw e });
  }

  /* ---------- « Ma musique » : gardée sur l'appareil, à part des vidéos ---------- */
  let DBM = null; const base = () => DBM || (DBM = new Promise((ok, ko) => { const r = indexedDB.open('pompes-musique', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = () => { DBM = null; ko(r.error) } }));
  const range = async (mode, f) => { const d = await base(); return new Promise((ok, ko) => { const t = d.transaction('m', mode), r = f(t.objectStore('m')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ko(t.error) }) };
  const mienne = () => range('readonly', s => s.get('mien')).catch(() => null);
  let lu = null; // lecteur du fichier, lu au fil de l'eau (un morceau entier décodé prendrait près de 100 Mo)
  function lecteur(b) { oublie(); const e = new Audio(); e.src = URL.createObjectURL(b); e.loop = true; e.preload = 'auto'; e.playsInline = true; return lu = { e } }
  function oublie() { if (lu) { lu.e.pause(); URL.revokeObjectURL(lu.e.src); lu = null } }
  /* garde le fichier s'il est lisible ; renvoie son nom */
  async function garde(f) {
    if (f.size > 60e6) throw new Error('trop gros');
    const l = lecteur(f); await new Promise((ok, ko) => { const t = setTimeout(() => ko(new Error('illisible')), 8000); l.e.onloadedmetadata = () => { clearTimeout(t); ok() }; l.e.onerror = () => { clearTimeout(t); ko(new Error('illisible')) }; l.e.load() }).catch(e => { oublie(); throw e });
    const nom = f.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Ma musique'; await range('readwrite', s => s.put({ nom, blob: f }, 'mien')); return nom;
  }

  /* ---------- lecture ---------- */
  let ac = null, tout = null, hp = null, piste = null, src = null, vol = .6, jeton = 0;
  function branche(c) { if (ac === c) return; ac = c; tout = c.createGain(); hp = c.createGain(); tout.connect(hp).connect(c.destination); hp.gain.value = vol; piste = null }
  function coupe() { if (!src) return; const s = src; src = null; const t = ac.currentTime; s.g.gain.cancelScheduledValues(t); s.g.gain.setValueAtTime(s.g.gain.value, t); s.g.gain.linearRampToValueAtTime(0, t + .12); setTimeout(() => { if (s.b) { try { s.b.stop() } catch (e) {} } else if (!src || !src.e) s.e.pause(); s.g.disconnect() }, 160) }
  const seance = v => { try { if (navigator.audioSession) navigator.audioSession.type = v } catch (e) {} }; // iPhone : audible même en mode silencieux
  async function joue(id, c) {
    const j = ++jeton; branche(c); coupe(); if (!id || id === 'aucune') { seance('auto'); return false }
    let s;
    if (id === 'mienne') { if (!lu) { const m = await mienne(); if (!m) return false; if (j !== jeton) return false; lecteur(m.blob) } if (!lu.n) lu.n = c.createMediaElementSource(lu.e); s = { e: lu.e, n: lu.n }; s.n.disconnect() }
    else { const b = await boucle(id, c); if (j !== jeton) return false; s = { b: c.createBufferSource() }; s.n = s.b; s.b.buffer = b; s.b.loop = true; s.b.loopStart = .15; s.b.loopEnd = .15 + duree(STYLES.find(x => x.id === id)) }
    seance('playback'); s.g = c.createGain(); s.g.gain.setValueAtTime(0, c.currentTime); s.g.gain.linearRampToValueAtTime(1, c.currentTime + .15); s.n.connect(s.g).connect(tout);
    if (s.b) s.b.start(0, .15); else { s.e.currentTime = 0; try { await s.e.play() } catch (e) { s.g.disconnect(); return false } if (j !== jeton) { s.e.pause(); return false } }
    src = s; return true;
  }
  window.MU = {
    STYLES, mienne, garde, joue,
    /* d'avance, pour partir en même temps que l'enregistrement */
    async prepare(id, c) { try { if (id === 'mienne') { const m = !lu && await mienne(); if (m && !lu) lecteur(m.blob) } else if (id && id !== 'aucune') await boucle(id, c) } catch (e) {} },
    /* à appeler dans le geste : prépare le fichier perso pour qu'il puisse partir après l'ouverture de la caméra */
    arme() { if (lu && lu.e.paused) lu.e.play().then(() => { if (!src || src.e !== lu.e) lu.e.pause() }).catch(() => {}) },
    stop() { jeton++; if (ac) coupe(); seance('auto') },
    volume(v) { vol = v; if (hp) hp.gain.setTargetAtTime(v, ac.currentTime, .03) },
    muet(m) { if (tout) tout.gain.setTargetAtTime(m ? 0 : 1, ac.currentTime, .04) },
    sortie(c) { branche(c); tout.gain.cancelScheduledValues(0); tout.gain.value = 1; if (!piste) { piste = c.createMediaStreamDestination(); tout.connect(piste) } return piste.stream.getAudioTracks()[0] },
    get active() { return !!src }
  };
})();
