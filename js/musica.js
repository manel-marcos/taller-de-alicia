'use strict';
/* La banda sonora. Se compone sola, compás a compás, en la misma tonalidad que las notas de la mesa (re mayor).
   Empieza con una caja de música y suma un instrumento con cada reforma. Dentro de un cajón, la orquesta se va
   llenando a la vez que el cajón: ordenar es lo que hace crecer la canción. */
const hz = m => 440 * 2 ** ((m - 69) / 12);
const ACORDES = { D: [50, 57, 61, 66], Bm: [47, 57, 62, 66], G: [43, 59, 62, 66], A: [45, 57, 62, 64], Em: [40, 59, 62, 67], Fm: [42, 57, 61, 64], E9: [40, 56, 62, 66] };
const PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86];   // re mi fa# la si, dos octavas
/** Cada canción: compases, tempo, aire (0 recto, .16 con balanceo) y dibujo de la melodía en grados de la escala. */
const CANCIONES = [
  { n: 'Tarde de hilos', bpm: 70, aire: 0, A: ['D', 'Bm', 'G', 'A'], B: ['G', 'A', 'Fm', 'Bm'], mel: [[5, 0], [4, 3], [3, 4], [1, 6]] },
  { n: 'Lluvia en el cristal', bpm: 63, aire: 0, A: ['G', 'Fm', 'Em', 'A'], B: ['Bm', 'G', 'D', 'A'], mel: [[7, 0], [6, 2], [5, 5]] },
  { n: 'Paseo del gato', bpm: 80, aire: .16, A: ['D', 'G', 'Em', 'A'], B: ['Bm', 'Em', 'G', 'A'], mel: [[3, 0], [4, 1], [5, 3], [3, 4], [2, 6]] },
  { n: 'Faroles', bpm: 66, aire: .08, A: ['Bm', 'G', 'D', 'A'], B: ['Em', 'Fm', 'G', 'A'], mel: [[4, 0], [5, 2], [7, 4], [5, 7]] },
];
const Musica = {
  c: null, k: 0, t: 0, i: 0, modo: 'taller', llena: 1, extra: 0, _it: null,
  /** Nodos fijos: colchón, eco de sala y filtro de noche. Sirve igual para el audio en vivo y para medirlo aparte. */
  monta(c, salida, ruido) {
    this.c = c; this.ruido = ruido; this.duck = c.createGain(); this.duck.gain.value = 1; this.fil = c.createBiquadFilter(); this.fil.type = 'lowpass'; this.fil.frequency.value = this.noche() ? 2800 : 6500; this.fil.connect(this.duck); this.duck.connect(salida);
    this.eco = c.createConvolver(); const n = Math.floor(c.sampleRate * 2.4), b = c.createBuffer(2, n, c.sampleRate), r = azar(5); for (let h = 0; h < 2; h++) { const d = b.getChannelData(h); let a = 0; for (let j = 0; j < n; j++) { a += ((r() * 2 - 1) - a) * .32; d[j] = a * (1 - j / n) ** 3.2; } } this.eco.buffer = b; this.env = c.createGain(); this.env.gain.value = .5; this.env.connect(this.eco); this.eco.connect(this.fil);
    this.pf = c.createBiquadFilter(); this.pf.type = 'lowpass'; this.pf.frequency.value = 760; this.pg = c.createGain(); this.pg.gain.value = .012; this.pf.connect(this.pg); this.pg.connect(this.fil);
    this.pad = [0, 1, 2, 3].map(j => { const o = c.createOscillator(); o.type = 'triangle'; o.detune.value = [-4, 3, -2, 5][j]; o.frequency.value = hz(ACORDES.D[j] + (j ? 0 : 12)); o.connect(this.pf); o.start(); return o; });
    this.llu = c.createGain(); this.llu.gain.value = 0; const lf = c.createBiquadFilter(), ln = c.createBufferSource(); lf.type = 'bandpass'; lf.frequency.value = 1500; lf.Q.value = .35; ln.buffer = ruido; ln.loop = true; ln.connect(lf); lf.connect(this.llu); this.llu.connect(this.duck); ln.start();
  },
  arranca(c, salida, ruido) {
    this.monta(c, salida, ruido); this.k = Guardado.d.emisora || 0; this.t = c.currentTime + .3; this.i = 0; this.lluvia(this._ll);
    this._it = setInterval(() => { if (document.hidden || c.state !== 'running') return; if (this.t < c.currentTime) this.t = c.currentTime + .08; while (this.t < c.currentTime + .4) this.corchea(); }, 120);
  },
  noche() { const h = new Date().getHours(); return h >= 21 || h < 7; },
  /** Cuántos instrumentos suenan ahora: los ganados, repartidos según lo lleno que está el cajón. */
  voces() { const n = Math.min(6, Avance.capas()) + (this.extra > 0 ? 6 : 0); return Math.min(6, this.modo === 'mesa' ? Math.round(n * (.3 + .7 * this.llena)) : n); },
  lugar(m) { this.modo = m; this.llena = m === 'mesa' ? 0 : 1; this.lluvia(m === 'taller' && Avance.sigue() === '2.3'); },
  tension(k) { this.llena = k; },
  lluvia(si) { this._ll = si; if (this.c) this.llu.gain.setTargetAtTime(si ? .05 : 0, this.c.currentTime, 1.2); },
  baja(v, t = .4) { if (this.c) this.duck.gain.setTargetAtTime(v, this.c.currentTime, t); },
  /** Se gana un instrumento: la canción vuelve al principio para que se oiga entrar. */
  capa() { this.i = 0; this.modo = 'taller'; this.llena = 1; },
  cambia() { this.k = (this.k + 1) % CANCIONES.length; this.i = 0; Guardado.d.emisora = this.k; Guardado.guarda(); return CANCIONES[this.k].n; },
  /** El tocadiscos pone la orquesta entera durante unos compases, aunque falten instrumentos por llegar. */
  disco() { this.extra = 64; this.i = 0; },

  /* ---- instrumentos ---- */
  _n(tipo, f, t, v, a, d, o = {}) { const c = this.c, n = c.createOscillator(), G = c.createGain(); n.type = tipo; n.frequency.setValueAtTime(f, t); if (o.baja) n.frequency.exponentialRampToValueAtTime(o.baja, t + d * .7); if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 4.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .006, t + .35); l.connect(lg); lg.connect(n.frequency); l.start(t); l.stop(t + a + d + .05); } G.gain.value = 0; G.gain.setValueAtTime(0.00001, t); G.gain.linearRampToValueAtTime(v, t + a); G.gain.exponentialRampToValueAtTime(.00008, t + a + d); n.connect(G); G.connect(o.sal || this.fil); if (o.eco !== 0) { G.connect(this.env); } n.start(t); n.stop(t + a + d + .06); },
  _r(f, q, t, v, d, tipo = 'bandpass') { const c = this.c, n = c.createBufferSource(), k = c.createBiquadFilter(), G = c.createGain(); n.buffer = this.ruido; k.type = tipo; k.frequency.value = f; k.Q.value = q; G.gain.value = 0; G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(v, t + .003); G.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(k); k.connect(G); G.connect(this.fil); n.start(t, (this.i * .137) % .7); n.stop(t + d + .02); },
  caja(m, t, v = 1) { const f = hz(m); this._n('sine', f, t, .1 * v, .004, 1.7); this._n('sine', f * 3.01, t, .018 * v, .002, .5); this._n('sine', f * 5.4, t, .008 * v, .001, .12); },
  kalimba(m, t, v = 1) { const f = hz(m); this._n('sine', f, t, .078 * v, .003, .75); this._n('triangle', f * 2.76, t, .008 * v, .001, .09); },
  bajo(m, t, v = 1) { this._n('sine', hz(m), t, .15 * v, .015, .95, { eco: 0 }); this._n('triangle', hz(m) * 2, t, .018 * v, .01, .4, { eco: 0 }); },
  cuerdas(ac, t, d) { const c = this.c, f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(980, t + d * .5); f.frequency.linearRampToValueAtTime(420, t + d + 1); f.connect(this.fil); f.connect(this.env); ac.slice(1).forEach((m, j) => { const o = c.createOscillator(), G = c.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(m + 12); o.detune.value = [-7, 5, 8][j]; G.gain.value = 0; G.gain.setValueAtTime(0.0001, t); G.gain.linearRampToValueAtTime(.034, t + d * .45); G.gain.linearRampToValueAtTime(.0001, t + d + .7); o.connect(G); G.connect(f); o.start(t); o.stop(t + d + .8); }); },
  flauta(m, t, d) { this._n('triangle', hz(m), t, .062, .09, d, { vib: 1 }); this._n('sine', hz(m) * 2, t, .008, .06, d * .7); },
  piano(ac, t, v = 1) { ac.slice(1).forEach((m, j) => { this._n('sine', hz(m), t + j * .012, .046 * v, .006, 1.1); this._n('sine', hz(m) * 2, t + j * .012, .008 * v, .004, .4); }); },

  /** Una corchea: decide qué toca cada instrumento y adelanta el reloj. */
  corchea() {
    const S = CANCIONES[this.k], i = this.i, p = i % 8, comp = Math.floor(i / 8), vuelta = Math.floor(comp / 4), esB = vuelta % 4 === 2, ac = ACORDES[(esB ? S.B : S.A)[comp % 4]], paso = 30 / S.bpm / (this.noche() ? .93 : 1), t = this.t + (p % 2 ? paso * S.aire : 0), n = this.voces(), lab = this.modo === 'labor', r = azar(this.k * 977 + comp * 31 + p);
    if (p === 0) { this.pad.forEach((o, j) => o.frequency.setTargetAtTime(hz(ac[j] + (j ? 0 : 12)), t, .5)); this.fil.frequency.setTargetAtTime(this.noche() ? 2800 : 6500, t, 1); }
    /* melodía: un motivo que se repite, sube o responde según el compás; en los compases pares respira */
    const resp = comp % 4, sube = [0, -1, 1, -2][resp] + (esB ? 2 : 0) + (vuelta % 4 === 3 ? 1 : 0), calla = this.modo === 'mesa' && this.llena < .15 && resp % 2 === 1; if (!calla) for (const [g_, q] of S.mel) if (q === p && !(resp === 3 && q > 4)) this.caja(PENTA[lim(g_ + sube, 0, 10)] + (n > 2 && vuelta % 2 ? 12 : 0) - (n > 2 && vuelta % 2 ? 0 : 0), t, (p ? .75 : 1) * (n > 4 ? .85 : 1));
    if (resp === 3 && p === 4 && r() < .6) this.caja(PENTA[lim(5 + sube, 0, 10)] + 12, t, .5);
    if (n >= 1) { const z = [0, 2, 1, 3, 2, 1, 3, 2][p]; if (!(vuelta % 4 === 0 && comp % 2 && p > 5)) this.kalimba(ac[z ? z : 1] + (z ? 0 : 0), t, p % 4 ? .7 : 1); }
    if (n >= 2 && !lab) { if (p === 0) this.bajo(ac[0] < 43 ? ac[0] + 12 : ac[0], t); if (p === 5) this.bajo((ac[0] < 43 ? ac[0] + 12 : ac[0]) + (comp % 2 ? 7 : 0), t, .6); }
    if (n >= 3 && p === 0) this.cuerdas(ac, t, paso * 8);
    if (n >= 4 && !lab) { const v = this.modo === 'mesa' ? .7 : 1; if (p === 0 || p === 5 && comp % 2) { this._n('sine', 92, t, .13 * v, .003, .2, { baja: 44, eco: 0 }); } if (p === 2 || p === 6) { this._r(1900, 1.4, t, .07 * v, .05); this._r(5200, .7, t, .04 * v, .1, 'highpass'); } this._r(7600, .8, t, (p % 2 ? .02 : .011) * v, .035, 'highpass'); if (r() < .35) this._r(3000 + r() * 2000, 6, t + r() * paso, .012, .006); }
    if (n >= 5 && vuelta % 2 === 1) { if (p === 0) this.flauta(ac[3] + (comp % 2 ? 0 : 12), t, paso * 5); if (p === 6 && comp % 2) this.flauta(ac[2] + 12, t, paso * 1.6); }
    if (n >= 6) { if (p === 3 || p === 6) this.piano(ac, t, p === 3 ? 1 : .7); if (p === 7 && comp % 4 === 3) [5, 6, 7, 8].forEach((x, j) => this.caja(PENTA[x] + 12, t + j * paso / 4, .35)); }
    if (this.extra > 0) this.extra--; this.i++; this.t += paso;
  },
};
