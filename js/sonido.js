'use strict';
/* Todo el sonido se sintetiza aquí. Primero el material, la nota por debajo y el fondo al final. */

const ESCALA = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77, 1174.66]; // re mi fa# la si
const BAJOS = { 1: 146.83, 2: 123.47, 3: 110, 4: 164.81, 5: 98, 6: 146.83 };

const Sonido = {
  ctx: null, bus: {}, ruidoBuf: null, voces: 0, ultimaVar: {}, cap: 1, _roce: null,

  /** Se llama en cada toque: crea el audio la primera vez y lo despierta tras una interrupción. */
  despierta() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      try { this.ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return; }
      const c = this.ctx, lim_ = c.createDynamicsCompressor();
      lim_.threshold.value = -9; lim_.ratio.value = 14; lim_.attack.value = .002; lim_.release.value = .12;
      this.sal = c.createGain(); this.sal.gain.value = .9; this.sal.connect(lim_); lim_.connect(c.destination);
      for (const k of ['materiales', 'notas', 'fondo']) { this.bus[k] = c.createGain(); this.bus[k].connect(this.sal); }
      const n = c.sampleRate, b = this.ruidoBuf = c.createBuffer(1, n, n), d = b.getChannelData(0), r = azar(77);
      for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
      this.volumen(); Musica.arranca(c, this.bus.fondo, b);
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },
  volumen() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, v = { materiales: .95, notas: .42, fondo: 1 };
    for (const k in v) this.bus[k].gain.setTargetAtTime(v[k] * Ajuste[k], t, .05);
  },
  listo() { return this.ctx && this.ctx.state === 'running' && this.voces < 64; },

  /* ---- ladrillos ---- */
  _env(bus, v, a, d, t) {
    const G = this.ctx.createGain(); G.gain.setValueAtTime(0.0001, t); G.gain.linearRampToValueAtTime(v, t + a); G.gain.exponentialRampToValueAtTime(.0001, t + a + d); G.connect(this.bus[bus]); return G;
  },
  _vive(n, t, fin) { this.voces++; n.onended = () => { this.voces--; }; n.start(t); n.stop(fin); },
  tono(f, v, d, o = {}) {
    if (!this.listo()) return;
    const c = this.ctx, t = c.currentTime + (o.en || 0), n = c.createOscillator(); n.type = o.t || 'sine';
    n.frequency.setValueAtTime(f, t); if (o.a) n.frequency.exponentialRampToValueAtTime(o.a, t + d);
    n.connect(this._env(o.bus || 'materiales', v, o.at || .002, d, t)); this._vive(n, t, t + d + .05);
  },
  ruido(tipo, f, q, v, d, o = {}) {
    if (!this.listo()) return;
    const c = this.ctx, t = c.currentTime + (o.en || 0), n = c.createBufferSource(), k = c.createBiquadFilter();
    n.buffer = this.ruidoBuf; n.loop = true; n.loopStart = Math.random() * .5; k.type = tipo; k.frequency.setValueAtTime(f, t); if (o.a) k.frequency.exponentialRampToValueAtTime(o.a, t + d); k.Q.value = q;
    n.connect(k); k.connect(this._env(o.bus || 'materiales', v, o.at || .002, d, t)); this._vive(n, t, t + d + .05);
  },

  /* ---- materiales: seis variantes, nunca dos iguales seguidas ---- */
  material(m, v = 1, en = 0) {
    if (!this.listo()) return;
    let i; do i = Math.random() * 6 | 0; while (i === this.ultimaVar[m]); this.ultimaVar[m] = i;
    const k = 1 + (i - 2.5) * .022, w = v * (1 - (i % 3) * .07), o = { en };
    switch (m) {
      case 'boton': this.ruido('highpass', 3200 * k, .7, .3 * w, .014, o); this.tono(2350 * k, .16 * w, .035, o); this.tono(620 * k, .2 * w, .03, o); this.tono(210 * k, .28 * w, .045, o); break;
      case 'hilo': this.ruido('lowpass', 900 * k, .6, .42 * w, .12, { en, at: .018 }); this.ruido('bandpass', 2600 * k, .8, .07 * w, .09, { en: en + .02, at: .02 }); this.tono(150 * k, .14 * w, .07, o); break;
      case 'papel': this.ruido('bandpass', 2400 * k, .9, .3 * w, .07, { en, a: 5200 * k, at: .008 }); this.ruido('lowpass', 500 * k, .6, .3 * w, .05, { en: en + .05 }); break;
      case 'washi': this.ruido('bandpass', 1700 * k, 1.4, .3 * w, .04, o); this.ruido('bandpass', 2500 * k, 1.4, .24 * w, .035, { en: en + .035 }); this.tono(330 * k, .2 * w, .05, { en: en + .06 }); break;
      case 'cuenta': this.tono(3150 * k, .15 * w, .09, o); this.tono(4720 * k, .07 * w, .06, o); this.ruido('highpass', 5000, .7, .12 * w, .008, o); this.tono(3150 * k, .06 * w, .06, { en: en + .062 }); this.tono(3150 * k, .025 * w, .04, { en: en + .1 }); break;
      case 'pincel': this.tono(560 * k, .3 * w, .05, { en, a: 380 * k }); this.tono(1240 * k, .09 * w, .028, o); this.ruido('bandpass', 1500 * k, 1, .16 * w, .02, o); break;
      case 'lapiz': this.tono(820 * k, .24 * w, .045, { en, a: 640 * k }); this.tono(1900 * k, .08 * w, .02, o); this.ruido('bandpass', 2300 * k, 1, .13 * w, .018, o); break;
      case 'tubo': this.tono(260 * k, .22 * w, .06, { en, t: 'triangle' }); this.ruido('bandpass', 1100 * k, .8, .26 * w, .045, o); this.tono(1650 * k, .04 * w, .05, o); break;
      case 'tarro': this.tono(1480 * k, .15 * w, .16, o); this.tono(2230 * k, .07 * w, .11, o); this.tono(300 * k, .22 * w, .05, o); break;
      case 'coge': this.ruido('bandpass', 1500 * k, .8, .09 * w, .025, o); this.tono(480 * k, .05 * w, .03, o); break;
      case 'suelta': this.ruido('lowpass', 700 * k, .6, .2 * w, .05, o); break;
      case 'fieltro': this.ruido('lowpass', 420 * k, .5, .42 * w, .085, { en, at: .008 }); break;
      case 'tic': this.tono(1900 * k, .1 * w, .025, o); this.ruido('highpass', 4000, .7, .08 * w, .01, o); break;
      case 'madera': this.tono(118 * k, .75 * w, .17, { en, a: 78 }); this.tono(236 * k, .3 * w, .1, o); this.tono(505 * k, .16 * w, .06, o); this.ruido('lowpass', 900, .7, .45 * w, .06, o); break;
      case 'tope': this.tono(140 * k, .24 * w, .07, o); this.ruido('lowpass', 500, .7, .2 * w, .05, o); break;
      case 'imprime': this.ruido('bandpass', 3000 * k, 2, .13 * w, .018, o); this.tono(920 * k, .05 * w, .02, { en, t: 'square' }); break;
      case 'puntada': this.ruido('bandpass', 3800 * k, 2, .14 * w, .02, o); this.ruido('bandpass', 1300 * k, 1.2, .16 * w, .11, { en: en + .03, a: 2400 * k, at: .03 }); break;
      case 'rasga': this.ruido('bandpass', 2100, 1, .32 * w, .06, { en, a: 4300 }); this.ruido('highpass', 3600, .8, .22 * w, .05, { en: en + .05 }); break;
      case 'agua': this.ruido('bandpass', 620 * k, 2.2, .3 * w, .5, { en, a: 1500 * k, at: .06 }); this.tono(420 * k, .07 * w, .12, { en, a: 720 }); break;
      case 'telar': this.tono(190 * k, .4 * w, .07, o); this.tono(410 * k, .16 * w, .05, o); this.ruido('bandpass', 1200, .9, .22 * w, .045, o); break;
      case 'hoja': this.ruido('bandpass', 1300, .7, .28 * w, .26, { en, a: 3600, at: .05 }); break;
      case 'vuelco': for (let j = 0; j < 9; j++) this.ruido('bandpass', 900 + Math.random() * 2200, 1.2, .16 * w, .04, { en: en + j * .075 + Math.random() * .04 }); break;
    }
  },

  /* ---- notas ---- */
  nota(i, v = 1, en = 0, larga = .6) {
    const f = ESCALA[lim(Math.round(i), 0, ESCALA.length - 1)];
    this.tono(f, .5 * v, larga, { bus: 'notas', en, at: .004 });
    this.tono(f * 2, .13 * v, larga * .45, { bus: 'notas', en, at: .003 });
    this.tono(f * 3.93, .075 * v, .07, { bus: 'notas', en });
  },
  /** Altura continua (0 grave, 1 aguda) para los carriles. */
  altura(t, v = 1, en = 0) { this.nota(t * (ESCALA.length - 1), v, en); },
  bajo(v = 1, en = 0) { const f = BAJOS[this.cap] || 146.83; this.tono(f, .5 * v, 1.3, { bus: 'notas', en, at: .01 }); this.tono(f * 3, .16 * v, .8, { bus: 'notas', en, at: .01 }); this.tono(f * 4, .1 * v, .5, { bus: 'notas', en, at: .01 }); },
  acorde(grande, sube = 0) {
    const a = grande ? [0, 2, 3, 5, 7, 10] : [2 + sube, 3 + sube, 5 + sube];
    a.forEach((n, i) => this.nota(n, grande ? .72 : .5, i * (grande ? .045 : .035), grande ? 1.8 : .8));
    if (grande) this.bajo(1);
  },
  suspendida() { this.nota(6, .8, 0, 1.5); },

  /* ---- roce continuo ligado a la velocidad del dedo ---- */
  roce(vel, tipo = 'madera') {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, t = c.currentTime;
    if (!this._roce) {
      const n = c.createBufferSource(), f = c.createBiquadFilter(), G = c.createGain();
      n.buffer = this.ruidoBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = .8; G.gain.value = 0; n.connect(f); f.connect(G); G.connect(this.bus.materiales); n.start(); this._roce = { f, G };
    }
    const base = { madera: 260, papel: 1900, hilo: 900 }[tipo] || 300, k = lim(vel, 0, 2.5);
    this._roce.f.frequency.setTargetAtTime(base * (1 + k * .7), t, .03);
    this._roce.G.gain.setTargetAtTime(k < .02 ? 0 : (tipo === 'madera' ? .5 : .16) * Math.min(1, .3 + k * .5), t, .02);
    clearTimeout(this._cr); this._cr = setTimeout(() => this._roce.G.gain.setTargetAtTime(0, c.currentTime, .02), 60);
  },

  /* ---- voces: vecinos, gatos y el cuco ---- */
  /** Los vecinos hablan en sílabas sueltas; cada uno con su altura. */
  voz(n) { const b = { Rosa: 330, Bruno: 165, 'Inés': 440, Julio: 196, Carmen: 294, Teo: 247 }[n] || 280, r = azar(n.length * 7 + b); rep(9, i => { if (r() < .16) return; const f = b * (1 + (r() - .5) * .34); this.tono(f, .11, .075, { t: 'triangle', en: i * .085, at: .008, a: f * (r() < .5 ? 1.12 : .9) }); this.ruido('bandpass', f * 5, 3, .03, .03, { en: i * .085 }); }); },
  maullido(k = 1, v = 1) { if (!this.listo()) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), d = .5 / Math.sqrt(k); o.type = 'sawtooth'; o.frequency.setValueAtTime(420 * k, t); o.frequency.linearRampToValueAtTime(660 * k, t + d * .35); o.frequency.linearRampToValueAtTime(400 * k, t + d); f.type = 'bandpass'; f.Q.value = 3.4; f.frequency.setValueAtTime(700 * k, t); f.frequency.linearRampToValueAtTime(1750 * k, t + d * .4); f.frequency.linearRampToValueAtTime(800 * k, t + d); o.connect(f); f.connect(this._env('materiales', .2 * v, .05, d, t)); this._vive(o, t, t + d + .1); },
  cuco(n = 1) { rep(n, i => { this.material('tic', .8, i * .9); for (const [f, e] of [[880, 0], [739.99, .3]]) { this.tono(f, .2, .26, { bus: 'notas', en: i * .9 + e + .05, at: .02, t: 'triangle' }); this.tono(f * 2, .04, .18, { bus: 'notas', en: i * .9 + e + .05, at: .02 }); } }); },
  bajaFondo(si) { Musica.baja(si ? .5 : 1); },
  silencioFondo(si) { Musica.baja(si ? .03 : 1, si ? .1 : 1.2); },
};
const vibra = p => { if (Ajuste.vibra && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* sin vibración */ } };
document.addEventListener('visibilitychange', () => { const c = Sonido.ctx; if (c) document.hidden ? c.suspend().catch(() => {}) : c.resume().catch(() => {}); });
