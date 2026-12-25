'use strict';
/* Geometría del cajón en unidades lógicas (328 de ancho; 240 o 352 de alto) y miniaturas.
   Es pura: la usan el motor, el taller, el libro y el «antes y después». */

const ANCHO = 328, ROT = 24, HUE = 8;
const altoDe = (def, est) => def.alto || est.crecido ? 352 : 240;

/** Celdas de un compartimento elástico: 44, 34 y 24 px; si ni así cabe, abanico. */
function celdasElast(w, h, n) {
  for (const s of [44, 34, 24]) {
    const cols = Math.floor((w + .01) / s), filas = Math.floor((h + .01) / s);
    if (n <= cols * filas) {
      const cw = w / cols, ch = Math.min(h / filas, s * 1.16);
      return { s, k: s / 46, pos: rep(n, i => [(i % cols + .5) * cw, (Math.floor(i / cols) + .5) * ch]) };
    }
  }
  const filas = Math.floor(h / 24), por = Math.ceil(n / filas), dx = (w - 24) / Math.max(1, por - 1);
  return { s: 24, k: 24 / 46, abanico: true, pos: rep(n, i => [12 + (i % por) * dx, (Math.floor(i / por) + .5) * h / filas]) };
}

/** Devuelve, por destino, su rectángulo y el centro de cada hueco (relativos al cajón).
    `fant` = {ci, idx} abre un sitio en un compartimento elástico mientras se arrastra. */
