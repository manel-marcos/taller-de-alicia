'use strict';
/* El taller: tres habitaciones vistas en esquina que son a la vez mapa, galería y casa de todo lo ordenado.
   El fondo y los muebles son lienzos (pintura.js); cajones y obras cuelgan de «planos», capas inclinadas como la pared. */

/** Frase de un cajón: la luz de cada color, en el orden en que ella lo dejó. */
const fraseCajon = (est, n = 5) => { const l = est.cs.flatMap(c => c.items).filter(i => i != null).map(i => est.ps[i]); return reparteEn(l.length ? l : est.ps, n).map(p => { const [L_, , H] = lchDe(p); return lim(Math.round((L_ - .3) * 9 + (H % 90) / 45), 0, 10); }); };
const tocaFrase = (l, paso = .15, v = .6) => l.forEach((n, i) => Sonido.nota(n, v, i * paso));
/** Sitios para colgar obras. pl = pared (I izquierda, D derecha); x, y, w, h en medidas de esa pared. */
const SITIOS = {
  b0: { p: 1, pl: 'D', x: 14, y: -174, w: 68, h: 74 }, b1: { p: 1, pl: 'D', x: 92, y: -174, w: 68, h: 74 }, b2: { p: 1, pl: 'D', x: 170, y: -174, w: 68, h: 74 }, b4: { p: 1, pl: 'D', x: 248, y: -174, w: 68, h: 74 },
  b3: { p: 1, pl: 'I', x: -250, y: -172, w: 68, h: 77 }, b5: { p: 1, pl: 'I', x: -166, y: -172, w: 68, h: 77 },
  c0: { p: 2, pl: 'I', x: -182, y: -188, w: 80, h: 101 }, c1: { p: 2, pl: 'D', x: 12, y: -172, w: 68, h: 66 }, c2: { p: 2, pl: 'D', x: 136, y: -172, w: 72, h: 69 },
};
const ORDEN_SITIOS = { 1: ['b1'], 2: ['b0'], 3: ['b2'], 4: ['c0'], 5: ['b4'] }, RESTO = ['c2', 'c1', 'b3', 'b5', 'b4', 'b0', 'b2', 'b1', 'c0'], N_SITIOS = Object.keys(SITIOS).length;
/** Toda obra tiene siempre un sitio; las que no lo tienen van al primero libre. */
function colocaObras(menos) {
  const D = Guardado.d, S = D.sitios; for (const k in S) if (!SITIOS[k] || !obraDe(S[k])) delete S[k];
  for (const k of [...Object.keys(D.obras).filter(n => n !== '6'), ...D.variantes.map(v => v.key)]) { if (k === menos || Object.values(S).includes(k)) continue; const l = [...(ORDEN_SITIOS[obraDe(k).n] || []), ...RESTO].find(s => !S[s]); if (l) S[l] = k; }
}
const obraDe = k => Guardado.d.obras[k] || Guardado.d.variantes.find(v => v.key === k);
const fraseMat = (n, t) => el('p', { class: 'nota' }, el('b', {}, n), el('br'), t);

/* ---------- decorado ---------- */
const cielo = () => { const h = new Date().getHours(); return h >= 8 && h < 19 ? 'día' : h >= 6 && h < 8 || h >= 19 && h < 21 ? 'tarde' : 'noche'; };
/** ¿Hay pintura en este punto del lienzo? Lo transparente deja pasar el dedo a lo de detrás. */
const opaco = (c, x, y) => { const r = c.getBoundingClientRect(), u = (x - r.left) / r.width * c.width, v = (y - r.top) / r.height * c.height; if (u < 0 || v < 0 || u >= c.width || v >= c.height) return false; try { return c.getContext('2d').getImageData(Math.floor(u), Math.floor(v), 1, 1).data[3] > 30; } catch (e) { return true; } };

class Taller {
  constructor(raiz, q, fin) {
    q = q || {}; this.raiz = raiz; this.fin = fin; this.vivo = true; this.D = Guardado.d; Sonido.cap = 1; colocaObras(q.mano);
    this.esc = el('div', { class: 'escena pared' + (fin ? ' final' : '') }, this.pan = el('div', { class: 'paneles' }), this.manoN = el('div', { class: 'enMano' }), this.bar = el('div', { class: 'barraT' }), el('header', { class: 'cabT' }, this.insig = el('button', { class: 'insig', onclick: () => Cuaderno.abre() }), this.regla = el('div', { class: 'regla' }, 'El taller de Alicia'), el('button', { class: 'ico', 'aria-label': 'Menú', svg: ICO.menu, onclick: () => App.menu() }))); raiz.append(this.esc);
    this.p = 1; if (!fin) Musica.lugar('taller'); this.pinta(); this.barra(); this.ve(q.ve === 'c' ? 0 : q.ve === 'p' ? 1 : q.mano ? (obraDe(q.mano).n === 4 ? 2 : 1) : q.ve ? SITIOS[this.sitioDe(q.ve)]?.p ?? 1 : q.p ?? (1), true);
    this._res = () => { this.pinta(); this.barra(); this.ve(this.p, true); this.ponMano(); }; addEventListener('resize', this._res);
    this.esc.addEventListener('click', e => this.atraviesa(e), true);
    this.esc.addEventListener('pointerdown', e => this.baja(e)); this.esc.addEventListener('pointermove', e => this.mueve(e)); for (const k of ['pointerup', 'pointercancel']) this.esc.addEventListener(k, e => this.sube(e)); this.esc.addEventListener('touchmove', e => { if (this.man && this.man.arr) e.preventDefault(); }, { passive: false }); this.esc.addEventListener('contextmenu', e => e.preventDefault());
    this.pan.addEventListener('scroll', () => { const i = Math.round(this.pan.scrollLeft / this.pan.clientWidth); if (!this.todo && i !== this.p) { this.p = i; this.tabs && this.marcaTab(); } }, { passive: true });
    if (q.mano) this.levanta(q.mano, null, true); else if (q.ve && this.sitioDe(q.ve)) setTimeout(() => { if (this.vivo) this.celebra(this.sitioDe(q.ve)); }, 250); this.rel = setInterval(() => this.tic(), 1000); if (!fin) $$('.cosa', this.pan.children[this.p]).forEach((n, i) => FX.entra(n, 40 + i * 14));
    if (!fin) { if (Avance.porVer().length > 3) { this.D.vistoP = Avance.pasos(); Guardado.guarda(); this.pinta(); this.barra(); this.ve(this.p, true); $$('.mb', this.pan.children[this.p]).forEach((n, i) => FX.entra(n, 200 + i * 70)); } if (!q.mano) setTimeout(() => this.vivo && this.llegan(), 420 * TURBO.k); if (!Avance.pasos() && !Guardado.visto('bienvenida')) setTimeout(() => this.vivo && this.bienvenida(), 700 * TURBO.k); }
  }
  destruye() { this.vivo = false; clearInterval(this.rep); clearInterval(this.rel); removeEventListener('resize', this._res); clearTimeout(this.esp); }
  sitioDe(k) { return Object.keys(this.D.sitios).find(s => this.D.sitios[s] === k); }
  puesta(k) { return this.D.puestas.includes(k); }

