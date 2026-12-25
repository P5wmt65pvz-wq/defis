/* Les vidéos : la base du navigateur, la caméra, la vignette et le film du défi. Clé d'une vidéo : « défi|personne|jour ». */
const VID = (() => {
  let base = null; const index = new Map(), urls = new Map();
  const db = () => base || (base = new Promise((ok, ko) => { const r = indexedDB.open('defi', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error) }));
  const acte = async (mode, f) => { const d = await db(); return new Promise((ok, ko) => { const t = d.transaction('videos', mode), r = f(t.objectStore('videos')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ko(t.error || new Error('base')) }) };
  async function charge() {
    try { const d = await db(); await new Promise(ok => { const c = d.transaction('videos').objectStore('videos').openCursor(); c.onsuccess = () => { const x = c.result; if (!x) return ok(); index.set(x.key, { vig: x.value.vig || '', t: x.value.t || 0, n: x.value.n || 0 }); x.continue() }; c.onerror = () => ok() }) } catch { }
  }
  /* plus de place : on lâche d'abord les vidéos des autres, les plus vieilles */
  async function range(k, v, moi) {
    for (let i = 0; i < 4; i++) try { await acte('readwrite', s => s.put(v, k)); if (urls.has(k)) { URL.revokeObjectURL(urls.get(k)); urls.delete(k) } index.set(k, { vig: v.vig || '', t: v.t || 0, n: v.n || 0 }); return true }
      catch { const l = [...index].filter(([x]) => x.split('|')[1] !== moi && x !== k).sort((a, b) => a[1].t - b[1].t).slice(0, 5); if (!l.length) return false; for (const [x] of l) await jette(x) }
    return false;
  }
  const lit = k => acte('readonly', s => s.get(k)).catch(() => null);
  async function jette(k) { try { await acte('readwrite', s => s.delete(k)) } catch { } index.delete(k); if (urls.has(k)) { URL.revokeObjectURL(urls.get(k)); urls.delete(k) } }
  async function url(k) { if (urls.has(k)) return urls.get(k); const v = await lit(k); if (!v) return ''; const u = URL.createObjectURL(v.blob); urls.set(k, u); return u }

  const attend = (el, ev, ms = 6000) => new Promise((ok, ko) => { const f = setTimeout(() => ko(new Error(ev)), ms); el.addEventListener(ev, () => { clearTimeout(f); ok() }, { once: true }); el.addEventListener('error', () => { clearTimeout(f); ko(new Error('lecture')) }, { once: true }) });
  async function ouvre(blob) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(blob); v.load(); if (v.readyState < 2) await attend(v, 'loadeddata'); return v }
  const couvre = (g, s, sw, sh, W, H) => { const k = Math.max(W / sw, H / sh); g.drawImage(s, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k) };
  async function vignette(blob) {
    try { const v = await ouvre(blob); try { v.currentTime = Math.min(1, (isFinite(v.duration) ? v.duration : 2) / 2); await attend(v, 'seeked', 2500) } catch { }
      const c = document.createElement('canvas'); c.width = 216; c.height = 288; couvre(c.getContext('2d'), v, v.videoWidth, v.videoHeight, 216, 288); URL.revokeObjectURL(v.src); return c.toDataURL('image/jpeg', .72) } catch { return '' }
  }
  const FORMATS = son => (son ? ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'] : ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']);
  const format = son => window.MediaRecorder ? FORMATS(son).find(t => MediaRecorder.isTypeSupported(t)) : null;
  const peutFilmer = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && format(false) && HTMLCanvasElement.prototype.captureStream);

  /* l'étiquette collée dans la vidéo : le jour, le défi, et le chrono si le défi se compte en secondes */
  function etiquette(g, W, titre, sous, u = W / 480) {
    g.save(); g.font = 44 * u + 'px Bagel, sans-serif'; const a = g.measureText(titre).width; g.font = '700 ' + 19 * u + 'px Rubik, sans-serif'; const w = Math.max(a, g.measureText(sous).width) + 32 * u, h = 88 * u, x = 16 * u, y = 16 * u;
    g.translate(x + w / 2, y + h / 2); g.rotate(-.025); g.fillStyle = '#2B1660'; g.beginPath(); g.roundRect(-w / 2 - 4 * u, -h / 2 - 4 * u, w + 8 * u, h + 13 * u, 20 * u); g.fill(); g.fillStyle = '#FFF9EA'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16 * u); g.fill();
    g.fillStyle = '#2B1660'; g.textAlign = 'left'; g.font = 44 * u + 'px Bagel, sans-serif'; g.fillText(titre, -w / 2 + 16 * u, 4 * u); g.font = '700 ' + 19 * u + 'px Rubik, sans-serif'; g.fillText(sous, -w / 2 + 16 * u, 30 * u); g.restore();
  }
  class Camera {
    constructor(canvas, o) { this.c = canvas; this.g = canvas.getContext('2d'); this.o = o; this.face = 'user'; this.v = document.createElement('video'); this.v.muted = true; this.v.playsInline = true; this.son = !!o.son; this.debut = 0 }
    async ouvre() {
      this.lache(); const F = { facingMode: this.face, width: { ideal: 640 }, height: { ideal: 480 } };
      try { this.flux = await navigator.mediaDevices.getUserMedia({ video: F, audio: this.son }) } catch (e) { if (!this.son) throw e; this.son = false; this.flux = await navigator.mediaDevices.getUserMedia({ video: F, audio: false }) }
      if (this.fini) return this.lache(); this.v.srcObject = this.flux; await this.v.play().catch(() => { }); if (!this.tourne) { this.tourne = true; requestAnimationFrame(t => this.dessine(t)) }
    }
    dessine(t) {
      if (!this.tourne) return; if (t - (this.der || 0) > 30) { this.der = t; const g = this.g, W = this.c.width, H = this.c.height, v = this.v; g.fillStyle = '#2B1660'; g.fillRect(0, 0, W, H);
        if (v.videoWidth) { g.save(); if (this.face === 'user') { g.translate(W, 0); g.scale(-1, 1) } couvre(g, v, v.videoWidth, v.videoHeight, W, H); g.restore() } etiquette(g, W, this.o.titre, this.debut && this.o.chrono ? this.secondes() + ' s' : this.o.sous) }
      requestAnimationFrame(x => this.dessine(x));
    }
    secondes() { return this.debut ? Math.floor((performance.now() - this.debut) / 1000) : 0 }
    demarre() {
      const f = this.c.captureStream(30), s = this.flux && this.flux.getAudioTracks()[0]; if (s) f.addTrack(s); this.bouts = [];
      this.rec = new MediaRecorder(f, { mimeType: format(!!s), videoBitsPerSecond: 900000, audioBitsPerSecond: 64000 }); this.rec.ondataavailable = e => e.data.size && this.bouts.push(e.data); this.rec.start(1000); this.debut = performance.now();
    }
    async arrete() { this.duree = this.secondes(); const r = this.rec; if (!r || r.state === 'inactive') return null; await new Promise(ok => { r.onstop = ok; r.stop() }); return new Blob(this.bouts, { type: r.mimeType.split(';')[0] }) }
    lache() { if (this.flux) this.flux.getTracks().forEach(t => t.stop()); this.flux = null }
    ferme() { this.fini = true; this.tourne = false; try { this.rec && this.rec.state !== 'inactive' && this.rec.stop() } catch { } this.lache(); this.v.srcObject = null }
  }
  /* le film : un petit bout de chaque jour, mis bout à bout dans l'ordre */
  async function film(cles, o, avance = () => { }) {
    const c = document.createElement('canvas'); c.width = 480; c.height = 640; const g = c.getContext('2d'), t = format(false); if (!t || !c.captureStream) throw new Error('film');
    const carton = (a, b) => { g.fillStyle = o.couleur; g.fillRect(0, 0, 480, 640); g.fillStyle = '#2B1660'; g.textAlign = 'center'; g.font = '58px Bagel, sans-serif'; g.fillText(a, 240, 310, 440); g.font = '700 26px Rubik, sans-serif'; g.fillText(b, 240, 356, 440); g.textAlign = 'left' };
    const dodo = ms => new Promise(r => setTimeout(r, ms)), bouts = []; carton(o.titre, o.sous);
    const rec = new MediaRecorder(c.captureStream(30), { mimeType: t, videoBitsPerSecond: 1400000 }); rec.ondataavailable = e => e.data.size && bouts.push(e.data); rec.start(500);
    const tient = async (ms, f) => { const d = performance.now(); while (performance.now() - d < ms) { f(); await new Promise(r => requestAnimationFrame(r)) } }; await tient(900, () => carton(o.titre, o.sous));
    for (let i = 0; i < cles.length; i++) { if (o.stop && o.stop()) break; avance(i + 1, cles.length); const x = await lit(cles[i].k); if (!x) continue; let v; try { rec.pause(); v = await ouvre(x.blob); const D = isFinite(v.duration) ? v.duration : 3; if (D > 2.2) { v.currentTime = D * .4; await attend(v, 'seeked', 2500).catch(() => { }) } await v.play().catch(() => { }); rec.resume(); await tient(cles.length > 60 ? 600 : 1000, () => couvre(g, v, v.videoWidth, v.videoHeight, 480, 640)) } catch { } finally { if (rec.state === 'paused') rec.resume(); if (v) { v.pause(); URL.revokeObjectURL(v.src) } } }
    await tient(1400, () => carton(o.fin, 'Défis entre amis')); await new Promise(ok => { rec.onstop = ok; rec.stop() }); await dodo(0); return new Blob(bouts, { type: t.split(';')[0] });
  }
  return { charge, range, lit, jette, url, index, vignette, peutFilmer, Camera, film };
})();