function geometria(def, est, b = est.b || 0, amp = null, fant = null, fuera = null) {
  const H = altoDe(def, est), G = [], idx = est.cs.map((_, i) => i).filter(i => (est.cs[i].b || 0) === b);
  const cs = idx.map(i => est.cs[i]); if (!cs.length) return G;
  const t = cs[0].tipo;
  const alta = est.ps.some(p => ['pincel', 'tubo', 'lápiz'].includes(p.m) && !p.corto);
  const malla = n => n <= 1 ? [1, 1] : n === 2 ? [2, 1] : n === 3 ? [3, 1] : n === 4 ? [2, 2] : [3, 2];

  if (t === 'elast') {
    const cuenta = i => est.cs[i].items.filter(p => !fuera || !fuera.has(p)).length + (fant && fant.ci === i ? fant.n || 1 : 0);
    if (amp) {                                       // vista ampliada: 24 piezas por página a 48 px y los demás grupos debajo
      const otros = idx.filter(i => i !== amp.ci), n = cuenta(amp.ci), pag = amp.pag || 0;
      const pos = rep(n, i => { const q = i - pag * 24; return q < 0 || q > 23 ? null : [20 + (q % 6 + .5) * 48, ((q / 6 | 0) + .5) * 46 + 3]; });
      G[amp.ci] = { x: 0, y: 0, w: ANCHO, h: 190, sl: pos, k: 1, s: 48, amp: true };
      const w = (ANCHO - (otros.length - 1) * 4) / Math.max(1, otros.length);
      otros.forEach((i, j) => { G[i] = { x: j * (w + 4), y: H - 46, w, h: 46, sl: [], k: .4, s: 20, ficha: true }; });
      return G;
    }
    const [nc, nf] = malla(cs.length), w = (ANCHO - (nc - 1) * HUE) / nc, h = (H - (nf - 1) * HUE) / nf;
    idx.forEach((i, j) => {
      const ult = cs.length === 5 && j > 2, x = ult ? (j - 3) * ((ANCHO + HUE) / 2) : (j % nc) * (w + HUE), y = (j / nc | 0) * (h + HUE), ww = ult ? (ANCHO - HUE) / 2 : w;
      const e = celdasElast(ww - 2, h - ROT - 2, cuenta(i));
      G[i] = { x, y, w: ww, h, k: e.k, s: e.s, abanico: e.abanico, sl: e.pos.map(([a, c]) => [x + 1 + a, y + ROT + 1 + c]) };
    });
    return G;
  }
  if (t === 'comp' && cs[0].nx) {                    // cuadrícula con cabeceras de 40
    const { nx, ny } = cs[0], cw = (ANCHO - 40) / nx, ch = (H - 40) / ny;
    idx.forEach(i => { const c = est.cs[i], x = 40 + c.x * cw, y = 40 + c.y * ch; G[i] = { x, y, w: cw, h: ch, k: 1, celda: true, sl: rep(c.huecos, j => [x + cw * (j + .5) / c.huecos, y + ch / 2]) }; });
    return G;
  }
  if (t === 'comp') {
    const [nc, nf] = malla(cs.length), h = (H - (nf - 1) * HUE) / nf;
    idx.forEach((i, j) => {
      const enFila = nf === 2 && cs.length === 5 && j > 2 ? 2 : nc, w = (ANCHO - (enFila - 1) * HUE) / enFila, col = cs.length === 5 && j > 2 ? j - 3 : j % nc;
      const x = col * (w + HUE), y = (j / nc | 0) * (h + HUE), n = est.cs[i].huecos, ha = h - ROT; let mejor = [1, 0];
      for (let q = 1; q <= n; q++) { const f = Math.ceil(n / q), v = Math.min(w / q / (alta ? 52 : 48), ha / f / (alta ? 72 : 46)); if (v > mejor[1] + .001) mejor = [q, v]; }
      const q = mejor[0], f = Math.ceil(n / q), pw = Math.min(w / q, alta ? 56 : 62);
      G[i] = { x, y, w, h, k: Math.min(1, mejor[1]), sl: rep(n, s => [x + w / 2 + (s % q - (q - 1) / 2) * pw, y + ROT + ha * ((s / q | 0) + .5) / f]) };
    });
    return G;
  }
  const mat = est.ps[0].m, eje = cs[0].eje || (mat === 'hebra' ? 'x' : 'p');      // carriles
  if (eje === 'p') {                                  // un camino de huecos redondos: el ovillo se posa tal cual es
    const h = H / cs.length; idx.forEach((i, j) => {
      const n = est.cs[i].n, y0 = j * h, yc = y0 + 14 + h / 2, A = n > 7 || cs.length > 1 ? Math.min(24, h / 2 - 48) : Math.min(58, h / 2 - 44);
      G[i] = { x: 0, y: y0, w: ANCHO, h, eje, k: 1, sl: rep(n, s => [27 + (ANCHO - 54) * s / (n - 1), yc + (n > 7 || cs.length > 1 ? (s % 2 ? A : -A) : -A * Math.sin(s / (n - 1) * Math.PI * 2))]) };
    }); return G;
  }
  if (eje === 'x') { const h = H / cs.length; idx.forEach((i, j) => { const n = est.cs[i].n; G[i] = { x: 0, y: j * h, w: ANCHO, h, eje, k: 1, base: j * h + h - 9, sl: rep(n, s => [ANCHO * (s + .5) / n, j * h + h / 2]) }; }); return G; }
  if (eje === 'c') { const w = ANCHO / cs.length, an = Math.min(w, 80), x0 = (ANCHO - an * cs.length) / 2; idx.forEach((i, j) => { const n = est.cs[i].n, ch = (H - 40) / n; G[i] = { x: x0 + j * an, y: 40, w: an, h: H - 40, eje, k: 1, sl: rep(n, s => [x0 + (j + .5) * an, 40 + ch * (s + .5)]) }; }); return G; }
  const w = (ANCHO - (cs.length - 1) * HUE) / cs.length;
  idx.forEach((i, j) => { const n = est.cs[i].n, ch = Math.min(50, H / n), y0 = (H - ch * n) / 2; G[i] = { x: j * (w + HUE), y: y0, w, h: ch * n, eje: 'y', ch, k: 1, canto: 44, sl: rep(n, s => [j * (w + HUE) + w / 2, y0 + ch * (s + .5)]) }; });
  return G;
}
/** Ajuste fino: los lápices se apoyan en la línea del estante y los pinceles también. */
const ajusteY = (p, c, q) => q.base && p.m === 'hebra' ? q.base - 29 - q.sl[0][1] : q.base && p.m === 'lápiz' ? q.base - (p.largo || 60) / 2 - q.sl[0][1] : q.base ? q.base - 36 - q.sl[0][1] : 0;

