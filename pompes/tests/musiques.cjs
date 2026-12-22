/* Fabrique les quatre morceaux de fond (../musiques/*.mp3) : tout est composé ici, note par note, avec des sons calculés.
   Usage : node musiques.cjs [energie,rap,…]  (serveur local sur 8131 et ffmpeg nécessaires). Les tempos doivent rester ceux de STYLES dans ../musique.js. */
const { chromium } = require('playwright'); const fs = require('fs'), { execFileSync } = require('child_process');
const dans = async ({ bpm, mes, id }) => {
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  /* ---------- petits instruments (dans un contexte hors ligne) ---------- */
  function atelier(c, bpm) {
    let g = 7; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647;
    const pas = 60 / bpm / 4, sr = c.sampleRate;
    const bruit = c.createBuffer(1, sr * 2, sr), b = bruit.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = alea() * 2 - 1;
    const fin = c.createDynamicsCompressor(); fin.threshold.value = -14; fin.ratio.value = 4; fin.attack.value = .004; fin.release.value = .16; fin.connect(c.destination);
    const rep = c.createConvolver(), ir = c.createBuffer(2, sr * 1.5, sr);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (alea() * 2 - 1) * (1 - i / d.length) ** 3.2 }
    rep.buffer = ir; const rg = c.createGain(); rg.gain.value = .5; rep.connect(rg).connect(fin);
    const pompe = c.createGain(); pompe.connect(fin); // baisse à chaque grosse caisse
    const env = (t, a, v, d, dest) => { const n = c.createGain(); n.gain.setValueAtTime(0, t); n.gain.linearRampToValueAtTime(v, t + a); n.gain.exponentialRampToValueAtTime(.0008, t + a + d); n.gain.linearRampToValueAtTime(0, t + a + d + .01); n.connect(dest); return n };
    const osc = (type, f, t, d, dest, det = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(dest); o.start(t); o.stop(t + d); return o };
    const filtre = (type, f, q, dest) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(dest); return n };
    const souffle = (t, d, dest) => { const s = c.createBufferSource(); s.buffer = bruit; s.loop = true; s.connect(dest); s.start(t, alea() * 1.5); s.stop(t + d) };
    const cote = (x, dest) => { const p = c.createStereoPanner(); p.pan.value = x; p.connect(dest); return p };
    const envoi = (v, n) => { const e = c.createGain(); e.gain.value = v; e.connect(rep); n.connect(e) };
    return {
      pas, pompe, alea,
      creux(t, v = .35, d = .22) { pompe.gain.setValueAtTime(v, t); pompe.gain.linearRampToValueAtTime(1, t + d) },
      caisse(t, v = .9, f = 50, d = .32) { const o = osc('sine', f, t, d + .1, env(t, .002, v, d, fin)); o.frequency.setValueAtTime(f * 3.6, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); souffle(t, .02, filtre('highpass', 1800, .5, env(t, .001, v * .16, .015, fin))) },
      claque(t, v = .4) { const n = filtre('bandpass', 1900, .8, env(t, .002, v, .17, fin)); envoi(.35, n); souffle(t, .25, n); osc('triangle', 190, t, .12, env(t, .001, v * .5, .08, fin)) },
      cym(t, v = .12, d = .04) { const p = cote(.22, fin); souffle(t, d + .05, filtre('highpass', 7600, .7, env(t, .001, v, d, p))) },
      basse(t, m, d, v = .4, cut = 520) { const f = filtre('lowpass', cut, 3, env(t, .006, v, d, pompe)); f.frequency.setValueAtTime(cut * 2.2, t); f.frequency.exponentialRampToValueAtTime(cut, t + .12); osc('sawtooth', hz(m), t, d + .05, f); osc('sine', hz(m), t, d + .05, env(t, .006, v * .9, d, pompe)) },
      b808(t, m, d, v = .6) { const s = c.createWaveShaper(), n = 512, k = new Float32Array(n); for (let i = 0; i < n; i++) k[i] = Math.tanh((i / n * 2 - 1) * 3.2); s.curve = k; const e = env(t, .004, v, d, filtre('lowpass', 1100, .6, fin)); s.connect(e); const o = osc('sine', hz(m), t, d + .05, s); o.frequency.setValueAtTime(hz(m) * 2.1, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .05) },
      nappe(t, notes, d, v = .1, cut = 900, att = .3) { const g2 = c.createGain(); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(v, t + att); g2.gain.setValueAtTime(v, t + d - .12); g2.gain.linearRampToValueAtTime(0, t + d + .15); g2.connect(pompe); envoi(.5, g2); const f = filtre('lowpass', cut, .6, g2); for (const m of notes) for (const x of [-9, 8]) osc('sawtooth', hz(m), t, d + .2, f, x) },
      accord(t, notes, d, v = .13, cut = 1500) { const e = env(t, .004, v, d, pompe); envoi(.35, e); const f = filtre('lowpass', cut, 1.2, e); f.frequency.setValueAtTime(cut * 2.4, t); f.frequency.exponentialRampToValueAtTime(cut * .6, t + d); for (const m of notes) for (const x of [-11, 0, 12]) osc('sawtooth', hz(m), t, d + .05, f, x) },
      lead(t, m, d, v = .14) { const e = env(t, .006, v, d, cote(-.12, pompe)); envoi(.45, e); const f = filtre('lowpass', 4200, 1, e); osc('square', hz(m), t, d + .05, f, -5); osc('sawtooth', hz(m), t, d + .05, f, 6) },
      cloche(t, m, d = .9, v = .2) { const e = env(t, .002, v, d, cote(.15, fin)); envoi(.7, e); const p = c.createOscillator(), pg = c.createGain(); p.frequency.value = hz(m) * 3.01; pg.gain.setValueAtTime(hz(m) * 1.5, t); pg.gain.exponentialRampToValueAtTime(1, t + d * .5); const o = osc('sine', hz(m), t, d + .05, e); p.connect(pg).connect(o.frequency); p.start(t); p.stop(t + d + .05) },
      piano(t, m, d = 1.2, v = .15) { const e = env(t, .005, v, d, pompe); envoi(.3, e); const p = c.createOscillator(), pg = c.createGain(); p.frequency.value = hz(m); pg.gain.setValueAtTime(hz(m) * .9, t); pg.gain.exponentialRampToValueAtTime(hz(m) * .08, t + d * .6); const o = osc('sine', hz(m), t, d + .05, e); p.connect(pg).connect(o.frequency); p.start(t); p.stop(t + d + .05); osc('sine', hz(m) * 2, t, d * .4, env(t, .003, v * .12, d * .3, pompe)) },
      corde(t, m, d, v = .1, x = 0) { const e = env(t, .012, v, d, cote(x, pompe)); envoi(.4, e); const f = filtre('lowpass', 2100, .7, e); osc('sawtooth', hz(m), t, d + .05, f, -7); osc('sawtooth', hz(m), t, d + .05, f, 7) },
      cuivre(t, notes, d, v = .1) { const g2 = c.createGain(); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(v, t + .07); g2.gain.setValueAtTime(v * .85, t + d - .1); g2.gain.linearRampToValueAtTime(0, t + d + .1); g2.connect(fin); envoi(.55, g2); const f = filtre('lowpass', 700, .8, g2); f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1700, t + .16); f.frequency.linearRampToValueAtTime(1000, t + d); for (const m of notes) for (const y of [-6, 6]) osc('sawtooth', hz(m), t, d + .15, f, y) },
      taiko(t, v = .8, f = 72, x = 0) { const e = env(t, .003, v, .42, cote(x, fin)); envoi(.35, e); const o = osc('sine', f, t, .5, e); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); souffle(t, .1, filtre('lowpass', 900, .5, env(t, .002, v * .45, .07, fin))) },
      cymbale(t, v = .16) { const e = env(t, .003, v, 1.6, fin); envoi(.3, e); souffle(t, 1.7, filtre('highpass', 4200, .5, e)) },
      vinyle(t, d, v = .012) { const n = c.createGain(); n.gain.value = v; n.connect(fin); souffle(t, d, filtre('bandpass', 2600, .4, n)); for (let x = t; x < t + d; x += .1 + alea() * .5) souffle(x, .004, filtre('highpass', 1500, .5, env(x, .001, v * 7 * alea(), .003, fin))) }
    };
  }

  /* ---------- les quatre morceaux ---------- */
  const COMPO = {
    energie(a, M) {
      const A = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]], B = [33, 29, 36, 31];
      const L = [[[0, 76], [3, 72], [6, 74], [8, 76], [11, 79], [14, 76]], [[0, 72], [3, 72], [6, 74], [8, 72], [11, 69], [14, 72]], [[0, 76], [3, 79], [6, 76], [8, 74], [11, 72], [14, 74]], [[0, 74], [3, 71], [6, 74], [8, 79], [11, 74], [14, 71]]];
      for (let m = 0; m < M; m++) {
        const t = m * 16 * a.pas, k = m % 4, suite = m >= M / 2, coupe = m % 8 === 7;
        for (let q = 0; q < 4; q++) { const x = t + q * 4 * a.pas; if (!(coupe && q === 3)) { a.caisse(x, .95); a.creux(x) } if (q % 2) a.claque(x, .42); a.cym(x + 2 * a.pas, .17, .11) }
        for (let s = 0; s < 16; s++) { if (s % 4 > 1) a.basse(t + s * a.pas, B[k] + (s === 15 ? 12 : 0), a.pas * .85, .4, 480); if (m % 8 > 3 || suite) a.cym(t + s * a.pas, s % 2 ? .035 : .06, .025) }
        for (const s of [0, 3, 6, 8, 11, 14]) a.accord(t + s * a.pas, A[k], .2, .1, suite ? 1900 : 1200);
        if (suite) for (const [s, n] of L[k]) a.lead(t + s * a.pas, n, .22, .12);
        if (coupe) for (let s = 12; s < 16; s++) a.claque(t + s * a.pas, .16 + (s - 12) * .08);
      }
      a.cymbale(0, .12); a.cymbale(M * 8 * a.pas, .16);
    },
    rap(a, M) {
      const B = [38, 34, 31, 33], A = [[50, 53, 57], [50, 53, 58], [50, 55, 58], [49, 52, 57]];
      const L = [[[[0, 74], [4, 77], [8, 81], [12, 79]], [[0, 77], [6, 76], [8, 74]]], [[[0, 74], [4, 77], [8, 82], [12, 81]], [[0, 77], [6, 74]]], [[[0, 74], [4, 79], [8, 82], [12, 81]], [[0, 79], [6, 77], [8, 74]]], [[[0, 73], [4, 76], [8, 81], [12, 79]], [[0, 76], [6, 73], [8, 69]]]];
      for (let m = 0; m < M; m++) {
        const t = m * 16 * a.pas, k = (m >> 1) % 4, i = m % 2, coups = i ? [0, 3, 10] : [0, 10];
        coups.forEach((s, j) => { const x = t + s * a.pas, d = ((coups[j + 1] || 16) - s) * a.pas; a.caisse(x, .8, 52, .2); a.b808(x, B[k] + (i && s === 10 ? 12 : 0), Math.min(d, .75), .5) });
        a.claque(t + 8 * a.pas, .55);
        for (let s = 0; s < 16; s += 2) a.cym(t + s * a.pas, s % 4 ? .09 : .14, .03);
        if (i) for (let r = 0; r < 6; r++) a.cym(t + (12 + r * 2 / 3) * a.pas, .05 + r * .014, .02);
        if (m % 4 === 2) a.cym(t + 6 * a.pas, .13, .16);
        if (!i) a.nappe(t, A[k], 32 * a.pas, .035, 700, .2);
        for (const [s, n] of L[k][i]) { a.cloche(t + s * a.pas, n, .8, .17); if (m >= M / 2) a.cloche(t + (s + 3) * a.pas, n - 12, .5, .06) }
      }
    },
    epique(a, M) {
      const R = [38, 34, 41, 36], A = [[62, 65, 69], [62, 65, 70], [60, 65, 69], [60, 64, 67]], O = [[0, 7, 12, 7], [0, 7, 12, 7]];
      const H = [[74, 77], [77, 74], [72, 69], [72, 76]];
      for (let m = 0; m < M; m++) {
        const t = m * 16 * a.pas, k = m % 4, suite = m >= M / 2;
        for (const [s, v, f, x] of [[0, .85, 62, 0], [3, .4, 88, -.4], [6, .5, 78, .4], [8, .75, 62, 0], [11, .4, 88, .4], [14, .55, 78, -.4]]) a.taiko(t + s * a.pas, v, f, x);
        if (m % 4 === 3) for (let s = 12; s < 16; s++) a.taiko(t + s * a.pas, .4 + (s - 12) * .13, 96 - s, 0);
        for (let s = 0; s < 16; s++) a.corde(t + s * a.pas, R[k] + 12 + O[0][s % 4], .13, s % 4 ? .075 : .12, s % 2 ? .3 : -.3);
        a.nappe(t, A[k], 16 * a.pas, suite ? .045 : .03, 1300, .12); a.basse(t, R[k] - (R[k] > 38 ? 12 : 0), 14 * a.pas, .3, 260);
        if (suite) { a.cuivre(t, [H[k][0] - 12, H[k][0]], 9.5 * a.pas, .06); a.cuivre(t + 10 * a.pas, [H[k][1] - 12, H[k][1]], 5.5 * a.pas, .055) }
        else if (k === 0) a.cuivre(t, [50, 57], 14 * a.pas, .05);
      }
      a.cymbale(0, .2); a.cymbale(M * 8 * a.pas, .22); a.taiko(0, .6, 48);
    },
    chill(a, M) {
      const A = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], B = [41, 40, 38, 36], sw = a.pas * .34;
      const L = [[[2, 76], [6, 79], [10, 76]], [[0, 74], [6, 71], [8, 74]], [[2, 72], [6, 74], [10, 77]], [[0, 76], [6, 74], [10, 72]]];
      a.vinyle(0, M * 16 * a.pas);
      for (let m = 0; m < M; m++) {
        const t = m * 16 * a.pas, k = m % 4, p = s => t + s * a.pas + (s % 4 === 2 ? sw : 0);
        for (const s of [0, 7, 10]) if (s !== 7 || m % 2) { a.caisse(p(s), s ? .5 : .68, 54, .2); a.creux(p(s), .7, .16) }
        a.claque(p(4), .26); a.claque(p(12), .28);
        for (let s = 0; s < 16; s += 2) a.cym(p(s), s % 4 ? .045 : .07, .03);
        A[k].forEach((n, i) => { a.piano(p(0) + i * .014, n + (i ? 0 : 0), 1.9, .13); a.piano(p(10) + i * .01, n, .8, .07) });
        a.basse(p(0), B[k], 5 * a.pas, .26, 240); a.basse(p(10), B[k] + (k % 2 ? 7 : 0), 3.5 * a.pas, .2, 240);
        if (m >= M / 2 || k === 3) for (const [s, n] of L[k]) a.piano(p(s), n, .9, .1);
      }
    }
  };
  const sr = 44100, n = Math.round(mes * 240 / bpm * sr), q = sr * 2, c = new OfflineAudioContext(2, n + q, sr);
  COMPO[id](atelier(c, bpm), mes); const r = await c.startRendering(), o = new Float32Array(n * 2);
  for (let k = 0; k < 2; k++) { const d = r.getChannelData(k); for (let i = 0; i < n + q; i++) o[(i % n) * 2 + k] += d[i] } // la queue est repliée sur le début
  const u = new Uint8Array(o.buffer); let s = ''; for (let k = 0; k < u.length; k += 8190) s += btoa(String.fromCharCode.apply(null, u.subarray(k, k + 8190))); return s;
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:8131/pompes/');
  for (const s of await p.evaluate(() => MU.STYLES)) {
    if (process.argv[2] && !process.argv[2].split(',').includes(s.id)) continue;
    const x = Buffer.from(await p.evaluate(dans, s), 'base64'), f = __dirname + '/sorties/' + s.id, d = s.mes * 240 / s.bpm, sortie = __dirname + '/../musiques/' + s.id + '.mp3';
    fs.writeFileSync(f + '.raw', Buffer.concat([x, x, x]));
    const eq = 'highpass=f=38,bass=g=-5:f=130,equalizer=f=1800:t=q:w=.8:g=3,treble=g=5:f=4500', src = ['-v', 'error', '-y', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', f + '.raw'];
    execFileSync('ffmpeg', [...src, '-af', eq, '-c:a', 'pcm_f32le', f + '.wav']);
    const e = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-i', f + '.wav', '-af', 'ebur128', '-f', 'null', '-']).stderr.toString(), I = +e.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/g).pop().match(/-?[\d.]+/)[0];
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f + '.wav', '-af', `volume=${(-14 - I).toFixed(2)}dB,alimiter=limit=.89:level=0,atrim=${d - .25}:${2 * d + .25},asetpts=PTS-STARTPTS`, '-c:a', 'libmp3lame', '-b:a', '112k', '-map_metadata', '-1', sortie]);
    fs.unlinkSync(f + '.raw'); fs.unlinkSync(f + '.wav'); console.log(s.id, d.toFixed(2) + ' s', Math.round(fs.statSync(sortie).size / 1024) + ' Ko', 'avant réglage ' + I + ' LUFS');
  }
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1) });