  /* ================= dibujo ================= */
  /** --u es la unidad de los mandos; --k, la de las habitaciones. */
  pinta() {
    const b = this.raiz.getBoundingClientRect(), vw = this.vw = b.width, vh = b.height, todo = this.todo, hor = this.hor = vw / vh > 1.12, u = this.u = lim(Math.min(vw, vh) / 560, .94, 1.75); this.esc.style.setProperty('--u', u + 'px'); this.esc.classList.toggle('hor', hor); this.esc.classList.toggle('panorama', !!todo); this.yv = -137;
    const arr = hor ? 0 : 54 * u, ab = hor ? this.fin ? 96 * u : 0 : (this.fin ? 128 : 122) * u, NX = Pinta.NX, AL = 536; let k, sitio;
    if (todo) { const lx = hor ? 1836 : 1244, ly = hor ? 596 : 924, tp = vh * (hor ? .24 : .17); k = Math.min(vw * .985 / lx, (vh * (hor ? .7 : .68)) / ly); const x0 = (vw - lx * k) / 2, y0 = tp - 14 * k; sitio = i => hor ? [x0 + i * 602 * k, y0 + (i === 1 ? 58 * k : 0)] : [[x0, y0], [x0 + 612 * k, y0], [x0 + 306 * k, y0 + 386 * k]][i]; this.esc.style.setProperty('--tp', tp + 'px'); this.esc.style.setProperty('--bp', tp + ly * k + 'px'); }
    else { k = Math.min(vw / 636, (vh - arr - ab) / AL, 2.6); const y0 = arr + (vh - arr - ab - AL * k) / 2 - 12 * k; sitio = () => [(vw - NX * k) / 2, y0]; }
    if (k !== this.k) Pinta.olvida(); this.k = k; this.kd = Math.min(k * Math.min(devicePixelRatio || 1, 2), 3); this.esc.style.setProperty('--k', k + 'px'); const sl = this.pan.scrollLeft; this.sit = rep(3, sitio); this.pan.replaceChildren(this.pared(0), this.pared(1), this.pared(2)); this.pan.scrollLeft = sl; this.tic();
  }
  px(x, y, w, h) { const { k } = this; return `left:${r1(x * k)}px;top:${r1(y * k)}px;width:${r1(w * k)}px;height:${r1(h * k)}px`; }
  boton(st, cl, t, dentro, f, x2 = {}) { const b = el('button', { class: 'cosa ' + cl, 'aria-label': t, style: st, onclick: e => { if (this.traga) { this.traga = 0; return; } f(e.currentTarget, e); }, ...x2 }); if (dentro instanceof Node) b.append(dentro); else if (dentro) b.innerHTML = dentro; return b; }
  /** Capa inclinada: pared izquierda (I, x fija), pared derecha (D, y fija) o suelo (S, a una altura). */
  plano(t, q, ...h) { const { k } = this, [a, b] = t === 'I' ? [Pinta.CX + q, Pinta.CY + q / 2] : t === 'D' ? [Pinta.CX - q, Pinta.CY + q / 2] : [Pinta.CX, Pinta.CY - q]; return el('div', { class: 'plano plano' + t, style: `left:${r1(a * k)}px;top:${r1(b * k)}px` }, ...h.flat()); }
  /** Un mueble o una cosa pintada, en su lugar. */
  pintada(id, cl, t, f, e = {}, x2 = {}) { const p = Pinta.pieza(id, this.kd, e); return this.boton(this.px(p.x, p.y, p.w, p.h), cl, t, p.c, f, x2); }
  /** Lo transparente de un dibujo no se lleva el toque: pasa a lo que hay detrás. */
  atraviesa(e) {
    const de = n => { const b = n.closest && n.closest('.cosa,.hueco'); return b && this.esc.contains(b) ? b : null; }, vacio = b => { const c = b.matches('.pint') && b.querySelector('canvas'); return c && !opaco(c, e.clientX, e.clientY); }, b = de(e.target); if (!b || !e.clientX || !vacio(b)) return;
    e.stopPropagation(); e.preventDefault(); for (const n of document.elementsFromPoint(e.clientX, e.clientY)) { const q = de(n); if (!q || q === b || vacio(q)) continue; q.click(); return; }
  }
  estado() { const D = this.D, p = Avance.vistos(); return { p, cielo: cielo(), est: estacion(p), n: D.propios.length }; }
  /** Una habitación: lámina pintada y, encima, cada cosa como elemento suelto, de atrás hacia delante. */
  pared(i) {
    const e = this.estado(), [x, y] = this.sit[i], lam = el('div', { class: 'lamina', style: `left:${r1(x)}px;top:${r1(y)}px;width:${r1(Pinta.NX * this.k)}px;height:${r1(Pinta.NY * this.k)}px` }), n = el('section', { class: 'panelT', 'aria-label': NOMBRES_CUARTO[i], style: this.todo ? '' : `width:${this.vw}px` }, lam), ef = { p: e.p, papel: Avance.tiene('papel' + i), suelo: Avance.tiene('suelo') }; if (i === 1) ef.n = e.n; if (i === 2) { ef.cielo = e.cielo; ef.est = e.est; }
    const c = Pinta.cuarto(i, this.kd, ef); c.className = 'fondoT'; lam.append(c); if (i === 2) lam.append(this.fuera_(e), this.adorno('z:marco', 'marcoV', { abierta: this.puesta('Cierre de ventana') ? 1 : 0 }));
    for (const k of CAPAS[i]) { if (k !== '|') { if (this.hay(k)) lam.append(this.mueble(k)); continue; } for (const pl of ['I', 'D']) lam.append(this.plano(pl, pl === 'D' ? 1 : 1, Object.keys(SITIOS).filter(s => SITIOS[s].p === i && SITIOS[s].pl === pl).map(s => this.sitio(s)))); }
    [this.cajonera, this.mesa_, this.ventana][i].call(this, lam, e); lam.append(el('div', { class: 'sombraT' + (this.D.apagada && this.puesta('Bombilla') ? ' oscura' : '') })); return n;
  }
  adorno(id, cl, e) { const p = Pinta.pieza(id, this.kd, e); return el('i', { class: 'adorno ' + cl, 'aria-hidden': 'true', style: this.px(p.x, p.y, p.w, p.h) }, p.c); }
  /* ---- muebles ---- */
  hay(k) { const m = MUEBLES[k]; return !m.obra && Avance.tiene(k) && !(m.libre && this.D.sitios[m.libre]); }
  mueble(k) { const b = this.pintada('m:' + k, 'pint mb mb-' + k, MUEBLES[k].n, q => this.tocaMueble(k, q), {}, { 'data-m': k }); if (k === 'gato') this.gato = b; return b; }
  /* ---- el almacén: una columna de cajones por capítulo ---- */
  capsVistos() { return CAPITULOS.map(c => c.n).filter(n => n === 1 || NIVELES.some(x => capDe(x.id) === n && Guardado.cerrado(x.id)) || Guardado.mesa && capDe(Guardado.mesa.id) === n); }
  cajonera(lam) {
    const v = this.capsVistos(), D = this.D, C = Pinta.CJ, P_ = this.plano('D', C.y + C.d); this.cj = [];
    CAPITULOS.forEach((c, i) => NIVELES.filter(x => capDe(x.id) === c.n).forEach((def, j) => {
      const st = this.px(C.x + C.zx + i * C.a, -C.zz + j * C.b, C.a - 2.6, C.b - 2.6); if (!v.includes(c.n)) { P_.append(el('i', { class: 'cj nada', style: st })); return; }
      const e = D.cajones[def.id], b = this.boton(st, 'cj' + (e ? '' : ' pend'), e ? `Cajón ${e.fr.t}` : `Cajón por ordenar: ${def.t}`, e && e.fr.m != null ? svgPieza({ ...e.ps[e.fr.m], det: null }) : '', q => e ? this.abreCajon(def, e, q) : this.pendiente(def, q)); b.append(el('i', { class: 'pomo' })); b._e = e; b._d = def; this.cj.push(b); P_.append(b);
    })); lam.append(P_);
  }
  /* ---- el estudio ---- */
  mesa_(lam, e) {
    const D = this.D; this.libro = this.tarro = this.reloj = this.lamp = null;
    if (this.puesta('Manecilla')) { this.reloj = this.boton(this.px(-88, -166, 40, 40), 'reloj', 'Reloj', '', q => { FX.posa(q, .5); [7, 5, 3, 0].forEach((k, i) => Sonido.nota(k, .5, i * .2)); }); this._min = null; lam.append(this.plano('I', 1, this.reloj)); }
    if (this.puesta('Bombilla')) { const f = q => { D.apagada = D.apagada ? 0 : 1; Sonido.material('tic', 1.4); const n = lamp(); q.replaceWith(n); this.lamp = n; $$('.sombraT', this.pan).forEach(x => x.classList.toggle('oscura', !!D.apagada)); FX.sacude(n, 3, 'X'); Guardado.guarda(); }, lamp = () => this.pintada('z:aplique', 'pint lampT', 'Lámpara', f, { on: D.apagada ? 0 : 1 }); this.lamp = lamp(); lam.append(this.lamp); }
    const abierto = this.secreto, tir = this.puesta('Tirador'), ab = q => this.fin ? this.fin.llave() : D.fin ? this.abreSecreto(q) : 0; if (abierto) { this.sec = this.pintada('z:secreto', 'pint sec', 'Cajón de la llave', ab); lam.append(this.sec); } else { this.sec = this.boton(this.px(77, -57.5, 64, 19), 'sec' + (tir ? ' con' : ''), tir ? 'Cajón de la llave' : 'Mesa', tir ? '<i class="pomo"></i>' : '', q => tir ? ab(q) : 0); if (!tir) { this.sec.tabIndex = -1; this.sec.setAttribute('aria-hidden', 'true'); } lam.append(this.plano('D', 57, this.sec)); }
    lam.append(this.plano('D', 48, this.boton(this.px(226, -78, 92, 74), 'comoda', D.propios.length ? `Tus cajones: ${D.propios.length}` : 'Cómoda', '', q => this.propios(q))));
    if (D.tarro.length && !(D.paso > 1 || D.fin)) { const [x, y] = Pinta.pt(154, 38, 65); this.tarro = this.boton(this.px(x - 17, y - 34, 34, 40), 'tarro', 'Tarro: cosas del taller', tarroCosas(this.vaciado ? [] : D.tarro.filter(k => !this.puesta(k))), q => this.fin ? this.fin.vuelca() : this.cosas(q)); lam.append(this.tarro); }
    if (D.obras[6]) { this.libro = this.boton(this.px(148, -108, 36, 43), 'libro', 'Libro de muestras', svgObra(D.obras[6]), q => this.fin ? 0 : this.cartela('6', q)); lam.append(this.plano('D', 24, this.libro)); }
    this.cajas = []; const k = !this.fin && !Guardado.mesa && !D.labor && Avance.sigue(); if (k && (!D.paso || D.fin)) { const ob = k[0] === 'o', t = ob ? OBRAS[k[1]].t : CAPITULOS[capDe(k) - 1].caja, b = this.pintada('z:caja', 'pint cajaT', ob ? `Material para ${t}` : `Caja: ${t}`, q => this.abreCaja(k, q), { t: ob ? 'o' : capDe(k) }); b.append(el('b', { class: 'cinta' }, ob ? 'Para crear' : t)); b._k = k; this.cajas.push(b); lam.append(b); }
  }
  /** Los cajones de las cajas nuevas viven en la cómoda. */
  propios(q) {
    FX.posa(q, .2); Sonido.material('madera', .7); const l = this.D.propios; if (!l.length) return this.dice('Aquí irán los cajones de tus cajas nuevas');
    const h = Dialogo.abre('Tus cajones', [['Cerrar la cómoda', () => Sonido.material('madera', .5), true]], null, false, el('div', { class: 'comodaA' }, l.map((e, i) => { const b = el('button', { class: 'cj', 'aria-label': `Cajón propio ${e.fr.t}`, svg: e.fr.m != null ? svgPieza({ ...e.ps[e.fr.m], det: null }) : '', onclick: () => { $('#capas').lastChild.remove(); this.abreCajon(App.defDe(e), e, q, i); } }); b.append(el('i', { class: 'pomo' }), el('span', {}, e.fr.t)); return b; }))); h.classList.add('ancha');
  }
  /* ---- el rincón ---- */
  ventana(lam) { this.proyecta(lam); }
  /** El tiempo que hace: nubes que pasan y lo que cae, detrás del cristal. */
  fuera_(e) {
    const V = Pinta.V, l = cae(), r = azar(9), no = e.cielo === 'noche'; return this.plano('I', 0, el('div', { class: 'cristal ' + (l === 'motas' && !no ? '' : l), 'aria-hidden': 'true', style: this.px(V.x, V.y, V.w, V.h) }, rep(2, j => el('i', { class: 'nube', style: `top:${8 + j * 20}%;--t:${46 + j * 17}s;--r:${-j * 31 - 9}s`, svg: NUBE(no, e.cielo === 'tarde') })), l === 'motas' && !no ? null : rep(l === 'lluvia' ? 26 : 14, () => el('i', { style: `left:${r1(r() * 100)}%;--t:${r1((l === 'lluvia' ? .7 : 6) + r() * (l === 'lluvia' ? .4 : 5))}s;--r:${r1(-r() * 11)}s;${l === 'hojas' ? `background:${r.de(HOJAS)}` : ''}` }))));
  }
  ronronea(b) { FX._an(b.firstChild, [{ transform: 'none' }, { transform: 'scale(1.06,.92)' }, { transform: 'scale(.96,1.08)' }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }); rep(16, i => Sonido.ruido('lowpass', 190 + (i % 2) * 40, 1.4, .42 * (1 - Math.abs(i - 8) / 14), .05, { en: i * .062, at: .015 })); const r = b.getBoundingClientRect(); FX.estalla(r.left + r.width * .3, r.top, { f: 'corazon', c: ['#f7b8c4', '#ef7f86', '#ffe9a6'], n: 7, v: 1.6, g: -.02, s: 9, vida: 1100 }); }
  /** Si el atrapasol cuelga en la ventana, sus colores caen sobre el suelo. */
  proyecta(lam) { const o = obraDe(this.D.sitios.c0 || ''); if (!o || o.n !== 4) return; const S = OBRAS[4].sitios(o), z = el('div', { class: 'reflejos', 'aria-hidden': 'true', style: this.px(58, 92, 128, 116) }); z.append(...S.map((q, i) => { const p = o.s[i]; if (!p) return null; const c = lchDe(p); return el('i', { style: `left:${r1((q.x - 60) / 208 * 100)}%;top:${r1((q.y - 60) / 290 * 100)}%;background:${ok(Math.max(.72, c[0]), Math.max(c[1], .02) * 1.05, c[2])};--r:${-(i % 5) * 1.1}s;--t:${4 + i % 4}s` }); }).filter(Boolean)); const pl = this.plano('S', 0, z); pl.classList.add('luzS'); lam.append(pl); }
  sitio(k) {
    const s = SITIOS[k], ob = this.D.sitios[k], n = el('div', { class: 'sitio', 'data-s': k, style: this.px(s.x, s.y, s.w, s.h) }); if (ob && !(this.mano && this.mano.k === ob)) { const o = obraDe(ob), gan = k === 'b1' && this.puesta('Escarpia'); const b = el('button', { class: 'cosa ob', 'data-ob': ob, 'aria-label': OBRAS[o.n].t, svg: svgObra(o), onclick: e => { if (this.traga) { this.traga = 0; return; } if (this.mano) this.cuelga(k); else if (!this.fin) this.cartela(ob, e.currentTarget); } }); n.append(b); if (gan) n.append(el('i', { class: 'gancho', svg: `<svg viewBox="-14 -14 28 28">${g('scale(.62)', OBJETOS.Escarpia)}</svg>` })); }
    else n.append(el('button', { class: 'hueco', 'aria-label': 'Sitio libre', tabindex: this.mano ? 0 : -1, onclick: () => this.mano && this.cuelga(k) })); return n;
  }
  tic() {
    if (!this.reloj || !this.reloj.isConnected) return; const d = new Date(), m = d.getMinutes(); if (m === this._min) return; this._min = m; const a = (v, l) => `L${r1(l * Math.sin(v))} ${r1(-l * Math.cos(v))}`, h = (d.getHours() % 12 + m / 60) * Math.PI / 6;
    this.reloj.innerHTML = `<svg viewBox="-25 -25 50 50" aria-hidden="true">${E(1.4, 2.4, 22, 22, CIRUELA, 'opacity=".16"')}${EB(0, 0, 22, 22, '#ef8f94', 1.4)}${E(0, 0, 17.4, 17.4, '#fffaf0', BO(1.2, '#c9a2a6'))}${rep(12, i => E(14 * Math.sin(i * Math.PI / 6), -14 * Math.cos(i * Math.PI / 6), i % 3 ? .8 : 1.6, i % 3 ? .8 : 1.6, i % 3 ? '#b58fa8' : '#ef7f86')).join('')}${L('M0 0' + a(h, 8), TINTA, 2.6)}${L('M0 0' + a(m * Math.PI / 30, 12.6), TINTA, 1.8)}${E(0, 0, 2.2, 2.2, '#f4c25c', BO(.8, '#c98a45'))}</svg>`;
  }

