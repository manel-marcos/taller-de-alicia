'use strict';
/* La capa de efectos: partículas en un lienzo por encima de todo, y rebotes sobre los elementos.
   Solo dibuja mientras hay algo vivo, así que en reposo no gasta batería. */

const FX = {
  c: null, x: null, ps: [], corre: false, dpr: 1,

  monta() {
    this.c = el('canvas', { id: 'fx', 'aria-hidden': 'true' }); document.body.append(this.c); this.x = this.c.getContext('2d');
    /* Nítido sin pasarse: más allá de 1,5 puntos por píxel la diferencia no se ve y el iPad trabaja el doble. */
    const mide = () => { this.dpr = Math.min(devicePixelRatio || 1, 1.5); this.c.width = Math.ceil(innerWidth * this.dpr); this.c.height = Math.ceil(innerHeight * this.dpr); };
    addEventListener('resize', mide); mide();
  },
  _echa(p) { if (this.ps.length > 460) this.ps.shift(); this.ps.push(p); if (!this.corre) { this.corre = true; this.t = performance.now(); requestAnimationFrame(t => this._paso(t)); } },
  _paso(t) {
    const dt = Math.min(40, t - this.t) / 16.67; this.t = t; const x = this.x, d = this.dpr;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
    this.ps = this.ps.filter(p => {
      if ((p.espera -= dt * 16.67) > 0) return true;
      p.v += dt * 16.67 / p.vida; if (p.v >= 1) return false;
      p.vx *= p.roce ** dt; p.vy = p.vy * p.roce ** dt + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      this._pinta(x, p); return true;
    });
    if (this.ps.length) requestAnimationFrame(q => this._paso(q)); else { this.corre = false; x.clearRect(0, 0, innerWidth, innerHeight); }
  },
  _pinta(x, p) {
    const v = p.v, s = p.s, al = v < .12 ? 1 : 1 - ((v - .12) / .88) ** 2.2;
    x.save(); x.globalAlpha = al * (p.al || 1); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = x.strokeStyle = p.c; x.lineCap = 'round';
    switch (p.f) {
      case 'chispa': { const r = s * (1 - v * .7), q = r * .16; x.beginPath(); x.moveTo(r, 0); for (let i = 1; i <= 4; i++) { const a = i * Math.PI / 2, m = a - Math.PI / 4; x.quadraticCurveTo(q * Math.cos(m), q * Math.sin(m), r * Math.cos(a), r * Math.sin(a)); } x.fill(); break; }
      case 'flor': { const r = s * .42; for (let i = 0; i < 5; i++) { const a = i * 1.2566; x.beginPath(); x.arc(r * Math.cos(a), r * Math.sin(a), r * .8, 0, 7); x.fill(); } x.fillStyle = '#fff4d8'; x.beginPath(); x.arc(0, 0, r * .55, 0, 7); x.fill(); break; }
      case 'corazon': x.beginPath(); x.moveTo(0, s * .7); x.bezierCurveTo(-s * 1.2, -s * .1, -s * .5, -s, 0, -s * .3); x.bezierCurveTo(s * .5, -s, s * 1.2, -s * .1, 0, s * .7); x.fill(); break;
      case 'anillo': x.globalAlpha = (1 - v) * .85; x.lineWidth = Math.max(.5, p.w * (1 - v)); x.beginPath(); x.arc(0, 0, s * (1 - (1 - v) ** 3), 0, 7); x.stroke(); break;
      case 'marco': { const k = s * (1 - (1 - v) ** 3); x.globalAlpha = (1 - v) * .9; x.lineWidth = Math.max(.5, p.w * (1 - v)); x.beginPath(); x[x.roundRect ? 'roundRect' : 'rect'](-p.an / 2 - k, -p.al2 / 2 - k, p.an + k * 2, p.al2 + k * 2, 8 + k); x.stroke(); break; }
      case 'fibra': x.lineWidth = Math.max(1, s * .22); x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, Math.sin(v * 9 + p.fase) * s * .9, s, 0); x.stroke(); break;
      case 'papel': x.scale(1, Math.cos(v * 13 + p.fase)); x.beginPath(); x[x.roundRect ? 'roundRect' : 'rect'](-s * .6, -s * .4, s * 1.2, s * .8, s * .16); x.fill(); break;
      case 'vidrio': x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .55, 0); x.lineTo(0, s); x.lineTo(-s * .55, 0); x.fill(); x.fillStyle = '#fff'; x.globalAlpha *= .65; x.beginPath(); x.moveTo(0, -s); x.lineTo(-s * .55, 0); x.lineTo(0, 0); x.fill(); break;
      case 'gota': { const r = s * .55 * (1 - v * .3); x.rotate(Math.atan2(p.vy, p.vx) - p.a + Math.PI / 2); x.beginPath(); x.arc(0, r * .3, r, 0, Math.PI); x.quadraticCurveTo(-r * .7, -r * .9, 0, -r * 1.9); x.quadraticCurveTo(r * .7, -r * .9, r, r * .3); x.fill(); break; }
      case 'viruta': x.lineWidth = Math.max(1, s * .3); x.beginPath(); x.arc(0, 0, s * .7, 0, 4.2); x.stroke(); break;
      case 'polvo': x.globalAlpha = (1 - v) * .34; x.beginPath(); x.arc(0, 0, s * (.5 + v * 1.1), 0, 7); x.fill(); break;
      case 'boton': { x.scale(1, .55 + .45 * Math.abs(Math.cos(v * 8 + p.fase))); x.beginPath(); x.arc(0, 0, s * .62, 0, 7); x.fill(); x.fillStyle = 'rgba(75,44,99,.6)'; for (const q of [-1, 1]) { x.beginPath(); x.arc(q * s * .2, 0, s * .1, 0, 7); x.fill(); } break; }
      case 'luz': { x.globalAlpha = (1 - v) * .5; const r = s * (.6 + v * .6), g_ = x.createRadialGradient(0, 0, 0, 0, 0, r); g_.addColorStop(0, p.c); g_.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g_; x.fillRect(-r, -r, r * 2, r * 2); break; }
    }
    x.restore();
  },

  /** Partículas en (x, y) de pantalla. */
  estalla(x, y, o = {}) {
    if (calma() || !this.x) return;
    const n = o.n || 10, cs = o.c || ['#fff'], e = o.e || 1;
    for (let i = 0; i < n; i++) {
      const a = o.dir == null ? Math.random() * 6.283 : o.dir + (Math.random() - .5) * (o.abre || 1), v = (o.v || 4) * (.35 + Math.random() * .85) * e;
      this._echa({ f: Array.isArray(o.f) ? o.f[i % o.f.length] : o.f || 'chispa', x: x + (Math.random() - .5) * (o.ancho || 6), y: y + (Math.random() - .5) * (o.alto || 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.sube || 0) * e, g: (o.g == null ? .16 : o.g) * e, roce: o.roce || .93, a: Math.random() * 6.283, va: (Math.random() - .5) * .3, s: (o.s || 6) * (.6 + Math.random() * .7) * e, c: cs[Math.random() * cs.length | 0], v: 0, vida: (o.vida || 620) * (.7 + Math.random() * .5), espera: (o.espera || 0) + (o.reparte ? Math.random() * o.reparte : 0), fase: Math.random() * 6 });
    }
  },
  anillo(x, y, c, r = 40, w = 5, espera = 0) { if (!calma() && this.x) this._echa({ f: 'anillo', x, y, vx: 0, vy: 0, g: 0, roce: 1, a: 0, va: 0, s: r, w, c, v: 0, vida: 420, espera }); },
  marco(r, c, e = 14, w = 5) { if (!calma() && this.x) this._echa({ f: 'marco', x: r.left + r.width / 2, y: r.top + r.height / 2, an: r.width, al2: r.height, vx: 0, vy: 0, g: 0, roce: 1, a: 0, va: 0, s: e, w, c, v: 0, vida: 520, espera: 0 }); },
  luz(x, y, c, r = 60) { if (!calma() && this.x) this._echa({ f: 'luz', x, y, vx: 0, vy: 0, g: 0, roce: 1, a: 0, va: 0, s: r, c, v: 0, vida: 460, espera: 0 }); },

  /** Cada material salta a su manera. */
  material(m, x, y, col, e = 1, fuerte = 1) {
    const t = tinte(col), cs = [t.b, t.l, t.s];
    const o = { 'botón': { f: ['chispa', 'boton'], c: [t.l, '#fff', t.b], n: 9, v: 4.4, s: 6 }, ovillo: { f: 'fibra', c: cs, n: 9, v: 3.6, g: .07, s: 6, vida: 820 }, hebra: { f: 'fibra', c: cs, n: 9, v: 3.6, g: .07, s: 6, vida: 820 },
      papel: { f: 'papel', c: [...cs, '#fff'], n: 9, v: 4, g: .12, s: 6, vida: 800 }, recorte: { f: 'papel', c: [...cs, '#fff'], n: 9, v: 4, g: .12, s: 6, vida: 800 }, washi: { f: ['papel', 'fibra'], c: cs, n: 9, v: 4, g: .12, s: 6, vida: 760 },
      cuenta: { f: ['vidrio', 'chispa'], c: [t.b, t.l, '#fff'], n: 11, v: 5, s: 6 }, pincel: { f: ['gota', 'viruta'], c: [t.b, '#a5723c', t.l], n: 8, v: 4, g: .24, s: 6 }, tubo: { f: 'gota', c: cs, n: 10, v: 4.6, g: .28, s: 7, sube: 1 },
      'lápiz': { f: 'viruta', c: [t.b, '#ecd2a6', t.l], n: 8, v: 3.8, g: .2, s: 6 }, tarro: { f: 'gota', c: cs, n: 10, v: 4.6, g: .28, s: 7, sube: 1 } }[m] || {};
    this.estalla(x, y, { ...o, n: Math.round((o.n || 8) * fuerte), e });
    this.anillo(x, y, t.l, 30 * e * fuerte ** .5, 4 * e);
  },
  estela(x, y, col, e = 1) { if (Math.random() < .5) this.estalla(x, y, { f: 'chispa', n: 1, v: .6, g: .02, s: 4, c: [tinte(col).l, '#fff'], vida: 380, ancho: 20 * e, alto: 20 * e, e }); },
  /** Lluvia de trocitos de material desde una línea (la junta del mueble) o desde arriba. */
  fiesta(r, cols, e = 1, n = 70, dir = Math.PI / 2) {
    this.estalla(r.left + r.width / 2, r.top + r.height / 2, { f: ['papel', 'boton', 'flor', 'chispa', 'fibra'], c: cols, n, ancho: r.width, alto: r.height, dir, abre: 2.4, v: 10, sube: dir > 0 && dir < 3 ? 4 : 1, g: .2, roce: .95, s: 8, vida: 1500, reparte: 130, e });
  },
  polvo(r, e = 1, n = 16) { this.estalla(r.left + r.width / 2, r.top + r.height / 2, { f: 'polvo', c: ['#fff', '#efe3cc'], n, ancho: r.width, alto: r.height, v: 2.4, g: -.01, s: 15, vida: 700, e }); },

  /* ---- rebotes ---- */
  _an(n, k, o) { if (calma() || !n || !n.animate) return null; return n.animate(k, o); },
  coge(n) { this._an(n, [{ transform: 'scale(1)' }, { transform: 'scale(.9,1.12)' }, { transform: 'scale(1.08,.95)' }, { transform: 'scale(1)' }], { duration: 230, easing: 'ease-out' }); },
  posa(n, f = 1) { this._an(n, [{ transform: 'scale(1)' }, { transform: `scale(${1 + .24 * f},${1 - .22 * f})`, offset: .22 }, { transform: `scale(${1 - .1 * f},${1 + .13 * f})`, offset: .5 }, { transform: `scale(${1 + .05 * f},${1 - .04 * f})`, offset: .76 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); },
  salta(n, h = 9, d = 340, espera = 0) { this._an(n, [{ transform: 'translateY(0) scale(1)' }, { transform: `translateY(${-h}px) scale(.95,1.08)`, offset: .4 }, { transform: 'translateY(0) scale(1.1,.9)', offset: .75 }, { transform: 'translateY(0) scale(1)' }], { duration: d, delay: espera, easing: 'ease-out' }); },
  late(n, k = 1.12, d = 320) { this._an(n, [{ transform: 'scale(1)' }, { transform: `scale(${k})`, offset: .35 }, { transform: 'scale(1)' }], { duration: d, easing: 'cubic-bezier(.3,1.6,.5,1)' }); },
  sacude(n, px = 4, eje = 'Y') { this._an(n, [0, 1, -.6, .35, -.18, 0].map(k => ({ transform: `translate${eje}(${k * px}px)` })), { duration: 300, easing: 'linear' }); },
  entra(n, espera = 0) { this._an(n, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 340, delay: espera, easing: 'ease-out', fill: 'backwards' }); },
};
