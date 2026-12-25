'use strict';
/* El taller: una pared de tres paneles que es a la vez mapa, galería y casa de todo lo ordenado.
   Cada panel mide 360 × 560 unidades como mínimo; lo que sobra de alto separa la pared del suelo. */

/** Frase de un cajón: la luz de cada color, en el orden en que ella lo dejó. */
const fraseCajon = (est, n = 5) => { const l = est.cs.flatMap(c => c.items).filter(i => i != null).map(i => est.ps[i]); return reparteEn(l.length ? l : est.ps, n).map(p => { const [L_, , H] = lchDe(p); return lim(Math.round((L_ - .3) * 9 + (H % 90) / 45), 0, 10); }); };
const tocaFrase = (l, paso = .15, v = .6) => l.forEach((n, i) => Sonido.nota(n, v, i * paso));
const SITIOS = (() => { const s = {}; rep(6, i => { s['b' + i] = { p: 1, x: 14 + i % 3 * 114, y: 46 + (i > 2 ? 118 : 0), w: 104, h: 112, k: .35 }; }); s.c0 = { p: 2, x: 105, y: 44, w: 150, h: 196, k: .3 }; rep(2, i => { s['c' + (i + 1)] = { p: 2, x: 14 + i * 114, y: 290, w: 104, h: 98, k: .55 }; }); return s; })();
const ORDEN_SITIOS = { 1: ['b1'], 2: ['b0'], 3: ['b2'], 4: ['c0'], 5: ['b4'] }, RESTO = ['c2', 'c1', 'b3', 'b5', 'b4', 'b0', 'b2', 'b1', 'c0'], N_SITIOS = Object.keys(SITIOS).length;
/** Toda obra tiene siempre un sitio; las que no lo tienen van al primero libre. */
function colocaObras(menos) {
  const D = Guardado.d, S = D.sitios; for (const k in S) if (!SITIOS[k] || !obraDe(S[k])) delete S[k];
  for (const k of [...Object.keys(D.obras).filter(n => n !== '6'), ...D.variantes.map(v => v.key)]) { if (k === menos || Object.values(S).includes(k)) continue; const l = [...(ORDEN_SITIOS[obraDe(k).n] || []), ...RESTO].find(s => !S[s]); if (l) S[l] = k; }
}
const obraDe = k => Guardado.d.obras[k] || Guardado.d.variantes.find(v => v.key === k);
const fraseMat = (n, t) => el('p', { class: 'nota' }, el('b', {}, n), el('br'), t);

/* ---------- decorado ---------- */
const MAD = `stroke="#8a6d42" stroke-width="1.2"`;
const LAMPARA = on => Pixel.svg(`<svg viewBox="-40 0 80 44" aria-hidden="true">${L('M0 0V12', '#3b2a3f', 2)}${on ? E(0, 36, 34, 7, '#ffe9a6', 'opacity=".6"') : ''}${EB(0, 34, 7, 7, on ? '#fff3c2' : '#c9ced3', 1.4)}${PB('M-26 33Q-24 14 -7 11H7Q24 14 26 33Z', '#d8483e', 1.8)}${L('M-19 28Q-16 18 -7 15', '#ff9d8f', 2.6)}</svg>`, QC);
const cielo = () => { const h = new Date().getHours(); return h >= 8 && h < 19 ? { a: '#9fcdea', b: '#e8f4f5', c: 'día', s: '#fff4c4' } : h >= 6 && h < 8 || h >= 19 && h < 21 ? { a: '#8fa8d8', b: '#ffd3a8', c: 'tarde', s: '#ffb870' } : { a: '#1d2b52', b: '#4a5f94', c: 'noche', s: '#f6f1d8' }; };

/** Alfombra de trapillo para la última imagen en vertical: una vuelta por color. */
const ALFOMBRA = `<svg viewBox="0 0 760 210" aria-hidden="true"><ellipse cx="380" cy="110" rx="372" ry="98" fill="#20262e" opacity=".16"/>${['azul', 'amarillo', 'rojo', 'verde', 'morado', 'azul', 'amarillo'].map((c, i) => { const t = tinte(FAM[c].t[0]), k = 1 - i * .145; return `<ellipse cx="380" cy="103" rx="${r1(370 * k)}" ry="${r1(98 * k)}" fill="${t.b}" stroke="${t.o}" stroke-width="1.6"/><ellipse cx="380" cy="103" rx="${r1(370 * k - 13)}" ry="${r1(98 * k - 5)}" fill="none" stroke="${t.l}" stroke-width="3" stroke-dasharray="9 7" opacity=".7"/>`; }).join('')}</svg>`;
class Taller {
  constructor(raiz, q, fin) {
    q = q || {}; this.raiz = raiz; this.fin = fin; this.vivo = true; this.D = Guardado.d; Sonido.cap = 1; colocaObras(q.mano);
    this.esc = el('div', { class: 'escena pared' + (fin ? ' final' : '') }, this.pan = el('div', { class: 'paneles' }), this.manoN = el('div', { class: 'enMano' }), this.bar = el('div', { class: 'barraT' }), el('header', { class: 'mueble' }, this.insig = el('button', { class: 'insig', onclick: () => Cuaderno.abre() }), this.regla = el('div', { class: 'regla' }, 'El taller de Alicia'), el('button', { class: 'ico', 'aria-label': 'Menú', svg: ICO.menu, onclick: () => App.menu() }))); raiz.append(this.esc);
    this.p = 1; if (!fin) Musica.lugar('taller'); this.pinta(); this.barra(); this.ve(q.ve === 'c' ? 0 : q.ve === 'p' ? 1 : q.mano ? (obraDe(q.mano).n === 4 ? 2 : 1) : q.ve ? SITIOS[this.sitioDe(q.ve)]?.p ?? 1 : q.p ?? (1), true);
    this._res = () => { this.pinta(); this.barra(); this.ve(this.p, true); this.ponMano(); }; addEventListener('resize', this._res);
    this.esc.addEventListener('pointerdown', e => this.baja(e)); this.esc.addEventListener('pointermove', e => this.mueve(e)); for (const k of ['pointerup', 'pointercancel']) this.esc.addEventListener(k, e => this.sube(e)); this.esc.addEventListener('touchmove', e => { if (this.man && this.man.arr) e.preventDefault(); }, { passive: false }); this.esc.addEventListener('contextmenu', e => e.preventDefault());
    this.pan.addEventListener('scroll', () => { const i = Math.round(this.pan.scrollLeft / this.pan.clientWidth); if (!this.tres && i !== this.p) { this.p = i; this.tabs && this.marcaTab(); } }, { passive: true });
    if (q.mano) this.levanta(q.mano, null, true); else if (q.ve && this.sitioDe(q.ve)) setTimeout(() => { if (this.vivo) this.celebra(this.sitioDe(q.ve)); }, 250); this.rel = setInterval(() => this.tic(), 1000); if (!fin) [...this.pan.querySelectorAll('.cosa')].forEach((n, i) => FX.entra(n, 40 + i * 14));
    if (!fin) { if (Avance.porVer().length > 3) { this.D.vistoP = Avance.pasos(); Guardado.guarda(); this.pinta(); this.barra(); [...this.pan.querySelectorAll('.mb')].forEach((n, i) => FX.entra(n, 200 + i * 70)); } if (!q.mano) setTimeout(() => this.vivo && this.llegan(), 420 * TURBO.k); if (!Avance.pasos() && !Guardado.visto('bienvenida')) setTimeout(() => this.vivo && this.bienvenida(), 700 * TURBO.k); }
  }
  destruye() { this.vivo = false; clearInterval(this.rep); clearInterval(this.rel); removeEventListener('resize', this._res); clearTimeout(this.esp); }
  sitioDe(k) { return Object.keys(this.D.sitios).find(s => this.D.sitios[s] === k); }
  puesta(k) { return this.D.puestas.includes(k); }