/* ---------- dibujo del cajón ---------- */
const MADERA = { c: '#f8dcae', m: '#e9b97d', o: '#c98f5c', b: '#8c5a55', f: '#fbeedd', h: '#ead2bd', hl: '#fff8ee' };
const hoyo = (x, y, r) => E(r1(x), r1(y), r1(r), r1(r), MADERA.h) + E(r1(x), r1(y), r1(r), r1(r), V.hon, 'opacity=".8"');
const liston = (x, y, w, h) => R(x + 1, y + 1.6, w, h, 2.4, CIRUELA, 'opacity=".14"') + R(x, y, w, h, 2.4, MADERA.m, bo(MADERA.b, .9)) + (w > h ? L(`M${r1(x + 3)} ${r1(y + 1.7)}H${r1(x + w - 3)}`, MADERA.c, 1.2) : L(`M${r1(x + 1.7)} ${r1(y + 3)}V${r1(y + h - 3)}`, MADERA.c, 1.2));
/** Letrero pequeño de dirección: por dónde se empieza y dónde se acaba. */
const senda = (t, x, y, der) => { const w = t.length * 5.9 + 14; return g(`translate(${der ? r1(x - w) : x} ${y})`, R(0, 0, w, 16, 8, '#fff8ee', bo('#c9a2a6', 1)) + `<text x="${r1(w / 2)}" y="11.6" text-anchor="middle" font-size="10.5" font-weight="700" fill="${CIRUELA}">${t}</text>`); };
/** Hueco de una gama: su propio tono (t de 0, oscuro, a 1, claro) dice hacia dónde va el orden. Con hilos, tiene forma de ovillo. */
const hoyoT = (x, y, r, t, hilo) => { const o = mz('#7d5f80', '#cba58f', t); return E(r1(x), r1(y), r, r, mz('#a98ca6', '#fff6ec', t), `stroke="${o}" stroke-width="1.5" stroke-dasharray="4 ${r > 18 ? 4.4 : 3.4}"`) + (hilo ? g(`translate(${r1(x)} ${r1(y)}) scale(${r1(r / 20 * 100) / 100})`, L('M-9 -7Q0 -13 9 -7M-11 1Q0 -6 11 1M-9 9Q0 2 9 9', o, 1.6, 'opacity=".62"')) : ''); };
function fondoCajon(def, est, G, H) {
  let s = R(-8, -8, ANCHO + 16, H + 16, 10, MADERA.m, bo(MADERA.b, 1.6)) + R(-8, -8, ANCHO + 16, H + 16, 10, V.lin, 'opacity=".7"')
    + L(`M2 -5.4H${ANCHO - 30}M-5.4 ${r1(H * .3)}V${r1(H * .72)}M40 ${H + 5}H${r1(ANCHO * .6)}M${ANCHO + 5} 40V${r1(H * .5)}`, MADERA.o, 1, 'opacity=".6"') + R(-3.4, -3.4, ANCHO + 6.8, H + 6.8, 6, MADERA.o) + R(-1, -1, ANCHO + 2, H + 2, 4.5, MADERA.f) + R(-1, -1, ANCHO + 2, 9, 4.5, V.som.replace('v-som', 'v-ver'), 'opacity="0"')
    + P(`M-1 ${H + 1}V-1H${ANCHO + 1}V4H5V${H + 1}Z`, CIRUELA, 'opacity=".13"');
  const celda = G.some(q => q && q.celda), eje = (G.find(Boolean) || {}).eje; void eje;
  if (celda) {
    const q = G.find(Boolean), c = est.cs[G.indexOf(q)], cw = q.w, ch = q.h;
    s += P(`M-1 3.5Q-1 -1 3.5 -1H${ANCHO + 1}V40H40V${H + 1}H-1Z`, '#f8dcae', bo(MADERA.o, 1));
    for (let i = 1; i < c.nx; i++) s += liston(40 + i * cw - 1.7, 0, 3.4, H);
    for (let i = 1; i < c.ny; i++) s += liston(0, 40 + i * ch - 1.7, ANCHO, 3.4);
  }
  G.forEach((q, i) => {
    if (!q) return; const c = est.cs[i];
    if (q.celda) { q.sl.forEach(([x, y]) => { s += hoyo(x, y, 15); }); return; }
    if (q.eje === 'x') {
      if (q.y > 0) s += liston(-2, q.y - 4, ANCHO + 4, 8);
      s += R(3, q.base, ANCHO - 6, 6, 3, MADERA.m, bo(MADERA.b, .9)) + L(`M8 ${q.base + 1.7}H${ANCHO - 8}`, MADERA.c, 1.2);
      if (est.ps[0].m === 'hebra') { s += P(`M14 ${q.y + 30}L${ANCHO - 14} ${q.y + 20}V${q.y + 38}L14 ${q.y + 31.4}Z`, MADERA.h) + (def.dir ? senda(def.dir[0], 6, q.y + 6) + senda(def.dir[1], ANCHO - 6, q.y + 6, 1) : ''); q.sl.forEach(([x], j) => { if (c.items[j] == null) s += R(x - 13, q.base - 58, 26, 58, 9, 'none', `stroke="${MADERA.o}" stroke-width="1.6" stroke-dasharray="4 5" opacity=".75"`); }); }
      else q.sl.forEach(([x]) => { s += R(x - 15, q.base - 5, 30, 4, 2, MADERA.h); }); return;
    }
    if (q.eje === 'p') {
      if (q.y > 0) s += liston(-2, q.y - 4, ANCHO + 4, 8);
      const d = 'M' + q.sl.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L'); s += L(d, MADERA.h, 13, 'opacity=".75"') + L(d, MADERA.hl, 2.4, 'stroke-dasharray=".1 7"');
      { const os = !def.dir || /oscuro/.test(def.dir[0]); q.sl.forEach(([x, y], j) => { const t = j / (q.sl.length - 1); s += c.items[j] == null ? hoyoT(x, y, 20, os ? t : 1 - t, 1) : hoyo(x, y, 21); }); }
      if (def.dir) { const os = /oscuro/.test(def.dir[0]), n = 13, x0 = 98, dx = (ANCHO - 196) / n; s += senda(def.dir[0], 5, q.y + 6) + senda(def.dir[1], ANCHO - 5, q.y + 6, 1) + rep(n, i => { const t = (os ? i : n - 1 - i) / (n - 1), k = mz('#43295c', '#f0dff0', t); return L(`M${r1(x0 + i * dx)} ${q.y + 15}h${r1(dx - 5)}`, '#b592ad', 6.4) + L(`M${r1(x0 + i * dx)} ${q.y + 15}h${r1(dx - 5)}`, k, 5); }).join(''); } return;
    }
    if (q.eje === 'c') { s += R(q.x + 2, 0, q.w - 4, 38, 4, MADERA.c, bo(MADERA.o, 1)); if (q.x > 1) s += liston(q.x - 1.7, 0, 3.4, H); q.sl.forEach(([x, y], j) => { s += c.items[j] == null ? hoyoT(x, y, 16, 1 - j / (q.sl.length - 1), est.ps[0].m === 'ovillo') : hoyo(x, y, 16); }); return; }
    if (q.x > 1) s += liston(q.x - HUE + 1, q.y - 3, HUE - 2, q.h + 6);
    if (q.y > 1 && !q.ficha) s += liston(q.x - 3, q.y - HUE + 1, q.w + 6, HUE - 2);
    if (q.ficha) s += R(q.x + 1, q.y, q.w - 2, q.h, 7, MADERA.c, bo(MADERA.b, 1));
    if (c.tipo === 'comp') q.sl.forEach(([x, y]) => { s += hoyo(x, y, 17 * q.k); });
  });
  return s;
}
/** Dónde va cada pieza dentro del cajón. */
function sitioEnCajon(est, G, p) {
  const c = est.cs[p.en], q = G[p.en]; if (!q || q.ficha) return null;
  const i = c.items.indexOf(p.i), s = q.sl[i]; if (!s) return null;
  return { x: s[0], y: s[1] + ajusteY(p, c, q), k: c.tipo === 'elast' ? q.k : q.k };
}
const cinta = (t, x = '') => `<span class="cinta" ${x}>${esc(t)}</span>`;
/** Etiqueta de papel, dibujada. */
const cintaSvg = (t, x, y, k = 1, ancla = 'middle') => { t = String(t); const w = t.length * 7.3 * k + 13 * k; return g(`translate(${r1(ancla === 'middle' ? x - w / 2 : x)} ${r1(y)})`, R(.8 * k, -7 * k, w, 16.4 * k, 5 * k, CIRUELA, 'opacity=".16"') + R(0, -8.4 * k, w, 16.8 * k, 5 * k, '#fff8ee', bo('#c9a2a6', 1)) + `<text x="${r1(w / 2)}" y="${4.2 * k}" text-anchor="middle" font-size="${12.4 * k}" font-weight="700" fill="${CIRUELA}" textLength="${r1(w - 12 * k)}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text>`); };