  /* ================= barra y paneles ================= */
  ve(i, ya) { this.p = i; if (!this.todo) { if (ya || calma()) this.pan.scrollLeft = i * this.pan.clientWidth; else this.pan.scrollTo({ left: i * this.pan.clientWidth, behavior: 'smooth' }); } this.marcaTab(); }
  marcaTab() { if (this.tabs) this.tabs.forEach((b, i) => { b.classList.toggle('on', i === this.p); b.setAttribute('aria-pressed', i === this.p ? 'true' : 'false'); }); }
  /** Lo siguiente, siempre a un toque. */
  sigue() {
    const D = this.D, m = Guardado.mesa, min = t => t.charAt(0).toLowerCase() + t.slice(1), art = n => OBRAS[n].t.startsWith('G') || n === 5 ? 'la' : 'el';
    if (m) return { a: 'Tienes un cajón a medias', t: nivelDe(m.id).t, de: (ENCARGOS[m.id] || [])[0], f: () => App.mesa(nivelDe(m.id), m) }; if (D.labor) return { a: 'La labor te espera', t: `Seguir con ${art(D.labor.n)} ${min(OBRAS[D.labor.n].t)}`, f: () => App.obra(D.labor.n, D.labor) }; if (D.paso && !D.fin) return { t: 'Seguir', f: () => App.final() };
    const k = Avance.sigue(); if (!k) return D.fin ? { t: 'Caja nueva', f: () => CajaNueva.abre() } : { a: 'Todo está ordenado', t: 'Dar el último repaso', f: () => { D.paso = 1; Guardado.guarda(); App.final(); } };
    if (k[0] === 'o') return { a: 'Tienes material para crear', t: mayus(`${art(+k[1])} ${min(OBRAS[k[1]].t)}`), f: () => App.obra(+k[1]) }; return { a: `Encargo de ${ENCARGOS[k][0]}`, t: nivelDe(k).t, de: ENCARGOS[k][0], f: () => this.abreCaja(k) };
  }
  barra() {
    this.tabs = null; if (this.fin) return this.fin.barra(this.bar); this.pintaInsig(); this.bar.replaceChildren(); if (this.mano) { this.bar.append(el('p', { class: 'nota' }, 'Toca un sitio para colgarla, o llévala con el dedo')); this.bar.prepend(this.pest()); this.marcaTab(); return; }
    const s = this.sigue(); this.bar.append(this.pest()); this.bar.append(el('button', { class: 'bt pral enc', id: 'b-seguir', onclick: () => { Sonido.material('madera', .6); s.f(); } }, s.de ? el('i', { svg: retrato(s.de) }) : null, el('span', {}, s.a ? el('small', {}, s.a) : null, el('b', {}, s.t))));
    if (Avance.pasos()) this.bar.append(el('button', { class: 'bt nuevaC retoC' + (this.D.retos[Reto.dia()] ? ' ya' : ''), 'aria-label': this.D.retos[Reto.dia()] ? 'Reto de hoy, resuelto. Ver el calendario' : 'Reto de hoy', svg: ICOR(Reto.dia()), onclick: () => { Sonido.material('hoja'); App.reto(); } }));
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
    const v = el('div', { class: 'cajonAb', svg: miniCajon(def, e, 0) }), propio = i != null, ab = [['Abrir y retocar', () => { const c = JSON.parse(JSON.stringify(e)); App.mesa(def, c, true); }]];
    if (propio) ab.push(['Vaciar el cajón', () => Dialogo.abre('¿Vaciar este cajón?', [['Vaciar', () => { this.D.propios.splice(i, 1); this.D.propios.forEach((z, j) => { z.slot = j; }); Guardado.guarda(true); Sonido.material('vuelco'); this.pinta(); }], ['No, dejarlo', null, true]], 'Sus piezas se recogen y el cajón queda libre.')]);
    else ab.push(['Repetir en una copia', () => this.copia(def)]); Dialogo.abre(e.fr.t, [['Cerrar el cajón', () => { Sonido.material('madera'); q.isConnected && FX.posa(q, .3); }, true], ...ab], e.fr.l2, false, v).classList.add('ancha');
  }
  copia(def) { const f = () => { const n = Math.floor(Math.random() * 1e9), e = def.pz ? App.conPuzle(def, n, 1) : estadoNuevo(def, n); e.copia = 1; App.mesa(def, e); }; if (Guardado.libre) return Dialogo.abre('Hay otra caja abierta', [['Seguir con ella', () => App.mesa(App.defDe(Guardado.libre), Guardado.libre), true], ['Recogerla y empezar la copia', f], ['Volver', null]]); f(); }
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
      const m = MUEBLES[x.d], r0 = Avance.rango(Avance.nivel(Avance.vistos())); if (this.p !== m.c) { this.ve(m.c); await duerme(calma() ? 60 : 620); if (!this.vivo) return; }
      if (x.d === 'gatitos') { await this.cajaQueSeMueve(); if (!this.vivo) return; }
      const antes = $('.fondoT', this.pan.children[m.c]); D.vistoP = Avance.vistos() + 1; Guardado.guarda(); const sl = this.pan.scrollLeft; this.pan.children[m.c].replaceWith(this.pared(m.c)); this.tic(); this.pan.scrollLeft = sl; const panel = this.pan.children[m.c];
      if (m.obra) await this.reforma(panel, antes, x.d); else await this.posaMueble(panel, x.d); if (!this.vivo) return; this.pintaInsig(); FX.posa(this.insig, .5);
      const r = Avance.rango(Avance.nivel(Avance.vistos())); this.tarjeta(x, r !== r0 ? r : null); if (x.musica) Musica.capa(); if (r !== r0) { Sonido.acorde(true); FX.fiesta({ left: innerWidth * .2, top: 0, width: innerWidth * .6, height: 8 }, VIVO, 1.4, 90); }
      await duerme(calma() ? 300 : 1500); if (!this.vivo) return; if (x.util) { await this.herramienta(x.util); if (!this.vivo) return; }
    }
    this.llega = false; this.barra(); if (!this.mano) { await duerme(900); if (!this.vivo || this.mano) return; if (this.cajas.length) this.ve(1); await duerme(500); this.vivo && this.cajas.forEach(b => FX.salta(b, 14, 460)); }
  }
  /** Cae, rebota y suelta el polvo que tenía debajo. */
  async posaMueble(panel, k) {
    const n = $(`[data-m=${k}]`, panel), m = MUEBLES[k]; if (!n) return; if (k === 'gato') return this.entraGato(panel, n); if (calma()) { Sonido.material('madera'); return; }
    const alza = 170; await n.animate([{ transform: `translateY(${-alza}px) scale(.9)`, opacity: 0 }, { transform: `translateY(${-alza}px) scale(1)`, opacity: 1, offset: .3 }, { transform: 'none', offset: .72 }, { transform: 'scale(1.08,.88)', offset: .8 }, { transform: 'scale(.96,1.07) translateY(-5px)', offset: .9 }, { transform: 'none' }], { duration: 860 * Math.max(.1, TURBO.k), easing: 'cubic-bezier(.4,0,.7,1)' }).finished.catch(() => {}); if (!this.vivo) return;
    const r = n.getBoundingClientRect(); Sonido.material('madera', 1.3); Sonido.material(['tarro', 'hilo', 'pincel', 'papel', 'hoja'].includes(m.son) ? m.son : 'suelta', 1, .05); vibra([18, 30, 10]); FX.polvo(r, 1.3, 16); FX.marco(r, '#ffe9a6', 18, 5); FX.estalla(r.left + r.width / 2, r.top + r.height / 2, { f: ['chispa', 'papel'], c: [...VIVO, '#fff'], n: 26, v: 6, s: 9, sube: 2 }); [0, 2, 3, 5].forEach((x, i) => Sonido.nota(x + 3, .55, .08 + i * .08));
  }
  /** El papel nuevo se extiende de lado a lado sobre la pared vieja. */
  async reforma(panel, antes, k) {
    if (calma() || !antes) { Sonido.material('papel'); return; } const lam = panel.firstChild, v = antes; v.classList.add('vieja'); $('.fondoT', lam).after(v); const ms = 1900 * Math.max(.1, TURBO.k), h = k === 'suelo', r = lam.getBoundingClientRect(), kk = this.k;
    v.animate([{ clipPath: 'inset(0 0 0 0%)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: ms, easing: 'linear', fill: 'forwards' }); const rod = el('i', { class: 'rodillo', style: `height:${148 * kk}px` }); if (!h) { lam.append(rod); const p = q => { const x = q * Pinta.NX * kk, d = Math.abs(x - Pinta.CX * kk) / 2 + 24 * kk; return { transform: `translate(${x}px,${d}px)` }; }; rod.animate(rep(21, i => p(i / 20)), { duration: ms, easing: 'linear', fill: 'forwards' }); }
    for (let i = 0; i < 13; i++) { const u = i / 13, x = r.left + r.width * u, y0 = h ? r.top + (Pinta.CY + 150) * kk : r.top + (Math.abs(u * Pinta.NX - Pinta.CX) / 2 + 40 + (i * 5 % 7) * 14) * kk; Sonido.material(h ? 'madera' : i % 3 ? 'papel' : 'hoja', h ? .6 : .8); if (i % 2 === 0) Sonido.nota(Math.floor(i / 2) + 1, .5); FX.estalla(x, y0, { f: h ? ['polvo'] : ['papel', 'chispa', 'flor'], c: h ? ['#e6b27c', '#fff8ee'] : ['#d9cbbb', '#fff8ee', VIVO[i % 8]], n: 9, v: 3.4, s: 9, alto: h ? 10 : r.height * .16, g: .18 }); vibra(8); await duerme(1900 / 13); if (!this.vivo) return; }
    v.remove(); v.classList.remove('vieja'); rod.remove(); Sonido.acorde(); panel.querySelectorAll('.cosa').forEach((n, i) => FX.salta(n, 7, 380, i * 24)); FX.fiesta({ left: r.left + r.width * .2, top: r.top + r.height * .2, width: r.width * .6, height: 8 }, VIVO, 1.1, 50);
  }
  /** El gato entra andando por la tarima y elige su sitio. */
  async entraGato(panel, n) {
    if (calma()) { Sonido.maullido(1); return; } n.style.visibility = 'hidden'; const k = this.k, w = 66 * k, g_ = el('div', { class: 'pasea', svg: gatoAnda(0), style: `width:${w}px;height:${w * .75}px` }), [x0, y0] = Pinta.pt(330, 172, 0), [x1, y1] = Pinta.pt(196, 172, 0), t = (x, y) => `translate(${r1(x * k - w / 2)}px,${r1(y * k - w * .72)}px) scaleX(-1)`; panel.firstChild.append(g_); const ms = 3000 * Math.max(.1, TURBO.k), a = g_.animate([{ transform: t(x0, y0), opacity: 0 }, { opacity: 1, offset: .08 }, { transform: t(x1, y1), opacity: 1 }], { duration: ms, easing: 'linear', fill: 'forwards' }); let f = 0; const it = setInterval(() => { f ^= 1; g_.innerHTML = gatoAnda(f); Sonido.material('fieltro', .35); }, 190 * Math.max(.2, TURBO.k)); setTimeout(() => this.vivo && Sonido.maullido(1), ms * .4); await a.finished.catch(() => {}); clearInterval(it); g_.remove(); if (!this.vivo) return; n.style.visibility = ''; FX.posa(n, .5); this.ronronea(n); const r = n.getBoundingClientRect(); FX.marco(r, '#ffe9a6', 16, 5); [5, 3, 5, 7].forEach((x, i) => Sonido.nota(x, .5, .2 + i * .1));
  }
  /** Una caja con agujeros que se mueve sola. Espera a que la abra. */
  cajaQueSeMueve() {
    return new Promise(ok_ => { const lam = this.pan.children[2].firstChild, b = this.pintada('z:sorpresa', 'pint sorpresa', 'Una caja que se mueve', () => { clearInterval(it); const r = b.getBoundingClientRect(); b.remove(); Sonido.material('suelta'); Sonido.acorde(true); FX.fiesta({ left: r.left, top: r.top, width: r.width, height: 6 }, VIVO, 1.4, 90, -Math.PI / 2); ok_(); }); lam.append(b); FX.entra(b); Sonido.material('madera'); this.dice('Han dejado una caja… y se mueve', 60000); let i = 0; const it = setInterval(() => { if (!b.isConnected) return clearInterval(it); FX.sacude(b.firstChild, 5, 'X'); Sonido.material('papel', .5); if (++i % 2) Sonido.maullido(1.6, .5); }, 1500); });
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
  ponMano(e) { if (!this.mano) return; const b = this.esc.getBoundingClientRect(), x = e ? e.clientX - b.left : b.width / 2, y = e ? e.clientY - b.top - (e.pointerType === 'touch' ? 40 : 0) : b.height - 188 * this.u; this.manoN.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${e ? lim((e.movementX || 0) * 1.2, -9, 9) : -3}deg)`; }
  cuelga(k) {
    const m = this.mano; if (!m) return; const S = this.D.sitios, ot = S[k], a = this.manoN.getBoundingClientRect(); if (m.de) delete S[m.de]; if (ot && ot !== m.k) { if (m.de) S[m.de] = ot; else { delete S[k]; } } S[k] = m.k; this.mano = null; colocaObras(); Guardado.guarda(true); this.esc.classList.remove('llevando'); this.manoN.replaceChildren(); this.pintaSitios(); const p2 = this.pan.children[2]; $('.luzS', p2)?.remove(); this.proyecta(p2.firstChild); this.barra();
    const b = $(`[data-s="${k}"] .ob`, this.pan), r = b.getBoundingClientRect(); const dx = a.left + a.width / 2 - r.left - r.width / 2, dy = a.top + a.height / 2 - r.top - r.height / 2; FX._an(b, [{ transform: `translate(${dx}px,${dy + dx * (SITIOS[k].pl === 'I' ? .5 : -.5)}px) scale(1.15)` }, { transform: 'translateY(3px) scale(1.05,.95)', offset: .7 }, { transform: 'none' }], { duration: 330, easing: 'cubic-bezier(.3,.8,.4,1)' });
    setTimeout(() => { if (!this.vivo) return; Sonido.material('madera', 1.1); Sonido.material('puntada', .6, .03); vibra([16, 40, 12]); FX.polvo(r, 1.2, 14); this.celebra(k); if (m.nueva) { const c = COLORES.flatMap(z => [tinte(FAM[z].t[0]).b, tinte(FAM[z].t[0]).l]); FX.fiesta({ left: r.left, top: r.top, width: r.width, height: 6 }, c, 1.5, 110); Sonido.acorde(true); setTimeout(() => this.vivo && (this.cajas || []).forEach((q, i) => FX.salta(q, 16, 460, i * 120)), 900 * TURBO.k); } if (k === 'c0' && obraDe(m.k).n === 4) this.dice('Sus colores caen sobre el suelo'); setTimeout(() => this.vivo && this.llegan(), (m.nueva ? 1900 : 300) * TURBO.k); }, calma() ? 0 : 230);
  }
  dice(t, ms = 4000) { this.regla.textContent = t; clearTimeout(this.esp); this.esp = setTimeout(() => { this.regla.textContent = 'El taller de Alicia'; }, ms); }

  /* ================= dedo ================= */
  baja(e) {
    if (this.man && this.man.id !== e.pointerId && e.isPrimary) this.sube({ pointerId: this.man.id, type: 'pointercancel' }); if (this.man || e.button > 0) return; this.traga = 0; if (this.fin && this.fin.baja && this.fin.baja(e)) return; const enM = this.mano && e.target.closest('.enMano'), ob = !this.fin && (e.target.closest('.ob') || (e.target.closest('.pint') && !opaco(e.target.closest('.pint').querySelector('canvas'), e.clientX, e.clientY) && document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest('.ob')).find(Boolean))); if (!enM && !ob) return; const m = this.man = { id: e.pointerId, x: e.clientX, y: e.clientY, arr: 0 };
    const coge = () => { m.arr = 1; try { this.esc.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ } }; if (enM) return coge(); if (this.mano) { this.man = null; return; } m.t = setTimeout(() => { this.traga = 1; coge(); this.levanta(ob.dataset.ob, e); }, 350);
  }
  mueve(e) {
    if (this.fin && this.fin.mueve) this.fin.mueve(e); const m = this.man; if (!m || e.pointerId !== m.id) return; if (!m.arr) { if (dist(e.clientX, e.clientY, m.x, m.y) > 9) { clearTimeout(m.t); this.man = null; } return; } this.ponMano(e); const b = this.esc.getBoundingClientRect(), k = this.cerca(e), b2 = 26 * this.u; $$('.sitio.iman', this.pan).forEach(n => n.classList.remove('iman')); if (k) { $(`[data-s="${k}"]`, this.pan).classList.add('iman'); if (this.im !== k) Sonido.material('tic', .5); } this.im = k;
    const lado = e.clientX - b.left < b2 ? -1 : b.right - e.clientX < b2 ? 1 : 0; if (lado !== m.lado) { m.lado = lado; clearTimeout(m.pasa); if (lado) m.pasa = setTimeout(() => { const i = lim(this.p + lado, 0, 2); if (i !== this.p) { Sonido.material('hoja', .6); this.ve(i); } }, 500); }
  }
  cerca(e) { const x = e.clientX, y = e.clientY - (e.pointerType === 'touch' ? 40 : 0); let k = null, md = 84 * this.u; $$('.sitio', this.pan).forEach(n => { const r = n.getBoundingClientRect(), d = dist(x, y, r.left + r.width / 2, r.top + r.height / 2); if (d < md) { md = d; k = n.dataset.s; } }); return k; }
  sube(e) { const m = this.man; if (!m || e.pointerId !== m.id) return; clearTimeout(m.t); clearTimeout(m.pasa); this.man = null; if (!m.arr || !this.mano) return; const k = e.type === 'pointerup' && this.cerca(e); if (k) this.cuelga(k); else { this.ponMano(); Sonido.material('suelta', .5); } setTimeout(() => { this.traga = 0; }, 60); }
}


/* ---------- insignia, pestañas y cuaderno ---------- */
const INSIGNIA = n => { const pz = rep(16, i => { const a = i * Math.PI / 8; return E(18 + 13.4 * Math.cos(a), 15.4 + 13.4 * Math.sin(a), 3.5, 3.5, i % 2 ? '#f4c25c' : '#fbd98a', BO(.8, '#c98a45')); }).join(''); return `<svg viewBox="0 0 36 36" aria-hidden="true">${PB('M11 22L6.4 35L12.4 32.6L16 36.4L19 24ZM25 22L29.6 35L23.6 32.6L20 36.4L17 24Z', '#ef7f86', 1)}${pz}${E(18, 15.4, 12.6, 12.6, '#f4c25c', BO(1, '#c98a45'))}${E(18, 15.4, 9.8, 9.8, '#fffaf0', BO(1, '#e0a94f'))}<text x="18" y="20.6" text-anchor="middle" font-size="13.4" font-weight="700" fill="${TINTA}">${n}</text></svg>`; };
const PEST = i => `<svg viewBox="0 0 24 24" aria-hidden="true">${[RB(3, 3, 18, 18, '#8fb7c9') + rep(4, j => RB(4.6 + j % 2 * 7.8, 4.6 + (j >> 1) * 7.8, 7, 7, ['#fff1e2', '#fbd98a', '#f7b8c4', '#fff1e2'][j], .8) + E(8.1 + j % 2 * 7.8, 9.2 + (j >> 1) * 7.8, 1, 1, '#a5673f')).join(''), L('M5.4 13V21M18.6 13V21', '#c98f5c', 2.6) + RB(2, 10.4, 20, 3.6, '#e9b97d', 1) + RB(4.6, 5.4, 9, 5, '#ef8f94', .9) + PB('M10 2.6H14V8H10Z', '#ef7f86', .9) + E(17.6, 8, 2.4, 2.4, '#7fbf8f', BO(.9, '#4f8f6b')), RB(3, 2.6, 18, 17, '#fff8ee', 1) + R(5, 4.6, 14, 13, 1, '#bfe3f1') + P('M5 14Q9 10 13 13T19 11.4V16.6Q19 17.6 18 17.6H6Q5 17.6 5 16.6Z', '#8fc98a') + L('M12 4.6V17.6M5 10.4H19', '#fff8ee', 1.6) + RB(1.6, 19.4, 20.8, 2.6, '#e9b97d', .9)][i]}</svg>`;
const iconoUtil = u => `<svg viewBox="-1 -1 28 28" aria-hidden="true">${UTILES[u].s()}</svg>`;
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