  /* ================= dibujo ================= */
  pinta() {
    const b = this.raiz.getBoundingClientRect(), vw = b.width, vh = b.height, todo = this.todo; this.tres = todo || vw / vh > 1.25; const cab = todo ? 124 : this.fin && !this.tres ? 142 : 100;
    const u = this.u = this.tres ? Math.min(vw / 1080, vh / (560 + cab)) : Math.min(vw / 360, vh / (560 + cab)); this.H = todo ? Math.min(vh / u - cab, 640) : vh / u - cab; this.W = this.tres ? vw / u / 3 : vw / u; this.ox = (this.W - 360) / 2; this.dy = this.H - 560;
    this.esc.style.setProperty('--u', u + 'px'); this.esc.classList.toggle('tres', this.tres); this.esc.classList.toggle('panorama', !!todo); this.pan.style.height = this.H * u + 'px'; if (todo) { const tp = (vh - this.H * u - 124 * u) / 2 + 112 * u; this.esc.style.setProperty('--tp', tp + 'px'); this.esc.style.setProperty('--bp', tp + this.H * u + 'px'); $('.alfombra', this.esc)?.remove(); if (vh - tp - this.H * u > 120 * u) this.esc.append(el('div', { class: 'alfombra', svg: ALFOMBRA })); } const sl = this.pan.scrollLeft; this.pan.replaceChildren(this.pared(0), this.pared(1), this.pared(2)); this.pan.scrollLeft = sl; this.tic();
  }
  pos(x, y, w, h) { return `left:calc(var(--u)*${r1(x + this.ox)});top:calc(var(--u)*${r1(y)});width:calc(var(--u)*${r1(w)});height:calc(var(--u)*${r1(h)})`; }
  boton(x, y, w, h, cl, t, svg, f, x2 = {}) { return el('button', { class: 'cosa ' + cl, 'aria-label': t, style: this.pos(x, y, w, h), svg, onclick: e => { if (this.traga) { this.traga = 0; return; } f(e.currentTarget, e); }, ...x2 }); }
  /** Una habitación: fondo entero en píxeles, y encima cada cosa como elemento suelto. */
  pared(i) {
    const { W, H, ox } = this, n = el('section', { class: 'panelT', 'aria-label': NOMBRES_CUARTO[i], style: `width:calc(var(--u)*${W})` }), G = []; let s = '';
    const dib = q => { s += g(`translate(${ox} 0)`, q); }; [this.cajonera, this.mesa_, this.ventana][i].call(this, G, dib);
    n.innerHTML = `<svg class="fondoT" viewBox="0 0 ${r1(W)} ${r1(H)}" preserveAspectRatio="none" aria-hidden="true">${Pixel.imagen(cuarto(i, W, H, ox) + s, 0, 0, Math.ceil(W) + 1, Math.ceil(H), QC)}</svg>`;
    if (i === 2) n.append(...this.fuera_()); const M = Object.keys(MUEBLES).filter(k => MUEBLES[k].c === i && this.hay(k)); for (const k of M.filter(k => !this.encima(k))) n.append(this.mueble(k));
    for (const k in SITIOS) if (SITIOS[k].p === i) n.append(this.sitio(k)); for (const k of M.filter(k => this.encima(k))) n.append(this.mueble(k)); n.append(...G); if (i === 2) this.proyecta(n);
    n.append(el('div', { class: 'sombraT' + (this.D.apagada && this.puesta('Bombilla') ? ' oscura' : '') })); return n;
  }
  /* ---- muebles ---- */
  hay(k) { const m = MUEBLES[k]; return !m.obra && Avance.tiene(k) && !(m.libre && this.D.sitios[m.libre]); }
  encima(k) { return !['cortinas', 'alfombra', 'banderines', 'farolillos', 'luces'].includes(k); }
  /** Dónde se apoya cada mueble. */
  altoDe(k) { const m = MUEBLES[k], { H, dy } = this, su = H - 11; return { balda: 330 + dy * .6 - m.h, mesa: 446 + dy - m.h, suelo: su - m.h, bajo: H - 3 - m.h, libreria: su - 142 - m.h }[m.en] ?? m.y + (m.libre ? dy * .35 : m.ventana ? dy * .3 : 0); }
  mueble(k) {
    const m = MUEBLES[k], b = this.boton(m.x, this.altoDe(k), m.w, m.h, 'mb mb-' + k + (m.mudo ? ' mudo' : ''), m.n, svgMueble(k), q => this.tocaMueble(k, q), { 'data-m': k }); if (m.mudo) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); } if (k === 'gato') this.gato = b; return b;
  }
  /* ---- panel 1 ---- */
  capsVistos() { return CAPITULOS.map(c => c.n).filter(n => n === 1 || NIVELES.some(x => capDe(x.id) === n && Guardado.cerrado(x.id)) || Guardado.mesa && capDe(Guardado.mesa.id) === n); }
  cajonera(G, dib) {
    const l = this.capsVistos(), h = l.length * 64, y0 = this.H - 8 - 14 - h, D = this.D, p = Avance.vistos();
    dib(R(9, y0 - 8, 348, h + 24, 0, '#2a1f33', 'opacity=".3"') + RB(6, y0 - 6, 348, h + 18, '#a5723c', 2) + R(8, y0 - 2, 344, 2, 0, '#c98a4b') + RB(2, y0 - 14, 356, 11, '#d9a863', 2) + R(4, y0 - 12, 352, 2, 0, '#f5d69c') + RB(12, this.H - 12, 26, 9, '#6e4526') + RB(322, this.H - 12, 26, 9, '#6e4526'));
    if (l.length < 5) dib((p ? mata(318, y0 - 30, .9 + Math.min(p, 8) * .05) + tiesto(318, y0 - 14, 30, '#d8703e') : L(`M318 ${y0 - 30}Q314 ${y0 - 46} 302 ${y0 - 40}M318 ${y0 - 30}Q324 ${y0 - 44} 334 ${y0 - 34}`, '#a89a5f', 3) + tiesto(318, y0 - 14, 30, '#b98b76')) + (p > 1 ? EB(40, y0 - 25, 11, 11, '#3f7fc4') + EB(61, y0 - 23, 9, 9, '#f2b632') + L(`M31 ${y0 - 28}Q42 ${y0 - 34} 49 ${y0 - 21}M33 ${y0 - 21}Q42 ${y0 - 26} 47 ${y0 - 16}M54 ${y0 - 26}Q62 ${y0 - 30} 68 ${y0 - 20}`, '#fff', 1.6, 'opacity=".55"') : R(24, y0 - 17, 40, 1.6, 0, '#fff', 'opacity=".35"')));
    this.cj = []; l.forEach((n, f) => NIVELES.filter(x => capDe(x.id) === n).forEach((def, j) => {
      const e = D.cajones[def.id], b = this.boton(14 + j * 84, y0 + 2 + f * 64, 80, 60, 'cj' + (e ? '' : ' pend'), e ? `Cajón ${e.fr.t}` : `Cajón por ordenar: ${def.t}`, e && e.fr.m != null ? svgPieza({ ...e.ps[e.fr.m], det: null }) : '', q => e ? this.abreCajon(def, e, q) : this.pendiente(def, q)); b.append(el('i', { class: 'pomo' })); b._e = e; b._d = def; this.cj.push(b); G.push(b);
    }));
  }
  /* ---- panel 2 ---- */
  mesa_(G, dib) {
    const { H, dy, D } = this, yb = 330 + dy * .6, ym = 446 + dy, p = Avance.vistos(); this.ym = ym;
    let s = R(18, yb + 10, 328, 5, 0, '#2a1f33', 'opacity=".22"') + PB(`M44 ${yb + 9}V${yb + 27}L64 ${yb + 9}ZM316 ${yb + 9}V${yb + 27}L296 ${yb + 9}Z`, '#8a5a34') + RB(16, yb, 328, 10, '#c98a4b', 2) + R(18, yb + 1.6, 324, 2, 0, '#f0cf94');
    const kp = lim(.42 + p * .035, .42, 1.1); s += (p ? mata(42, yb - 15, kp) : L(`M42 ${yb - 15}Q38 ${yb - 26} 28 ${yb - 18}M42 ${yb - 15}Q47 ${yb - 27} 56 ${yb - 17}`, '#a89a5f', 2.4)) + tiesto(42, yb, 24, p ? '#3aa6a0' : '#9aa39a') + (p > 3 ? ['#3f7fc4', '#f2b632', '#d8483e'].map((f, i) => RB(130 + i * 1.5, yb - 8 - i * 8, 48 - i * 3, 8, f, 1.3) + R(132 + i * 1.5, yb - 6 - i * 8, 40 - i * 3, 1.6, 0, '#fff', 'opacity=".5"')).join('') : '');
    if (!p) s += L(`M16 ${yb - 40}L46 ${yb - 70}M16 ${yb - 54}L34 ${yb - 70}M16 ${yb - 70}L40 ${yb - 46}`, '#fff', 1.5, 'opacity=".5"') + R(90, yb - 1.6, 60, 1.6, 0, '#fff', 'opacity=".5"') + R(210, yb - 1.6, 90, 1.6, 0, '#fff', 'opacity=".5"') + R(30, ym - 1.6, 80, 1.6, 0, '#fff', 'opacity=".5"');
    s += R(12, ym + 34, 336, 6, 0, '#2a1f33', 'opacity=".2"') + RB(8, ym + 8, 15, H - ym - 16, '#b07a3f', 2) + RB(337, ym + 8, 15, H - ym - 16, '#b07a3f', 2) + RB(14, ym + 8, 332, 25, '#c98a4b', 2) + rep(2, i => RB(i ? 256 : 30, ym + 13, 74, 15, '#d9a863', 1.4) + EB(i ? 293 : 67, ym + 20.5, 2.6, 2.6, '#5a4a70', 1)).join('') + RB(2, ym, 356, 11, '#e0b06c', 2) + R(4, ym + 1.8, 352, 2, 0, '#f8dfae');
    if (p > 2 && !D.propios.length) s += PB(`M40 ${H - 46}H108L100 ${H - 11}H48Z`, '#d9a863') + L(rep(4, i => `M${43 + i * 2} ${H - 39 + i * 8}H${105 - i * 2}`).join(''), '#a5723c', 2.2, 'stroke-dasharray="6 3"') + ['#d8483e', '#4f9f6f', '#3f7fc4', '#f2b632'].map((f, i) => EB(54 + i * 14, H - 52 - (i % 2) * 7, 10, 10, f, 1.3) + L(`M${46 + i * 14} ${H - 54 - (i % 2) * 7}Q${54 + i * 14} ${H - 60 - (i % 2) * 7} ${62 + i * 14} ${H - 50 - (i % 2) * 7}`, '#fff', 1.4, 'opacity=".5"')).join('') + PB(`M40 ${H - 46}H108L107 ${H - 40}H41Z`, '#c98a4b', 1.4);
    if (p > 9) s += RB(236, H - 34, 62, 7, '#d8483e') + R(238, H - 32.4, 58, 1.8, 0, '#ff9d8f') + L(`M246 ${H - 27}L240 ${H - 9}M288 ${H - 27}L294 ${H - 9}M244 ${H - 18}H290`, '#6e4526', 4);
    const nf = Math.ceil(D.propios.length / 8), hh = Math.min(42, (H - ym - (nf > 2 ? 50 : 62)) / Math.max(1, nf)), yp = H - 12 - nf * hh; if (nf) s += RB(26, yp - 4, 308, nf * hh + 8, '#a5723c', 2) + (nf < 3 ? RB(22, yp - 9, 316, 7, '#d9a863', 1.6) : ''); dib(s);
    const abierto = this.secreto, sec = this.boton(112, ym + 12, 136, abierto ? 32 : 18, 'sec' + (this.puesta('Tirador') ? ' con' : '') + (abierto ? ' abierto' : ''), this.puesta('Tirador') ? 'Cajón de la llave' : 'Mesa', '', q => this.puesta('Tirador') ? this.fin ? this.fin.llave() : D.fin ? this.abreSecreto(q) : 0 : 0); if (this.puesta('Tirador')) sec.append(el('i', { class: 'pomo' })); this.sec = sec; G.push(sec); if (!this.puesta('Tirador')) { sec.tabIndex = -1; sec.setAttribute('aria-hidden', 'true'); }
    if (D.propios.length) { D.propios.forEach((e, i) => { const def = App.defDe(e), b = this.boton(29 + i % 8 * 38, yp + 1 + Math.floor(i / 8) * hh, 36, hh - 2, 'cj chi', `Cajón propio ${e.fr.t}`, e.fr.m != null ? svgPieza({ ...e.ps[e.fr.m], det: null }) : '', q => this.abreCajon(def, e, q, i)); G.push(b); }); }
    if (D.tarro.length && !(D.paso > 1 || D.fin)) { this.tarro = this.boton(194, yb - 51, 44, 52, 'tarro', 'Tarro: cosas del taller', tarroCosas(this.vaciado ? [] : D.tarro.filter(k => !this.puesta(k))), q => this.fin ? this.fin.vuelca() : this.cosas(q)); G.push(this.tarro); }
    if (D.obras[6]) { this.libro = this.boton(190, yb - 51, 50, 51, 'libro', 'Libro de muestras', svgObra(D.obras[6]), q => this.fin ? 0 : this.cartela('6', q)); G.push(this.libro); }
    if (this.puesta('Manecilla')) { this.reloj = this.boton(290, yb - 47, 46, 46, 'reloj', 'Reloj', '', q => { FX.posa(q, .5); [7, 5, 3, 0].forEach((k, i) => Sonido.nota(k, .5, i * .2)); }); this._min = null; G.push(this.reloj); }
    if (this.puesta('Bombilla')) { this.lamp = this.boton(140, 0, 80, 44, 'lampT' + (D.apagada ? '' : ' luce'), 'Lámpara', LAMPARA(!D.apagada), q => { D.apagada = D.apagada ? 0 : 1; Sonido.material('tic', 1.4); q.classList.toggle('luce', !D.apagada); q.innerHTML = LAMPARA(!D.apagada); $$('.sombraT', this.pan).forEach(n => n.classList.toggle('oscura', !!D.apagada)); FX.sacude(q, 3, 'X'); Guardado.guarda(); }); G.push(this.lamp); }
    this.cajas = []; const k = !this.fin && !Guardado.mesa && !D.labor && Avance.sigue(); if (k && (!D.paso || D.fin)) { const ob = k[0] === 'o', t = ob ? OBRAS[k[1]].t : CAPITULOS[capDe(k) - 1].caja, b = this.boton(132, ym - 82, 96, 83, 'cajaT', ob ? `Material para ${t}` : `Caja: ${t}`, CAJA, q => this.abreCaja(k, q)); b.append(el('b', {}, ob ? 'Para crear' : t)); b._k = k; this.cajas.push(b); G.push(b); }
  }
  /* ---- panel 3 ---- */
  ventana(G, dib) {
    const y = 22 + this.dy * .3, c = cielo(), p = Avance.vistos(), ab = this.puesta('Cierre de ventana'), b0 = '#fff6e0', b1 = '#c9a878'; this.yv = y;
    const marco = (x, z, w, h, f = b0) => RB(x, z, w, h, f, 1.6) + R(x + 1.4, z + 1.4, w > h ? w - 2.8 : 2, w > h ? 2 : h - 2.8, 0, '#fff'); dib(R(38, y + 6, 292, 246, 0, '#2a1f33', 'opacity=".25"') + calle(y, c, p));
    if (!p) dib(R(40, y + 6, 280, 236, 0, '#8f867e', 'opacity=".34"') + L(`M60 ${y + 60}L110 ${y + 20}M70 ${y + 90}L140 ${y + 30}M210 ${y + 190}L280 ${y + 130}`, '#fff', 3, 'opacity=".3"'));
    dib((ab ? PB(`M42 ${y + 8}L68 ${y + 22}V${y + 224}L42 ${y + 238}ZM318 ${y + 8}L292 ${y + 22}V${y + 224}L318 ${y + 238}Z`, '#e9f3f6') : P(`M46 ${y + 10}H92L58 ${y + 78}H46ZM188 ${y + 10}H224L196 ${y + 70}H188Z`, '#fff', 'opacity=".22"') + marco(176, y + 6, 8, 234) + marco(40, y + 116, 280, 7) + RB(173, y + 122, 14, 20, '#f2b632', 1.3))
      + marco(32, y, 296, 9) + marco(32, y, 9, 246) + marco(319, y, 9, 246) + marco(24, y + 240, 312, 13) + R(26, y + 250, 308, 2, 0, b1));
  }
  /** El tiempo que hace: nubes que pasan y lo que cae, detrás del cristal. */
  fuera_() {
    const y = this.yv, c = cielo(), q = c.c === 'noche' ? '#4a5a94' : c.c === 'tarde' ? '#ffe3c9' : '#ffffff', nube = k => `<svg viewBox="0 0 60 24">${Pixel.marca(P('M6 22Q0 22 2 15Q6 9 14 12Q18 1 30 4Q40 5 41 12Q52 8 56 16Q58 22 52 22Z', q, 'opacity=".95"') + P('M6 22Q2 21 3 18H56Q56 22 52 22Z', mezclaHex(q, '#7f9cc0', .3)), 0, 0, 60, 24, QC * k)}</svg>`, l = cae(), r = azar(9);
    return [[41, 8, 135, 108, 0], [184, 8, 135, 108, 1]].map(([x, a, w, h, j]) => el('div', { class: 'cristal', 'aria-hidden': 'true', style: this.pos(x, y + a, w, h) }, el('i', { class: 'nube', style: `top:${12 + j * 26}%;--t:${46 + j * 17}s;--r:${-j * 21 - 9}s`, svg: nube(1) }))).concat(l === 'motas' && c.c !== 'noche' ? [] : el('div', { class: 'cristal ' + l, 'aria-hidden': 'true', style: this.pos(41, y + 8, 278, 230) }, rep(l === 'lluvia' ? 26 : 15, i => el('i', { style: `left:${r1(r() * 100)}%;--t:${r1((l === 'lluvia' ? .7 : 6) + r() * (l === 'lluvia' ? .4 : 5))}s;--r:${r1(-r() * 11)}s;${l === 'hojas' ? `background:${r.de(['#e0873a', '#f2b632', '#c8453b'])}` : ''}` }))));
  }
  ronronea(b) { FX._an(b.firstChild, [{ transform: 'none' }, { transform: 'scale(1.06,.92)' }, { transform: 'scale(.96,1.08)' }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }); rep(16, i => Sonido.ruido('lowpass', 190 + (i % 2) * 40, 1.4, .42 * (1 - Math.abs(i - 8) / 14), .05, { en: i * .062, at: .015 })); const r = b.getBoundingClientRect(); FX.estalla(r.left + r.width * .3, r.top, { f: 'chispa', c: ['#fff', '#ffd3dd', '#ffe9a6'], n: 7, v: 1.6, g: -.02, s: 8, vida: 1100 }); }
  /** Si el atrapasol cuelga en la ventana, sus colores caen sobre la pared. */
  proyecta(n) { const o = obraDe(this.D.sitios.c0 || ''); if (!o || o.n !== 4) return; const S = OBRAS[4].sitios(o), z = el('div', { class: 'reflejos', 'aria-hidden': 'true' }); z.append(el('div', {}, S.map((q, i) => { const p = o.s[i]; if (!p) return null; const c = lchDe(p); return el('i', { style: `left:${r1((q.x - 60) / 208 * 100)}%;top:${r1((q.y - 60) / 290 * 100)}%;background:${ok(Math.max(.72, c[0]), Math.max(c[1], .02) * 1.05, c[2])};--r:${-(i % 5) * 1.1}s;--t:${4 + i % 4}s` }); }))); n.append(z); }
  sitio(k) {
    const s = SITIOS[k], y = s.y + this.dy * s.k, ob = this.D.sitios[k], n = el('div', { class: 'sitio', 'data-s': k, style: this.pos(s.x, y, s.w, s.h) }); if (ob && !(this.mano && this.mano.k === ob)) { const o = obraDe(ob), gan = k === 'b1' && this.puesta('Escarpia'); const b = el('button', { class: 'cosa ob', 'data-ob': ob, 'aria-label': OBRAS[o.n].t, svg: svgObra(o), onclick: e => { if (this.traga) { this.traga = 0; return; } if (this.mano) this.cuelga(k); else if (!this.fin) this.cartela(ob, e.currentTarget); } }); n.append(b); if (gan) n.append(el('i', { class: 'gancho', svg: `<svg viewBox="-14 -14 28 28">${g('scale(.62)', OBJETOS.Escarpia)}</svg>` })); }
    else n.append(el('button', { class: 'hueco', 'aria-label': 'Sitio libre', tabindex: this.mano ? 0 : -1, onclick: () => this.mano && this.cuelga(k) })); return n;
  }
  tic() {
    if (!this.reloj || !this.reloj.isConnected) return; const d = new Date(), m = d.getMinutes(); if (m === this._min) return; this._min = m; const a = (v, l) => `L${r1(l * Math.sin(v))} ${r1(-l * Math.cos(v))}`, h = (d.getHours() % 12 + m / 60) * Math.PI / 6;
    this.reloj.innerHTML = Pixel.svg(`<svg viewBox="-25 -25 50 50" aria-hidden="true">${EB(0, 0, 22.5, 22.5, '#c98a4b', 1.8)}${E(0, 0, 17.5, 17.5, '#fff6e0', 'stroke="#6e4526" stroke-width="1.4"')}${rep(12, i => E(14 * Math.sin(i * Math.PI / 6), -14 * Math.cos(i * Math.PI / 6), i % 3 ? .9 : 1.7, i % 3 ? .9 : 1.7, '#6e4526')).join('')}${L('M0 0' + a(h, 8), '#2a1f33', 3)}${L('M0 0' + a(m * Math.PI / 30, 13), '#c8453b', 2)}${E(0, 0, 2, 2, '#2a1f33')}</svg>`, QC);
  }

  /* ================= barra y paneles ================= */
  ve(i, ya) { this.p = i; if (!this.tres) { if (ya || calma()) this.pan.scrollLeft = i * this.pan.clientWidth; else this.pan.scrollTo({ left: i * this.pan.clientWidth, behavior: 'smooth' }); } this.marcaTab(); }
  marcaTab() { if (this.tabs) this.tabs.forEach((b, i) => { b.classList.toggle('on', i === this.p); b.setAttribute('aria-pressed', i === this.p ? 'true' : 'false'); }); }
  /** Lo siguiente, siempre a un toque. */
  sigue() {
    const D = this.D, m = Guardado.mesa, min = t => t.charAt(0).toLowerCase() + t.slice(1), art = n => OBRAS[n].t.startsWith('G') || n === 5 ? 'la' : 'el';
    if (m) return { a: 'Tienes un cajón a medias', t: nivelDe(m.id).t, de: (ENCARGOS[m.id] || [])[0], f: () => App.mesa(nivelDe(m.id), m) }; if (D.labor) return { a: 'La labor te espera', t: `Seguir con ${art(D.labor.n)} ${min(OBRAS[D.labor.n].t)}`, f: () => App.obra(D.labor.n, D.labor) }; if (D.paso && !D.fin) return { t: 'Seguir', f: () => App.final() };
    const k = Avance.sigue(); if (!k) return D.fin ? { t: 'Caja nueva', f: () => CajaNueva.abre() } : { a: 'Todo está ordenado', t: 'Dar el último repaso', f: () => { D.paso = 1; Guardado.guarda(); App.final(); } };
    if (k[0] === 'o') return { a: 'Tienes material para crear', t: mayus(`${art(+k[1])} ${min(OBRAS[k[1]].t)}`), f: () => App.obra(+k[1]) }; return { a: `Encargo de ${ENCARGOS[k][0]}`, t: nivelDe(k).t, de: ENCARGOS[k][0], f: () => this.abreCaja(k) };
  }
  barra() {
    this.tabs = null; if (this.fin) return this.fin.barra(this.bar); this.pintaInsig(); this.bar.replaceChildren(); if (this.mano) { this.bar.append(el('p', { class: 'nota' }, 'Toca un sitio para colgarla, o llévala con el dedo')); if (!this.tres) this.bar.prepend(this.pest()); return; }
    const s = this.sigue(); if (!this.tres) this.bar.append(this.pest()); this.bar.append(el('button', { class: 'bt pral enc', id: 'b-seguir', onclick: () => { Sonido.material('madera', .6); s.f(); } }, s.de ? el('i', { svg: retrato(s.de) }) : null, el('span', {}, s.a ? el('small', {}, s.a) : null, el('b', {}, s.t))));
    if (CajaNueva.materiales().length && Avance.sigue()) this.bar.append(el('button', { class: 'bt nuevaC', 'aria-label': 'Caja nueva: ordenar sin fin', svg: CAJA, onclick: () => { Sonido.material('madera', .6); CajaNueva.abre(); } })); this.marcaTab();
  }
  pintaInsig() { const n = Avance.nivel(Avance.vistos()); this.insig.innerHTML = INSIGNIA(n); this.insig.setAttribute('aria-label', `Nivel ${n}, ${Avance.rango(n)}. Ver el cuaderno`); }
  pest() { this.tabs = NOMBRES_CUARTO.map((t, i) => el('button', { class: 'bt' + (i === this.p ? ' on' : ''), 'aria-label': t, svg: PEST(i), onclick: () => { Sonido.material('tic'); this.ve(i); } })); return el('div', { class: 'pestT' }, this.tabs); }

  /* ================= cajones y cajas ================= */
  pendiente(def, q) { FX.sacude(q, 3); Sonido.material('madera', .5); const n = capDe(def.id), f = NIVELES.find(x => capDe(x.id) === n && !Guardado.cerrado(x.id)); this.jugar(f); }
  jugar(def) { const m = Guardado.mesa; if (m && m.id !== def.id) return Dialogo.abre('Hay un cajón a medias', [[`Seguir con «${nivelDe(m.id).t}»`, () => App.mesa(nivelDe(m.id), m), true], [`Empezar «${def.t}»`, () => App.mesa(def)], ['Volver', null]], 'Si empiezas otro, las piezas de este vuelven a su caja.'); App.mesa(def, m || undefined); }
  async abreCaja(k, q) {
    q = q || this.cajas.find(b => b._k === k); if (this.abriendo) return; this.abriendo = true; if (q) { const r = q.getBoundingClientRect(); FX._an(q, [{ transform: 'none' }, { transform: 'scale(1.12,.84)' }, { transform: 'scale(.92,1.14)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); Sonido.material('suelta'); Sonido.acorde(); FX.fiesta({ left: r.left + r.width * .25, top: r.top + r.height * .3, width: r.width * .5, height: 4 }, COLORES.flatMap(c => [tinte(FAM[c].t[0]).b, tinte(FAM[c].t[0]).l]), 1.1, 40, -Math.PI / 2); await duerme(420); } this.abriendo = false; if (!this.vivo) return;
    if (k[0] === 'o') return App.obra(+k[1]); this.jugar(nivelDe(k));
  }
  abreCajon(def, e, q, i) {
    FX._an(q, [{ transform: 'none' }, { transform: 'translateY(5px) scale(1.16)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' }); Sonido.material('madera', .8); tocaFrase(fraseCajon(e), .13); const r = q.getBoundingClientRect(), p = e.ps[e.fr.m] || e.ps[0]; FX.material(p.m, r.left + r.width / 2, r.top + r.height / 2, lchDe(p), 1.3, 1.4);
    const nb = def.bandejas ? 2 : 1, v = el('div', { class: 'cajonAb' + (nb > 1 ? ' dosB' : ''), svg: rep(nb, b => miniCajon(def, e, b)).join('') }), propio = i != null, ab = [['Abrir y retocar', () => { const c = JSON.parse(JSON.stringify(e)); App.mesa(def, c, true); }]];
    if (propio) ab.push(['Vaciar el cajón', () => Dialogo.abre('¿Vaciar este cajón?', [['Vaciar', () => { this.D.propios.splice(i, 1); this.D.propios.forEach((z, j) => { z.slot = j; }); Guardado.guarda(true); Sonido.material('vuelco'); this.pinta(); }], ['No, dejarlo', null, true]], 'Sus piezas se recogen y el cajón queda libre.')]);
    else ab.push(['Repetir en una copia', () => this.copia(def)]); Dialogo.abre(e.fr.t, [['Cerrar el cajón', () => { Sonido.material('madera'); q.isConnected && FX.posa(q, .3); }, true], ...ab], e.fr.l2, false, v).classList.add('ancha');
  }
  copia(def) { const f = () => { const e = estadoNuevo(def, Math.floor(Math.random() * 1e9)); e.copia = 1; App.mesa(def, e); }; if (Guardado.libre) return Dialogo.abre('Hay otra caja abierta', [['Seguir con ella', () => App.mesa(App.defDe(Guardado.libre), Guardado.libre), true], ['Recogerla y empezar la copia', f], ['Volver', null]]); f(); }
  cosas(q) { FX.sacude(q, 4, 'X'); Sonido.material('tarro'); Sonido.material('cuenta', .5, .08); Dialogo.abre('Cosas del taller', [['Cerrar', null, true]], null, false, el('div', { class: 'cosasL' }, this.D.tarro.map((k, i) => { const b = el('button', { onclick: () => { FX.posa(b.firstChild, .7); Sonido.material('tarro', .7); Sonido.nota(3 + i, .5); } }, el('i', { svg: objeto(k) }), k); return b; }))); }
  abreSecreto(q) { FX.posa(q, .4); Sonido.material('madera'); const t = dedicatoria(); Dialogo.abre('El cajón de la llave', [['Abrir una caja de todo', () => { Guardado.d.ultima = { m: 'todo', n: 72, r: 'libre' }; CajaNueva.abre(); }, true], ['Cerrar', null]], t ? null : 'Aquí caben las mezclas más grandes.', false, t ? el('p', { class: 'dedica' }, t) : null); }

  /* ================= cada cosa responde ================= */
  tocaMueble(k, q) {
    const m = MUEBLES[k], r = q.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, no = (c, n = 9) => FX.estalla(x, r.top + r.height * .3, { f: ['chispa'], c, n, v: 3, sube: 2, g: .02, s: 8, vida: 900 }); vibra(10);
    switch (m.son) {
      case 'cuco': FX.sacude(q, 3, 'X'); Sonido.cuco(1); q.classList.add('sale'); setTimeout(() => q.classList.remove('sale'), 1500); return no(['#ffc93c', '#fff']);
      case 'radio': { const t = Musica.cambia(); FX.sacude(q, 2, 'X'); this.dice(`En la radio: ${t}`); return no(['#ff8fab', '#7fd4cd', '#ffe58a'], 14); }
      case 'disco': Musica.disco(); q.classList.add('gira'); setTimeout(() => q.classList.remove('gira'), 7000); if (this.gato) FX._an(this.gato.firstChild, rep(9, i => ({ transform: `translateY(${i % 2 ? -5 : 0}px) rotate(${i % 2 ? (i % 4 === 1 ? 4 : -4) : 0}deg)` })), { duration: 4200, easing: 'ease-in-out' }); return no(['#ff8fab', '#ffe58a', '#a8e6cf'], 16);
      case 'gato': return this.ronronea(q);
      case 'gatito': FX.salta(q, 12, 380); Sonido.maullido(1.5); setTimeout(() => Sonido.maullido(1.75), 320); return no(['#ff8fab', '#fff']);
      case 'maquina': FX._an(q.firstChild, rep(13, i => ({ transform: `translate(${i % 2 ? 1 : -1}px,${i % 2 ? -1 : 0}px)` })), { duration: 760 }); rep(12, i => Sonido.material('tic', .8, i * .062)); return Sonido.material('puntada', .8, .76);
      case 'luz': q.classList.remove('destello'); void q.offsetWidth; q.classList.add('destello'); [0, 2, 4, 7].forEach((n, i) => Sonido.nota(n + 2, .4, i * .08)); FX.luz(x, y, '#fff0b3', r.width * .6); return no(['#ffe58a', '#ff9d7a', '#a8e6cf', '#fff'], 16);
      case 'hoja': FX.salta(q, 5, 300); Sonido.material('hoja'); return rep(5, i => Sonido.nota(i * 2, .35, .05 + i * .06));
      case 'agua': FX._an(q.firstChild, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' }); Sonido.material('agua'); return no(['#d8483e', '#f2b632', '#4f9f6f', '#3f7fc4', '#9a5fc0'], 18);
      case 'fieltro': FX._an(q.firstChild, [{ transform: 'none' }, { transform: 'scale(1.05,.93)' }, { transform: 'scale(.98,1.04)' }, { transform: 'none' }], { duration: 420 }); Sonido.material('fieltro', 1.3); return FX.polvo(r, .8, 8);
      default: FX.posa(q, .35); Sonido.material(m.son || 'madera', 1); if (m.son === 'tarro') rep(4, i => Sonido.material('cuenta', .5, .06 + i * .07)); Sonido.nota(3 + Object.keys(MUEBLES).indexOf(k) % 6, .5, .04); return no(VIVO, 8);
    }
  }

  /* ================= lo que va llegando ================= */
  /** La primera vez: el taller cerrado, y alguien que llama a la puerta. */
  async bienvenida() {
    await this.bocadillo('Rosa', 'Este taller lleva años cerrado. Con lo que a ti te gusta ordenar… ¿Lo abrimos otra vez?'); if (!this.vivo) return; this.cajas.forEach(b => FX.salta(b, 16, 460)); Sonido.nota(5, .6);
  }
  /** Un vecino dice algo. Se va al tocar. */
  bocadillo(n, t, ms = 9000) {
    return new Promise(ok_ => { const b = el('button', { class: 'bocadillo', 'aria-label': `${n}: ${t}` }, el('i', { svg: retrato(n) }), el('span', {}, el('b', {}, `${n}, ${VECINOS[n].o}`), el('br'), t)); let ya = 0; const f = () => { if (ya) return; ya = 1; b.remove(); ok_(); }; b.onclick = () => { Sonido.material('tic'); f(); }; this.esc.append(b); FX.entra(b); Sonido.voz(n); setTimeout(f, ms * TURBO.k); });
  }
  /** Los premios pendientes entran de uno en uno, cada uno en su habitación. */
  async llegan() {
    if (this.fin || this.llega || !this.vivo) return; const l = Avance.porVer(); if (!l.length) return; this.llega = true; const D = this.D;
    for (const x of l) {
      const m = MUEBLES[x.d], r0 = Avance.rango(Avance.nivel(Avance.vistos())); if (!this.tres && this.p !== m.c) { this.ve(m.c); await duerme(calma() ? 60 : 620); if (!this.vivo) return; }
      if (x.d === 'gatitos') { await this.cajaQueSeMueve(); if (!this.vivo) return; }
      const antes = $('.fondoT', this.pan.children[m.c]); D.vistoP = Avance.vistos() + 1; Guardado.guarda(); const sl = this.pan.scrollLeft; this.pan.children[m.c].replaceWith(this.pared(m.c)); this.tic(); if (!this.tres) this.pan.scrollLeft = sl; const panel = this.pan.children[m.c];
      if (m.obra) await this.reforma(panel, antes, x.d); else await this.posaMueble(panel, x.d); if (!this.vivo) return; this.pintaInsig(); FX.posa(this.insig, .5);
      const r = Avance.rango(Avance.nivel(Avance.vistos())); this.tarjeta(x, r !== r0 ? r : null); if (x.musica) Musica.capa(); if (r !== r0) { Sonido.acorde(true); FX.fiesta({ left: innerWidth * .2, top: 0, width: innerWidth * .6, height: 8 }, VIVO, 1.4, 90); }
      await duerme(calma() ? 300 : 1500); if (!this.vivo) return; if (x.util) { await this.herramienta(x.util); if (!this.vivo) return; }
    }
    this.llega = false; this.barra(); if (!this.mano) { await duerme(900); if (!this.vivo || this.mano) return; if (!this.tres && this.cajas.length) this.ve(1); await duerme(500); this.vivo && this.cajas.forEach(b => FX.salta(b, 14, 460)); }
  }
  /** Cae, rebota y suelta el polvo que tenía debajo. */
  async posaMueble(panel, k) {
    const n = $(`[data-m=${k}]`, panel), m = MUEBLES[k]; if (!n) return; if (k === 'gato') return this.entraGato(panel, n); if (calma()) { Sonido.material('madera'); return; }
    const alza = m.en ? 190 : 120; await n.animate([{ transform: `translateY(${-alza}px) scale(.9)`, opacity: 0 }, { transform: `translateY(${-alza}px) scale(1)`, opacity: 1, offset: .3 }, { transform: 'none', offset: .72 }, { transform: 'scale(1.08,.88)', offset: .8 }, { transform: 'scale(.96,1.07) translateY(-5px)', offset: .9 }, { transform: 'none' }], { duration: 860 * Math.max(.1, TURBO.k), easing: 'cubic-bezier(.4,0,.7,1)' }).finished.catch(() => {}); if (!this.vivo) return;
    const r = n.getBoundingClientRect(); Sonido.material('madera', 1.3); Sonido.material(['tarro', 'hilo', 'pincel', 'papel', 'hoja'].includes(m.son) ? m.son : 'suelta', 1, .05); vibra([18, 30, 10]); FX.polvo(r, 1.3, 16); FX.marco(r, '#ffe9a6', 18, 5); FX.estalla(r.left + r.width / 2, r.top + r.height / 2, { f: ['chispa', 'papel'], c: [...VIVO, '#fff'], n: 26, v: 6, s: 9, sube: 2 }); [0, 2, 3, 5].forEach((x, i) => Sonido.nota(x + 3, .55, .08 + i * .08));
  }
  /** El papel nuevo se extiende de lado a lado sobre la pared vieja. */
  async reforma(panel, antes, k) {
    if (calma() || !antes) { Sonido.material('papel'); return; } const v = antes.cloneNode(true); v.classList.add('vieja'); $('.fondoT', panel).after(v); const ms = 1900 * Math.max(.1, TURBO.k), N = 26, h = k === 'suelo', r = panel.getBoundingClientRect();
    v.animate(rep(N + 1, i => ({ clipPath: `inset(0 0 0 ${r1(i / N * 100)}%)` })), { duration: ms, easing: 'linear', fill: 'forwards' }); const rod = el('i', { class: 'rodillo' }); if (!h) { panel.append(rod); rod.animate([{ left: '0%' }, { left: '100%' }], { duration: ms, easing: `steps(${N})`, fill: 'forwards' }); }
    for (let i = 0; i < 13; i++) { const x = r.left + r.width * i / 13, y0 = h ? r.bottom - 26 * this.u : r.top + r.height * (.15 + (i * 5 % 7) / 9); Sonido.material(h ? 'madera' : i % 3 ? 'papel' : 'hoja', h ? .6 : .8); if (i % 2 === 0) Sonido.nota(Math.floor(i / 2) + 1, .5); FX.estalla(x, y0, { f: h ? ['polvo'] : ['papel', 'chispa'], c: h ? ['#e6b27c', '#fff'] : ['#a99c90', '#d0c4b4', '#fff', VIVO[i % 8]], n: 9, v: 3.4, s: 9, alto: h ? 10 : r.height * .3, g: .18 }); vibra(8); await duerme(1900 / 13); if (!this.vivo) return; }
    v.remove(); rod.remove(); Sonido.acorde(); FX.marco(r, '#ffe9a6', 30, 8); panel.querySelectorAll('.cosa').forEach((n, i) => FX.salta(n, 7, 380, i * 24));
  }
  /** El gato entra andando y elige su sitio. */
  async entraGato(panel, n) {
    if (calma()) { Sonido.maullido(1); return; } n.style.visibility = 'hidden'; const u = this.u, g_ = el('div', { class: 'pasea', svg: gatoAnda(0), style: `width:${64 * u}px;height:${48 * u}px;bottom:${10 * u}px` }); panel.append(g_); const W = panel.clientWidth, fin = (this.ox + 150) * u, ms = 3400 * Math.max(.1, TURBO.k), a = g_.animate([{ transform: `translateX(${W + 10}px) scaleX(-1)` }, { transform: `translateX(${fin}px) scaleX(-1)` }], { duration: ms, easing: 'linear', fill: 'forwards' }); let f = 0; const it = setInterval(() => { f ^= 1; g_.innerHTML = gatoAnda(f); Sonido.material('fieltro', .35); }, 190 * Math.max(.2, TURBO.k)); setTimeout(() => this.vivo && Sonido.maullido(1), ms * .4); await a.finished.catch(() => {}); clearInterval(it); g_.remove(); if (!this.vivo) return; n.style.visibility = ''; FX.posa(n, .5); this.ronronea(n); const r = n.getBoundingClientRect(); FX.marco(r, '#ffe9a6', 16, 5); [5, 3, 5, 7].forEach((x, i) => Sonido.nota(x, .5, .2 + i * .1));
  }
  /** Una caja con agujeros que se mueve sola. Espera a que la abra. */
  cajaQueSeMueve() {
    return new Promise(ok_ => { const P_ = this.pan.children[2], b = this.boton(196, this.H - 74, 74, 62, 'sorpresa', 'Una caja que se mueve', CAJA_AGUJEROS(), () => { clearInterval(it); const r = b.getBoundingClientRect(); b.remove(); Sonido.material('suelta'); Sonido.acorde(true); FX.fiesta({ left: r.left, top: r.top, width: r.width, height: 6 }, VIVO, 1.4, 90, -Math.PI / 2); ok_(); }); P_.append(b); FX.entra(b); Sonido.material('madera'); this.dice('Han dejado una caja… y se mueve', 60000); let i = 0; const it = setInterval(() => { if (!b.isConnected) return clearInterval(it); FX.sacude(b.firstChild, 5, 'X'); Sonido.material('papel', .5); if (++i % 2) Sonido.maullido(1.6, .5); }, 1500); });
  }
  tarjeta(x, rango) {
    $('.llega', this.esc)?.remove(); const m = MUEBLES[x.d], n = el('div', { class: 'llega', role: 'status' }, el('i', { svg: iconoMueble(x.d) }), el('span', {}, el('small', {}, rango ? `Nivel ${Avance.nivel(Avance.vistos())}: ya eres ${rango}` : `Nivel ${Avance.nivel(Avance.vistos())}`), el('b', {}, m.n), x.musica ? el('em', {}, 'Y suena un instrumento nuevo') : null)); this.esc.append(n); FX.entra(n); setTimeout(() => { if (n.isConnected) { FX._an(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }); setTimeout(() => n.remove(), 320); } }, 4200 * Math.max(.2, TURBO.k));
  }
  herramienta(u) { return new Promise(ok_ => { const q = UTILES[u]; Sonido.acorde(); Dialogo.abre(`Herramienta nueva: ${q.n.toLowerCase()}`, [['A la caja de herramientas', () => { Sonido.material('madera'); ok_(); }, true]], q.t, true, el('div', { class: 'utilG', svg: iconoUtil(u) })); const d = $('.utilG', $('#capas')); if (d) { FX.posa(d.firstChild, .8); const r = d.getBoundingClientRect(); FX.anillo(r.left + r.width / 2, r.top + r.height / 2, '#ffe9a6', 90, 8); } }); }

  /* ================= obras ================= */
  celebra(k) { const b = $(`[data-s="${k}"] .ob`, this.pan); if (!b) return; const r = b.getBoundingClientRect(), o = obraDe(this.D.sitios[k]); FX.posa(b, .5); tocaFrase(fraseObra(o).slice(0, 8), .12, .55); FX.marco(r, '#ffe9a6', 16, 5); FX.estalla(r.left + r.width / 2, r.top + r.height / 2, { c: ['#fff', '#ffe9a6'], n: 14, v: 5, s: 8, ancho: r.width, alto: r.height }); }
  cartela(k, q) {
    const o = obraDe(k), d = OBRAS[o.n], libro = o.n === 6; if (!libro) this.celebra(this.sitioDe(k)); else { FX.posa(q, .5); Sonido.material('hoja'); } const lleno = Object.keys(this.D.sitios).length >= N_SITIOS, a = [];
    if (libro) a.push(['Hojear', () => App.hojear(() => {}), true]); else a.push(['Mover a otro sitio', () => this.levanta(k, null), true]); a.push(['Cambiar algo', () => App.obra(o.n, { ...JSON.parse(JSON.stringify(o)), f: 'compone', ret: 1 })]);
    if (!libro) a.push(['Hacer otra con otros colores', () => lleno ? Dialogo.aviso('Todos los sitios están ocupados. Descuelga antes una copia.', 4200) : App.aMedias('v-' + o.n) ? Dialogo.abre('Hay otra a medias', [['Seguir con ella', () => App.obra(o.n, null, true), true], ['Descartarla y empezar otra', () => { if (this.D.labor && App.claveObra(this.D.labor) === 'v-' + o.n) this.D.labor = null; this.D.aparte = this.D.aparte.filter(z => App.claveObra(z) !== 'v-' + o.n); App.obra(o.n, null, true); }], ['Volver', null]], 'Si la descartas, lo hecho en ella se pierde.') : App.obra(o.n, null, true)]);
    a.push(['Guardar imagen', () => imagenObra(o).then(u => { const im = el('img', { src: u, alt: d.t, class: 'imagenO' }); Dialogo.abre('Tu imagen', [['Cerrar', null, true]], 'Mantén el dedo sobre la imagen para guardarla en Fotos.', false, im).classList.add('ancha'); }, () => Dialogo.aviso('No se ha podido crear la imagen. Haz una captura de pantalla.', 4200))]);
    if (o.var) a.push(['Descolgar esta copia', () => Dialogo.abre('¿Descolgar la copia?', [['Descolgar', () => { this.D.variantes = this.D.variantes.filter(v => v.key !== k); delete this.D.sitios[this.sitioDe(k)]; Guardado.guarda(true); this.pinta(); }], ['No, dejarla', null, true]], 'La copia se deshace. La obra original se queda.')]); a.push(['Cerrar', null]);
    Dialogo.abre(d.t, a, d.mat(numItems(o)), false, el('div', { class: 'grandeO', svg: svgObra(o) })).classList.add('ancha');
  }
  /** Coge una obra con la mano: los sitios se iluminan. */
  levanta(k, e, nueva) {
    const s = this.sitioDe(k); this.mano = { k, de: s, nueva }; this.esc.classList.add('llevando'); this.manoN.innerHTML = svgObra(obraDe(k)); this.pintaSitios(); this.barra(); this.ponMano(e); Sonido.material('coge', 2); Sonido.nota(4, .5); vibra(14); FX.posa(this.manoN.firstChild, .4); if (nueva) FX.entra(this.manoN.firstChild);
  }
  pintaSitios() { $$('.sitio', this.pan).forEach(n => n.replaceWith(this.sitio(n.dataset.s))); }
  ponMano(e) { if (!this.mano) return; const b = this.esc.getBoundingClientRect(), x = e ? e.clientX - b.left : b.width / 2, y = e ? e.clientY - b.top - (e.pointerType === 'touch' ? 40 : 0) : b.height - 138 * this.u; this.manoN.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${e ? lim((e.movementX || 0) * 1.2, -9, 9) : -3}deg)`; }
  cuelga(k) {
    const m = this.mano; if (!m) return; const S = this.D.sitios, ot = S[k], a = this.manoN.getBoundingClientRect(); if (m.de) delete S[m.de]; if (ot && ot !== m.k) { if (m.de) S[m.de] = ot; else { delete S[k]; } } S[k] = m.k; this.mano = null; colocaObras(); Guardado.guarda(true); this.esc.classList.remove('llevando'); this.manoN.replaceChildren(); this.pintaSitios(); const p2 = this.pan.children[2]; $('.reflejos', p2)?.remove(); this.proyecta(p2); this.barra();
    const b = $(`[data-s="${k}"] .ob`, this.pan), r = b.getBoundingClientRect(); FX._an(b, [{ transform: `translate(${a.left + a.width / 2 - r.left - r.width / 2}px,${a.top + a.height / 2 - r.top - r.height / 2}px) scale(1.15)` }, { transform: 'translateY(3px) scale(1.05,.95)', offset: .7 }, { transform: 'none' }], { duration: 330, easing: 'cubic-bezier(.3,.8,.4,1)' });
    setTimeout(() => { if (!this.vivo) return; Sonido.material('madera', 1.1); Sonido.material('puntada', .6, .03); vibra([16, 40, 12]); FX.polvo(r, 1.2, 14); this.celebra(k); if (m.nueva) { const c = COLORES.flatMap(z => [tinte(FAM[z].t[0]).b, tinte(FAM[z].t[0]).l]); FX.fiesta({ left: r.left, top: r.top, width: r.width, height: 6 }, c, 1.5, 110); Sonido.acorde(true); setTimeout(() => this.vivo && (this.cajas || []).forEach((q, i) => FX.salta(q, 16, 460, i * 120)), 900 * TURBO.k); } if (k === 'c0' && obraDe(m.k).n === 4) this.dice('Sus colores caen sobre la pared'); setTimeout(() => this.vivo && this.llegan(), (m.nueva ? 1900 : 300) * TURBO.k); }, calma() ? 0 : 230);
  }
  dice(t, ms = 4000) { this.regla.textContent = t; clearTimeout(this.esp); this.esp = setTimeout(() => { this.regla.textContent = 'El taller de Alicia'; }, ms); }

  /* ================= dedo ================= */
  baja(e) {
    if (this.man && this.man.id !== e.pointerId && e.isPrimary) this.sube({ pointerId: this.man.id, type: 'pointercancel' }); if (this.man || e.button > 0) return; this.traga = 0; if (this.fin && this.fin.baja && this.fin.baja(e)) return; const enM = this.mano && e.target.closest('.enMano'), ob = !this.fin && e.target.closest('.ob'); if (!enM && !ob) return; const m = this.man = { id: e.pointerId, x: e.clientX, y: e.clientY, arr: 0 };
    const coge = () => { m.arr = 1; try { this.esc.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ } }; if (enM) return coge(); if (this.mano) { this.man = null; return; } m.t = setTimeout(() => { this.traga = 1; coge(); this.levanta(ob.dataset.ob, e); }, 350);
  }
  mueve(e) {
    if (this.fin && this.fin.mueve) this.fin.mueve(e); const m = this.man; if (!m || e.pointerId !== m.id) return; if (!m.arr) { if (dist(e.clientX, e.clientY, m.x, m.y) > 9) { clearTimeout(m.t); this.man = null; } return; } this.ponMano(e); const b = this.esc.getBoundingClientRect(), k = this.cerca(e), b2 = 26 * this.u; $$('.sitio.iman', this.pan).forEach(n => n.classList.remove('iman')); if (k) { $(`[data-s="${k}"]`, this.pan).classList.add('iman'); if (this.im !== k) Sonido.material('tic', .5); } this.im = k;
    const lado = this.tres ? 0 : e.clientX - b.left < b2 ? -1 : b.right - e.clientX < b2 ? 1 : 0; if (lado !== m.lado) { m.lado = lado; clearTimeout(m.pasa); if (lado) m.pasa = setTimeout(() => { const i = lim(this.p + lado, 0, 2); if (i !== this.p) { Sonido.material('hoja', .6); this.ve(i); } }, 500); }
  }
  cerca(e) { const x = e.clientX, y = e.clientY - (e.pointerType === 'touch' ? 40 : 0); let k = null, md = 84 * this.u; $$('.sitio', this.pan).forEach(n => { const r = n.getBoundingClientRect(), d = dist(x, y, r.left + r.width / 2, r.top + r.height / 2); if (d < md) { md = d; k = n.dataset.s; } }); return k; }
  sube(e) { const m = this.man; if (!m || e.pointerId !== m.id) return; clearTimeout(m.t); clearTimeout(m.pasa); this.man = null; if (!m.arr || !this.mano) return; const k = e.type === 'pointerup' && this.cerca(e); if (k) this.cuelga(k); else { this.ponMano(); Sonido.material('suelta', .5); } setTimeout(() => { this.traga = 0; }, 60); }
}


/* ---------- insignia, pestañas y cuaderno ---------- */
const INSIGNIA = n => `<svg viewBox="0 0 36 36" aria-hidden="true">${Pixel.marca(PB('M10 20L6 35L12 32L16 36L19 24ZM26 20L30 35L24 32L20 36L17 24Z', '#c8453b', 1.3) + EB(18, 15, 13.4, 13.4, '#ffc93c', 1.8) + E(18, 15, 9.6, 9.6, '#fff6e0', 'stroke="#c98a2b" stroke-width="1.4"') + L('M8 9Q11 4 16 3.4', '#fff3c4', 2), 0, 0, 36, 36, QC)}<text class="txP" x="18" y="20.4" text-anchor="middle" font-size="15" fill="#2a1f33">${n}</text></svg>`;
const PEST = i => `<svg viewBox="0 0 24 24" aria-hidden="true">${Pixel.marca([RB(3, 3, 18, 18, '#d9a863') + rep(3, j => L(`M3 ${9 + j * 6}H21`, '#3b2a3f', 1.5) + R(10.5, 5 + j * 6, 3, 1.6, 0, '#3b2a3f')).join(''), L('M5 12V21M19 12V21', '#8a5a34', 3) + RB(2, 9, 20, 4, '#d9a863', 1.3) + RB(7, 3, 10, 6, '#d8483e', 1.2), RB(3, 3, 18, 18, '#9fcdea') + P('M4 17Q9 12 13 15T20 13V20H4Z', '#6cc08a') + L('M12 3V21M3 11H21', '#fff6e0', 2.2)][i], 0, 0, 24, 24, 1)}</svg>`;
const iconoUtil = u => `<svg viewBox="-1 -1 28 28" aria-hidden="true">${Pixel.marca(UTILES[u].s(), -1, -1, 28, 28, 1)}</svg>`;
/** El cuaderno: qué nivel tiene, qué ha llegado al taller y qué está por llegar. */
const Cuaderno = {
  abre() {
    Sonido.material('hoja'); const p = Avance.vistos(), n = Avance.nivel(p), i = RANGOS.findIndex(([a]) => a > n), sg = RANGOS[i], a = sg ? RANGOS[i - 1][0] : 1, z = sg ? sg[0] : 30, os = Guardado.d.oros.length;
    const extra = el('div', { class: 'cuad' }, el('div', { class: 'cuadN' }, el('i', { svg: INSIGNIA(n) }), el('div', {}, el('b', {}, Avance.rango(n)), barraNivel(n - a, z - a), el('p', {}, sg ? `${plural(z - n, z - n === 1 ? 'encargo' : 'encargos')} para ser ${sg[1]}` : p >= PREMIOS.length ? 'El taller está completo' : 'Ya no hay rango más alto'))),
      el('div', { class: 'cuadU' }, Object.keys(UTILES).map(u => { const t = Avance.util(u) && Avance.tiene(PREMIOS.find(x => x.util === u).d); return el('p', { class: t ? '' : 'falta' }, el('i', { svg: iconoUtil(u) }), el('span', {}, el('b', {}, t ? UTILES[u].n : 'Una herramienta por llegar'), t ? el('br') : null, t ? UTILES[u].t : null)); }), el('p', { class: os ? '' : 'falta' }, el('i', { svg: iconoOro() }), el('span', {}, el('b', {}, os ? `Botones de oro: ${os} de ${OROS.length}` : 'Algo brilla en algunas cajas')))),
      el('div', { class: 'cuadM' }, PREMIOS.map((x, j) => el('i', { class: j < p ? '' : 'falta', title: j < p ? MUEBLES[x.d].n : null, svg: iconoMueble(x.d) }))));
    Dialogo.abre('Cuaderno del taller', [['Cerrar', null, true]], null, false, extra).classList.add('ancha');
  },
};
/** Barra de casillas: una por encargo. */
const barraNivel = (v, de) => el('div', { class: 'casillas', role: 'img', 'aria-label': `${v} de ${de}` }, rep(de, i => el('u', { class: i < v ? 'on' : '' })));