/** Miniatura de un cajón ordenado (una bandeja). */
function miniCajonV(def, est, b = 0, marco = true) {
  const H = altoDe(def, est), G = geometria(def, est, b); let s = marco ? fondoCajon(def, est, G, H) : '';
  est.cab && est.cab.filter(c => (c.b || 0) === b).forEach(c => { s += cabecera(c, est, H); });
  est.ps.forEach(p => { if (p.en < 0) return; const q = sitioEnCajon(est, G, p); if (q) s += enSitio(p, q.x, q.y, q.k, 0, 'hueco'); });
  G.forEach((q, i) => { const c = est.cs[i]; if (q && c.rot && !q.celda) s += q.eje === 'c' ? cabCarril(est, i, q) : cintaSvg(c.rot, q.x + q.w / 2, q.y + 12, Math.min(1, (q.w - 6) / (c.rot.length * 7.3 + 13))); });
  return `<svg viewBox="-10 -10 ${ANCHO + 20} ${H + 20}" aria-hidden="true">${s}</svg>`;
}
const miniCajon = miniCajonV;
/** La mesa tal como cayó el material: el «antes». */
function miniAntes(def, est) {
  const n = def.vuelcos || 1, W = 360, h = 230; let s = '';
  est.ps.forEach(p => { if (p.fija || !p.ini) return; s += enSitio(p, 24 + p.ini[0] * (W - 48), (p.vu || 0) * h + 26 + p.ini[1] * (h - 52), .95, p.det === 'giro' ? p.ang : 0, 'mesa', !!p.det); });
  return `<svg viewBox="0 0 ${W} ${h * n}" aria-hidden="true">${s}</svg>`;
}
/** Cabecera de una cuadrícula: muestra o silueta, nunca solo color. */
function cabecera(c, est, H) {
  const xs = est.cs.filter(q => (q.b || 0) === (c.b || 0)), nx = xs[0].nx, ny = xs[0].ny, cw = (ANCHO - 40) / nx, ch = (H - 40) / ny;
  const x = c.eje === 'c' ? 40 + (c.i + .5) * cw : 20, y = c.eje === 'c' ? 20 : 40 + (c.i + .5) * ch; let s = '';
  if (c.muda && !c.vista) return R(x - 13, y - 8, 26, 16, 5, '#fff8ee', `stroke="${MADERA.o}" stroke-width="1.4" stroke-dasharray="3 3"`);
  if (c.k === 'color') { const t = tinte(FAM[c.v].t[0]); const mota = (x, y, r) => E(x, y, r, r, t.b, bo(t.o, 1.2)) + E(x, y, r, r, V.esf); s = nx > 4 ? mota(x, y, 12) : c.eje === 'c' ? mota(x, y - 8.6, 8) + cintaSvg(FAM[c.v].n, x, y + 9.4, .82) : mota(x, y, 11); }
  else if (c.k === 'tam') { const d = { 'pequeña': 20, mediana: 28, grande: 38 }[c.v]; s = E(x, y, d / 2, d / 2, '#fff8ee', `stroke="${TINTA}" stroke-width="1.6"`); }
  else {
    const p = c.k === 'forma' ? { m: 'cuenta', forma: c.v, lch: [.86, .03, 330], d: 30 } : c.k === 'sup' ? { m: 'cuenta', forma: 'redonda', sup: c.v, lch: [.86, .03, 330], d: 32 } : { m: c.v, lch: [.86, .03, 330], corto: 1, punta: 'redonda', agujeros: 4, estampado: 'liso', forma: c.v === 'cuenta' ? 'redonda' : 'redondo', d: 40, lleno: 'lleno' };
    s = enSitio(p, x, y, c.k === 'm' ? .74 : 1);
  }
  return s;
}
const nomCab = c => c.k === 'color' ? FAM[c.v].n : c.k === 'sup' ? { lisa: 'Lisa', facetada: 'Facetada', estriada: 'Estriada', topos: 'Con topos' }[c.v] : c.k === 'm' ? mayus(c.v) : mayus(c.v);
/** Cabecera de una columna graduada: su familia y la forma de su banda de papel. */
const cabCarril = (est, i, q) => { const l = est.ps.filter(p => cumple(p, est.cs[i].pide)).sort((a, b) => a.v - b.v), p = l[0]; return p ? enSitio({ ...p, d: 36, det: null }, q.x + q.w / 2, 19) : ''; };
