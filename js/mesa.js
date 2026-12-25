'use strict';
/* El motor de ordenar. Un único código para los 24 cajones y las cajas nuevas. */

/** Estado nuevo de un cajón: piezas mezcladas y destinos vacíos. */
function estadoNuevo(def, sem) {
  const r = azar(sem), d = def.haz(r);
  const cs = def.libre ? rep(def.libre, () => ({ tipo: 'elast', b: 0 })) : d.cs;
  cs.forEach(c => { c.items = c.tipo === 'elast' ? [] : Array(c.huecos || c.n).fill(null); if (def.deducir && c.tipo === 'comp' && !d.cab) c.oc = 1; });
  const ps = r.baraja(d.ps).map((p, i) => ({ ...p, i, en: -1, ap: 0, pend: p.det ? 1 : 0, vu: p.vu || 0 }));
  ps.filter(p => p.fija).forEach(p => { const ci = cs.findIndex(c => cumple(p, c.pide)), c = cs[ci], k = p.sitio != null ? p.sitio : c.items.indexOf(null); c.items[k] = p.i; p.en = ci; });
  return { id: def.id, sem, vc: 0, b: 0, ps, cs, cab: d.cab || null, orden: [], llen: [], asoma: [], fase: 'caja' };
}
const CAJA = (() => {
  const c = '#dba873', o = bo(lin(c), 1.6);
  return `<svg viewBox="-60 -52 120 104" aria-hidden="true">${suelo_(3, 45, 58, 10) + P('M-46 -14H46L42.6 41Q42.4 44 39.4 44H-39.4Q-42.4 44 -42.6 41Z', c, o) + P('M-46 -14H46L42.6 41Q42.4 44 39.4 44H-39.4Q-42.4 44 -42.6 41Z', V.lin) + P('M-45 -14H45L44.4 -8Q0 -4 -44.4 -8Z', som(c, .35), 'opacity=".5"') + P('M-7 -14H7V-1L3.5 -3.6L0 -1L-3.5 -3.6L-7 -1Z', '#f7d9e0', bo('#c98a9c', 1)) + L('M-36 36H-22M-31 39.4H-24', som(c, .35), 1.6, 'opacity=".6"') + R(-32, 2, 64, 27, 5, CIRUELA, 'opacity=".15"') + R(-32, .6, 64, 27, 5, '#fff8ee', bo('#c9a2a6', 1.2))}<g class="tapa">${P('M-46 -14L-55 -35Q-55.6 -37 -53 -36.8L-7 -33Q-4 -32.6 -3.4 -30L0 -14Z', luz(c, .35), o) + P('M46 -14L55 -35Q55.6 -37 53 -36.8L7 -33Q4 -32.6 3.4 -30L0 -14Z', luz(c, .18), o) + L('M-49 -33L-12 -30', '#fff4d8', 1.8, 'opacity=".8"')}</g></svg>`;
})();
const ICO = Object.fromEntries(Object.entries({
  lampara: P('M12 2.4Q5.6 2.6 5.4 8.8Q5.4 11.8 8 14.2Q8.8 15 9 16.6H15Q15.2 15 16 14.2Q18.6 11.8 18.6 8.8Q18.4 2.6 12 2.4Z', '#f8cf6a', bo(CIRUELA, 1.6)) + L('M9.6 19.2H14.4M10.6 21.8H13.4', CIRUELA, 1.8) + L('M8.4 8.6Q8.6 5.8 11 5.2', '#fffaf0', 1.5),
  deshacer: L('M5 9.4H14.6A5 5 0 0 1 14.6 19.4H9.4', CIRUELA, 2.7) + L('M9.4 4.6L4.6 9.4L9.4 14.2', CIRUELA, 2.7),
  menu: L('M4.6 6.4H19.4M4.6 12H19.4M4.6 17.6H19.4', CIRUELA, 2.8),
}).map(([k, s]) => [k, `<svg viewBox="0 0 24 24">${s}</svg>`]));

/** Cada capítulo tiene su tapete: el fondo cambia según avanza la partida. */
const TAPETES = [['#bfe3d6', '#a9d6c8', '#fff8ee'], ['#d6cbf0', '#c4b6e6', '#fff8ee'], ['#fbd5c4', '#f4c0ab', '#fff8ee'], ['#c5dff2', '#aecfe8', '#fff8ee'], ['#f8e5b4', '#efd693', '#fff8ee'], ['#c3b4de', '#b1a0d0', '#fff8ee']];
/** Dos piezas son gemelas si a la vista son la misma, aunque cambie un poco el tamaño o el tono. */
const gemelaDe = p => ['m', 'color', 'forma', 'agujeros', 'estampado', 'motivo', 'sup', 'punta', 'lleno', 'silueta'].map(k => p[k]).join();

class Mesa {
  /** ev: { guarda, cerrado, menu, visto(clave) → bool } */
  constructor(raiz, def, est, ev, retoque) {
    Object.assign(this, { raiz, def, est, ev, retoque, sel: [], hist: [], asoma: new Set(est.asoma), fuera: new Set(), amp: null, luz: 0, frente: null, n: [], clave: [], ptr: null, man: null, vivo: true, ultimoToque: performance.now() });
    this.cap = def.cap || capDe(def.id); Sonido.cap = this.cap;
    this.monta(); this.camp = !def.gen && !est.copia; { const t = TAPETES[(this.cap || 1) - 1] || TAPETES[0]; ['--tapete', '--linea', '--borde'].forEach((k, i) => this.esc.style.setProperty(k, t[i])); } this.dispone(); this.pintaTodo(0);
    this._res = () => { this.dispone(); this.sueltaMano(); this.pintaTodo(0); if (this.cajaN && !this.volcando) { this.cajaN.remove(); this.cajaN = null; this.enc?.remove(); this.ponCaja(); } }; addEventListener('resize', this._res);
    if (retoque) this.saca('todo');
    else if (est.fase === 'listo') { est.ola = 1; this.saca('todo'); }
    else if (est.vc === 0 || (this.vacia() && est.vc < (def.vuelcos || 1))) this.ponCaja();
    else this.comprueba(true);
    this.reloj = setInterval(() => this.ocioso(), 1000); Musica.tension(retoque ? 1 : Sorpresa.parte(this)); Sorpresa.empieza(this);
  }
  destruye() { this.vivo = false; this.man = null; clearInterval(this.reloj); clearInterval(this._bri); clearTimeout(this._dice); removeEventListener('resize', this._res); this.raiz.replaceChildren(); }

  /* ================= montaje ================= */
  monta() {
    const boton = (k, t, f) => el('button', { class: 'ico', 'aria-label': t, id: 'b-' + k, svg: ICO[k], onclick: e => { FX.late(e.currentTarget, 1.2); f(); } });
    this.cabeza = el('header', { class: 'mueble' }, this.regla = el('button', { class: 'regla', 'aria-live': 'polite', onclick: () => this.sel.length && this.lupa(this.est.ps[this.sel[0]], true) }),
      boton('lampara', 'Lámpara: una pista', () => this.pista()), boton('deshacer', 'Deshacer', () => this.deshaz()), boton('menu', 'Menú', () => this.ev.menu()));
    this.lateral = el('div', { class: 'lateral' });
    this.front = el('div', { class: 'frontal' }, this.tir = el('button', { class: 'tirador', 'aria-label': 'Cerrar el cajón', onclick: e => { if (!e.detail) this.empujaSolo(); } }, el('i')));
    this.caj = el('div', { class: 'cajon' }, this.fondo = el('div', { class: 'fondo' }), this.rots = el('div', { class: 'rots' }), this.dest = el('div', { class: 'dests' }));
    this.capa = el('div', { class: 'capaP' }); this.movil = el('div', { class: 'movil' }, this.front, this.caj, this.capa);
    this.franja = el('div', { class: 'franja' }); this.esc = el('div', { class: 'escena' }, el('div', { class: 'tapete' }), this.franja, this.movil, this.lateral, this.cabeza);
    this.raiz.replaceChildren(this.esc);
    this.est.ps.forEach(p => {
      const n = el('div', { class: 'pz', tabindex: 0, role: 'button', 'data-i': p.i }, el('div', { class: 'gx' }, el('div', { class: 'rb' }))); n._g = n.firstChild; n._r = n._g.firstChild; this.n[p.i] = n; this.capa.append(n);
    });
    this.esc.addEventListener('pointerdown', e => this.abajo(e)); this.esc.addEventListener('pointermove', e => this.mueveDedo(e));
    for (const k of ['pointerup', 'pointercancel']) this.esc.addEventListener(k, e => this.arriba(e, k === 'pointercancel'));
    this.esc.addEventListener('keydown', e => this.tecla(e)); this.esc.addEventListener('contextmenu', e => e.preventDefault());
  }
  /** Decide orientación, escala y rectángulos. Todo en unidades lógicas; g.u las convierte en píxeles. */
  dispone() {
    const b = this.raiz.getBoundingClientRect(), vw = b.width, vh = b.height, hc = altoDe(this.def, this.est), fr = this.def.libre || this.def.bandejas;
    const uh = Math.min(vw / 704, vh / (44 + hc + 22)); let uv = vw / 360; if (vw > 600) uv = Math.min(uv, vh / (hc > 300 ? 640 : 590)); if (vh / uv < 504) uv = vh / 560;
    const hor = vw > vh && uh > uv * .9, u = hor ? uh : uv, W = vw / u, H = vh / u, g_ = this.g = { u, W, H, hor, hc, bx: b.left, by: b.top };
    if (hor) {
      g_.cx = Math.max(18, (W - 704) / 2 + 18); g_.cy = 44 + Math.max(12, (H - 44 - hc) / 2); g_.mx = g_.cx + ANCHO + 16; g_.my = 52; g_.mw = Math.min(W - g_.mx - 8, 440); g_.mh = H - 60 - (fr ? 50 : 0);
      g_.f = { x: g_.cx + ANCHO + 6, y: g_.cy - 8, w: 64, h: hc + 16 }; g_.T = ANCHO + 16; g_.fr = { x: g_.mx + 70, y: H - 50 };
    } else {
      g_.cx = (W - ANCHO) / 2; g_.cy = 52; const y = 52 + hc + 12 + (fr ? 48 : 0); g_.mx = Math.max(4, (W - 460) / 2); g_.mw = W - g_.mx * 2; g_.my = y; g_.mh = H - y - 6;
      g_.f = { x: g_.cx - 8, y: g_.cy + hc + 6, w: ANCHO + 16, h: 64 }; g_.T = g_.cy + hc + 6 - 44; g_.fr = { x: g_.cx, y: g_.cy + hc + 12 };
    }
    this.esc.style.setProperty('--u', u + 'px'); this.esc.classList.toggle('hor', hor); this.esc.classList.toggle('chico', u < .72);
    const pon = (n, x, y, w, h) => { n.style.cssText += `;left:${x * u}px;top:${y * u}px;width:${w * u}px;height:${h * u}px`; };
    pon(this.caj, g_.cx, g_.cy, ANCHO, hc); pon(this.front, g_.f.x, g_.f.y, g_.f.w, g_.f.h);
    pon(this.lateral, 0, 0, hor ? g_.cx - 10 : 0, H); this.colocaFranja();
  }
  colocaFranja() {
    const g_ = this.g, baja = !g_.hor && this.frente ? (this.frente === 'todo' ? 72 : 30) : 0;
    this.franja.style.transform = `translate(${g_.fr.x * g_.u}px,${(g_.fr.y + baja) * g_.u}px)`;
  }

  /* ================= posición y pintado ================= */
  geo(fant) { return this.G = geometria(this.def, this.est, this.est.b, this.amp, fant, this.fuera.size ? this.fuera : null); }
  fueraMesa(p) { return p.en < 0 && p.vu >= this.est.vc; }
  /** Lugar de una pieza en la escena, o null si ahora no se ve. */
  lugar(p) {
    const g_ = this.g;
    if (p.en < 0) { if (this.fueraMesa(p)) return null; const [w, h] = medida(p, 'mesa'), a = w / 2 + 1, b = Math.min(h / 2 + 1, g_.mh / 2); return { x: g_.mx + a + p.fx * (g_.mw - a * 2), y: g_.my + b + p.fy * (g_.mh - b * 2), k: 1, r: p.pend && p.det === 'giro' ? p.ang : 0, v: 'mesa' }; }
    const q = this.G[p.en], c = this.est.cs[p.en]; if (!q || q.ficha) return null;
    let i = c.items.filter(z => !this.fuera.has(z)).indexOf(p.i); if (c.tipo !== 'elast') i = c.items.indexOf(p.i); else if (this.fantasmaIdx && this.fantasmaIdx.ci === p.en && i >= this.fantasmaIdx.idx) i += this.fantasmaIdx.n || 1;
    const s = q.sl[i]; if (!s) return null;
    let [x, y] = s; y += ajusteY(p, c, q); const fuera = p.ap || this.asoma.has(p.i);
    if (fuera) { if (q.eje === 'x') y -= 10; else if (q.eje) x -= q.eje === 'c' ? 9 : 10; else { x += 7; y -= 8; } }
    if (this.abre && this.abre.ci === p.en) { const d = i - this.abre.idx; if (Math.abs(d) <= 1) { const m = d < 0 ? -5 : d > 0 ? 5 : 0; if (q.eje === 'x') x += m; else y += m; } }
    return { x: g_.cx + x, y: g_.cy + y, k: q.k, r: p.pend && p.det === 'giro' ? p.ang : 0, v: 'hueco', ancho: 0 };
  }
  pinta(p, L_) {
    const n = this.n[p.i], u = this.g.u, q = L_.ancho ? { ...p, madeja: L_.ancho } : p, k = [L_.v, p.pend, L_.ancho, u, Ajuste.marcas, L_.r || 0].join();
    if (this.clave[p.i] === k) return;
    const antes = this.clave[p.i]; this.clave[p.i] = k; const [w, h] = medida(q, L_.v); n._w = w; n._h = h;
    n._r.innerHTML = svgPieza(q, L_.v, !!p.pend, '', L_.r || 0) + (Ajuste.marcas && p.color && this.marcable() ? marcaColor(p.color) : '');
    n.style.width = w * u + 'px'; n.style.height = h * u + 'px';
    if (antes && L_.ancho && antes.split(',')[0] === 'mesa') FX._an(n._r, [{ transform: 'scale(.2,1.15)' }, { transform: 'scale(1.04,.94)', offset: .7 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
  }
  marcable() { return this.def.libre || this.est.cs.some(c => c.pide && c.pide.color); }
  mueve(p, ms = 160, ease = 'cubic-bezier(.2,.9,.3,1.12)') {
    const n = this.n[p.i], q = this.lugar(p);
    if (!q) { n.style.visibility = 'hidden'; n._L = null; return; }
    this.pinta(p, q); if (n.style.visibility) { n.style.visibility = ''; ms = 0; }
    const u = this.g.u; n._L = q; n.style.transition = ms && !calma() ? `transform ${ms}ms ${ease}` : 'none'; n._g.style.transition = n.style.transition;
    n.style.transform = `translate(${(q.x - n._w / 2) * u}px,${(q.y - n._h / 2) * u}px) scale(${q.k})`; n._g.style.transform = ''; { const r0 = n._ang || 0, r = n._ang = q.r || 0; if (r0 !== r && ms) FX._an(n._g, [{ transform: `rotate(${r0 - r}deg)` }, { transform: 'none' }], { duration: Math.max(ms, 160), easing: ease }); }
    n.classList.toggle('apoyada', !!p.ap || this.asoma.has(p.i)); n.classList.toggle('elegida', this.sel.includes(p.i)); n.classList.toggle('fija', !!p.fija);
    n.setAttribute('aria-label', nombre(p) + (p.fija ? ', muestra' : p.en < 0 ? ', en la mesa' : p.ap ? ', apoyada' : ', en su sitio'));
  }
  pintaTodo(ms = 160) { this.geo(this.fantasmaIdx); this.pintaCajon(); this.est.ps.forEach(p => { if (!this.man || !this.man.ids.includes(p.i)) this.mueve(p, ms); }); this.pintaRegla(); this.pintaFranja(); }
  pintaCajon() {
    const { def, est, g: g_, G } = this, u = g_.u, H = g_.hc, s = (() => {
      let s = fondoCajon(def, est, G, H); est.cab && est.cab.filter(c => (c.b || 0) === est.b).forEach(c => { s += cabecera(c, est, H); });
      G.forEach((q, i) => { if (q && q.eje === 'c') s += cabCarril(est, i, q); }); return s;
    })();
    if (this._f !== s + u) { this._f = s + u; this.fondo.innerHTML = `<svg viewBox="-10 -10 ${ANCHO + 20} ${H + 20}" style="left:${-10 * u}px;top:${-10 * u}px;width:${(ANCHO + 20) * u}px;height:${(H + 20) * u}px" aria-hidden="true">${s}</svg>`; }
    const r = [], d = [];
    G.forEach((q, i) => {
      if (!q) return; const c = est.cs[i], n = c.items.filter(z => z != null && !this.fuera.has(z)).length;
      const caja = (x, y, w, h) => `left:${x * u}px;top:${y * u}px;width:${w * u}px;height:${h * u}px`;
      if (c.tipo === 'elast') {
        const t = c.rot || (q.abanico || q.ficha ? String(n) : '');
        if (!q.amp) r.push(el('button', { class: 'rot elast' + (t ? '' : ' mudo'), 'data-c': i, style: q.ficha ? caja(q.x, q.y, q.w, q.h) : caja(q.x + 2, q.y, q.w - 4, ROT), 'aria-label': (c.rot || 'Grupo sin nombre') + `, ${n} ${n === 1 ? 'pieza' : 'piezas'}. Escribir rótulo`, onclick: () => this.tocaRotulo(i) }, el('span', { class: 'cinta' }, t ? (c.rot && (q.abanico || q.ficha) ? `${c.rot} ${n}` : t) : 'Escribir')));
      } else if (c.rot && !q.eje) {
        const mu = est.ps.find(p => p.fija && p.en === i) || est.ps.find(p => cumple(p, c.pide)), cab = !c.oc && !def.deducir && mu && ['botón', 'cuenta', 'washi', 'papel', 'ovillo'].includes(mu.m);
        r.push(el('div', { class: 'rot', 'data-c': i, style: caja(q.x, q.y, q.w, ROT) }, cab ? el('i', { class: 'mues', svg: svgPieza({ ...mu, d: null, det: null }) }) : null, el('span', { class: 'cinta' + (c.oc ? ' vacia' : '') }, c.oc ? '' : c.rot)));
      }
      const et = c.rot && !c.oc ? c.rot : q.celda ? nomCab(est.cab.find(k => k.eje === 'c' && k.i === c.x && (k.b || 0) === est.b)) + ', fila ' + (c.y + 1) : 'Grupo ' + (i + 1);
      if (q.eje) c.items.forEach((z, j) => { if (z == null) d.push(el('div', { class: 'dst', tabindex: 0, role: 'button', 'data-c': i, 'data-j': j, 'aria-label': `Hueco ${j + 1} de ${c.n}`, style: caja(q.eje === 'y' ? q.x : q.sl[j][0] - 22, q.eje === 'y' ? q.sl[j][1] - 21 : q.sl[j][1] - 24, q.eje === 'y' ? q.w : 44, q.eje === 'y' ? 42 : 48) })); });
      else d.push(el('div', { class: 'dst' + (c.tipo === 'elast' && !q.ficha ? ' el' : ''), tabindex: 0, role: 'button', 'data-c': i, 'aria-label': et, style: caja(q.x + 1, q.y + 1, q.w - 2, q.h - 2) }));
    });
    this.rots.replaceChildren(...r); this.dest.replaceChildren(...d);
    if (this.ultR) this.rots.querySelectorAll('.cinta').forEach(n => { const m = n.parentNode.clientWidth - (n.previousSibling ? 24 * u : 4 * u); if (n.scrollWidth > m) n.style.fontSize = Math.max(9.5, 13 * u * m / n.scrollWidth) + 'px'; });
    this.ultR = 1; this.marcaDestinos();
  }
  marcaDestinos() { this.caj.classList.toggle('espera', this.sel.length > 0 || !!this.man); }

  /* ---- texto de la cabecera ---- */
  textoRegla() {
    const { def, est } = this;
    if (this._msg) return this._msg;
    if (this.quitando) return 'Toca un grupo para unirlo al anterior';
    if (this.retoque) return 'Toca una pieza y después su sitio';
    if (def.libre) {
      if (this.vacia() && est.vc >= (def.vuelcos || 1) && !this.grupos2()) return est.cs.length < 2 ? 'Añade un separador y reparte' : 'Reparte en dos grupos o más';
      if (this.frente === 'todo' && est.crit) return est.crit;
      return def.regla;
    }
    if (def.deducir) return this.deducido() ? def.despues : def.regla;
    if (this.frente === 'todo' && est.ps.some(p => p.pend)) return 'Repasa con el dedo o cierra';
    if (this.frente === 'todo' && def.demo === 'arrastra') return 'Empuja el tirador para cerrar';
    return def.regla;
  }
  deducido() { const { est } = this; if (est.cab) return est.cab.every(c => !c.muda || c.vista); return est.cs[0].tipo === 'comp' ? est.cs.every(c => !c.oc) : est.orden.length === est.cs.length; }
  pintaRegla() { const t = this.textoRegla(); if (this.regla.textContent !== t) { this.regla.textContent = t; FX._an(this.regla, [{ transform: 'translateY(-6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' }); } $('#b-deshacer', this.esc).disabled = !this.hist.length; }
  dice(t, ms = 2600) { clearTimeout(this._dice); this._msg = t; this.pintaRegla(); this._dice = setTimeout(() => { this._msg = null; this.vivo && this.pintaRegla(); }, ms); }
  pintaFranja() {
    const { def, est } = this, l = [], b = (t, f, on, id) => el('button', { class: 'bt' + (on ? ' on' : ''), id, onclick: f }, t);
    if (def.libre && est.fase !== 'caja' && !this.amp) {
      if (est.cs.length < 6) l.push(b('Añadir separador', () => this.separa(), est.cs.length < 2 && !est.sep, 'b-sep'));
      if (est.cs.length > 1) l.push(b(this.quitando ? 'Cancelar' : 'Quitar separador', () => { this.quitando = !this.quitando; this.esc.classList.toggle('quitando', this.quitando); this.pintaRegla(); this.pintaFranja(); }, this.quitando, 'b-quita'));
    }
    if (this.amp) { const n = est.cs[this.amp.ci].items.length, np = Math.ceil(n / 24); if (np > 1) l.push(b('Más piezas', () => { this.amp.pag = ((this.amp.pag || 0) + 1) % np; this.pintaTodo(); })); l.push(b('Cerrar grupo', () => this.amplia(null), true)); }
    if (def.bandejas && est.vc > 1) l.push(b(est.b ? 'Ver la primera bandeja' : 'Ver la segunda bandeja', () => { est.b = est.b ? 0 : 1; this.sel = []; Sonido.material('suelta'); this.pintaTodo(0); this.est.ps.filter(p => p.en >= 0 && this.G[p.en]).forEach((p, i) => FX.entra(this.n[p.i]._r, i * 9)); this.comprueba(true); }, false, 'b-band'));
    const k = l.map(n => n.className + n.textContent).join(); if (k !== this._fk) { this._fk = k; this.franja.replaceChildren(...l); }
  }

  /* ================= la caja y el vuelco ================= */
  ponCaja() {
    if (this.cajaN) return; const { def, est, g: g_ } = this, n = est.ps.filter(p => p.vu === est.vc && !p.fija).length, mat = (def.mats || [])[est.vc] || def.mat, enc = this.camp && !this.retoque && est.vc === 0 && ENCARGOS[def.id], ar = enc ? 64 : 0, m = Math.min(g_.mw * .62, (g_.mh - ar) * (enc ? 1.02 : .82), 190);
    this.cajaN = el('button', { class: 'caja', 'aria-label': `Abrir la caja: ${n} ${mat}`, style: `width:${m * g_.u}px;height:${m * .87 * g_.u}px;left:${(g_.mx + (g_.mw - m) / 2) * g_.u}px;top:${(g_.my + ar + (g_.mh - ar - m * .87) / 2) * g_.u}px`, onclick: () => this.vuelca() }, el('span', { class: 'dib', svg: CAJA }), el('b', { style: `font-size:${m * .083 * g_.u}px` }, String(n), el('small', {}, mat)));
    this.esc.append(this.cajaN); FX.entra(this.cajaN); if (est.vc === 0 && !def.libre) this.dice(def.t, 2200);
    if (enc) { const w = Math.min(g_.mw - 8, 340); this.esc.append(this.enc = el('button', { class: 'encargo', 'aria-label': `${enc[0]}: ${enc[1]}`, style: `left:${(g_.mx + (g_.mw - w) / 2) * g_.u}px;top:${(g_.my + 3) * g_.u}px;width:${w * g_.u}px`, onclick: e => { Sonido.voz(enc[0]); FX.salta(e.currentTarget.firstChild, 8 * g_.u, 340); } }, el('i', { svg: retrato(enc[0]) }), el('span', {}, el('b', {}, enc[0]), enc[1]))); FX.entra(this.enc, 160); setTimeout(() => this.vivo && this.enc && Sonido.voz(enc[0]), 420 * TURBO.k); }
  }
  async vuelca() {
    const { def, est, g: g_ } = this; if (!this.cajaN || this.volcando) return;
    if (this.aclara()) return;                       // si algo sigue pendiente, primero lo enseña
    this.volcando = true; Sonido.despierta(); const caja = this.cajaN, cx = g_.mx + g_.mw / 2, cy = g_.my + g_.mh / 2;
    FX._an(caja, [{ transform: 'scale(1)' }, { transform: 'scale(1.1,.86)', offset: .3 }, { transform: 'scale(.92,1.16) translateY(-10%)', offset: .6 }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' }); caja.classList.add('abierta'); if (this.enc) { quita(this.enc, 240); this.enc = null; }
    Sonido.material('suelta'); await duerme(calma() ? 0 : 220); if (!this.vivo) return;
    const v = est.vc, l = est.ps.filter(p => p.vu === v && p.en < 0); est.vc = v + 1; est.fase = 'orden'; if (def.bandejas) est.b = v; Sorpresa.vuelco(this);
    this.reparte(l); Sonido.material('vuelco'); vibra(14); this.fuera.clear(); this.geo(); this.pintaCajon();
    const cols = l.slice(0, 8).map(p => tinte(lchDe(p)).l); FX.estalla(cx * g_.u, cy * g_.u, { f: ['chispa', 'polvo', 'papel'], c: cols, n: 34, v: 9, sube: 5, g: .24, s: 9, vida: 1000, e: Math.min(1.5, g_.u) });
    est.ps.filter(p => p.en >= 0).forEach(p => this.mueve(p, 0));
    if (!v || def.bandejas) est.ps.filter(p => p.fija && this.G[p.en]).forEach((p, i) => FX.entra(this.n[p.i]._r, i * 40));
    l.forEach((p, i) => {
      const n = this.n[p.i], q = this.lugar(p); this.mueve(p, 0); if (calma()) return;
      const u = g_.u, dx = (cx - q.x) * u, dy = (cy - q.y) * u, d = 430 + (i % 5) * 40, e = i * 24;
      n.animate([{ translate: `${dx}px ${dy}px`, scale: '.2', rotate: `${(i * 97) % 220 - 110}deg`, opacity: 0 }, { translate: `${dx * .4}px ${dy * .4 - 46 * u}px`, scale: '1.16', opacity: 1, offset: .5 }, { translate: '0 0', scale: '1', rotate: '0deg' }], { duration: d, delay: e, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' });
      setTimeout(() => { if (!this.vivo) return; FX.posa(n._r, .8); if (i % 3 === 0) Sonido.material(MAT[p.m].son, .28); }, (d + e) * TURBO.k);
    });
    this.pintaRegla(); this.pintaFranja(); FX._an(caja, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(30%) scale(.7)' }], { duration: 300, fill: 'forwards' });
    this.cajaN = null; setTimeout(() => caja.remove(), 300); this.guarda();
    await duerme(calma() ? 0 : 570 + l.length * 24); this.volcando = false; if (!this.vivo) return;
    if (/^toques/.test(def.demo || '') && Avance.util('pinzas') && !this.ev.visto(def.demo)) this.demoToques();
  }
  /** Reparte las piezas por la mesa: rejilla con desorden, sin taparse. */
  reparte(l) {
    const { g: g_ } = this, r = azar(this.est.sem + this.est.vc * 31), alta = l.some(p => medida(p, 'mesa')[1] > 60), pw = 52, ph = alta ? 74 : 50, n = l.length; let m = [1, n, 0];
    for (let c = 1; c <= n; c++) { const f = Math.ceil(n / c), v = Math.min(g_.mw / c / pw, g_.mh / f / ph); if (v > m[2]) m = [c, f, v]; }
    const [c, f] = m, cw = 1 / c, ch = 1 / f, jx = Math.max(0, cw * g_.mw - pw) * .42 / g_.mw, jy = Math.max(0, ch * g_.mh - ph) * .42 / g_.mh, celdas = r.baraja(rep(c * f, i => i)).slice(0, n);
    l.forEach((p, i) => { const q = celdas[i], x = (q % c + .5) * cw, y = ((q / c | 0) + .5) * ch, mx = pw / 2 / g_.mw, my = ph / 2 / g_.mh; p.fx = lim((x + r.entre(-jx, jx) - mx) / (1 - 2 * mx), 0, 1); p.fy = lim((y + r.entre(-jy, jy) - my) / (1 - 2 * my), 0, 1); p.ini = [r1(p.fx * 100) / 100, r1(p.fy * 100) / 100]; });
  }

  /* ================= consultas ================= */
  pz(i) { return this.est.ps[i]; }
  enMesa() { return this.est.ps.filter(p => p.en < 0 && !this.fueraMesa(p)); }
  vacia() { return !this.est.ps.some(p => p.en < 0 && !this.fueraMesa(p)); }
  grupos2() { return this.est.cs.filter(c => c.items.length).length > 1; }
  grupoDe(ci) { const c = this.est.cs[ci]; return c.nx ? this.est.cs.map((_, i) => i).filter(i => this.est.cs[i].y === c.y && (this.est.cs[i].b || 0) === (c.b || 0)) : [ci]; }
  claveGrupo(ci) { return Math.min(...this.grupoDe(ci)); }
  /** Piezas que sobran en un carril lleno: el menor número que, recolocadas, lo deja bien. */
  descolocadas(ci) {
    const c = this.est.cs[ci]; if (c.tipo !== 'carril' || c.items.includes(null)) return [];
    const l = c.items.map(i => this.pz(i)); if (l.some(p => p.ap)) return [];
    const fij = l.map((p, i) => [p, i]).filter(([p]) => p.fija), vale = l.map((p, i) => fij.every(([f, j]) => i === j || (i < j ? p.v < f.v : p.v > f.v)));
    const D = l.map((p, i) => vale[i] ? 1 : -99), A = l.map(() => -1);
    l.forEach((p, i) => { if (vale[i]) for (let j = 0; j < i; j++) if (vale[j] && l[j].v < p.v && D[j] + 1 > D[i]) { D[i] = D[j] + 1; A[i] = j; } });
    const mx = Math.max(...D), si = new Set(); let k = D.lastIndexOf(mx); while (k >= 0) { si.add(k); k = A[k]; }
    const mal = l.map((_, i) => i).filter(i => !si.has(i));
    if (mal.length === 1) { const i = mal[0]; for (const j of [i - 1, i + 1]) if (l[j] && !l[j].fija && (j < i ? l[j].v > l[i].v : l[j].v < l[i].v) && Math.abs(l[j].v - l[i].v) === 1) { mal.push(j); break; } }
    return mal.map(i => l[i].i);
  }
  grupoListo(ci) { return this.grupoDe(ci).every(i => { const c = this.est.cs[i]; return !c.items.includes(null) && c.items.every(z => !this.pz(z).ap) && !this.descolocadas(i).length; }); }
  pendientes() { if (this.def.libre) return []; const l = this.est.ps.filter(p => p.en >= 0 && p.ap).map(p => p.i); this.est.cs.forEach((_, i) => l.push(...this.descolocadas(i))); return l; }
  listo() { return this.vacia() && this.est.vc >= (this.def.vuelcos || 1) && (this.def.libre ? this.grupos2() : !this.pendientes().length); }

  /* ================= historia ================= */
  foto() { const e = this.est; this.hist.push(JSON.stringify([e.b, e.ps.map(p => [p.en, p.ap, p.pend, p.fx, p.fy]), e.cs, e.cab, e.orden, e.llen, [...this.asoma], e.crit || null])); if (this.hist.length > 400) this.hist.shift(); }
  deshaz() {
    if (!this.hist.length || this.man || this.pauta) return; const e = this.est, [b, ps, cs, cab, orden, llen, as, crit] = JSON.parse(this.hist.pop());
    ps.forEach((v, i) => { [e.ps[i].en, e.ps[i].ap, e.ps[i].pend, e.ps[i].fx, e.ps[i].fy] = v; }); Object.assign(e, { b, cs, cab, orden, llen, crit }); this.asoma = new Set(as); this.sel = []; if (this.amp && this.amp.ci >= cs.length) this.amp = null;
    Sonido.material('suelta'); if (this.cajaN && !this.vacia()) { this.cajaN.remove(); this.cajaN = null; } this.pintaTodo(200); this.comprueba(true); this.guarda();
  }
  guarda() { this.est.asoma = [...this.asoma]; this.ev.guarda(this.est); }

  /* ================= mover piezas ================= */
  quita(p) { if (p.en < 0) return; const c = this.est.cs[p.en], i = c.items.indexOf(p.i); if (i >= 0) c.tipo === 'elast' ? c.items.splice(i, 1) : c.items[i] = null; if (c.tipo === 'carril') c.items.forEach(z => z != null && this.asoma.delete(z)); this.asoma.delete(p.i); this.est.llen = this.est.llen.filter(z => z !== p.i); }
  aMesa(p, x, y) {
    this.quita(p); p.en = -1; p.ap = 0; const g_ = this.g;
    if (x == null) { let mejor = -1; const oc = this.enMesa().filter(q => q !== p), r = azar(p.i * 7 + 3); for (let k = 0; k < 60; k++) { const a = r(), b = r() * (k < 40 ? .6 : 1), d = Math.min(9, ...oc.map(q => Math.hypot((q.fx - a) * g_.mw, (q.fy - b) * g_.mh))) || 9, v = oc.length ? Math.min(...oc.map(q => Math.hypot((q.fx - a) * g_.mw, (q.fy - b) * g_.mh))) : 999; if (v > mejor) { mejor = v; p.fx = a; p.fy = b; } if (v > 60) break; void d; } }
    else { const [w, h] = medida(p, 'mesa'), a = w / 2 + 1, b = Math.min(h / 2 + 1, g_.mh / 2); p.fx = lim((x - g_.mx - a) / (g_.mw - a * 2), 0, 1); p.fy = lim((y - g_.my - b) / Math.max(1, g_.mh - b * 2), 0, 1); }
  }
  /** Coloca una pieza en un destino. Devuelve false si no cabe y debe volver a su último sitio. */
  pon(p, ci, idx) {
    const { cs } = this.est, c = cs[ci], o = p.en, oi = o >= 0 ? cs[o].items.indexOf(p.i) : -1;
    if (c.tipo === 'elast') { this.quita(p); c.items.splice(Math.min(idx, c.items.length), 0, p.i); p.en = ci; p.ap = 0; return true; }
    if (c.tipo === 'comp') {
      let q = c.items[idx]; if (q === p.i) return true;
      if (q != null && (this.pz(q).fija || (o < 0 && !this.pz(q).ap))) { idx = c.items.findIndex(z => z == null); if (idx < 0) idx = c.items.findIndex(z => this.pz(z).ap); if (idx < 0) return false; q = c.items[idx]; }
      if (q != null) { const w = this.pz(q); if (o >= 0) { this.quita(p); c.items[idx] = null; cs[o].items[oi] = q; w.en = o; w.ap = cumple(w, cs[o].pide) ? 0 : 1; } else this.aMesa(w); } else this.quita(p);
      c.items[idx] = p.i; p.en = ci; p.ap = cumple(p, c.pide) ? 0 : 1; return true;
    }
    const antes = [...c.items]; if (o === ci) c.items[oi] = null;      // carril: insertar y correr, sin tocar las fijas
    const libre = i => c.items[i] == null || !this.pz(c.items[i]).fija;
    if (!libre(idx)) { const l = c.items.map((_, i) => i).filter(libre).sort((a, b) => Math.abs(a - idx) - Math.abs(b - idx)); if (!l.length) { c.items = antes; return false; } idx = l[0]; }
    if (c.items[idx] != null) {
      const hue = c.items.map((z, i) => z == null ? i : -1).filter(i => i >= 0).sort((a, b) => Math.abs(a - idx) - Math.abs(b - idx))[0];
      if (hue == null) { const w = this.pz(c.items[idx]); if (!w.ap) { c.items = antes; return false; } this.aMesa(w); }
      else { const paso = hue > idx ? -1 : 1; let h = hue; for (let i = hue + paso; ; i += paso) { if (!libre(i)) continue; c.items[h] = c.items[i]; h = i; if (i === idx) break; } c.items[idx] = null; }
    }
    if (o >= 0 && o !== ci) this.quita(p); this.asoma.delete(p.i); c.items.forEach(z => z != null && this.asoma.delete(z));
    c.items[idx] = p.i; p.en = ci; p.ap = cumple(p, c.pide) ? 0 : 1; return true;
  }
  /** Lleva una pieza (o varias) a un destino, con su vuelo, su contacto y sus efectos. */
  async lleva(ids, ci, idx, xy) {
    this.foto(); this.sel = []; const varias = ids.length > 1;
    for (const [k, i] of ids.entries()) {
      const p = this.pz(i), c = this.est.cs[ci], mesa = p.en < 0; let j = idx;
      if (varias || idx == null) j = c.tipo === 'elast' ? c.items.length : this.huecoCerca(ci, xy, p);
      if (j == null || j < 0 || !this.pon(p, ci, j)) { this.geo(); this.mueve(p, 220); if (!varias) this.hist.pop(); continue; }
      this.trasPoner(p, ci, mesa); if (varias && k < ids.length - 1) { await duerme(calma() ? 0 : 80); if (!this.vivo) return; }
    }
    this.fantasmaIdx = null; this.abre = null; this.fuera.clear(); this.pintaTodo(150); this.guarda();
    const t = this._comp = {}; setTimeout(() => { if (this.vivo && t === this._comp) this.comprueba(); }, (calma() ? 0 : 130) * TURBO.k);
  }
  huecoCerca(ci, xy, p) {
    const c = this.est.cs[ci], q = this.G[ci]; let m = [-1, 1e9];
    c.items.forEach((z, i) => { const w = z != null && this.pz(z); if (z != null && !(w.ap && p.en < 0)) return; const s = q && q.sl[i], d = (s && xy ? dist(s[0] + this.g.cx, s[1] + this.g.cy, xy[0], xy[1]) : i) + (z != null ? 400 : 0); if (d < m[1]) m = [i, d]; });
    return m[0];
  }
  trasPoner(p, ci, deMesa) {
    const { def, est } = this, c = est.cs[ci], n = this.n[p.i], ult = this.vacia(); this.fuera.delete(p.i); this.fantasmaIdx = null; this.abre = null;
    if (p.ap) { p.pend = 0; p.mal = (p.mal || 0) + 1; } else { est.llen = est.llen.filter(z => z !== p.i); est.llen.push(p.i); }
    this.geo(); est.ps.forEach(q => { if (!this.man || !this.man.ids.includes(q.i)) this.mueve(q, q === p ? 110 : 150, q === p ? 'cubic-bezier(.3,.6,.5,1)' : undefined); });
    const clave = this.claveGrupo(ci), ya = est.orden.includes(clave), listo = !def.libre && this.grupoListo(ci);
    if (def.libre) { if (!ya) est.orden.push(ci); est.orden = est.orden.filter(i => est.cs[i] && est.cs[i].items.length); } else { est.orden = est.orden.filter(k => this.grupoListo(k)); if (listo && !est.orden.includes(clave)) est.orden.push(clave); }
    const final = this.listo() && !est.ola, k = def.libre ? c.items.length : this.grupoDe(ci).reduce((s, i) => s + est.cs[i].items.filter(z => z != null && !this.pz(z).ap).length, 0);
    const rotulos = this.descubre(ci, p); Musica.tension(Sorpresa.parte(this)); Sorpresa.coloca(this, p); Sorpresa.mira(this);
    setTimeout(() => {
      if (!this.vivo) return; const u = this.g.u, L_ = n._L; if (!L_) return; const x = this.g.bx + L_.x * u, y = this.g.by + L_.y * u, e = lim(u * .8, .7, 1.7);
      if (p.ap) { Sonido.material('fieltro'); FX.posa(n._r, .35); if (p.mal === 2) this.agranda(ci); return; }
      Sonido.material(MAT[p.m].son); vibra(12); FX.posa(n._r); this.nota(p, c, k, final);
      const tot = def.libre ? 10 : this.grupoDe(ci).reduce((s, i) => s + est.cs[i].items.length, 0); FX.material(p.m, L_.ancho ? x + (L_.ancho / 2 - 24) * u : x, y, lchDe(p), e, .8 + .7 * Math.min(1, k / tot)); FX.luz(x, y, tinte(lchDe(p)).l, 46 * u);
      c.items.forEach((z, i) => { if (z != null && z !== p.i && this.G[ci]) FX.salta(this.n[z]._r, 2.4 * u, 220, 30 + Math.abs(i - c.items.indexOf(p.i)) * 22); });
      if (listo && !ya && !final || def.libre && deMesa && !final && c.items.length % 6 === 0) this.asienta(ci); if (rotulos.length) this.imprime(rotulos);
    }, (calma() ? 20 : 105) * TURBO.k);
  }
  nota(p, c, k, final) {
    const { def } = this;
    if (c.tipo === 'carril') { const t = p.v / (c.n - 1); Sonido.altura(def.inv ? 1 - t : t, .9); return; }
    if (final) { Sonido.suspendida(); return; }
    if (def.libre) { const q = (k - 1) % 14; Sonido.nota(q < 8 ? q : 14 - q, .85); return; }
    const n = this.grupoDe(this.est.cs.indexOf(c)).reduce((s, i) => s + this.est.cs[i].items.length, 0); Sonido.nota((k - 1) / Math.max(1, n - 1) * (n <= 6 ? 5 : 10), .9);
  }
  /** Un compartimento, fila o carril completo: se asienta, brilla y suena su acorde. */
  asienta(ci) {
    const gr = this.grupoDe(ci), u = this.g.u, r = this.esc.getBoundingClientRect(); setTimeout(() => {
      if (!this.vivo) return; Sonido.acorde(false, this.def.libre ? 0 : Math.min(5, Math.max(0, this.est.orden.length - 1))); vibra(18); let i = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const cols = [];
      gr.forEach(z => { const q = this.G[z]; if (!q) return; x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x + q.w); y1 = Math.max(y1, q.y + q.h); this.est.cs[z].items.forEach(w => { if (w == null) return; const n = this.n[w], L_ = n._L, t = tinte(lchDe(this.pz(w))); cols.push(t.b, t.l); FX.salta(n._r, 9 * u, 360, i * 38); if (L_) FX.estalla(r.left + L_.x * u, r.top + L_.y * u, { f: 'chispa', n: 3, c: [t.l, '#fff'], v: 3, s: 6, espera: i * 38 + 120, e: lim(u * .8, .7, 1.6) }); i++; }); });
      if (x1 < 0) return; const b = { left: r.left + (this.g.cx + x0) * u, top: r.top + (this.g.cy + y0) * u, width: (x1 - x0) * u, height: (y1 - y0) * u }; FX.marco(b, cols[1] || '#fff', 16 * u, 6 * u);
      const br = el('div', { class: 'brillo', style: `left:${x0 * u}px;top:${y0 * u}px;width:${b.width}px;height:${b.height}px` }); this.caj.append(br); setTimeout(() => br.remove(), 800); const rot = $(`.rot[data-c="${ci}"] .cinta`, this.rots); if (rot) FX.late(rot, 1.16, 380);
    }, 150 * TURBO.k);
  }
  /** En los cajones de deducir, el rótulo se imprime al colocar bien dos piezas del grupo. */
  descubre(ci, p) {
    const { def, est } = this; if (!def.deducir || p.ap) return []; const c = est.cs[ci];
    if (c.oc) { if (c.items.filter(z => z != null && !this.pz(z).fija && !this.pz(z).ap).length >= 2) { c.oc = 0; return [ci]; } return []; }
    if (est.cab) { const f = est.cab.find(k => k.eje === 'f' && k.i === c.y); if (f && f.muda && !f.vista && this.grupoDe(ci).reduce((s, i) => s + est.cs[i].items.filter(z => z != null && !this.pz(z).fija && !this.pz(z).ap).length, 0) >= 2) { f.vista = 1; setTimeout(() => { if (!this.vivo) return; this.pintaCajon(); this.pintaRegla(); Sonido.material('imprime'); this.dice(nomCab(f), 1800); const u = this.g.u; FX.estalla(this.g.bx + (this.g.cx + 20) * u, this.g.by + (this.g.cy + 40 + (c.y + .5) * (this.g.hc - 40) / c.ny) * u, { n: 10, c: ['#fff', '#f4e6b8'], s: 7, e: u * .8 }); }, 260); } }
    return [];
  }
  /** La etiquetadora: letra a letra. */
  async imprime(cis) {
    this.pintaCajon(); this.pintaRegla(); const ns = cis.map(i => $(`.rot[data-c="${i}"] .cinta`, this.rots)).filter(Boolean), ts = ns.map(n => n.textContent), mx = Math.max(0, ...ts.map(t => t.length)); if (calma()) return;
    ns.forEach(n => { n.style.minWidth = n.offsetWidth + 'px'; n.textContent = ''; }); for (let k = 1; k <= mx; k++) { ns.forEach((n, i) => { n.textContent = ts[i].slice(0, k); }); if (k % 2) Sonido.material('imprime'); await duerme(42); if (!this.vivo) return; } ns.forEach(n => FX.late(n, 1.14));
  }
  agranda(ci) { const c = this.est.cs[ci], z = c.items.find(i => i != null && !this.pz(i).ap); if (z != null) { const n = this.n[z]._r; FX._an(n, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)', offset: .2 }, { transform: 'scale(1.5)', offset: .8 }, { transform: 'scale(1)' }], { duration: 1100 }); } if (this.def.deducir) c.items.forEach(i => i != null && !this.pz(i).ap && FX.late(this.n[i]._r, 1.16, 600)); }

  /* ================= separadores y rótulos propios ================= */
  separa() { const { est } = this; if (est.cs.length >= 6) return; this.foto(); est.cs.push({ tipo: 'elast', b: 0, items: [] }); est.sep = 1; est.ola = 0; this.limpiaRotulos(); Sonido.material('pincel'); this.quitando = false; this.esc.classList.remove('quitando'); this.pintaTodo(260); FX.sacude(this.caj, 2 * this.g.u, 'X'); this.comprueba(true); this.guarda(); }
  junta(ci) { const { est } = this; if (est.cs.length < 2) return; this.foto(); const d = ci ? ci - 1 : 1, a = est.cs[ci], b = est.cs[d]; b.items = ci ? [...b.items, ...a.items] : [...a.items, ...b.items]; est.cs.splice(ci, 1); est.cs.forEach((c, i) => c.items.forEach(z => { this.pz(z).en = i; })); est.orden = est.orden.map(i => i === ci ? d : i).map(i => i > ci ? i - 1 : i).filter((v, i, l) => l.indexOf(v) === i); est.ola = 0; this.limpiaRotulos(); this.quitando = false; this.esc.classList.remove('quitando'); Sonido.material('madera', .5); this.pintaTodo(260); this.comprueba(true); this.guarda(); }
  limpiaRotulos() { this.est.cs.forEach(c => { if (!c.prop) c.rot = null; }); this.est.crit = null; }
  tocaRotulo(ci) {
    if (this.quitando) return this.junta(ci); if (this.sel.length) return this.pz(this.sel[0]).en === ci ? this.nadaElegido() : this.lleva([...this.sel], ci);
    if (this.G[ci].ficha) return this.amplia(ci);
    const c = this.est.cs[ci]; Dialogo.escribe('Rótulo del grupo', c.rot || '', t => { this.foto(); c.rot = t || null; c.prop = t ? 1 : 0; this.pintaCajon(); if (t) this.imprime([ci]); this.guarda(); });
  }
  amplia(ci) { this.amp = ci == null ? null : { ci, pag: 0 }; this.sel = []; Sonido.material(ci == null ? 'suelta' : 'coge'); this.pintaTodo(200); }

  /* ================= el dedo ================= */
  xy(e) { return [(e.clientX - this.g.bx) / this.g.u, (e.clientY - this.g.by) / this.g.u]; }
  enCajon(x, y) { const g_ = this.g; return x > g_.cx - 8 && x < g_.cx + ANCHO + 8 && y > g_.cy - 6 && y < g_.cy + g_.hc + 8; }
  /** La pieza bajo el dedo: gana la de centro más cercano. */
  bajo(x, y) {
    let m = null, md = 1;
    for (const p of this.est.ps) { const n = this.n[p.i], q = n._L; if (!q || n.style.visibility) continue; const a = Math.max(n._w * q.k, 44 / Math.max(1, this.g.u)) / 2 + 1, b = Math.max(n._h * q.k, 44 / Math.max(1, this.g.u)) / 2 + 1, d = Math.max(Math.abs(x - q.x) / a, Math.abs(y - q.y) / b); if (d < md) { md = d; m = p; } }
    return m;
  }
  franjaHilos(x, y) { if (this.G.find(Boolean)?.eje !== 'y' || !this.enCajon(x, y)) return -1; const rx = x - this.g.cx, ry = y - this.g.cy; return this.G.findIndex(q => q && rx > q.x + q.w - 44 && rx <= q.x + q.w && ry > q.y && ry < q.y + q.h); }
  abajo(e) {
    this.ultimoToque = performance.now(); Sonido.despierta(); this.paraDemo();
    if (this.ptr != null) { const q = this.q, vacio = q && (q.modo === 'nada' || q.modo === 'toque' && !q.p), nuevo = q && e.isPrimary && (e.pointerType !== 'touch') === q.fino; if (q && !vacio && !nuevo) return; this.arriba({ pointerId: this.ptr }, true); }
    if (this.pauta) { this.pauta.salta(); return; }
    const [x, y] = this.xy(e), tir = e.target.closest('.tirador'); const so = e.target.closest('.sorp'), deb = so && this.bajo(x, y); if (deb && deb.en < 0) { if (so.classList.contains('pompa')) so.click(); } else if (e.target.closest('button,input') && !tir) return;
    if (e.button > 0 || this.volcando) return; this.ptr = e.pointerId; try { this.esc.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ }
    const fino = e.pointerType !== 'touch', q = this.q = { x0: x, y0: y, x, y, t: performance.now(), fino, modo: 'toque', p: null, ult: null }; e.preventDefault();
    if (tir) { q.modo = 'cierra'; q.d = 0; this.movil.style.transition = 'none'; this.tir.classList.add('pulsa'); Sonido.material('coge'); return; }
    if (this.franjaHilos(x, y) >= 0) { q.canto = true; q.p = this.bajo(x, y); if (!this.sel.length) { q.modo = 'rasguea'; this.pasa(x, y, x, y); } return; }
    const p = q.p = this.bajo(x, y); if (!p) return;
    q.mov = !p.fija && !(this.def.libre && p.en >= 0 && this.G[p.en].s * this.g.u < 40) && (!this.vacia() || p.en < 0 || p.ap || this.asoma.has(p.i));
    if (!p.fija) FX._an(this.n[p.i]._r, [{ transform: 'scale(1)' }, { transform: 'scale(.93)' }], { duration: 80 });
    q.largo = setTimeout(() => { if (this.q !== q || q.modo !== 'toque') return; q.modo = 'lupa'; q.mov = !p.fija; this.lupa(p); }, 350);
  }
  mueveDedo(e) {
    if (e.pointerId !== this.ptr || !this.q) return; const q = this.q, [x, y] = this.xy(e), ax = q.x, ay = q.y; q.x = x; q.y = y; const lejos = dist(x, y, q.x0, q.y0) > 6;
    if (q.modo === 'cierra') return this.empuja(x, y);
    if (q.modo === 'rasguea') { if (lejos) q.movio = true; return this.pasa(ax, ay, x, y); }
    if (q.modo === 'repasa') return this.pasa(ax, ay, x, y);
    if (!lejos && q.modo !== 'arrastra') return;
    if (q.modo === 'toque' || q.modo === 'lupa') {
      clearTimeout(q.largo); if (q.modo === 'lupa') this.quitaLupa();
      if (q.p && q.mov) { q.modo = 'arrastra'; this.coge(q.p, q.fino); } else if (this.vacia() && this.enCajon(q.x0, q.y0)) { q.modo = 'repasa'; this.pasa(q.x0, q.y0, x, y); } else q.modo = 'nada';
    }
  }
  arriba(e, corta) {
    if (e.pointerId !== this.ptr) return; const q = this.q; this.ptr = null; this.q = null; if (!q) return; clearTimeout(q.largo);
    if (q.modo === 'cierra') return this.sueltaTirador(q, corta);
    if (q.modo === 'lupa') return this.quitaLupa();
    if (q.modo === 'arrastra') return corta ? this.sueltaMano() : this.suelta();
    if (q.modo === 'repasa' || q.modo === 'rasguea') { this.guarda(); return; }
    if (q.modo === 'toque' && !corta) this.toca(q.x, q.y, q.p);
  }
  /** Un toque, según D13: enviar, mover, rematar, elegir o ampliar. */
  toca(x, y, p) {
    const s0 = this.sel.length ? this.pz(this.sel[0]) : null, ci = this.enCajon(x, y) ? this.contEn(x, y) : -1;
    if (this.quitando && ci >= 0) return this.junta(ci);
    if (s0 && s0.en < 0) {
      if (p && p.en < 0) return this.elige(p);
      if (ci >= 0) { const c = this.est.cs[ci]; return this.lleva([...this.sel], ci, c.tipo === 'carril' ? this.indiceCarril(ci, x, y) : null, [x, y]); }
      return this.nadaElegido();
    }
    if (s0) {                                          // elegida una pieza del cajón
      if (p === s0) return this.nadaElegido();
      if (ci >= 0) { const d = this.destino(x, y, s0, 60); if (d) return this.lleva([s0.i], d.ci, d.idx, [x, y]); return this.nadaElegido(); }
      if (p && p.en < 0) { this.nadaElegido(); return this.elige(p); }
      if (this.enTapete(x, y) && (s0.ap || !this.vacia())) { this.foto(); this.aMesa(s0, x, y); this.sel = []; Sonido.material('suelta'); this.pintaTodo(180); this.comprueba(); return this.guarda(); }
      return this.nadaElegido();
    }
    if (p && p.en < 0) return this.elige(p);
    if (p && p.pend) return this.remata(p, true);
    if (ci >= 0 && this.est.cs[ci].tipo === 'elast' && (this.G[ci].ficha || this.G[ci].s * this.g.u < 40)) return this.est.cs[ci].items.length && this.amplia(ci);
    if (p && !p.fija) return this.elige(p);
    if (p) { FX.late(this.n[p.i]._r); this.sonar(p); return; }
    if (this.amp) this.amplia(null);
  }
  enTapete(x, y) { const g_ = this.g; return x > g_.mx - 4 && x < g_.mx + g_.mw + 4 && y > g_.my - 4 && y < g_.my + g_.mh + 8; }
  contEn(x, y) { const rx = x - this.g.cx, ry = y - this.g.cy; let m = -1, md = 1e9; this.G.forEach((q, i) => { if (!q) return; const d = Math.hypot(Math.max(q.x - rx, 0, rx - q.x - q.w), Math.max(q.y - ry, 0, ry - q.y - q.h)); if (d < md) { md = d; m = i; } }); return md < 14 ? m : -1; }
  indiceCarril(ci, x, y) { const q = this.G[ci], rx = x - this.g.cx, ry = y - this.g.cy; let m = 0; q.sl.forEach((s, i) => { if (dist(s[0], q.eje === 'y' ? s[1] : s[1], q.eje === 'y' ? s[0] : rx, q.eje === 'x' ? s[1] : ry) < dist(q.sl[m][0], q.sl[m][1], q.eje === 'y' ? q.sl[m][0] : rx, q.eje === 'x' ? q.sl[m][1] : ry)) m = i; }); return m; }
  elige(p) {
    const una = this.est.cs[0].tipo === 'carril' || p.en >= 0, i = this.sel.indexOf(p.i);
    const ah = performance.now(), doble = this._dt && this._dt[0] === p.i && ah - this._dt[1] < 380; this._dt = [p.i, ah]; if (doble && !una && Avance.util('gemelas')) return this.gemelas(p); const tope = Avance.util('pinzas') || !this.camp ? 6 : 1;
    if (i >= 0) this.sel.splice(i, 1); else if (una || (this.sel.length && this.pz(this.sel[0]).en >= 0)) this.sel = [p.i]; else if (tope === 1) this.sel = [p.i]; else if (this.sel.length < tope) this.sel.push(p.i); else { FX.sacude(this.n[p.i]._r, 2, 'X'); return this.dice('Hasta seis a la vez', 1800); }
    Sonido.material('coge'); vibra(8); if (this.est.cs[0].tipo === 'carril') this.sonar(p); FX.coge(this.n[p.i]._r); this.est.ps.forEach(q => this.n[q.i].classList.toggle('elegida', this.sel.includes(q.i))); this.marcaDestinos();
    if (this.sel.length) this.dice(nombre(p), 1800);
  }
  /** Herramienta: dos toques seguidos cogen todas las gemelas de la mesa. */
  gemelas(p) {
    const k = gemelaDe(p), l = this.enMesa().filter(q => gemelaDe(q) === k); this._dt = null; if (l.length < 2) { this.sel = [p.i]; this.dice('Esta es única', 1800); } else { this.sel = [p.i, ...l.filter(q => q !== p).map(q => q.i)].slice(0, 12); this.dice(`${this.sel.length} iguales`, 1800); }
    this.sel.forEach((i, j) => { this.n[i].classList.add('elegida'); FX.salta(this.n[i]._r, 10 * this.g.u, 320, j * 40); }); this.sel.slice(0, 6).forEach((_, j) => Sonido.nota(3 + j, .45, j * .05)); this.est.ps.forEach(q => this.n[q.i].classList.toggle('elegida', this.sel.includes(q.i))); this.marcaDestinos();
  }
  nadaElegido() { this.sel = []; this.est.ps.forEach(q => this.n[q.i].classList.remove('elegida')); this.marcaDestinos(); }
  sonar(p) { const c = this.est.cs.find(q => q.pide && cumple(p, q.pide)); if (c && c.tipo === 'carril') { const t = p.v / (c.n - 1); Sonido.altura(this.def.inv ? 1 - t : t, .8); } else Sonido.material(MAT[p.m].son, .5); }

  /* ---- arrastre ---- */
  coge(p, fino) {
    const ids = this.sel.includes(p.i) ? [p.i, ...this.sel.filter(i => i !== p.i)] : [p.i]; if (ids.length === 1) this.nadaElegido();
    const L_ = this.n[p.i]._L; this.man = { ids, x: L_.x, y: L_.y, alza: fino ? 0 : 40, vx: 0, r: L_.r, capt: null, dx: L_.x - this.q.x0, dy: L_.y - this.q.y0, t: performance.now() }; ids.forEach(i => this.fuera.add(i));
    this.asoma.delete(p.i); ids.forEach(i => { const n = this.n[i]; n.classList.add('mano'); n.style.transition = 'none'; n._g.style.transition = 'none'; if (this.pz(i).en >= 0) this.pinta(this.pz(i), { v: 'mesa', r: this.pz(i).pend && this.pz(i).det === 'giro' ? this.pz(i).ang : 0 }); });
    Sonido.material('coge'); vibra(8); FX.coge(this.n[p.i]._r); if (p.en >= 0 && this.est.cs[p.en].tipo === 'elast') { this.geo(); this.est.ps.forEach(q => !ids.includes(q.i) && this.mueve(q, 150)); }
    if (this.frente === 'todo' && !this.def.libre) this.saca(null); this.marcaDestinos(); const a = () => { if (!this.man) return; this.cuadroMano(); requestAnimationFrame(a); }; requestAnimationFrame(a);
  }
  /** Un fotograma de arrastre: sigue al dedo, se inclina con la velocidad y se deja atraer por el imán. */
  cuadroMano() {
    const m = this.man, q = this.q; if (!q) return; const ah = performance.now(), dt = Math.min(3, (ah - m.t) / 16.67); m.t = ah; const p = this.pz(m.ids[0]), g_ = this.g, u = g_.u;
    m.dx *= .8 ** dt; m.dy *= .8 ** dt; const sube = m.alza * lim((g_.H - q.y) / 60, 0, 1), fx = q.x + m.dx, fy = q.y + m.dy - sube, ult = !this.def.libre && this.enMesa().filter(z => !m.ids.includes(z.i)).length === 0, im = Avance.util('iman') ? 14 : 0, rad = (ult ? 48 : 32) + im;
    let d = this.destino(fx, fy, p, rad); const c0 = m.capt;
    if (c0) { const s = this.xyHueco(c0, p), dd = s ? dist(fx, fy, s.x, s.y) : 1e9; if (this.est.cs[c0.ci].tipo !== 'elast') { if (d && (d.ci !== c0.ci || d.idx !== c0.idx) && d.d > dd - 8) d = c0; else if (!d && dd < (ult ? 60 : 44) + im) d = c0; } }
    if ((d ? d.ci + '/' + d.idx : '') !== (c0 ? c0.ci + '/' + c0.idx : '')) {
      m.capt = d; const t = d && this.est.cs[d.ci].tipo, antes = this.fantasmaIdx || this.abre; this.fantasmaIdx = t === 'elast' ? { ci: d.ci, idx: d.idx, n: m.ids.length } : null; this.abre = t === 'carril' ? d : null;
      if (d) { Sonido.material('tic', .45); vibra(4); } if (this.fantasmaIdx || this.abre || antes) { this.geo(this.fantasmaIdx); this.est.ps.forEach(z => !m.ids.includes(z.i) && this.mueve(z, 150)); }
      $$('.dst.cerca', this.dest).forEach(n => n.classList.remove('cerca')); if (d) $$(`.dst[data-c="${d.ci}"]`, this.dest).forEach(n => { if (n.dataset.j == null || +n.dataset.j === d.idx) n.classList.add('cerca'); });
    }
    let tx = fx, ty = fy, f = .72, k = 1.12; if (m.capt) { const s = this.xyHueco(m.capt, p); if (s) { tx = mezcla(s.x, fx, .16); ty = mezcla(s.y, fy, .16); f = .34; k = 1.08 * Math.max(.6, s.k); } }
    const a = 1 - (1 - f) ** dt, x0 = m.x; m.x += (tx - m.x) * a; m.y += (ty - m.y) * a; const v = (m.x - x0) / dt; m.vx = mezcla(m.vx, v, .35); m.kk = mezcla(m.kk || 1, k, .3); const giro = lim(m.vx * 1.7, -16, 16);
    m.ids.forEach((i, j) => { const n = this.n[i]; n._mx = j ? mezcla(n._mx == null ? (n._L ? n._L.x : m.x) : n._mx, m.x + j * 11, .3) : m.x; n._my = j ? mezcla(n._my == null ? (n._L ? n._L.y : m.y) : n._my, m.y + j * 7, .3) : m.y; n.style.zIndex = 60 - j; n.style.transform = `translate(${(n._mx - n._w / 2) * u}px,${(n._my - n._h / 2) * u}px) scale(${m.kk})`; n._g.style.transform = `rotate(${giro}deg)`; });
    if (Math.abs(v) > 2.4) FX.estela(g_.bx + m.x * u, g_.by + m.y * u, lchDe(p), lim(u * .8, .7, 1.6));
  }
  xyHueco(d, p) { const q = this.G[d.ci]; if (!q) return null; if (q.ficha) return { x: this.g.cx + q.x + q.w / 2, y: this.g.cy + q.y + 23, k: .6 }; const s = q.sl[d.idx]; return s ? { x: this.g.cx + s[0], y: this.g.cy + s[1] + ajusteY(p, this.est.cs[d.ci], q), k: q.k } : null; }
  /** Destino que captaría la pieza en ese punto. Atrae igual a los correctos que a los equivocados. */
  destino(x, y, p, radio) {
    const rx = x - this.g.cx, ry = y - this.g.cy; let m = null;
    this.G.forEach((q, ci) => {
      if (!q) return; const c = this.est.cs[ci], dentro = rx > q.x - 6 && rx < q.x + q.w + 6 && ry > q.y - 6 && ry < q.y + q.h + 6;
      if (c.tipo === 'elast') { if (!dentro) return; let idx = c.items.filter(z => !this.fuera.has(z)).length; if (!q.ficha) { let md = 1e9; const nn = idx; q.sl.forEach((s, i) => { if (!s || i > nn) return; const d = dist(s[0], s[1], rx, ry); if (d < md) { md = d; idx = i; } }); } m = { ci, idx, d: 0 }; return; }
      q.sl.forEach((s, i) => {
        const z = c.items[i], w = z != null && !this.fuera.has(z) ? this.pz(z) : null;
        if (w && (w.fija || (c.tipo === 'comp' && !w.ap && p.en !== ci))) return; if (w && c.tipo === 'carril' && p.en !== ci && !c.items.some(v => v == null || this.pz(v).ap)) return;
        const d = q.eje === 'y' ? Math.hypot(Math.max(0, q.x - rx, rx - q.x - q.w), ry - s[1]) : dist(s[0], s[1] + ajusteY(p, c, q), rx, ry); if ((d < radio || dentro) && (!m || d < m.d)) m = { ci, idx: i, d };
      });
    }); return m;
  }
  suelta() {
    const m = this.man; if (!m) return; const q = m.ids, p = this.pz(q[0]), d = m.capt, u = this.g.u; this.man = null; q.forEach(i => { const n = this.n[i]; n.classList.remove('mano'); n.style.zIndex = ''; n._mx = n._my = null; }); $$('.dst.cerca', this.dest).forEach(n => n.classList.remove('cerca'));
    if (d) { q.forEach(i => this.fuera.delete(i)); this.fantasmaIdx = null; this.abre = null; this.marcaDestinos(); return this.lleva(q, d.ci, d.idx, [m.x, m.y]); }
    const enT = this.enTapete(m.x, m.y) || !this.enCajon(m.x, m.y); this.fantasmaIdx = null; this.abre = null; this.fuera.clear();
    if (enT && !(p.en >= 0 && this.retoque)) { this.foto(); q.forEach((i, j) => this.aMesa(this.pz(i), m.x + j * 14, m.y + j * 10)); this.sel = []; Sonido.material('suelta'); q.forEach(i => FX.posa(this.n[i]._r, .7)); FX.estalla(this.g.bx + m.x * u, this.g.by + (m.y + 18) * u, { f: 'polvo', n: 4, c: ['#fff'], v: 1.6, g: 0, s: 9, e: u * .8 }); }
    this.pintaTodo(170); this.comprueba(true); this.guarda();
  }
  sueltaMano() { const m = this.man; if (!m) return; this.man = null; m.ids.forEach(i => { const n = this.n[i]; n.classList.remove('mano'); n.style.zIndex = ''; n._mx = null; }); this.fuera.clear(); this.fantasmaIdx = null; this.abre = null; this.pintaTodo(200); this.comprueba(true); }

  /* ---- repasar y hacer sonar ---- */
  pasa(x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(dist(x0, y0, x1, y1) / 9)), v = this.vacia();
    for (let k = 1; k <= n; k++) {
      const p = this.bajo(mezcla(x0, x1, k / n), mezcla(y0, y1, k / n)); if (!p || p.en < 0 || this.q.ult === p.i) continue; this.q.ult = p.i;
      if (v && p.pend) { this.remata(p); continue; }
      const c = this.est.cs[p.en]; if (c.tipo === 'carril') { this.sonar(p); FX._an(this.n[p.i]._r, [{ transform: 'none' }, { transform: 'translateX(5px) scale(1.03,.94)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 260 }); if (v && !this.asoma.has(p.i) && this.descolocadas(p.en).includes(p.i)) { this.asoma.add(p.i); this.mueve(p, 180); Sonido.material('fieltro', .5); this.guarda(); } const L_ = this.n[p.i]._L, u = this.g.u; if (L_) FX.estalla(this.g.bx + (L_.x + (L_.ancho || 0) / 2 - 20) * u, this.g.by + L_.y * u, { n: 2, c: [tinte(lchDe(p)).l, '#fff'], v: 2, s: 5, e: u * .8 }); }
      else { Sonido.material('tic', .5); FX.salta(this.n[p.i]._r, 4 * this.g.u, 240); }
    }
  }
  remata(p, uno, eco) {
    if (!p.pend) return; p.pend = 0; const n = this.n[p.i], L_ = n._L, u = this.g.u; Sonido.material('tic', 1.2); Sonido.nota(5 + (this._rm = ((this._rm || 0) + 1) % 5), .35, 0, .3); this.mueve(p, 140, 'cubic-bezier(.3,1.9,.5,1)'); FX.late(n._r, 1.14, 260);
    if (L_) FX.estalla(this.g.bx + L_.x * u, this.g.by + L_.y * u, { n: 7, c: ['#fff', tinte(lchDe(p)).l, '#f7e7a8'], v: 3.4, s: 7, e: lim(u * .8, .7, 1.6) }); if (L_ && !eco && Avance.util('soplo')) this.est.ps.filter(q => q.pend && q !== p && this.n[q.i]._L && dist(L_.x, L_.y, this.n[q.i]._L.x, this.n[q.i]._L.y) < 74).forEach((q, i) => setTimeout(() => this.vivo && this.remata(q, false, true), (70 + i * 55) * TURBO.k)); if (uno || eco) { this.pintaRegla(); this.guarda(); }
  }

  /* ---- lupa ---- */
  lupa(p, fija) {
    this.quitaLupa(); const c = p.en >= 0 ? this.est.cs[p.en] : this.est.cs.find(q => q.pide && !q.oc && cumple(p, q.pide)); let mu = null; if (!this.def.libre) { const l = this.est.ps.filter(q => q !== p && q.en >= 0 && !q.ap && this.n[q.i]._L); mu = l.find(q => this.est.cs[q.en] === c) || l[0]; }
    const mira = q => el('i', { svg: svgPieza({ ...q, ap: 0 }, 'mesa', !!q.pend) }); this.lup = el('div', { class: 'lupa' + (this.n[p.i]._L && this.n[p.i]._L.y > this.g.H / 2 && !this.g.hor ? ' alta' : '') }, el('div', {}, mira(p), mu && !this.def.deducir ? mira(mu) : null), el('p', {}, nombre(p)));
    this.esc.append(this.lup); FX.entra(this.lup); Sonido.material('coge'); if (fija) setTimeout(() => this.quitaLupa(), 2400);
  }
  quitaLupa() { if (this.lup) { this.lup.remove(); this.lup = null; } }

  /* ================= comprobar, cerrar ================= */
  comprueba(callado) {
    const { def, est } = this; if (!this.vivo || this.man || this.retoque && this.pauta) return; const v = this.vacia(), queda = est.vc < (def.vuelcos || 1);
    Sonido.bajaFondo(this.enMesa().length <= 3);
    if (!v) { if (this.cajaN && est.vc) { this.cajaN.remove(); this.cajaN = null; } this.saca(null); this.pintaRegla(); return; }
    if (queda && est.vc) { if (!this.cajaN) { if (!callado && !this.pendientes().length) { Sonido.material('madera', .5); FX.sacude(this.caj, 2.5 * this.g.u); est.ps.filter(p => p.en >= 0 && this.G[p.en]).forEach((p, i) => FX.salta(this.n[p.i]._r, 6 * this.g.u, 300, i * 14)); } this.ponCaja(); } this.pistaCanto(); return; }
    if (this.listo()) { if (est.ola || callado === 'no') this.saca('todo'); else if (!this.pauta) this.finaliza(); } else { this.saca(def.libre ? null : 'asoma'); this.pistaCanto(); }
    this.pintaRegla(); this.pintaFranja();
  }
  /** La primera vez que un carril se llena sin orden, enseña el canto que suena. */
  pistaCanto() {
    const ci = this.est.cs.findIndex((c, i) => this.G[i] && this.descolocadas(i).length); if (ci < 0) return; const q = this.G[ci], u = this.g.u; this.dice(q.eje === 'y' ? 'Pasa el dedo por los cabos y escucha' : 'Pasa el dedo por encima y escucha', 6000); if (this.ev.visto('canto')) return;
    const b = el('div', { class: 'cantoLuz', style: `left:${(q.eje === 'y' ? q.x + q.w - 44 : q.x) * u}px;top:${q.y * u}px;width:${(q.eje === 'y' ? 44 : q.w) * u}px;height:${q.h * u}px` }); this.caj.append(b); setTimeout(() => b.remove(), 2600);
  }
  /** Enseña lo que queda por resolver. Devuelve true si había algo. */
  aclara() { const l = this.pendientes(); if (!l.length) return false; const b = this.est.cs[this.pz(l[0]).en].b || 0; if (this.def.bandejas && !l.some(i => (this.est.cs[this.pz(i).en].b || 0) === this.est.b)) { this.est.b = b; this.pintaTodo(0); } l.forEach(i => { if (!this.pz(i).ap) this.asoma.add(i); this.mueve(this.pz(i), 180); FX.late(this.n[i]._r, 1.12, 420); }); Sonido.material('tope'); this.dice(l.length === 1 ? 'La que asoma va en otro sitio' : 'Las que asoman van en otro sitio', 2600); this.guarda(); return true; }
  saca(modo) {
    if (this.frente === modo && modo !== null) return; const antes = this.frente; this.frente = modo; this.front.className = 'frontal' + (modo ? ' ' + modo : ''); this.tir.tabIndex = modo ? 0 : -1; this.colocaFranja();
    if (modo === 'todo' && antes !== 'todo') { Sonido.material('madera', .28); if (!calma()) { const r = this.tir.getBoundingClientRect(); setTimeout(() => this.vivo && this.frente === 'todo' && FX.marco(this.tir.getBoundingClientRect(), '#ffe9a6', 18 * this.g.u, 5 * this.g.u), 330); void r; } }
  }
  /** La ola: silencio, y después todo el cajón responde en el orden en que ella lo llenó. */
  async finaliza() {
    const { def, est } = this, P_ = this.pauta = new Pauta(), u = this.g.u; est.fase = 'listo'; if (def.crece && !est.crecido) { est.crecido = 1; this.dispone(); this.pintaTodo(320); }
    this.nadaElegido(); this.amp = null; this.pintaTodo(200); this.guarda(); Sonido.silencioFondo(true); await P_.pausa(480); if (!this.vivo) return;
    const ord = [...est.ps.filter(p => p.fija).map(p => p.i), ...est.llen].filter((v, i, l) => l.indexOf(v) === i && this.n[v]._L), car = est.cs[0].tipo === 'carril', paso = Math.max(car ? (this.G.find(Boolean).eje === 'c' ? 60 : 95) : 40, 700 / Math.max(1, ord.length)), r = this.esc.getBoundingClientRect(); let gr = -1;
    const lista = car ? est.cs.flatMap((c, i) => this.G[i] ? c.items : []) : ord;
    for (const [k, i] of lista.entries()) {
      const n = this.n[i], L_ = n._L, p = this.pz(i), t = tinte(lchDe(p)); if (!L_) continue; FX.salta(n._r, 11 * u, 420); FX.estalla(r.left + L_.x * u, r.top + L_.y * u, { f: ['chispa', 'chispa', 'vidrio'], n: 4, c: [t.l, '#fff', t.b], v: 4, sube: 2, s: 7, e: lim(u * .8, .7, 1.6) });
      if (car) this.sonar(p); else { Sonido.material(MAT[p.m].son, .22); const q = Math.floor(k / lista.length * 11); if (q !== gr) { gr = q; Sonido.nota(q, .55); } } await P_.pausa(paso); if (!this.vivo) return;
    }
    if (def.libre) await this.etiqueta(P_); if (!this.vivo) return;
    const c = this.caj.getBoundingClientRect(); FX.marco(c, '#fff4cf', 26 * u, 8 * u); await P_.pausa(180); if (!this.vivo) return; est.ola = 1; this.pauta = null; Sonido.silencioFondo(false); this.saca('todo'); this.pintaRegla(); this.pintaFranja(); this.guarda();
    if (def.demo === 'arrastra' && !this.ev.visto('tirador')) setTimeout(() => this.vivo && FX._an(this.movil, [{ transform: 'none' }, { transform: this.g.hor ? `translateX(${-9 * u}px)` : `translateY(${-9 * u}px)` }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }), 700);
    if (def.demo === 'toques' && est.ps.some(q => q.pend) && !this.ev.visto('repaso')) setTimeout(() => this.vivo && est.ps.filter(q => q.pend).forEach((q, i) => FX.late(this.n[q.i]._r, 1.18, 700 + i * 60)), 600);
  }
  /** Lee el criterio elegido e imprime los rótulos. Nunca toca los que escribió ella. */
  async etiqueta() {
    const { est } = this; for (let i = est.cs.length - 1; i >= 0; i--) if (!est.cs[i].items.length) { est.cs.splice(i, 1); est.cs.forEach((c, k) => c.items.forEach(z => { this.pz(z).en = k; })); est.orden = est.orden.map(k => k > i ? k - 1 : k); }
    const m = leeCriterio(est.cs.map(c => c.items.map(i => this.pz(i)))); est.crit = m ? m.exc.length ? `${m.t}, y ${m.exc.length} a tu manera` : m.t : 'A tu manera'; est.criterio = m ? m.t : 'A mi manera'; (est.usados = est.usados || []).includes(est.criterio) || est.usados.push(est.criterio);
    est.cs.forEach((c, i) => { if (!c.prop) c.rot = m ? m.rots[i] : c.items.length + (c.items.length === 1 ? ' pieza' : ' piezas'); }); this.pintaTodo(200); if (m && m.exc.length) setTimeout(() => this.vivo && m.exc.forEach(p => FX.late(this.n[p.i]._r, 1.2, 700)), 500); await this.imprime(est.cs.map((_, i) => i).filter(i => !est.cs[i].prop));
  }

  /* ---- el cierre ---- */
  empuja(x, y) {
    const q = this.q, g_ = this.g, d0 = q.d, top = this.frente === 'todo' ? 140 : 6; let d = Math.max(0, g_.hor ? q.x0 - x : q.y0 - y); if (top === 6) { d = Math.min(6, d * .2); if (d > 4 && !q.aviso) { q.aviso = 1; this.aclara(); } } d = Math.min(top, d); q.d = d; const t = performance.now(), v = Math.abs(d - d0) / Math.max(4, t - (q.tv || t - 16)); q.tv = t; q.v = v; Sonido.roce(v * 1.4);
    this.movil.style.transform = g_.hor ? `translateX(${-d * g_.u}px)` : `translateY(${-d * g_.u}px)`; if (d > 3 && Math.random() < .3) { const r = this.junta_(); FX.estalla(r.left + Math.random() * r.width, r.top + Math.random() * r.height, { f: 'polvo', n: 1, c: ['#fff', '#efe3cc'], v: 1.6, g: 0, s: 10, e: g_.u * .8 }); }
    if (d >= 140) { this.ptr = null; this.q = null; this.cierra(140); }
  }
  /** La junta entre el mueble y la mesa: de ahí salen el polvo y la fiesta. */
  junta_() { const g_ = this.g, u = g_.u; return g_.hor ? { left: g_.bx + (g_.cx - 10) * u, top: g_.by + g_.cy * u, width: 4, height: g_.hc * u } : { left: g_.bx + g_.cx * u, top: g_.by + 44 * u, width: ANCHO * u, height: 4 }; }
  sueltaTirador(q, corta) { this.tir.classList.remove('pulsa'); if (this.frente !== 'todo') { this.movil.style.transition = 'transform 200ms'; this.movil.style.transform = ''; if (q.d < 1 && !corta) this.aclara(); return; } if (!corta && (q.d >= 84 || q.d < 3)) return this.cierra(q.d); this.movil.style.transition = 'transform 240ms cubic-bezier(.3,1.4,.5,1)'; this.movil.style.transform = ''; }
  empujaSolo() { if (this.frente === 'todo') this.cierra(0); else this.aclara(); }
  async cierra(d) {
    if (this.cerrando) return; this.cerrando = true; const g_ = this.g, u = g_.u, T = g_.T, ms = calma() ? 120 : (T - d) / (d < 3 ? .8 : 1.25), { est } = this;
    this.est.ps.filter(p => p.pend).forEach(p => { p.pend = 0; this.mueve(p, 160); }); this.tir.classList.remove('pulsa'); this.franja.replaceChildren(); this._fk = '';
    this.movil.style.transition = `transform ${ms}ms cubic-bezier(.45,.1,.8,.75)`; this.movil.style.transform = g_.hor ? `translateX(${-T * u}px)` : `translateY(${-T * u}px)`;
    const t0 = performance.now(), rz = setInterval(() => Sonido.roce(lim(1 + (performance.now() - t0) / ms, 0, 2.2)), 30); await duerme(ms); clearInterval(rz); Sonido.roce(0); if (!this.vivo) return;
    const cols = est.ps.slice(0, 26).flatMap(p => { const t = tinte(lchDe(p)); return [t.b, t.l]; }), r = this.junta_(), e = lim(u * .85, .8, 1.7); Sonido.material('madera', 1.15); Sonido.acorde(true); vibra([18, 60, 30]);
    FX.sacude(this.esc, 7 * Math.min(1.4, u), g_.hor ? 'X' : 'Y'); FX.polvo(r, e, 20); FX.fiesta(r, [...cols, '#fff'], e, 90, g_.hor ? 0 : Math.PI / 2); setTimeout(() => FX.fiesta(r, cols, e * .8, 40, g_.hor ? 0 : Math.PI / 2), 160);
    est.fase = 'cerrado'; await duerme(620); if (this.vivo) this.ev.cerrado(est, this);
  }

  /* ================= ayudas ================= */
  pista() {
    if (this.man || this.pauta || this.volcando) return; if (this.cajaN && !this.pendientes().length) { FX.late(this.cajaN, 1.12); this.dice('Toca la caja', 1800); return; } const { def, est } = this;
    this.esc.classList.add('lampara'); clearTimeout(this._lz); this._lz = setTimeout(() => { this.esc.classList.remove('lampara'); $$('.foco,.gris', this.capa).forEach(n => n.classList.remove('foco', 'gris')); }, 3600); $$('.foco,.gris', this.capa).forEach(n => n.classList.remove('foco', 'gris'));
    const mesa = this.enMesa(), k = this.luz++; Sonido.nota(4, .3);
    if (def.libre) return this.pistaLibre(mesa, k); if (!mesa.length) return this.pistaMal();
    const p = this._pp && mesa.includes(this._pp) ? this._pp : mesa[0], ci = est.cs.findIndex(c => cumple(p, c.pide)), c = est.cs[ci];
    if (k === 0) {
      const color = est.cs.some(q => q.pide.color || q.pide.gama); if (!color) est.ps.forEach(q => this.n[q.i].classList.add('gris')); est.ps.forEach(q => { if (q.fija) FX.late(this.n[q.i]._r, 1.2, 800); });
      this.dice({ '1.1': 'Junta los del mismo color', '1.2': 'Junta los del mismo color', '2.1': 'Busca el más oscuro que quede', '2.3': 'Mira la forma del papel blanco', '2.4': 'Mira la forma del papel blanco', '6.2': 'Mira la forma del papel blanco', '4.1': 'El color, arriba; la forma, a la izquierda', '4.2': 'El color, arriba; la forma, a la izquierda', '6.3': 'El color, arriba; el material, a la izquierda', '1.3': 'Fíjate en los agujeros', '2.2': 'Fíjate en el grosor', '3.1': 'Fíjate en el dibujo del centro', '3.2': 'Fíjate en el dibujo de la cinta', '4.3': 'Primero el tamaño, luego el color', '4.4': 'Compara la superficie de cada fila', '5.1': 'Compara la forma del pelo', '5.2': 'Compara cuánta pintura queda', '5.3': 'Mira qué crece en cada estante', '5.4': 'Primero qué es, luego cómo está', '6.1': 'Fíjate en qué es cada cosa' }[def.id] || def.regla, 3400);
      if (def.deducir && c.tipo === 'comp') { const j = this.huecoCerca(ci, null, p); if (j >= 0) this.lleva([p.i], ci, j); } return;
    }
    if (k % 2) { this._pp = p; const n = this.n[p.i]; n.classList.add('foco'); FX.late(n._r, 1.25, 700); const q = this.G[ci]; if (q) { const j = c.tipo === 'carril' ? p.v : this.huecoCerca(ci, null, p), s = this.xyHueco({ ci, idx: Math.max(0, j) }, p), u = this.g.u; if (s) { FX.anillo(this.g.bx + s.x * u, this.g.by + s.y * u, '#fff4cf', 52 * u, 7 * u); FX.anillo(this.g.bx + s.x * u, this.g.by + s.y * u, '#fff4cf', 52 * u, 7 * u, 300); FX.luz(this.g.bx + s.x * u, this.g.by + s.y * u, '#fff4cf', 70 * u); } } return; }
    this._pp = null; if (c.tipo === 'carril' && c.items[p.v] != null && this.pz(c.items[p.v]).v !== p.v && !c.items.includes(null)) return this.aclara(); this.lleva([p.i], ci, c.tipo === 'carril' ? p.v : this.huecoCerca(ci, null, p));
  }
  /** Con la mesa vacía y piezas cruzadas: primero las enseña, luego señala una y su sitio, y al tercer toque la lleva. */
  pistaMal() {
    const { est } = this, l = this.pendientes(); if (!l.length) { if (this.frente === 'todo') this.dice('Empuja el tirador', 2000); return; }
    if (!l.includes(this._pm)) { this._pm = l[0]; this._pv = 0; this.aclara(); return; }
    const q = this.pz(this._pm), ci = est.cs.findIndex(c => cumple(q, c.pide)), c = est.cs[ci], j = c.tipo === 'carril' ? q.v : c.items.findIndex(z => z == null || this.pz(z).ap);
    if (!this._pv) { this._pv = 1; const u = this.g.u, s = this.xyHueco({ ci, idx: j }, q); this.n[q.i].classList.add('foco'); FX.late(this.n[q.i]._r, 1.25, 700); if (s) { FX.anillo(this.g.bx + s.x * u, this.g.by + s.y * u, '#fff4cf', 52 * u, 7 * u); FX.luz(this.g.bx + s.x * u, this.g.by + s.y * u, '#fff4cf', 70 * u); } return; }
    this._pm = null; this.lleva([q.i], ci, j);
  }
  pistaLibre(mesa, k) {
    const { est } = this, at = ATRIB.filter(([a]) => { const v = new Set(est.ps.map(p => p[a])); return v.size > 1 && v.size < 9 && !v.has(undefined); }).map(a => [a[0], a[1].replace(/^Por /, '')]);
    if (!mesa.length) { this.dice(this.grupos2() ? 'Empuja el tirador' : 'Añade un separador y reparte', 2400); return; } if (k === 0) return this.dice(mayus(at.map(a => a[1]).join(', ').replace(/, ([^,]*)$/, ' o $1')), 4000);
    const c = est.cs.findIndex(q => q.items.length > 1 && at.some(([a]) => new Set(q.items.map(i => this.pz(i)[a])).size === 1));
    if (c >= 0 && k % 2 === 0) { const [a] = at.find(([z]) => new Set(est.cs[c].items.map(i => this.pz(i)[z])).size === 1), v = this.pz(est.cs[c].items[0])[a], p = mesa.find(q => q[a] === v); if (p) return this.lleva([p.i], c, est.cs[c].items.length); }
    const [a, t] = at[(k - 1 >> 1) % at.length], v = mesa[0][a]; est.ps.forEach(p => { if (p.en < 0) this.n[p.i].classList.add(p[a] === v ? 'foco' : 'gris'); }); mesa.filter(p => p[a] === v).forEach((p, i) => FX.salta(this.n[p.i]._r, 8 * this.g.u, 340, i * 50)); this.dice('Por ' + t, 3400);
  }
  ocioso() {
    const { def, est } = this; if (!this.vivo || document.hidden || this.man || this.pauta || this.volcando || performance.now() - this.ultimoToque < 10000) return;
    if (!['arrastra', 'canto', 'cruza'].includes(def.demo) || est.llen.length || !est.vc || this.ev.visto('demo-' + def.demo)) return; const p = this.enMesa()[0]; if (!p) return; const ci = est.cs.findIndex(c => cumple(p, c.pide)); this.demo([[p, ci]], 1400);
  }
  /** Una pieza traslúcida hace el recorrido, una sola vez. */
  demo(l, ms) {
    this.paraDemo(); const u = this.g.u; this.fan = l.map(([p, ci], i) => { const a = this.n[p.i]._L, c = this.est.cs[ci], b = this.xyHueco({ ci, idx: c.tipo === 'carril' ? p.v : Math.max(0, this.huecoCerca(ci, null, p)) }, p); if (!a || !b) return null; const n = el('div', { class: 'fantasma', style: `width:${this.n[p.i]._w * u}px;height:${this.n[p.i]._h * u}px`, svg: svgPieza(p) }), T = q => `translate(${(q.x - this.n[p.i]._w / 2) * u}px,${(q.y - this.n[p.i]._h / 2) * u}px)`; this.capa.append(n); n.style.transform = T(a); n.animate([{ transform: T(a) + ' scale(1)', opacity: 0 }, { transform: T(a) + ' scale(1.2)', opacity: .8, offset: .2 }, { transform: T(b) + ' scale(1.05)', opacity: .8, offset: .8 }, { transform: T(b), opacity: 0 }], { duration: ms, delay: i * 160, easing: 'ease-in-out', fill: 'both' }).onfinish = () => n.remove(); return n; }).filter(Boolean);
  }
  demoToques() { const p = this.enMesa().find(q => q.en < 0), l = this.enMesa().filter(q => this.est.cs.some(c => cumple(q, c.pide) && cumple(p, c.pide))).slice(0, 2); this.dice('Toca varias y después su sitio', 3600); this.demo(l.map(q => [q, this.est.cs.findIndex(c => cumple(q, c.pide))]), 2000); }
  paraDemo() { (this.fan || []).forEach(n => n.remove()); this.fan = null; }

  /* ================= teclado ================= */
  tecla(e) {
    const n = e.target.closest('.pz,.dst'); this.ultimoToque = performance.now(); if (!n) return; const p = n.dataset.i != null ? this.pz(+n.dataset.i) : null;
    if (e.key.startsWith('Arrow')) { e.preventDefault(); const r = n.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; let m = null, md = 1e9; for (const q of $$('.pz,.dst', this.esc)) { if (q === n || q.style.visibility) continue; const b = q.getBoundingClientRect(), a = b.left + b.width / 2 - x, c = b.top + b.height / 2 - y, f = a * dx + c * dy; if (f < 6) continue; const d = f + 2.4 * Math.abs(a * dy + c * dx); if (d < md) { md = d; m = q; } } m && m.focus(); return; }
    if (e.key === ' ' && p) { e.preventDefault(); return this.lup ? this.quitaLupa() : this.lupa(p); }
    if (e.key === 'Escape') { this.quitaLupa(); return this.nadaElegido(); }
    if (e.key !== 'Enter') return; e.preventDefault(); if (this.pauta) return this.pauta.salta(); const r = n.getBoundingClientRect(), x = (r.left + r.width / 2 - this.g.bx) / this.g.u, y = (r.top + r.height / 2 - this.g.by) / this.g.u; if (p) return this.toca(x, y, p); const ci = +n.dataset.c; if (this.quitando) return this.junta(ci);
    if (this.sel.length) this.lleva([...this.sel], ci, n.dataset.j != null ? +n.dataset.j : null, [x, y]); else if (this.est.cs[ci].tipo === 'elast' && this.est.cs[ci].items.length) this.amplia(ci);
  }
}
